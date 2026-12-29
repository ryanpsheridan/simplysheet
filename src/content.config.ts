import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const articles = defineCollection({
	loader: glob({ base: './src/content/articles', pattern: '**/*.{md,mdx}' }),
	schema: z.object({
		title: z.string(),
		description: z.string(),
		pubDate: z.coerce.date(),
		updatedDate: z.coerce.date().optional(),
		image: z.string().optional(),
		cardImage: z.string().optional(),
		featuredImage: z.string().optional(),
		tags: z.array(z.string()).default([]),
		// Template ids for the two product cards at the end of the article (the
		// first also fills the sidebar). Omit to use the tag mapping.
		products: z.array(reference('templates')).length(2).optional(),
		faq: z.array(z.object({
			question: z.string(),
			answer: z.string(),
		})).optional(),
		relatedProduct: z.object({
			name: z.string(),
			url: z.string().url(),
		}).optional(),
	}),
});

const templates = defineCollection({
	loader: glob({ base: './src/content/templates', pattern: '**/*.{md,mdx}' }),
	schema: z.object({
		title: z.string(),
		description: z.string(),
		metaTitle: z.string().optional(),
		metaDescription: z.string().optional(),
		intro: z.string().optional(),
		badge: z.string().optional(),
		sku: z.string(),
		price: z.number(),
		platforms: z.array(z.string()).default(['google-sheets', 'excel']),
		darkListing: z.string().url(),
		lightListing: z.string().url(),
		heroImage: z.string(),
		lightImage: z.string().optional(),
		midImage: z.string().optional(),
		midImageLight: z.string().optional(),
		features: z.array(z.string()).default([]),
		howItWorks: z.array(z.object({
			heading: z.string(),
			body: z.string(),
			image: z.string().optional(),
			imageAlt: z.string().optional(),
			// A drawn picture of the sheet (SheetMedia): `media` is its file name
			// under /images/sheets/<template id>/, described by `imageAlt`.
			media: z.string().optional(),
			mediaLoop: z.boolean().default(false),
			// Half width: two of these in a row sit side by side as cards.
			mediaHalf: z.boolean().default(false),
			mediaSingle: z.boolean().default(false),
		})).default([]),
		relatedArticles: z.array(z.string()).default([]),
		// Template ids for "More spreadsheets". Omit for the first three by order.
		relatedTemplates: z.array(reference('templates')).length(3).optional(),
		tags: z.array(z.string()).default([]),
		order: z.number().default(99),
		bundles: z.array(z.object({
			name: z.string(),
			darkUrl: z.string().url(),
			lightUrl: z.string().url(),
			image: z.string().optional(),
		})).optional(),
		faq: z.array(z.object({
			question: z.string(),
			answer: z.string(),
		})).optional(),
		reviews: z.array(z.object({
			name: z.string(),
			text: z.string(),
			date: z.string().optional(),
		})).optional(),
	}),
});

export const collections = { articles, templates };
