"use client";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ProductCard, { ProductSkeleton } from "@/features/product/ProductCard";
import { useGetProductsQuery } from "@/hooks/product.hook";
import { useClientSession } from "@/hooks/useClientSession";
import { formatPrice } from "@/lib/formatter";
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpenCheck,
  CheckCircle2,
  Clock3,
  CreditCard,
  GraduationCap,
  Infinity as InfinityIcon,
  ListChecks,
  MonitorPlay,
  PlayCircle,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useMemo, useState } from "react";

type HomeProduct = {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  priceInDollar: number;
};

const appName = process.env.NEXT_PUBLIC_APP_NAME || "Course Platform";

const features = [
  {
    icon: MonitorPlay,
    title: "High-quality video lessons",
    body: "Clear, focused lessons organised into sections so you always know what comes next.",
  },
  {
    icon: Clock3,
    title: "Learn at your own pace",
    body: "No deadlines or schedules. Start, pause and pick up exactly where you left off.",
  },
  {
    icon: ListChecks,
    title: "Quizzes that check understanding",
    body: "Test yourself as you go and see your grades in one place.",
  },
  {
    icon: BookOpenCheck,
    title: "Track your progress",
    body: "Completed lessons are tracked automatically, so momentum is easy to keep.",
  },
  {
    icon: InfinityIcon,
    title: "Lifetime access",
    body: "Buy once and keep access to your courses, including future updates.",
  },
  {
    icon: ShieldCheck,
    title: "Secure checkout",
    body: "Payments are processed securely by Stripe. We never store your card details.",
  },
];

const steps = [
  {
    title: "Choose your course",
    body: "Browse the catalog and preview free lessons to find the right fit.",
  },
  {
    title: "Enroll securely",
    body: "Check out in a minute with secure card payment and get instant access.",
  },
  {
    title: "Learn and grow",
    body: "Work through lessons and quizzes at your pace and track your results.",
  },
];

const faqs = [
  {
    q: "How long do I have access to a course?",
    a: "Once you purchase a course you get lifetime access, including any updates made to it later.",
  },
  {
    q: "Can I preview a course before buying?",
    a: "Yes. Many courses include free preview lessons. Open any course page to see the full curriculum and watch the previews.",
  },
  {
    q: "Do I need any special software?",
    a: "No. Everything runs in your browser, on desktop, tablet or phone.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept all major credit and debit cards through our secure payment partner, Stripe.",
  },
  {
    q: "What if the course isn't right for me?",
    a: "Please review our refund policy for the details on eligibility and how to request a refund.",
    link: { href: "/legal/refunds", label: "Read the refund policy" },
  },
];

const HomePage = () => {
  const { session } = useClientSession();
  const { data: products, isLoading } = useGetProductsQuery({});
  const [query, setQuery] = useState("");

  const productList = useMemo(
    () => (products?.success ? (products.data as HomeProduct[]) : []),
    [products],
  );
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return productList;
    return productList.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q),
    );
  }, [productList, query]);

  const featuredProduct = productList[0];
  const lowestPrice = productList.length
    ? Math.min(...productList.map((product) => product.priceInDollar))
    : null;

  const primaryCta = session
    ? { href: "/courses", label: "Go to my courses" }
    : { href: "/sign-up", label: "Create free account" };

  return (
    <div className="select-none">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/60">
        <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent)]" />
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[28rem] w-[56rem] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />

        <div className="layout-container relative grid grid-cols-1 items-center gap-12 py-16 sm:py-20 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16 lg:py-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-background/80 px-3 py-1 text-xs font-semibold text-primary shadow-sm backdrop-blur">
              <Sparkles className="size-3.5" />
              Expert-led online courses
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Master the skills that{" "}
              <span className="relative text-primary sm:whitespace-nowrap">
                move you forward
                <svg
                  aria-hidden="true"
                  viewBox="0 0 300 12"
                  className="absolute -bottom-2 left-0 h-3 w-full text-highlight"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M2 9C60 3 140 2 298 7"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              .
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
              Structured, practical video courses you can start today. Learn at
              your own pace, test your knowledge with quizzes, and keep lifetime
              access to everything you buy.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" className="h-12 px-6 text-base" asChild>
                <a href="#courses">
                  Browse courses
                  <ArrowRight />
                </a>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-12 px-6 text-base"
                asChild
              >
                <Link href={primaryCta.href}>{primaryCta.label}</Link>
              </Button>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              {["Lifetime access", "Free preview lessons", "Secure checkout"].map(
                (item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-success" />
                    {item}
                  </li>
                ),
              )}
            </ul>
          </div>

          <HeroVisual product={featuredProduct} isLoading={isLoading} />
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-border/60 bg-card">
        <dl className="layout-container grid grid-cols-2 divide-border/60 py-8 md:grid-cols-4 md:divide-x">
          {[
            {
              value: isLoading ? "—" : String(productList.length),
              label: productList.length === 1 ? "Course available" : "Courses available",
            },
            {
              value:
                lowestPrice === null ? "—" : formatPrice(lowestPrice),
              label: "Starting price",
            },
            { value: "24/7", label: "On-demand access" },
            { value: "100%", label: "Online & self-paced" },
          ].map(({ value, label }) => (
            <div key={label} className="px-4 py-3 text-center">
              <dt className="sr-only">{label}</dt>
              <dd className="text-3xl font-extrabold tracking-tight text-foreground">
                {value}
              </dd>
              <dd className="mt-1 text-sm text-muted-foreground">{label}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Catalog */}
      <section id="courses" className="scroll-mt-20 py-16 sm:py-24">
        <div className="layout-container">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="section-eyebrow">
                <GraduationCap className="size-4" />
                Course catalog
              </span>
              <h2 className="section-title mt-3">Find your next course</h2>
              <p className="section-lead">
                Hand-crafted courses with clear outcomes. Open any course to see
                the full curriculum and free previews.
              </p>
            </div>
            {productList.length > 3 && (
              <div className="relative w-full md:w-80">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search courses"
                  aria-label="Search courses"
                  className="h-11 bg-card pl-9"
                />
              </div>
            )}
          </div>

          <div className="mt-10">
            {isLoading ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <ProductSkeleton key={index} />
                ))}
              </div>
            ) : products?.success === false ? (
              <div className="error-panel">
                We couldn&apos;t load the courses right now. Please refresh the
                page to try again.
              </div>
            ) : productList.length === 0 ? (
              <div className="surface-panel p-12 text-center">
                <GraduationCap className="mx-auto size-10 text-muted-foreground" />
                <h3 className="mt-4 text-xl font-bold">
                  New courses are on the way
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                  We&apos;re preparing fresh learning paths. Create an account
                  to be ready when they launch.
                </p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="surface-panel p-10 text-center text-sm text-muted-foreground">
                No courses match &ldquo;{query}&rdquo;.
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((product) => (
                  <ProductCard key={product.id} {...product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="scroll-mt-20 border-y border-border/60 bg-muted/40 py-16 sm:py-24"
      >
        <div className="layout-container">
          <div className="mx-auto max-w-2xl text-center">
            <span className="section-eyebrow">
              <Award className="size-4" />
              Why {appName}
            </span>
            <h2 className="section-title mt-3">
              Everything you need to learn effectively
            </h2>
            <p className="section-lead mx-auto">
              A focused learning experience designed to help you finish what you
              start.
            </p>
          </div>

          <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-border/70 bg-border/70 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, body }) => (
              <div key={title} className="bg-card p-7 transition-colors hover:bg-card/60">
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-5 text-base font-bold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-20 py-16 sm:py-24">
        <div className="layout-container">
          <div className="mx-auto max-w-2xl text-center">
            <span className="section-eyebrow">
              <BadgeCheck className="size-4" />
              How it works
            </span>
            <h2 className="section-title mt-3">Start learning in minutes</h2>
          </div>
          <ol className="relative mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
            <div
              aria-hidden="true"
              className="absolute left-[16.66%] right-[16.66%] top-6 hidden h-px bg-gradient-to-r from-transparent via-border to-transparent md:block"
            />
            {steps.map((step, i) => (
              <li key={step.title} className="relative text-center">
                <span className="relative mx-auto flex size-12 items-center justify-center rounded-full border-4 border-background bg-primary text-base font-bold text-primary-foreground shadow-lg shadow-primary/25">
                  {i + 1}
                </span>
                <h3 className="mt-5 text-lg font-bold">{step.title}</h3>
                <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-muted-foreground">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        className="scroll-mt-20 border-t border-border/60 bg-muted/40 py-16 sm:py-24"
      >
        <div className="layout-container grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
          <div>
            <span className="section-eyebrow">FAQ</span>
            <h2 className="section-title mt-3">Frequently asked questions</h2>
            <p className="section-lead">
              Everything you need to know before you enroll.
            </p>
          </div>
          <Accordion type="single" collapsible className="surface-panel px-6">
            {faqs.map((faq) => (
              <AccordionItem
                key={faq.q}
                value={faq.q}
                className="border-border/70 last:border-b-0"
              >
                <AccordionTrigger className="py-5 text-base font-semibold hover:no-underline">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="pb-5 text-sm leading-6 text-muted-foreground">
                  {faq.a}
                  {faq.link && (
                    <>
                      {" "}
                      <Link
                        href={faq.link.href}
                        className="font-semibold text-primary hover:underline"
                      >
                        {faq.link.label}
                      </Link>
                    </>
                  )}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 sm:py-24">
        <div className="layout-container">
          <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-14 text-center text-ink-foreground shadow-2xl shadow-ink/20 sm:px-12 sm:py-20">
            <div className="bg-grid pointer-events-none absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
            <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[40rem] -translate-x-1/2 rounded-full bg-primary/40 blur-3xl" />
            <div className="relative mx-auto max-w-2xl">
              <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Ready to start learning?
              </h2>
              <p className="mt-4 text-lg text-ink-foreground/75">
                Pick a course today and get instant, lifetime access.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Button size="lg" className="h-12 px-6 text-base" asChild>
                  <a href="#courses">
                    Browse courses
                    <ArrowRight />
                  </a>
                </Button>
                {!session && (
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-12 border-white/20 bg-white/5 px-6 text-base text-white hover:border-white/40 hover:bg-white/10 hover:text-white"
                    asChild
                  >
                    <Link href="/sign-in">Sign in</Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

const HeroVisual = ({
  product,
  isLoading,
}: {
  product?: HomeProduct;
  isLoading: boolean;
}) => {
  return (
    <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
      <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-tr from-primary/20 via-transparent to-highlight/20 blur-2xl" />

      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-2xl shadow-ink/10">
        <div className="relative aspect-[16/10] bg-muted">
          {isLoading ? (
            <div className="skeleton-shimmer absolute inset-0" />
          ) : product ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              priority
              sizes="(min-width: 1024px) 560px, 100vw"
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/15 to-highlight/15">
              <GraduationCap className="size-16 text-primary/60" />
            </div>
          )}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-white/90 dark:bg-card/90 text-primary shadow-xl backdrop-blur">
              <PlayCircle className="size-8" />
            </span>
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 p-5">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Featured course
            </p>
            {isLoading ? (
              <div className="skeleton-shimmer mt-2 h-5 w-48 rounded" />
            ) : (
              <p className="mt-1 truncate text-base font-bold">
                {product?.name ?? "Your next skill starts here"}
              </p>
            )}
          </div>
          {product && (
            <Button size="sm" asChild className="shrink-0">
              <Link href={`/products/${product.id}`}>
                {formatPrice(product.priceInDollar)}
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="absolute -left-4 top-8 hidden items-center gap-3 rounded-xl border border-border/70 bg-card/95 px-4 py-3 shadow-xl backdrop-blur sm:flex lg:-left-10">
        <span className="flex size-9 items-center justify-center rounded-lg bg-success/10 text-success">
          <CheckCircle2 className="size-5" />
        </span>
        <div>
          <p className="text-sm font-bold">Progress saved</p>
          <p className="text-xs text-muted-foreground">Pick up where you left off</p>
        </div>
      </div>

      <div className="absolute -right-4 bottom-28 hidden items-center gap-3 rounded-xl border border-border/70 bg-card/95 px-4 py-3 shadow-xl backdrop-blur sm:flex lg:-right-8">
        <span className="flex size-9 items-center justify-center rounded-lg bg-highlight/15 text-highlight-foreground">
          <Smartphone className="size-5" />
        </span>
        <div>
          <p className="text-sm font-bold">Learn anywhere</p>
          <p className="text-xs text-muted-foreground">Desktop, tablet & mobile</p>
        </div>
      </div>

      <div className="absolute -bottom-6 left-6 hidden items-center gap-2 rounded-full border border-border/70 bg-card/95 px-3 py-1.5 text-xs font-semibold shadow-lg backdrop-blur md:flex">
        <CreditCard className="size-3.5 text-primary" />
        Secure Stripe checkout
      </div>
    </div>
  );
};

export default HomePage;
