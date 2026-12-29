# Site Architecture

## Tech stack

- **Astro** (`astro ^7.0.2`) — static site generation, no SSR adapter configured. Pages are plain `.astro` files; content lives in typed content collections.
- **`@astrojs/mdx`** — enables `.mdx` articles that import and embed interactive components (calculators, quizzes, `ProductPromo`). Plain `.md` is used for articles with no embedded component.
- **`@astrojs/sitemap`** — auto-generates `/sitemap-index.xml`, filtered to exclude `/style-guide`.
- **`@astrojs/rss`** — powers `src/pages/rss.xml.js`.
- **`sharp`** — image processing dependency (Astro's built-in image pipeline).
- **Vercel** — deployment target. `vercel.json` at the repo root sets response headers (CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`) applied to all routes; the site is built and served as static output.
- **TypeScript** — `tsconfig.json` present; content collections are schema-typed via `astro:content` + `zod` (`src/content.config.ts`).
- **No client framework** (no React/Vue/Svelte). Interactivity is hand-written vanilla JS via inline `<script>` / `<script is:inline>` blocks scoped per component.
- Google Analytics (GA4, `G-3CSDE2XWTG`) is loaded directly in `BaseHead.astro`.

## Folder structure

```
src/
  content/
    articles/       # article content, .md or .mdx, one file per slug
    templates/       # product data collection, one .md file per Etsy product
  content.config.ts  # zod schemas for the `articles` and `templates` collections
  components/        # BaseHead, plus the tools, Poll and ProductPromo, which MDX imports by path
    atoms/           # Button, IconButton, Icon, TextLink, Badge, Tag, Label, Input, Select,
                     # PillToggle, Divider, Logo, FormattedDate
    molecules/       # ArticleCard, ProductCard, ToolCard, ReviewCard, StepItem, FactRow, StatTile,
                     # SectionHead, Breadcrumbs, TagPills, FilterTabs, TopicFilterTabs, Pagination,
                     # PaycheckFrequencyNav, PinterestSave
    organisms/       # Header, Footer, PageHero, ShowcaseCarousel, ProductGrid, ArticleGrid, Faq,
                     # CtaBanner, Toc, ReadingProgress, TableScroll, CookieConsent
  layouts/
    BaseLayout.astro       # generic page shell (Header + slot + Footer), loads scripts/motion.ts
    ArticleLayout.astro    # article page shell: hero, TOC, related, FAQ, product row
    CalculatorLayout.astro # tool page shell: hero, TOC, calculator slot, content, FAQ, more tools
    TemplateLayout.astro   # product page shell: hero, features, reviews, bundles, FAQ
    HubLayout.astro        # topic hubs under /guides/
    LegalLayout.astro      # /privacy/ and /terms/
  scripts/
    motion.ts      # scroll reveal (IntersectionObserver), the only motion script
  pages/
    index.astro                 # homepage
    about.astro
    404.astro
    style-guide.astro           # internal design reference, excluded from sitemap
    rss.xml.js
    articles/
      index.astro       # article listing/index page
      [...slug].astro   # renders any article via ArticleLayout
    spreadsheets/       # public route: /spreadsheets/{slug}/ (renamed from /templates/)
      index.astro
      [...slug].astro   # renders any product via TemplateLayout
    tools/
      index.astro        # tools listing
      *-calculator.astro  # one standalone page per calculator
    quiz/
      budgeting-style.astro
  styles/
    global.css     # imports the rest, in this order
    fonts.css      # self-hosted Geist, Geist Mono and Aspekta @font-face rules
    tokens.css     # imports the three token tiers
    tokens/
      primitives.css  # raw values (palette, 4px spacing steps, radii, durations)
      semantic.css    # roles (text, surfaces, fields, type scale, spacing, shadows, motion)
      components.css  # per-component knobs, plus the [data-showcase] field rules
    base.css       # reset, element defaults, .prose, reveal keyframes
    atoms.css      # buttons, chips, links, form controls, the shared hit area
    molecules.css  # card anatomy, promos, action row
    organisms.css  # bands, grids, content blocks
    tools.css      # tool frame, tool vocabulary, product CTA: imported by each tool component, not global.css
  consts.ts      # SITE_TITLE, SITE_DESCRIPTION
public/
  images/        # article SVG art (card-v2-{slug}.svg) + product PNGs, favicons
```

## Component conventions

- Components are `.astro` single-file components: frontmatter script, markup, scoped `<style>` at the bottom. No shared component library beyond what's in `src/components/`.
- **Data-driven, not hand-authored HTML.** `ProductPromo.astro` is the only way any product card renders anywhere on the site — it looks up the product by slug from the `templates` collection via `getEntry`, so name/description/badge/image always match the canonical template page. Hand-typing product markup in an article is explicitly disallowed (see `CLAUDE.md`) because it previously caused broken images.
- **Layout components own their own JSON-LD and CSS**, rather than a separate SEO/schema helper — `ArticleLayout.astro` and `TemplateLayout.astro` each build their own `schema` object inline from `Astro.props` and the content collection data, and inject it via `<script type="application/ld+json" set:html={...}>`.
- **Atomic layers.** Atoms are single controls and marks; molecules combine them into one unit (a card, a section head, a pager); organisms are whole regions (header, hero, carousel, FAQ). Layouts in `src/layouts/` are the templates, and pages assemble them. A new page or section should need no new card, grid or section CSS of its own: add a variant to the shared piece instead. `/style-guide/` renders every layer live.
- **Small shared molecules**: `TagPills` (renders up to 2 tags from a `tagMap`), `Breadcrumbs` (crumb array, always prepends Home), and the `FormattedDate` atom.
- **Calculators follow one pattern** (`BudgetCalculator.astro` is the reference implementation): generate a unique per-instance id with `Math.random().toString(36).slice(2, 8-10)`, use `<script is:inline define:vars={{ id }}>` for client logic so multiple instances of the same calculator can coexist on one page, pill-button toggles for mode/category selection, and a `formatCurrency`/`formatInput` helper for live currency formatting. Every calculator exists both embedded in an article (imported into the `.mdx`) and as its own standalone page under `src/pages/tools/`.
- **Icon selection by heuristic**: `TemplateLayout.astro`'s `featureIcon()` maps a feature-string's keywords (e.g. "progress bar", "dashboard", "goal", "debt") to a hard-coded SVG path fragment, so `templates/*.md` files never need to specify icons manually.
- Conditional classes use Astro's `class:list`.

## Styling system

- Tokens come in three tiers under `src/styles/tokens/`. Primitives are raw values named for what they are (`--navy-900`, `--sand-200`, `--space-4`). Semantic tokens are roles (`--color-text`, `--color-bg-sunken`, `--color-action`, `--field-honey`, `--text-section`, `--space-section`, `--radius-card`, `--duration-base`). Component tokens are knobs per component (`--btn-*`, `--card-*`, `--input-*`, `--tool-*`, `--showcase-*`). Components read semantic and component tokens, never a primitive, and never hard-code a hex.
- Type is Geist for every word (`--font-sans`, `--font-heading`, `--font-body`) and Geist Mono for result figures (`--font-mono`); the wordmark keeps Aspekta (`--font-logo`). Widths: `--max-width` and `--max-width-content` 75rem, `--max-width-narrow` 42rem.
- Shared, non-scoped classes live in the layer file for their tier (`atoms.css`, `molecules.css`, `organisms.css`), each organized under `/* --- Section name --- */` comment banners. `global.css` is inlined into every page head, so styles only one or two pages need stay out of it: `tools.css` is imported by the tool components, and components used on a page or two (the showcase carousel, review card, step item, fact row, stat tile, pill toggle) carry their rules in their own `<style is:global>`.
- Each product owns a showcase color, mapped once in `PRODUCT_FIELDS` in `src/consts.ts`; an element opts in with `data-showcase="<field>"`.
- Component-local styles live in the component's own `<style>` block and reference the same tokens — there is no CSS-in-JS or utility-class framework (no Tailwind).
- Standard responsive breakpoints across layouts: `1100px` (TOC sticky rail), `960px`, `768px`, `600px`, `720px` (a few product-page-specific breakpoints).
- A `src/pages/style-guide.astro` page exists as an internal visual reference for tokens/components; it's deliberately excluded from the sitemap and should stay that way.

## SEO components

`src/components/BaseHead.astro` is the single source of truth for `<head>` SEO tags, included by every layout:

- Canonical URL (derived from `Astro.url` + `Astro.site`), `<title>`, meta description.
- Open Graph (`og:type`, `og:url`, `og:title`, `og:description`, `og:image`) and Twitter card tags, image resolved to an absolute URL when provided.
- `noindex` prop to opt a page out of indexing (used for the article `[...slug]` fallback pattern isn't currently used, but the mechanism exists — e.g. utility/preview pages).
- `type` prop switches `og:type` between `website` (default) and `article`.
- Sitemap `<link>`, RSS `<link>`, favicons, Google Search Console verification meta tag, GA4 script.
- A preload for the self-hosted `GeistVF.woff2` (no Google Fonts request).

Astro's sitemap integration (`astro.config.mjs`) generates `/sitemap-index.xml` automatically from all rendered routes, filtering out `/style-guide`.

## Structured data approach

JSON-LD is assembled per-layout as plain objects and injected with `<script type="application/ld+json" set:html={JSON.stringify(schema)} />` — there's no shared schema-builder utility.

- **`ArticleLayout.astro`** emits three schemas: `Article` (`headline`, `description`, `datePublished`, `dateModified` if present, `author: Person` — "Ryan Sheridan", `publisher: Organization`, `mainEntityOfPage`), a `BreadcrumbList` (Home → Articles → article title), and a `FAQPage` (only if the article's `faq` frontmatter array is non-empty), mapping each `{question, answer}` to a `Question`/`acceptedAnswer` pair.
- **`TemplateLayout.astro`** emits a `Product` schema (`name`, `description`, `image`, `sku`, `brand`, `offers` with price/currency/availability/seller/shipping/return-policy), plus `review` and `aggregateRating` built from the template's `reviews` array (always rated 5/5 in the current data), a `BreadcrumbList` (Home → Spreadsheets → product title), and a conditional `FAQPage`.
- Schema data is always derived directly from the same content-collection frontmatter that renders the visible page — there is no separate/duplicated schema source, which keeps visible copy and structured data in sync by construction.
