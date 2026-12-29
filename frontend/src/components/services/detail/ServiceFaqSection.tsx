import { ChevronDownIcon } from "@/components/Icons";
import { Reveal } from "@/components/Reveal";
import type { ServiceFaqItem } from "@/types/content";

interface ServiceFaqSectionProps {
  faqs: ServiceFaqItem[];
}

export function ServiceFaqSection({ faqs }: ServiceFaqSectionProps) {
  if (faqs.length === 0) return null;

  return (
    <section className="bg-soft-background py-20 border-b border-outline-variant overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <Reveal variant="fade-right" duration={750} className="lg:col-span-4">
          <div className="flex flex-col gap-3 text-left">
            <span className="font-label text-label-md text-primary uppercase tracking-wide">
              FAQs
            </span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-navy">
              Common Questions
            </h2>
            <p className="font-body text-body-md text-body-text">
              Key technical and regulatory questions from developers and project
              lenders.
            </p>
          </div>
        </Reveal>

        <Reveal variant="fade-left" delay={120} duration={750} className="lg:col-span-8">
          <div className="divide-y divide-outline-variant border-y border-outline-variant bg-background rounded-sm px-6">
            {faqs.map((faq, index) => (
              <details key={faq.question} className="py-5 group" open={index === 0}>
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                  <span className="font-title text-title-md text-navy group-hover:text-primary transition-colors duration-200">
                    {faq.question}
                  </span>
                  <ChevronDownIcon className="w-5 h-5 text-primary transition-transform duration-300 ease-out group-open:rotate-180 shrink-0" />
                </summary>
                <p className="font-body text-body-md text-body-text pt-3 pr-8">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
