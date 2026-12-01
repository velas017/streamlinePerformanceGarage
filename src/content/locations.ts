import type { Faq, SeoFields } from "@/content/types";
import type { LocationId } from "@/lib/site-config";

export interface LocationContent {
  readonly headline: string;
  readonly intro: readonly string[];
  readonly neighborhoods: readonly string[];
  readonly directions: string;
  readonly faqs: readonly Faq[];
  readonly seo: SeoFields;
}

export const locationContent: Record<LocationId, LocationContent> = {
  concord: {
    headline: "Japanese Automotive Specialists in Concord, NC",
    intro: [
      "Streamline Performance Garage is an independent shop in Concord, North Carolina that works on Japanese cars and nothing else. Subaru, Honda, Nissan and Toyota are what you will find on the lifts. Alignments, suspension, brakes, wheels and tires, maintenance, diagnostics, engine and transmission work and dyno tuning all happen here.",
      "We are next to Charlotte Motor Speedway, minutes from I-85, which puts us within an easy drive of Kannapolis, Harrisburg, Huntersville and the whole north side of Charlotte. Enthusiasts drive in from across the metro because they want technicians who know their platform and a shop that explains its work.",
    ],
    neighborhoods: [
      "Downtown Concord",
      "Afton Village",
      "Concord Mills",
      "Kannapolis",
      "Harrisburg",
      "Mount Pleasant",
      "Midland",
      "Salisbury",
      "University City",
    ],
    /** TODO(owner): turn-by-turn wording for the Morehead Rd shop. */
    directions: "We are on Morehead Rd in Concord, beside Charlotte Motor Speedway.",
    faqs: [
      {
        question: "Do you have an alignment rack and a dyno on site?",
        answer:
          "Yes. Alignments are done on our Hunter Engineering laser alignment machine and tuning on our Mustang AWD dyno. Call ahead for dyno scheduling so we can plan the session.",
      },
      {
        question: "Can I wait at the shop?",
        answer:
          "Yes. There is seating and Wi-Fi in the lobby, and downtown Concord and Concord Mills are a short drive if you would rather grab lunch during a longer job.",
      },
      {
        question: "Do you take walk-ins?",
        answer:
          "We prioritize booked appointments so we can give every car proper time. Call or use the booking form and we will fit you in as soon as possible, often the same week.",
      },
    ],
    seo: {
      title: "Concord, NC Japanese Automotive Specialists",
      description:
        "Japanese automotive specialists in Concord, NC: alignments, suspension, brakes, maintenance, diagnostics and dyno tuning for Subaru, Nissan and Honda.",
      keywords: [
        "Japanese car repair Concord NC",
        "Subaru mechanic Concord NC",
        "alignment shop Concord NC",
        "dyno tuning Concord NC",
        "import performance shop Cabarrus County",
      ],
    },
  },
};
