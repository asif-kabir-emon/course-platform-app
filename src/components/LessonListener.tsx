"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  Headphones,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Square,
  UserRound,
} from "lucide-react";
import {
  RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

type Status = "idle" | "playing" | "paused";

const RATES = [0.75, 1, 1.25, 1.5, 1.75, 2];
const RATE_KEY = "listen-rate";
const VOICE_KEY = "listen-voice";
const READABLE = "h1, h2, h3, p, li, blockquote, figcaption";
// Chrome cuts off long utterances, so long paragraphs are spoken in pieces.
const MAX_CHUNK = 200;
const WORDS_PER_MINUTE = 160;

// macOS ships joke voices that are not useful for lessons.
const NOVELTY_VOICES =
  /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Junior|Ralph|Fred|Kathy)\b/i;
const PREFERRED_VOICES = [
  /natural/i,
  /^Google US English/i,
  /^Samantha/i,
  /^Microsoft (Aria|Jenny|Guy)/i,
  /^Google UK English Female/i,
  /^Daniel/i,
];

const subscribeNoop = () => () => {};
const useSpeechSupported = () =>
  useSyncExternalStore(
    subscribeNoop,
    () => "speechSynthesis" in window && "SpeechSynthesisUtterance" in window,
    () => false,
  );

function splitIntoChunks(text: string): string[] {
  if (text.length <= MAX_CHUNK) return [text];
  const sentences = text.match(/[^.!?;:]+[.!?;:]*\s*/g) ?? [text];
  const chunks: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    if ((current + sentence).length > MAX_CHUNK && current) {
      chunks.push(current.trim());
      current = "";
    }
    if (sentence.length > MAX_CHUNK) {
      // A very long sentence: break on commas, then on spaces.
      for (const piece of sentence.split(/(?<=,)\s+/)) {
        if ((current + " " + piece).length > MAX_CHUNK && current) {
          chunks.push(current.trim());
          current = "";
        }
        current += (current ? " " : "") + piece;
      }
    } else {
      current += sentence;
    }
  }
  if (current.trim()) chunks.push(current.trim());
  return chunks;
}

function speakableText(element: HTMLElement): string {
  const text = (element.textContent ?? "").replace(/✓/g, "").replace(/\s+/g, " ").trim();
  if (!text) return "";
  if (element.tagName === "FIGCAPTION") return `Figure: ${text}`;
  return text;
}

function pickDefaultVoice(voices: SpeechSynthesisVoice[]) {
  for (const pattern of PREFERRED_VOICES) {
    const match = voices.find((voice) => pattern.test(voice.name));
    if (match) return match;
  }
  return voices.find((voice) => voice.default) ?? voices[0];
}

export default function LessonListener({
  targetRef,
}: {
  targetRef: RefObject<HTMLElement | null>;
}) {
  const supported = useSpeechSupported();
  const [status, setStatus] = useState<Status>("idle");
  const [index, setIndex] = useState(0);
  const [total, setTotal] = useState(0);
  const [minutes, setMinutes] = useState(0);
  const [rate, setRate] = useState(1);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceURI, setVoiceURI] = useState<string>("");

  const blocksRef = useRef<{ element: HTMLElement; text: string }[]>([]);
  const indexRef = useRef(0);
  const generationRef = useRef(0);
  const rateRef = useRef(1);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);

  // Load voices (they arrive asynchronously in Chrome) and saved settings.
  useEffect(() => {
    if (!supported) return;
    const savedRate = Number(localStorage.getItem(RATE_KEY));
    if (RATES.includes(savedRate)) {
      rateRef.current = savedRate;
      setRate(savedRate);
    }
    const loadVoices = () => {
      const english = window.speechSynthesis
        .getVoices()
        .filter((voice) => voice.lang.toLowerCase().startsWith("en"))
        .filter((voice) => !NOVELTY_VOICES.test(voice.name));
      if (english.length === 0) return;
      setVoices(english);
      const saved = localStorage.getItem(VOICE_KEY);
      const chosen =
        english.find((voice) => voice.voiceURI === saved) ?? pickDefaultVoice(english);
      voiceRef.current = chosen ?? null;
      setVoiceURI(chosen?.voiceURI ?? "");
    };
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () =>
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
  }, [supported]);

  // Work out the reading length for the "About N min" label.
  useEffect(() => {
    const container = targetRef.current;
    if (!container) return;
    const words = (container.textContent ?? "").split(/\s+/).filter(Boolean).length;
    setMinutes(Math.max(1, Math.round(words / WORDS_PER_MINUTE)));
  }, [targetRef]);

  const clearHighlight = useCallback(() => {
    targetRef.current
      ?.querySelectorAll("[data-speaking]")
      .forEach((element) => element.removeAttribute("data-speaking"));
  }, [targetRef]);

  const highlight = useCallback(
    (element: HTMLElement) => {
      clearHighlight();
      element.setAttribute("data-speaking", "true");
      const rect = element.getBoundingClientRect();
      if (rect.top < 140 || rect.bottom > window.innerHeight - 40) {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    },
    [clearHighlight],
  );

  const collectBlocks = useCallback(() => {
    const container = targetRef.current;
    if (!container) return [];
    const blocks = Array.from(container.querySelectorAll<HTMLElement>(READABLE))
      .map((element) => ({ element, text: speakableText(element) }))
      .filter((block) => block.text);
    blocksRef.current = blocks;
    setTotal(blocks.length);
    return blocks;
  }, [targetRef]);

  const finish = useCallback(() => {
    generationRef.current += 1;
    window.speechSynthesis.cancel();
    clearHighlight();
    indexRef.current = 0;
    setIndex(0);
    setStatus("idle");
  }, [clearHighlight]);

  const speakFrom = useCallback(
    (start: number) => {
      const synth = window.speechSynthesis;
      const generation = ++generationRef.current;
      synth.cancel();

      const speakBlock = (blockIndex: number) => {
        if (generation !== generationRef.current) return;
        const block = blocksRef.current[blockIndex];
        if (!block) {
          finish();
          return;
        }
        indexRef.current = blockIndex;
        setIndex(blockIndex);
        highlight(block.element);

        const chunks = splitIntoChunks(block.text);
        const speakChunk = (chunkIndex: number) => {
          if (generation !== generationRef.current) return;
          if (chunkIndex >= chunks.length) {
            speakBlock(blockIndex + 1);
            return;
          }
          const utterance = new SpeechSynthesisUtterance(chunks[chunkIndex]);
          utterance.rate = rateRef.current;
          utterance.lang = voiceRef.current?.lang ?? "en-US";
          if (voiceRef.current) utterance.voice = voiceRef.current;
          utterance.onend = () => speakChunk(chunkIndex + 1);
          utterance.onerror = (event) => {
            // "interrupted"/"canceled" come from our own cancel() calls.
            if (event.error === "interrupted" || event.error === "canceled") return;
            speakChunk(chunkIndex + 1);
          };
          synth.speak(utterance);
        };
        speakChunk(0);
      };

      setStatus("playing");
      // Speaking straight after cancel() is sometimes dropped by Chrome.
      window.setTimeout(() => speakBlock(start), 60);
    },
    [finish, highlight],
  );

  const play = useCallback(() => {
    const blocks = blocksRef.current.length ? blocksRef.current : collectBlocks();
    if (blocks.length === 0) return;
    speakFrom(status === "idle" ? 0 : indexRef.current);
  }, [collectBlocks, speakFrom, status]);

  const pause = useCallback(() => {
    generationRef.current += 1;
    window.speechSynthesis.cancel();
    setStatus("paused");
  }, []);

  const jump = useCallback(
    (to: number) => {
      const blocks = blocksRef.current;
      if (blocks.length === 0) return;
      const target = Math.min(Math.max(to, 0), blocks.length - 1);
      if (status === "playing") {
        speakFrom(target);
      } else {
        indexRef.current = target;
        setIndex(target);
        highlight(blocks[target].element);
      }
    },
    [highlight, speakFrom, status],
  );

  const changeRate = (value: string) => {
    const next = Number(value);
    rateRef.current = next;
    setRate(next);
    localStorage.setItem(RATE_KEY, String(next));
    if (status === "playing") speakFrom(indexRef.current);
  };

  const changeVoice = (uri: string) => {
    const voice = voices.find((item) => item.voiceURI === uri) ?? null;
    voiceRef.current = voice;
    setVoiceURI(uri);
    localStorage.setItem(VOICE_KEY, uri);
    if (status === "playing") speakFrom(indexRef.current);
  };

  // Double-click a paragraph to read from there.
  useEffect(() => {
    const container = targetRef.current;
    if (!container || !supported) return;
    const onDoubleClick = (event: MouseEvent) => {
      const element = (event.target as HTMLElement).closest<HTMLElement>(READABLE);
      if (!element || !container.contains(element)) return;
      const blocks = collectBlocks();
      const target = blocks.findIndex((block) => block.element === element);
      if (target < 0) return;
      window.getSelection()?.removeAllRanges();
      speakFrom(target);
    };
    container.addEventListener("dblclick", onDoubleClick);
    return () => container.removeEventListener("dblclick", onDoubleClick);
  }, [collectBlocks, speakFrom, supported, targetRef]);

  // Stop speaking when leaving the lesson or the page.
  useEffect(() => {
    if (!supported) return;
    const stop = () => {
      generationRef.current += 1;
      window.speechSynthesis.cancel();
    };
    window.addEventListener("pagehide", stop);
    return () => {
      window.removeEventListener("pagehide", stop);
      stop();
      clearHighlight();
    };
  }, [clearHighlight, supported]);

  if (!supported) return null;

  const active = status !== "idle";
  const progress = total > 0 ? ((index + 1) / total) * 100 : 0;
  const currentVoice = voices.find((voice) => voice.voiceURI === voiceURI);

  return (
    <div
      className={cn(
        "z-30 overflow-hidden rounded-xl border border-border/80 bg-card/95 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-card/85",
        active && "sticky top-[4.5rem]",
      )}
      role="region"
      aria-label="Listen to this lesson"
    >
      <div className="flex flex-wrap items-center gap-2 px-3 py-2 sm:flex-nowrap">
        {!active ? (
          <>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Headphones className="size-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-tight">Listen to this lesson</p>
              <p className="truncate text-xs text-muted-foreground">
                About {Math.max(1, Math.round(minutes / rate))} min · double-click any
                paragraph to start there
              </p>
            </div>
            <Button size="sm" className="rounded-full px-4" onClick={play}>
              <Play className="fill-current" />
              Listen
            </Button>
          </>
        ) : (
          <>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="size-8 rounded-full"
                onClick={() => jump(index - 1)}
                disabled={index === 0}
                aria-label="Previous paragraph"
              >
                <SkipBack />
              </Button>
              <Button
                size="icon"
                className="size-9 rounded-full"
                onClick={status === "playing" ? pause : play}
                aria-label={status === "playing" ? "Pause" : "Resume"}
              >
                {status === "playing" ? (
                  <Pause className="fill-current" />
                ) : (
                  <Play className="fill-current" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 rounded-full"
                onClick={() => jump(index + 1)}
                disabled={index >= total - 1}
                aria-label="Next paragraph"
              >
                <SkipForward />
              </Button>
            </div>

            <div className="min-w-0 flex-1 px-1">
              <p className="text-xs font-medium text-muted-foreground" aria-live="polite">
                {status === "paused" ? "Paused" : "Reading"} · {index + 1} of {total}
              </p>
            </div>

            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 rounded-full px-2.5 tabular-nums"
                  aria-label="Reading speed"
                >
                  {rate}×
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-28">
                <DropdownMenuLabel>Speed</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={String(rate)} onValueChange={changeRate}>
                  {RATES.map((value) => (
                    <DropdownMenuRadioItem key={value} value={String(value)}>
                      {value}×
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            {voices.length > 1 && (
              <DropdownMenu modal={false}>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 rounded-full"
                    aria-label={`Voice: ${currentVoice?.name ?? "default"}`}
                    title={currentVoice?.name}
                  >
                    <UserRound />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="max-h-72 w-64 overflow-y-auto">
                  <DropdownMenuLabel>Voice</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuRadioGroup value={voiceURI} onValueChange={changeVoice}>
                    {voices.map((voice) => (
                      <DropdownMenuRadioItem key={voice.voiceURI} value={voice.voiceURI}>
                        <span className="truncate">
                          {voice.name}
                          <span className="ml-1 text-xs text-muted-foreground">{voice.lang}</span>
                        </span>
                      </DropdownMenuRadioItem>
                    ))}
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            <Button
              variant="ghost"
              size="icon"
              className="size-8 rounded-full"
              onClick={finish}
              aria-label="Stop"
            >
              <Square className="fill-current" />
            </Button>
          </>
        )}
      </div>
      {active && (
        <div className="h-0.5 bg-muted">
          <div
            className="h-full bg-primary transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}
