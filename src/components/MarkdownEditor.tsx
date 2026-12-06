"use client";

import { Button } from "@/components/ui/button";
import {
  Bold,
  CheckSquare,
  Code2,
  Heading1,
  Heading2,
  Heading3,
  ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Strikethrough,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { imagePattern } from "@/components/MarkdownContent";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { lessonService } from "@/service/lesson.service";

const uploadableImageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const maxImageSize = 5 * 1024 * 1024;

const cleanCaption = (value: string) => value.replace(/[[\]\n\r]/g, " ").trim();

type MarkdownEditorProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  compact?: boolean;
};

const tools = [
  { label: "Heading 1", icon: Heading1, command: "heading1" },
  { label: "Heading 2", icon: Heading2, command: "heading2" },
  { label: "Heading 3", icon: Heading3, command: "heading3" },
  { label: "Bold", icon: Bold, command: "bold" },
  { label: "Italic", icon: Italic, command: "italic" },
  {
    label: "Strikethrough",
    icon: Strikethrough,
    command: "strikethrough",
  },
  { label: "Inline code", icon: Code2, command: "code" },
  { label: "Bullet list", icon: List, command: "bulletList" },
  { label: "Numbered list", icon: ListOrdered, command: "numberedList" },
  { label: "Checklist", icon: CheckSquare, command: "checklist" },
  { label: "Quote", icon: Quote, command: "quote" },
  { label: "Link", icon: Link2, command: "link" },
  { label: "Image", icon: ImageIcon, command: "image" },
  { label: "Divider", icon: Minus, command: "divider" },
] as const;

const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const imageToHtml = (src: string, alt: string) =>
  `<figure contenteditable="false" data-src="${escapeHtml(src)}" data-alt="${escapeHtml(alt)}"><img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}">${
    alt ? `<figcaption>${escapeHtml(alt)}</figcaption>` : ""
  }</figure>`;

const renderInlineMarkdown = (value: string) =>
  escapeHtml(value)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/~~([^~]+)~~/g, "<s>$1</s>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/_([^_]+)_/g, "<em>$1</em>")
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,
      '<a href="$2" target="_blank" rel="noreferrer">$1</a>',
    );

const markdownToHtml = (markdown: string) => {
  if (!markdown.trim()) return "";

  const blocks: string[] = [];
  const lines = markdown.split("\n");
  let listItems: string[] = [];
  let listType: "ul" | "ol" | "checklist" | null = null;

  const flushList = () => {
    if (!listType || listItems.length === 0) return;
    const tag = listType === "ol" ? "ol" : "ul";
    const className = listType === "checklist" ? ' data-checklist="true"' : "";
    blocks.push(`<${tag}${className}>${listItems.join("")}</${tag}>`);
    listItems = [];
    listType = null;
  };

  lines.forEach((line) => {
    const checklist = line.match(/^- \[([ xX])\] (.*)$/);
    if (checklist) {
      if (listType && listType !== "checklist") flushList();
      listType = "checklist";
      listItems.push(
        `<li data-checked="${checklist[1].toLowerCase() === "x"}">${renderInlineMarkdown(checklist[2])}</li>`,
      );
      return;
    }

    const ordered = line.match(/^\d+\. (.*)$/);
    if (ordered) {
      if (listType && listType !== "ol") flushList();
      listType = "ol";
      listItems.push(`<li>${renderInlineMarkdown(ordered[1])}</li>`);
      return;
    }

    if (line.startsWith("- ")) {
      if (listType && listType !== "ul") flushList();
      listType = "ul";
      listItems.push(`<li>${renderInlineMarkdown(line.slice(2))}</li>`);
      return;
    }

    flushList();
    const image = line.trim().match(imagePattern);
    if (!line.trim()) {
      blocks.push("<p><br></p>");
    } else if (image) {
      blocks.push(imageToHtml(image[2], image[1]));
    } else if (line === "---") {
      blocks.push("<hr>");
    } else if (line.startsWith("# ")) {
      blocks.push(`<h1>${renderInlineMarkdown(line.slice(2))}</h1>`);
    } else if (line.startsWith("## ")) {
      blocks.push(`<h2>${renderInlineMarkdown(line.slice(3))}</h2>`);
    } else if (line.startsWith("### ")) {
      blocks.push(`<h3>${renderInlineMarkdown(line.slice(4))}</h3>`);
    } else if (line.startsWith("> ")) {
      blocks.push(
        `<blockquote>${renderInlineMarkdown(line.slice(2))}</blockquote>`,
      );
    } else {
      blocks.push(`<p>${renderInlineMarkdown(line)}</p>`);
    }
  });

  flushList();
  return blocks.join("");
};

const inlineHtmlToMarkdown = (element: HTMLElement) => {
  const convertNode = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent ?? "";
    }

    if (!(node instanceof HTMLElement)) return "";

    const content = Array.from(node.childNodes).map(convertNode).join("");
    const tag = node.tagName.toLowerCase();

    if (tag === "strong" || tag === "b") return `**${content}**`;
    if (tag === "em" || tag === "i") return `_${content}_`;
    if (tag === "s" || tag === "strike" || tag === "del") {
      return `~~${content}~~`;
    }
    if (tag === "code") return `\`${content}\``;
    if (tag === "a") return `[${content}](${node.getAttribute("href") || ""})`;
    if (tag === "br") return "\n";
    return content;
  };

  return Array.from(element.childNodes).map(convertNode).join("");
};

const htmlToMarkdown = (editor: HTMLElement) => {
  const lines = Array.from(editor.children).flatMap((element) => {
    if (!(element instanceof HTMLElement)) return [];
    const tag = element.tagName.toLowerCase();
    const content = inlineHtmlToMarkdown(element).trim();

    if (tag === "h1") return [`# ${content}`];
    if (tag === "h2") return [`## ${content}`];
    if (tag === "h3") return [`### ${content}`];
    if (tag === "blockquote") return [`> ${content}`];
    if (tag === "code") return [`\`${content}\``];
    if (tag === "hr") return ["---"];
    if (tag === "figure" && element.dataset.src) {
      return [`![${element.dataset.alt ?? ""}](${element.dataset.src})`];
    }
    if (tag === "ul" || tag === "ol") {
      const checklist = element.dataset.checklist === "true";
      return Array.from(element.children).map((item, index) => {
        const itemElement = item as HTMLElement;
        const itemContent = inlineHtmlToMarkdown(itemElement).trim();
        if (checklist) {
          return `- [${itemElement.dataset.checked === "true" ? "x" : " "}] ${itemContent}`;
        }
        return tag === "ol" ? `${index + 1}. ${itemContent}` : `- ${itemContent}`;
      });
    }
    return [content];
  });

  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
};

const MarkdownEditor = ({
  value,
  onChange,
  placeholder,
  ariaLabel = "Lesson content",
  compact = false,
}: MarkdownEditorProps) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const lastEmittedValue = useRef(value);
  const savedRange = useRef<Range | null>(null);
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [imageCaption, setImageCaption] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || value === lastEmittedValue.current) return;
    editor.innerHTML = markdownToHtml(value);
    lastEmittedValue.current = value;
  }, [value]);

  useEffect(() => {
    const editor = editorRef.current;
    if (editor && !editor.innerHTML) {
      editor.innerHTML = markdownToHtml(value);
    }
  }, [value]);

  const emitChange = () => {
    const editor = editorRef.current;
    if (!editor) return;
    const markdown = htmlToMarkdown(editor);
    lastEmittedValue.current = markdown;
    onChange(markdown);
  };

  const runCommand = (command: string, argument?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, argument);
    emitChange();
  };

  const createLink = () => {
    const url = window.prompt("Enter the link URL", "https://");
    if (url) runCommand("createLink", url);
  };

  // The editor loses its selection when a dialog opens or a file is dropped,
  // so remember where the image should go.
  const saveSelection = () => {
    const editor = editorRef.current;
    const selection = window.getSelection();
    if (!editor || !selection || selection.rangeCount === 0) return;
    const range = selection.getRangeAt(0);
    if (editor.contains(range.commonAncestorContainer)) {
      savedRange.current = range.cloneRange();
    }
  };

  const insertImageHtml = (src: string, caption: string) => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    const selection = window.getSelection();
    const range = savedRange.current;
    if (selection && range && editor.contains(range.commonAncestorContainer)) {
      selection.removeAllRanges();
      selection.addRange(range);
    } else if (selection) {
      const end = document.createRange();
      end.selectNodeContents(editor);
      end.collapse(false);
      selection.removeAllRanges();
      selection.addRange(end);
    }
    document.execCommand(
      "insertHTML",
      false,
      `${imageToHtml(src, cleanCaption(caption))}<p><br></p>`,
    );
    saveSelection();
    emitChange();
  };

  const uploadImage = async (file: File) => {
    if (!uploadableImageTypes.includes(file.type)) {
      throw new Error("Use a JPG, PNG, WebP, or GIF image.");
    }
    if (file.size > maxImageSize) {
      throw new Error("The image must be smaller than 5 MB.");
    }
    const result = await lessonService.uploadLessonImage(file);
    if (!result.success || !result.data?.url) {
      throw new Error(result.message || "Could not upload the image.");
    }
    return result.data.url;
  };

  // Paste or drop: upload each image, then insert it at the saved position.
  const uploadAndInsertFiles = async (files: File[]) => {
    for (const file of files) {
      const toastId = toast.loading(`Uploading ${file.name || "image"}...`);
      try {
        const url = await uploadImage(file);
        insertImageHtml(url, "");
        toast.success("Image added. Click Image to add one with a caption.", {
          id: toastId,
        });
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Could not upload the image.",
          { id: toastId },
        );
      }
    }
  };

  const openImageDialog = () => {
    saveSelection();
    setImageFile(null);
    setImageUrl("");
    setImageCaption("");
    setImageDialogOpen(true);
  };

  const submitImageDialog = async () => {
    setIsUploadingImage(true);
    try {
      let src = imageUrl.trim();
      if (imageFile) {
        src = await uploadImage(imageFile);
      } else if (!imagePattern.test(`![x](${src})`)) {
        throw new Error("Choose a file, or enter an https:// image URL.");
      }
      setImageDialogOpen(false);
      insertImageHtml(src, imageCaption);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not add the image.",
      );
    } finally {
      setIsUploadingImage(false);
    }
  };

  const insertChecklist = () => {
    editorRef.current?.focus();
    document.execCommand(
      "insertHTML",
      false,
      '<ul data-checklist="true"><li data-checked="false">Checklist item</li></ul>',
    );
    emitChange();
  };

  const insertDivider = () => {
    editorRef.current?.focus();
    document.execCommand("insertHorizontalRule");
    emitChange();
  };

  const runTool = (command: (typeof tools)[number]["command"]) => {
    if (command === "heading1") runCommand("formatBlock", "h1");
    else if (command === "heading2") runCommand("formatBlock", "h2");
    else if (command === "heading3") runCommand("formatBlock", "h3");
    else if (command === "bold") runCommand("bold");
    else if (command === "italic") runCommand("italic");
    else if (command === "strikethrough") runCommand("strikeThrough");
    else if (command === "code") runCommand("formatBlock", "code");
    else if (command === "bulletList") runCommand("insertUnorderedList");
    else if (command === "numberedList") runCommand("insertOrderedList");
    else if (command === "checklist") insertChecklist();
    else if (command === "quote") runCommand("formatBlock", "blockquote");
    else if (command === "link") createLink();
    else if (command === "image") openImageDialog();
    else insertDivider();
  };

  return (
    <div className="overflow-hidden rounded-xl border bg-background shadow-sm">
      <div className="sticky top-0 z-10 flex flex-wrap gap-1 border-b bg-background/95 p-2 backdrop-blur">
        {tools.map(({ label, icon: Icon, command }) => (
          <Button
            key={label}
            type="button"
            variant="ghost"
            size="icon"
            title={label}
            aria-label={label}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => runTool(command)}
            className="size-8"
          >
            <Icon className="size-4" />
          </Button>
        ))}
      </div>
      <div className="bg-muted/20 p-3 sm:p-5">
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label={ariaLabel}
          data-placeholder={placeholder}
          onInput={emitChange}
          onBlur={() => {
            saveSelection();
            emitChange();
          }}
          onKeyUp={saveSelection}
          onMouseUp={saveSelection}
          onDragOver={(event) => {
            if (Array.from(event.dataTransfer.types).includes("Files")) {
              event.preventDefault();
            }
          }}
          onDrop={(event) => {
            const images = Array.from(event.dataTransfer.files).filter((file) =>
              file.type.startsWith("image/"),
            );
            if (images.length === 0) return;
            event.preventDefault();
            const range = document.caretRangeFromPoint?.(
              event.clientX,
              event.clientY,
            );
            if (range && editorRef.current?.contains(range.startContainer)) {
              savedRange.current = range;
            }
            void uploadAndInsertFiles(images);
          }}
          onPaste={(event) => {
            event.preventDefault();
            const images = Array.from(event.clipboardData.files).filter(
              (file) => file.type.startsWith("image/"),
            );
            if (images.length > 0) {
              saveSelection();
              void uploadAndInsertFiles(images);
              return;
            }
            document.execCommand(
              "insertText",
              false,
              event.clipboardData.getData("text/plain"),
            );
          }}
          className={`mx-auto max-w-4xl break-words rounded-sm bg-background px-6 text-base leading-7 shadow-sm outline-none [overflow-wrap:anywhere] empty:before:pointer-events-none empty:before:text-muted-foreground empty:before:content-[attr(data-placeholder)] sm:px-10 [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:my-4 [&_blockquote]:border-l-4 [&_blockquote]:border-primary/40 [&_blockquote]:bg-primary/5 [&_blockquote]:px-4 [&_blockquote]:py-2.5 [&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_h1]:mb-3 [&_h1]:mt-5 [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:tracking-tight [&_h2]:mb-2.5 [&_h2]:mt-5 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mb-2 [&_h3]:mt-4 [&_h3]:text-lg [&_h3]:font-semibold [&_figcaption]:mt-2 [&_figcaption]:text-center [&_figcaption]:text-sm [&_figcaption]:text-muted-foreground [&_figure]:my-6 [&_hr]:my-6 [&_img]:mx-auto [&_img]:w-full [&_img]:rounded-lg [&_img]:border [&_li]:my-0.5 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-2 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ul[data-checklist=true]]:list-none [&_ul[data-checklist=true]]:pl-0 ${
            compact ? "min-h-44 py-5" : "min-h-[34rem] py-7"
          }`}
        />
      </div>
      <div className="border-t bg-muted/20 px-4 py-2 text-xs text-muted-foreground">
        Formatting appears directly in the lesson while you type. Paste or
        drop images to upload them.
      </div>
      <Dialog
        open={imageDialogOpen}
        onOpenChange={(open) => !isUploadingImage && setImageDialogOpen(open)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add image</DialogTitle>
            <DialogDescription>
              Upload an image (JPG, PNG, WebP or GIF, up to 5 MB) or link to
              one that is already online.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="lesson-image-file">Upload from your device</Label>
              <Input
                id="lesson-image-file"
                type="file"
                accept={uploadableImageTypes.join(",")}
                onChange={(event) => {
                  setImageFile(event.target.files?.[0] ?? null);
                  setImageUrl("");
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lesson-image-url">Or image URL</Label>
              <Input
                id="lesson-image-url"
                placeholder="https://..."
                value={imageUrl}
                disabled={Boolean(imageFile)}
                onChange={(event) => setImageUrl(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lesson-image-caption">Caption (optional)</Label>
              <Input
                id="lesson-image-caption"
                placeholder="Describe what the image shows"
                value={imageCaption}
                onChange={(event) => setImageCaption(event.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isUploadingImage}
              onClick={() => setImageDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={isUploadingImage || (!imageFile && !imageUrl.trim())}
              onClick={() => void submitImageDialog()}
            >
              {isUploadingImage ? "Uploading..." : "Add image"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MarkdownEditor;
