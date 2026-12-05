import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { toJsonLd } from "@/lib/json-ld";
import { PROFESSIONAL_SIGNUP_ENABLED } from "@/lib/site-config";

/**
 * Homepage FAQ — answers only what's actually true of the product today
 * (no payments in-app, 4 free contacts a day, call-based verification).
 * Also emits FAQPage JSON-LD so the answers can show in Google results.
 */
export const HOME_FAQS = [
  {
    q: "Is Hathodi free for customers?",
    a: "Yes. Browsing and searching is free, and you can unlock the phone numbers of up to 4 new professionals every day at no cost.",
  },
  {
    q: "How are professionals verified?",
    a: "A member of our team speaks to every professional on a video or audio call before their profile goes live. On video calls a government ID (Aadhaar, Voter ID or Driving Licence) is checked on camera; on audio calls their name and address are confirmed.",
  },
  {
    q: "How do I contact a professional?",
    a: "Open their profile and tap Call Now or WhatsApp. The first time, we'll verify your mobile number with a one-time OTP, then show you their number so you can talk to them directly.",
  },
  {
    q: "Why do I need to verify my number with an OTP?",
    a: "It keeps professionals' phone numbers away from spam bots and fake enquiries, so they get calls only from real customers.",
  },
  {
    q: "How do I pay the professional?",
    a: "You agree on the work and price directly with the professional and pay them directly. Hathodi doesn't take payments in between.",
  },
  {
    q: "Which cities do you cover?",
    a: "We're adding verified professionals city by city. Use Browse Cities to see every city where professionals are available right now.",
  },
  {
    q: "I'm a skilled worker. How can I join?",
    a: PROFESSIONAL_SIGNUP_ENABLED
      ? "Tap \"Join as Professional\", sign up with your mobile number, and add your work, prices and areas. Our team will call you to verify your details before your profile goes live. The app is available in Hindi too."
      : "Registration is by invitation for now. Contact the Hathodi team: we add your details, call you to verify them, and then your profile goes live. You can then sign in with your mobile number and manage your profile — the app is available in Hindi too.",
  },
];

export function HomeFaq() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQS.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }} />
      <Accordion type="single" collapsible defaultValue="faq-0" className="divide-y rounded-2xl border bg-card px-5">
        {HOME_FAQS.map(({ q, a }, index) => (
          <AccordionItem key={q} value={`faq-${index}`} className="border-0">
            <AccordionTrigger className="py-5 text-left text-base font-semibold text-ink hover:no-underline">
              {q}
            </AccordionTrigger>
            <AccordionContent className="pb-5 text-muted-foreground">{a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </>
  );
}
