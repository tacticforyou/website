import { VFile } from "vfile";
import { matter } from "vfile-matter";
import { z } from "zod";

import type { ServiceKey } from "../../services";

const text = z.string().trim().min(1);
const service = z.strictObject({ title: text, description: text });
const services = {
  web: service,
  brand: service,
  ai: service,
  content: service,
} satisfies Record<ServiceKey, typeof service>;
const unique = (values: string[]) => new Set(values).size === values.length;
const landing = z.strictObject({
  services: z.strictObject(services),
  faq: z
    .array(z.strictObject({ question: text, answer: text }))
    .min(1)
    .refine(
      (rows) => unique(rows.map((row) => row.question)),
      "Repeated question",
    ),
  testimonials: z
    .array(
      z.strictObject({
        name: text,
        role: text,
        quote: text,
        image: z.enum([
          "customer-magny.svg",
          "customer-feronex.svg",
          "customer-aura.svg",
          "customer-radian.svg",
        ]),
      }),
    )
    .min(1)
    .refine(
      (rows) => unique(rows.map((row) => row.name)),
      "Repeated testimonial",
    ),
  featured: z
    .array(
      z.strictObject({
        art: z.enum([
          "prevaisor",
          "doshi",
          "radian",
          "uninect",
          "north",
          "milan",
          "puressis",
        ]),
        name: text,
        alt: text,
        categories: z
          .array(z.strictObject(services).keyof())
          .min(1)
          .refine(unique),
      }),
    )
    .min(1)
    .refine(
      (rows) =>
        unique(rows.map((row) => row.art)) &&
        unique(rows.map((row) => row.name)),
      "Repeated featured project",
    ),
});

export function parseLanding(value: string) {
  const file = new VFile({ value });
  matter(file, { strip: true });
  if (String(file).trim())
    throw new Error("Keep landing data in front matter.");
  return landing.parse(file.data.matter);
}
