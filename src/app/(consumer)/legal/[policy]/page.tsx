import { getPolicy, policyOrder } from "@/features/legal/policies";
import { getPublicBusinessInfo } from "@/lib/publicBusiness";
import { cn } from "@/lib/utils";
import { CalendarDays, ChevronRight, Home, Mail, MapPin, Scale } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ policy: string }> };

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { policy } = await params;
  const info = await getPublicBusinessInfo();
  const doc = getPolicy(policy, info);
  if (!doc) return {};
  return {
    title: `${doc.title} | ${info.appName}`,
    description: doc.summary,
  };
}

export default async function LegalPage({ params }: Props) {
  const { policy } = await params;
  const info = await getPublicBusinessInfo();
  const doc = getPolicy(policy, info);
  if (!doc) notFound();

  const allPolicies = policyOrder.map((slug) => getPolicy(slug, info)!);

  return (
    <div>
      {/* Header */}
      <header className="relative overflow-hidden border-b border-border/60 bg-card">
        <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_60%_80%_at_50%_0%,black,transparent)]" />
        <div className="layout-container relative py-12 sm:py-16">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-sm text-muted-foreground"
          >
            <Link href="/" className="flex items-center gap-1.5 hover:text-primary">
              <Home className="size-4" aria-hidden="true" />
              Home
            </Link>
            <ChevronRight className="size-4" aria-hidden="true" />
            <span>Legal</span>
            <ChevronRight className="size-4" aria-hidden="true" />
            <span className="font-medium text-foreground" aria-current="page">
              {doc.title}
            </span>
          </nav>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">
            {doc.title}
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">
            {doc.summary}
          </p>
          <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-border/70 bg-background px-3 py-1 text-sm text-muted-foreground">
            <CalendarDays className="size-4 text-primary" />
            Last updated {formatDate(doc.lastUpdated)}
          </p>
        </div>
      </header>

      {/* Mobile policy switcher */}
      <nav
        aria-label="Legal policies"
        className="layout-container flex gap-2 overflow-x-auto border-b border-border/60 py-3 lg:hidden"
      >
        {allPolicies.map((p) => (
          <Link
            key={p.slug}
            href={`/legal/${p.slug}`}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium",
              p.slug === doc.slug
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border/70 text-muted-foreground hover:text-foreground",
            )}
          >
            {p.navLabel}
          </Link>
        ))}
      </nav>

      <div className="layout-container grid gap-12 py-12 lg:grid-cols-[240px_minmax(0,1fr)] lg:py-16 xl:gap-16">
        {/* Sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-8">
            <nav aria-label="Legal policies">
              <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                <Scale className="size-3.5" />
                Legal
              </p>
              <ul className="space-y-1">
                {allPolicies.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/legal/${p.slug}`}
                      aria-current={p.slug === doc.slug ? "page" : undefined}
                      className={cn(
                        "block rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                        p.slug === doc.slug
                          ? "bg-accent text-accent-foreground"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground",
                      )}
                    >
                      {p.navLabel}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="On this page">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                On this page
              </p>
              <ul className="space-y-2 border-l border-border/70">
                {doc.sections.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className="-ml-px block border-l border-transparent pl-4 text-sm text-muted-foreground hover:border-primary hover:text-foreground"
                    >
                      {s.heading}
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href="#contact"
                    className="-ml-px block border-l border-transparent pl-4 text-sm text-muted-foreground hover:border-primary hover:text-foreground"
                  >
                    Contact us
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </aside>

        {/* Content */}
        <article className="max-w-3xl">
          <div className="space-y-12">
            {doc.sections.map((section, index) => (
              <section key={section.id} id={section.id} className="scroll-mt-24">
                <h2 className="flex items-baseline gap-3 text-xl font-bold tracking-tight sm:text-2xl">
                  <span className="text-sm font-semibold tabular-nums text-primary">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {section.heading}
                </h2>
                <div className="mt-4 space-y-4 text-base leading-7 text-muted-foreground">
                  {section.blocks.map((block, i) =>
                    typeof block === "string" ? (
                      <p key={i}>{block}</p>
                    ) : (
                      <ul key={i} className="space-y-2 pl-1">
                        {block.list.map((item) => (
                          <li key={item} className="flex gap-3">
                            <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary/60" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    ),
                  )}
                </div>
              </section>
            ))}

            <section
              id="contact"
              className="scroll-mt-24 rounded-2xl border border-border/70 bg-card p-6 sm:p-8"
            >
              <h2 className="text-xl font-bold tracking-tight">Contact us</h2>
              <p className="mt-2 text-muted-foreground">
                Questions about this policy? We&apos;re happy to help.
              </p>
              <dl className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Company
                  </dt>
                  <dd className="mt-1 font-medium">{info.legalName}</dd>
                </div>
                {info.supportEmail && (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Email
                    </dt>
                    <dd className="mt-1">
                      <a
                        href={`mailto:${info.supportEmail}`}
                        className="inline-flex items-center gap-2 font-medium text-primary hover:underline"
                      >
                        <Mail className="size-4" />
                        {info.supportEmail}
                      </a>
                    </dd>
                  </div>
                )}
                {info.address && (
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Address
                    </dt>
                    <dd className="mt-1 flex items-start gap-2 font-medium">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                      {info.address}
                    </dd>
                  </div>
                )}
              </dl>
            </section>
          </div>
        </article>
      </div>
    </div>
  );
}
