import { getPublicBusinessInfo } from "@/lib/publicBusiness";
import { Lock, Mail, MapPin } from "lucide-react";
import Link from "next/link";

type FooterLink = { href: string; label: string };

const FooterAnchor = ({ href, label }: FooterLink) => {
  const className = "text-sm text-muted-foreground transition-colors hover:text-primary";
  if (/^https?:\/\//.test(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {label}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {label}
    </Link>
  );
};

export default async function AppFooter() {
  const info = await getPublicBusinessInfo();
  const year = new Date().getFullYear();

  const columns: { title: string; links: FooterLink[] }[] = [
    {
      title: "Learn",
      links: [
        { href: "/#courses", label: "All courses" },
        { href: "/#features", label: "Why us" },
        { href: "/#how-it-works", label: "How it works" },
        { href: "/#faq", label: "FAQ" },
      ],
    },
    {
      title: "Account",
      links: [
        { href: "/sign-in", label: "Sign in" },
        { href: "/sign-up", label: "Create account" },
        { href: "/courses", label: "My courses" },
        { href: "/purchases", label: "Purchase history" },
      ],
    },
    {
      title: "Legal",
      links: [
        { href: info.policyUrls.terms, label: "Terms of Service" },
        { href: info.policyUrls.privacy, label: "Privacy Policy" },
        { href: info.policyUrls.refunds, label: "Refund Policy" },
        { href: info.policyUrls.cookies, label: "Cookie Policy" },
      ],
    },
  ];

  return (
    <footer className="mt-auto border-t border-border/60 bg-card">
      <div className="layout-container grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))] lg:gap-12">
        <div className="max-w-sm sm:col-span-2 lg:col-span-1">
          <Link href="/" className="flex w-fit items-center gap-2.5 text-lg font-bold">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-sm text-white shadow-md shadow-primary/25">
              {info.appName.charAt(0)}
            </span>
            {info.appName}
          </Link>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Expert-led online courses to help you build practical skills, at
            your own pace.
          </p>
          {(info.supportEmail || info.address) && (
            <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
              {info.supportEmail && (
                <li>
                  <a
                    href={`mailto:${info.supportEmail}`}
                    className="inline-flex items-center gap-2 hover:text-primary"
                  >
                    <Mail className="size-4 text-primary" />
                    {info.supportEmail}
                  </a>
                </li>
              )}
              {info.address && (
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span>{info.address}</span>
                </li>
              )}
            </ul>
          )}
        </div>

        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h3 className="text-sm font-semibold text-foreground">{col.title}</h3>
            <ul className="mt-4 space-y-3">
              {col.links.map((link) => (
                <li key={link.label}>
                  <FooterAnchor {...link} />
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-border/60">
        <div className="layout-container flex flex-col gap-3 py-6 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {info.legalName}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <FooterAnchor href={info.policyUrls.terms} label="Terms" />
            <FooterAnchor href={info.policyUrls.privacy} label="Privacy" />
            <FooterAnchor href={info.policyUrls.cookies} label="Cookies" />
            <span className="inline-flex items-center gap-1.5">
              <Lock className="size-3.5" />
              Payments secured by Stripe
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
