import { ShieldCheck } from "lucide-react";

export const metadata = {
  title: "Privacy Policy",
  description: "How EcoSync collects, uses and protects your personal information.",
};

const sections = [
  {
    title: "Information we collect",
    body: "We collect the details you provide when you create an account, such as your name, email address, phone number and password, along with information about your pickup requests, payments and account activity.",
  },
  {
    title: "How we use your information",
    body: "Your information is used to operate your account, schedule and manage waste pickups, calculate charges, process payments, send service notifications and improve the platform.",
  },
  {
    title: "Sharing with operators",
    body: "Operators can only see the information required to review, collect and complete assigned pickup requests. Administrators manage accounts and platform activity under strict role-based access.",
  },
  {
    title: "Data security",
    body: "We apply reasonable technical and organisational measures to protect your information, including role-based access controls and secure authentication. No method of transmission or storage is completely secure, so please keep your password private.",
  },
  {
    title: "Your choices",
    body: "You can review and update your profile information from your account, and contact us if you would like to ask about your data or request an update.",
  },
  {
    title: "Contact us",
    body: "If you have questions about this Privacy Policy, email support@ecosync.com and our team will respond as soon as possible.",
  },
];

export default function PrivacyPage() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-primary uppercase">
          <ShieldCheck className="size-3.5" />
          Legal
        </span>
        <h1 className="font-heading mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
          Privacy Policy
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          This policy explains what information EcoSync collects, why we collect
          it and how we keep it safe.
        </p>

        <div className="mt-10 space-y-8">
          {sections.map((section) => (
            <div key={section.title}>
              <h2 className="font-heading text-xl font-bold tracking-tight">
                {section.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {section.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
