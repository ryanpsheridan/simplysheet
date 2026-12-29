export const SITE_TITLE = 'Simply Sheets';
export const SITE_DESCRIPTION = 'Budget spreadsheets for Google Sheets and Excel, free money calculators, and plain-language guides to budgeting, paying off debt, and saving.';

export const ALL_TAGS = [
	{ slug: 'expense-tracking', label: 'Expense Tracking' },
	{ slug: 'couples-budgeting', label: 'Couples Budgeting' },
	{ slug: 'debt-payoff', label: 'Debt Payoff' },
	{ slug: 'savings-goals', label: 'Savings Goals' },
	{ slug: 'irregular-income', label: 'Irregular Income' },
	{ slug: 'net-worth', label: 'Net Worth' },
	{ slug: 'budgeting-styles', label: 'Budgeting Styles' },
];

export const TAG_MAP: Record<string, string> = Object.fromEntries(
	ALL_TAGS.map((t) => [t.slug, t.label])
);

export const ARTICLES_PAGE_SIZE = 12;

// Template titles carry their platform suffix for search ("Budget Spreadsheet
// for Google Sheets & Excel"), which is noise on a card that already sits in a
// spreadsheets context. Every card and promo shortens it through this one
// function; it was copy-pasted as an inline regex in seven places before.
export function templateName(title: string): string {
	return title.replace(/ for (Google )?Sheets & Excel$/, '');
}

// Words at ~200 per minute, never less than one. Used for every "N min read".
export function readTime(body: string | undefined): number {
	const words = body?.split(/\s+/).filter(Boolean).length ?? 0;
	return Math.max(1, Math.ceil(words / 200));
}

export const ETSY_SHOP_URL = 'https://simplysheetdesign.etsy.com';
export const YOUTUBE_URL = 'https://www.youtube.com/@SimplySheetDesign';

// Every user-clickable Etsy link must use the simplysheetdesign.etsy.com
// domain (that's what earns the Share & Save fee credit — www.etsy.com links
// don't) and carry these UTM params so Etsy Shop Stats can separate site
// traffic from social links. UTMs don't affect the Share & Save credit.
export function withEtsyTracking(url: string): string {
	const tracked = new URL(url);
	tracked.searchParams.set('utm_source', 'simplysheetdesign.com');
	tracked.searchParams.set('utm_medium', 'referral');
	return tracked.toString();
}

// Builds the <title>, appending the site name only when the result still fits
// the ~60 characters Google renders before truncating.
//
// Every layout used to append " | Simply Sheets" unconditionally, which costs
// 16 characters. That is free on a short title and actively harmful on a long
// one: the suffix pushes the page's own keywords past the cutoff, so the
// result is an ellipsis where the brand was meant to be. Dropping it on the
// long ones loses little, since Google commonly appends the site name to the
// SERP entry itself regardless of what the tag says.
export const TITLE_MAX = 60;

export function pageTitle(title: string): string {
	const withBrand = `${title} | ${SITE_TITLE}`;
	return withBrand.length <= TITLE_MAX ? withBrand : title;
}

// The address the Privacy and Terms pages give for questions and privacy
// requests (access, deletion, and the like). Empty, they point people to the
// Etsy shop's messages instead. Set a real inbox here, ideally a dedicated
// one rather than a personal address.
export const CONTACT_EMAIL = 'simplysheetdesign@gmail.com';

// Shown as "Last updated" on /privacy/ and /terms/. Bump it whenever either
// page's substance changes.
export const LEGAL_UPDATED = new Date('2026-10-15');

// Each product's showcase colour, named after the fields in
// src/styles/tokens/components.css ([data-showcase="..."]): the soft colour
// behind its laptop mockup everywhere it appears, from the homepage carousel
// and its own page hero to every card and in-article promo. The same colours
// are on the product's Etsy images, video and PDFs, so change both together.
// A slug missing here falls back to the sunken surface.
export const PRODUCT_FIELDS: Record<string, string> = {
	'budget-spreadsheet': 'sage',
	'couples-budget-spreadsheet': 'lilac',
	'debt-payoff-tracker': 'clay',
	'savings-goals-tracker': 'ochre',
	'sinking-funds-tracker': 'ochre', // the same spreadsheet, on its own page
	'net-worth-tracker': 'blue',
	'credit-card-tracker': 'slate',
	'biweekly-paycheck-planner': 'apricot',
	'wedding-budget-tracker': 'rose',
	'travel-budget-tracker': 'lagoon',
	'yearly-budget-planner': 'lime',
	'50-30-20-budget-spreadsheet': 'orchid',
};
