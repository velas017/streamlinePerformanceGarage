import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { ContactForm } from "@/components/sections/ContactForm";
import { FaqSection } from "@/components/sections/FaqSection";
import { Hero } from "@/components/sections/Hero";
import { LocationCard } from "@/components/sections/LocationCard";
import { Button } from "@/components/ui/Button";
import { Section } from "@/components/ui/Section";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { generalFaqs } from "@/content/faqs";
import { images } from "@/content/images";
import { leadReplyWindow } from "@/lib/leads";
import { buildMetadata } from "@/lib/seo";
import { primaryLocation, siteConfig } from "@/lib/site-config";
import { formatPhone, telHref } from "@/lib/utils";

export const metadata: Metadata = buildMetadata({
  title: "Book Now or Contact Us",
  description:
    "Book an appointment at Streamline Performance Garage in Concord, NC: alignments, tuning, repairs or maintenance for your Subaru, Honda, Nissan or Toyota.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: "Contact", href: "/contact" }]} />
      <Hero
        eyebrow="Contact & booking"
        title="Book your next appointment"
        lead={`Tell us what you drive and what you need. We confirm most requests ${leadReplyWindow}, and you can always call the shop directly.`}
        image={images.contactHero}
        actions={
          <>
            <Button
              href={telHref(primaryLocation.phone)}
              size="lg"
              icon="phone"
              iconPosition="start"
            >
              Call {formatPhone(primaryLocation.phone)}
            </Button>
            <Button
              href={primaryLocation.mapsUrl}
              variant="secondary"
              size="lg"
              icon="map-pin"
              iconPosition="start"
              target="_blank"
              rel="noopener noreferrer"
            >
              Get directions
              <span className="sr-only"> (opens in a new tab)</span>
            </Button>
          </>
        }
      />
      <Section id="booking" labelledBy="booking-heading">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <SectionHeader
              id="booking-heading"
              eyebrow="Request an appointment"
              title="Send us the details"
              className="mb-8"
            />
            <ContactForm />
          </div>
          <div className="flex flex-col gap-6">
            {siteConfig.locations.map((location) => (
              <LocationCard key={location.id} location={location} headingLevel="h3" />
            ))}
          </div>
        </div>
      </Section>
      <FaqSection faqs={generalFaqs} />
    </>
  );
}
