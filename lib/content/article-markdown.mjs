import { VFile } from "vfile";
import { matter } from "vfile-matter";
import { z } from "zod";

export const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const text = z.string().trim().min(1);
const frontMatterSchema = z
  .strictObject({
    slug: slugSchema,
    title: text,
    description: text,
    category: text,
    services: z.array(z.enum(["web", "brand", "ai", "content"])).optional(),
    coverImage: z
      .strictObject({
        src: z.string().regex(/^\/images\/blog\/[a-z0-9-]+\.webp$/),
        alt: text,
        width: z.number().int().positive(),
        height: z.number().int().positive(),
      })
      .optional(),
    sites: z
      .array(z.enum(["fa", "en"]))
      .min(1)
      .refine(
        (sites) => new Set(sites).size === sites.length,
        "Repeated publication site",
      ),
    status: z.enum(["draft", "published"]),
    publishedAt: z.iso.date(),
    updatedAt: z.iso.date().optional(),
  })
  .refine(
    ({ publishedAt, updatedAt }) => !updatedAt || updatedAt >= publishedAt,
    {
      message: "updatedAt must not precede publishedAt.",
    },
  );

/** Parse the same blog format for the public repository and local file picker.
 * @param {string} source
 * @param {string} path
 */
export function parseArticleMarkdown(source, path) {
  const file = new VFile(source);
  try {
    matter(file, { strip: true });
  } catch (cause) {
    throw new Error(`Invalid YAML in ${path}`, { cause });
  }
  const result = frontMatterSchema.safeParse(file.data.matter);
  if (!result.success) {
    throw new Error(
      `Invalid article front matter in ${path}\n${z.prettifyError(result.error)}`,
    );
  }

  return { ...result.data, markdown: file.toString().trim() };
}
