import type { PublicBusinessInfo } from "@/lib/publicBusiness";

/**
 * Legal policy content.
 *
 * These texts are a general starting point, not legal advice. Have them
 * reviewed for your jurisdiction before relying on them. When you change a
 * policy materially, update its `lastUpdated` date.
 */

export type PolicySlug = "terms" | "privacy" | "refunds" | "cookies";

type Block = string | { list: string[] };

export type PolicySection = {
  id: string;
  heading: string;
  blocks: Block[];
};

export type Policy = {
  slug: PolicySlug;
  title: string;
  navLabel: string;
  summary: string;
  lastUpdated: string; // ISO date
  sections: PolicySection[];
};

export const policyOrder: PolicySlug[] = ["terms", "privacy", "refunds", "cookies"];

export function getPolicy(
  slug: string,
  info: PublicBusinessInfo,
): Policy | null {
  const name = info.appName;
  const legal = info.legalName;
  const contact = info.supportEmail
    ? `our support team at ${info.supportEmail}`
    : "our support team";

  const policies: Record<PolicySlug, Policy> = {
    terms: {
      slug: "terms",
      title: "Terms of Service",
      navLabel: "Terms of Service",
      summary: `These terms govern your use of ${name}, including creating an account, buying courses and using course content. By using the platform you agree to them.`,
      lastUpdated: "2026-06-20",
      sections: [
        {
          id: "about",
          heading: "About these terms",
          blocks: [
            `${legal === name ? `${name} ("we", "us") provides this platform.` : `${name} is operated by ${legal} ("we", "us").`} These Terms of Service form an agreement between you and us. If you do not agree with them, please do not use the platform.`,
          ],
        },
        {
          id: "accounts",
          heading: "Your account",
          blocks: [
            "To buy and take courses you need an account. You agree to:",
            {
              list: [
                "provide accurate, current information and keep it up to date",
                "keep your password confidential and secure",
                "tell us promptly if you suspect unauthorised access to your account",
                "use the platform only in line with applicable laws",
              ],
            },
            "You are responsible for activity that happens under your account.",
          ],
        },
        {
          id: "purchases",
          heading: "Purchases and access",
          blocks: [
            "Prices are shown on each course page and confirmed at checkout. Payments are processed securely by our payment provider, Stripe. Promotional codes are subject to the conditions shown when they are offered.",
            "A completed payment grants you access to the courses included in the product you purchased. Course access is personal to you and may not be resold, transferred or shared.",
            "Access may be withdrawn after a refund, a chargeback, deletion of your account, or a material breach of these terms.",
          ],
        },
        {
          id: "content",
          heading: "Course content and intellectual property",
          blocks: [
            "Course materials, including videos, text, quizzes and downloads, are owned by us or our licensors and are protected by intellectual-property laws.",
            "You may use course materials for your own personal learning. You may not copy, redistribute, publicly share, record, resell or commercially exploit them without our written permission.",
          ],
        },
        {
          id: "acceptable-use",
          heading: "Acceptable use",
          blocks: [
            "When using the platform you agree not to:",
            {
              list: [
                "share your login or give others access to your courses",
                "download, scrape or record content using unauthorised tools",
                "attempt to interfere with the security or operation of the platform",
                "use the platform for anything unlawful, fraudulent or harmful",
              ],
            },
          ],
        },
        {
          id: "availability",
          heading: "Availability and changes",
          blocks: [
            "We may improve, update, replace or discontinue features and content. We use reasonable care to keep paid learning content available and will communicate material changes.",
            "We aim to keep the platform running smoothly but cannot guarantee it will always be uninterrupted or error-free.",
          ],
        },
        {
          id: "liability",
          heading: "Disclaimers and liability",
          blocks: [
            "Courses are provided for educational purposes. We do not guarantee any particular result, qualification or career outcome from taking a course.",
            "To the extent permitted by law, we are not liable for indirect or consequential losses arising from your use of the platform. Nothing in these terms limits any rights you have under consumer-protection law that cannot be excluded.",
          ],
        },
        {
          id: "termination",
          heading: "Suspension and termination",
          blocks: [
            "You can stop using the platform and delete your account at any time from your profile. We may suspend or close accounts that breach these terms, after notice where reasonable.",
          ],
        },
        {
          id: "changes",
          heading: "Changes to these terms",
          blocks: [
            "We may update these terms from time to time. When we make material changes we will update the date at the top of this page and, where appropriate, notify you. Continuing to use the platform after changes take effect means you accept the updated terms.",
          ],
        },
      ],
    },

    privacy: {
      slug: "privacy",
      title: "Privacy Policy",
      navLabel: "Privacy Policy",
      summary: `This policy explains what personal data ${name} collects, how we use it, who we share it with and the choices you have.`,
      lastUpdated: "2026-06-20",
      sections: [
        {
          id: "who-we-are",
          heading: "Who we are",
          blocks: [
            legal === name
              ? `${name} is responsible for the personal data described in this policy.`
              : `${legal} operates ${name} and is responsible for the personal data described in this policy.`,
          ],
        },
        {
          id: "data-we-collect",
          heading: "Data we collect",
          blocks: [
            "Depending on how you use the platform, we collect:",
            {
              list: [
                "Account details: your name, email address, password (stored securely hashed) and profile information such as a photo",
                "Purchase records: products bought, amounts, dates and payment status. Card details are handled by Stripe and never stored by us",
                "Learning activity: course access, lesson progress, quiz answers and results, notes and bookmarks",
                "Technical data: device and browser information, service logs and approximate location derived from your connection",
                "Communications: messages you send us and emails we send you, such as verification codes and receipts",
              ],
            },
          ],
        },
        {
          id: "how-we-use",
          heading: "How we use your data",
          blocks: [
            "We use personal data to:",
            {
              list: [
                "provide your courses and track your progress",
                "process payments and issue receipts",
                "secure accounts and prevent fraud or misuse",
                "send transactional messages such as verification codes and purchase confirmations",
                "provide support when you contact us",
                "understand and improve how the platform performs",
                "meet our legal, tax and accounting obligations",
              ],
            },
          ],
        },
        {
          id: "sharing",
          heading: "Who we share data with",
          blocks: [
            "We do not sell your personal data. We share limited data with service providers who process it on our behalf, including our payment processor (Stripe), email delivery, media hosting and infrastructure providers. They may only use it to provide their services to us.",
            "We may also disclose data where required by law or to protect our rights, users or the public.",
          ],
        },
        {
          id: "retention",
          heading: "How long we keep data",
          blocks: [
            "We keep personal data only for as long as needed for the purposes described here. Business and transaction records are retained where legally required for accounting, tax or fraud-prevention purposes.",
          ],
        },
        {
          id: "security",
          heading: "Security",
          blocks: [
            "We use technical and organisational measures to protect your data, including encrypted connections and hashed passwords. No online service can be completely secure, so please use a strong, unique password.",
          ],
        },
        {
          id: "your-choices",
          heading: "Your rights and choices",
          blocks: [
            "You can view and update your profile at any time. You can also export or delete your account from your profile settings.",
            "Some anonymised transaction records may remain after deletion where accounting, fraud-prevention or legal obligations require them. Depending on where you live, you may have additional rights, such as to object to or restrict certain processing. To exercise them, contact us using the details below.",
          ],
        },
        {
          id: "cookies",
          heading: "Cookies",
          blocks: [
            "We use essential cookies and browser storage to keep you signed in and complete checkout. See our Cookie Policy for details.",
          ],
        },
        {
          id: "changes",
          heading: "Changes to this policy",
          blocks: [
            "We may update this policy from time to time. We will update the date at the top of this page and notify you of material changes where appropriate.",
          ],
        },
      ],
    },

    refunds: {
      slug: "refunds",
      title: "Refund Policy",
      navLabel: "Refund Policy",
      summary:
        "We want you to be happy with your purchase. Here is how refunds work, who is eligible and what to expect.",
      lastUpdated: "2026-06-20",
      sections: [
        {
          id: "eligibility",
          heading: "Eligibility",
          blocks: [
            "Unless a product states otherwise, you may request a refund within 30 days of purchase.",
            "Refunds may be refused where permitted by law, or in cases of abuse, fraud or substantial consumption of the course.",
          ],
        },
        {
          id: "how-to-request",
          heading: "How to request a refund",
          blocks: [
            `Contact ${contact} with the email address on your account and the purchase you would like refunded. You can find your purchases and receipts under Purchases in your account.`,
          ],
        },
        {
          id: "after-refund",
          heading: "What happens after a refund",
          blocks: [
            "Approved refunds are returned to your original payment method.",
            "Course access that came only from the refunded purchase is removed. Access you hold through another active purchase or a manual grant is not affected.",
          ],
        },
        {
          id: "timing",
          heading: "Timing",
          blocks: [
            "We submit approved refunds promptly. Your bank or card provider controls when the credit appears on your statement, which typically takes 5 to 10 business days.",
          ],
        },
        {
          id: "statutory-rights",
          heading: "Your statutory rights",
          blocks: [
            "This policy does not affect any rights you have under consumer-protection laws in your country.",
          ],
        },
      ],
    },

    cookies: {
      slug: "cookies",
      title: "Cookie Policy",
      navLabel: "Cookie Policy",
      summary: `This policy explains how ${name} uses cookies and similar browser storage, and how you can control them.`,
      lastUpdated: "2026-06-20",
      sections: [
        {
          id: "what-are-cookies",
          heading: "What are cookies?",
          blocks: [
            "Cookies are small text files stored by your browser. Similar technologies, such as local and session storage, let a website remember information between pages and visits.",
          ],
        },
        {
          id: "essential",
          heading: "Essential storage we use",
          blocks: [
            "We use essential cookies and browser storage to:",
            {
              list: [
                "keep you signed in and protect your account session",
                "remember necessary preferences",
                "complete checkout securely",
              ],
            },
            "The platform cannot function correctly without them, so they cannot be switched off in our systems.",
          ],
        },
        {
          id: "third-party",
          heading: "Third-party services",
          blocks: [
            "Our payment provider (Stripe) and embedded media providers (such as YouTube for course videos) may set their own essential or preference cookies when you use checkout or play hosted media. Their own cookie and privacy policies govern that data.",
          ],
        },
        {
          id: "managing",
          heading: "Managing cookies",
          blocks: [
            "You can view, remove or block cookies in your browser settings. Doing so may sign you out and stop checkout, saved preferences or embedded videos from working.",
          ],
        },
      ],
    },
  };

  return policies[slug as PolicySlug] ?? null;
}
