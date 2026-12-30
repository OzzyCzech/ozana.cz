import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const month = z.string().regex(/^\d{4}-\d{2}$/);

/** Work experience for the resume: src/content/jobs/<lang>/<job>.md, the same files in both languages. */
const jobs = defineCollection({
	loader: glob({base: "./src/content/jobs", pattern: "{cs,en}/*.md"}),
	schema: z.object({
		title: z.string(),
		company: z.string().optional(),
		url: z.url().optional(),
		start: month,
		/** Finished jobs are listed together under "Earlier roles". */
		end: month.optional(),
	}),
});

export const collections = {jobs};
