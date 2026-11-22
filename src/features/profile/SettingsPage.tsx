import { ReactNode } from "react";

export function SettingsPage({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <>
      <header className="border-b border-border px-5 py-6 text-center sm:px-8">
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </header>
      <div className="mx-auto max-w-xl px-5 py-8 sm:px-8">{children}</div>
    </>
  );
}

export function FieldLabel({ children }: { children: ReactNode }) {
  return <p className="mb-2 text-sm font-semibold">{children}</p>;
}
