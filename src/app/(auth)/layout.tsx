import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { ReactNode } from "react";

const appName = process.env.NEXT_PUBLIC_APP_NAME || "Course Platform";

const highlights = [
  "Structured, expert-led video courses",
  "Learn at your own pace with lifetime access",
  "Quizzes and progress tracking built in",
];

export default function AuthLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="relative hidden overflow-hidden bg-ink text-ink-foreground lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div className="bg-grid pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" />
        <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-primary/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-10 size-80 rounded-full bg-highlight/20 blur-3xl" />

        <Link href="/" className="relative flex items-center gap-2.5 text-lg font-bold">
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-white shadow-lg shadow-primary/30">
            {appName.charAt(0)}
          </span>
          {appName}
        </Link>

        <div className="relative max-w-md">
          <h2 className="text-4xl font-bold leading-tight tracking-tight text-white xl:text-5xl">
            Build skills that move your career forward.
          </h2>
          <ul className="mt-8 space-y-4">
            {highlights.map((item) => (
              <li key={item} className="flex items-center gap-3 text-ink-foreground/80">
                <CheckCircle2 className="size-5 shrink-0 text-highlight" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-ink-foreground/50">
          © {new Date().getFullYear()} {appName}. All rights reserved.
        </p>
      </aside>

      <main className="flex items-start justify-center bg-background px-4 py-10 sm:px-6 sm:py-16 md:items-center">
        {children}
      </main>
    </div>
  );
}
