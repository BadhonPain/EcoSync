import { FileText } from "lucide-react";

export const metadata = {
  title: "Terms & Conditions",
  description: "The terms that apply when you use the EcoSync platform.",
};

const sections = [
  {
    title: "Using EcoSync",
    body: "You must provide accurate account information and keep your login details secure. You are responsible for activity carried out through your account and for using the platform only for lawful waste collection and recycling purposes.",
  },
  {
    title: "Pickup requests",
    body: "Submitting a request does not guarantee collection until an operator approves and schedules it. Please make sure waste is correctly sorted, accessible and matches the category you selected.",
  },
  {
    title: "Prohibited items",
    body: "Do not place hazardous, explosive, medical or otherwise restricted materials in a general pickup. E-waste should be booked under its dedicated category. Operators may refuse unsafe or misrepresented waste.",
  },
  {
    title: "Pricing and payments",
    body: "Fees are calculated using the actual weight recorded at collection and the price per kilogram shown for the selected category. Payments made through the platform are recorded against your request.",
  },
  {
    title: "Account suspension",
    body: "We may suspend or deactivate accounts that breach these terms, provide false information, misuse the platform or put operators and other users at risk.",
  },
  {
    title: "Contact us",
    body: "If you have questions about these Terms & Conditions, email support@ecosync.com.",
  },
];

export default function TermsPage() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.16em] text-primary uppercase">
          <FileText className="size-3.5" />
          Legal
        </span>
        <h1 className="font-heading mt-5 text-4xl font-bold tracking-tight sm:text-5xl">
          Terms & Conditions
        </h1>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">
          These terms govern your use of the EcoSync waste collection and
          recycling platform.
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
