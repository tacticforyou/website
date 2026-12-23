import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { VFile } from "vfile";
import { matter } from "vfile-matter";
import { z } from "zod";
import type { ServiceKey } from "../../services";
import type { Locale } from "../../i18n/locales";
import type { Project, ProjectRepository } from "../types";

const projectSlug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
  message: "Use lowercase letters and numbers separated by single hyphens.",
});
const requiredText = z.string().trim().min(1);
const projectImage = z.strictObject({
  src: z
    .string()
    .regex(/^\/images\/projects\/[a-z0-9-]+\.(?:avif|jpe?g|png|webp)$/, {
      message: "Use a local raster image under /images/projects/.",
    }),
  alt: requiredText,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});
const projectFrontMatter = z.strictObject({
  title: requiredText,
  heading: z
    .strictObject({ name: requiredText, type: requiredText })
    .optional(),
  slug: projectSlug,
  description: requiredText,
  status: z.enum(["draft", "published"]),
  coverImage: projectImage,
  gallery: z.array(projectImage).optional(),
  caseStudy: z
    .strictObject({
      challenge: requiredText,
      approach: requiredText,
      result: requiredText,
      testimonial: z
        .strictObject({ name: requiredText, quote: requiredText })
        .optional(),
    })
    .optional(),
});

function isMissingFile(error: unknown) {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
}

export function createMarkdownProjectRepository(
  root: string,
  locales: readonly Locale[],
  projectServices: (slug: string, locale: Locale) => ServiceKey[] | null,
): ProjectRepository {
  function directory(locale: Locale) {
    return locale === "fa" ? root : join(root, locale);
  }

  async function readProject(
    filename: string,
    locale: Locale,
  ): Promise<Project | null> {
    const path = join(directory(locale), filename);
    let source: string;
    try {
      source = await readFile(path, "utf8");
    } catch (error) {
      if (isMissingFile(error)) return null;
      throw error;
    }

    const file = new VFile({ path, value: source });
    try {
      matter(file, { strip: true });
    } catch (cause) {
      throw new Error(`Invalid YAML in ${path}`, { cause });
    }
    const frontMatter = projectFrontMatter.safeParse(file.data.matter);
    if (!frontMatter.success) {
      throw new Error(
        `Invalid front matter in ${path}\n${z.prettifyError(frontMatter.error)}`,
      );
    }
    const { status, ...project } = frontMatter.data;
    if (`${project.slug}.md` !== filename) {
      throw new Error(`The slug must match the filename in ${path}`);
    }
    if (status !== "published") return null;
    const services = projectServices(project.slug, locale);
    if (!services) return null;
    return {
      ...project,
      services,
      body: { format: "markdown", value: file.toString().trim() },
    };
  }

  async function getProjectBySlug(slug: string, locale: Locale) {
    if (!projectSlug.safeParse(slug).success) return null;
    return readProject(`${slug}.md`, locale);
  }

  return {
    getProjectBySlug,
    async getPublishedProjects(locale) {
      let entries;
      try {
        entries = await readdir(directory(locale), { withFileTypes: true });
      } catch (error) {
        if (isMissingFile(error)) return [];
        throw error;
      }
      const filenames = entries
        .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
        .map((entry) => entry.name)
        .sort();
      const projects = await Promise.all(
        filenames.map((filename) => readProject(filename, locale)),
      );
      return projects.filter((project) => project !== null);
    },
    async getPublishedProjectLocales(slug) {
      const projects = await Promise.all(
        locales.map((locale) => getProjectBySlug(slug, locale)),
      );
      return locales.filter((_, index) => projects[index] !== null);
    },
  };
}
