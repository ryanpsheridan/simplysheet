# SimplySheet — Claude Code Instructions

## Project Overview

Astro-based personal finance content site. Articles in `src/content/articles/` (`.md` or `.mdx`). Design tokens in `src/styles/tokens.css`. Fonts are self-hosted (`src/styles/fonts.css`), preloaded in `src/components/BaseHead.astro`.

## Product Images — Right-Aligned Hero vs. Centered Thumbnails

There are two product image assets per template, and they are **not interchangeable**:

- `heroImage`/`lightImage` (`featured budget thumbnail-*-right-positioned-v2.png`) are **pre-cropped at their right edge** — the laptop mockup deliberately runs off the right side of the PNG. This crop only reads as intentional when pinned flush against its container's right edge:
  ```css
  padding: 1.5rem 0 1.5rem 1.5rem; /* no right padding */
  ```
  ```css
  object-fit: contain;
  object-position: right center;
  ```
  **Never "center" this image or add right padding** — that floats the bare crop edge mid-panel with a gray gap to its right, which looks broken (this exact regression has shipped before). This treatment is reserved for the single featured hero on each product's own page: `.product-image` in `TemplateLayout.astro`. Do not use `heroImage`/`lightImage` anywhere else.

- `midImage`/`midImageLight` (`featured budget thumbnail-*-v2.png`, no `-right-positioned` suffix) are **full, uncropped mockups** meant to be centered. Every other surface that shows a product thumbnail — anywhere on the site except that one product-page hero — uses `midImage` with:
  ```css
  object-fit: contain;
  object-position: center;
  ```
  Surfaces using this treatment: `.card-media--contain` in `styles/molecules.css`, which is every `ProductCard` on the site (the two-column grids on the homepage and `/spreadsheets/`, the template page's "More spreadsheets" and bundle cards, the articles index, About, the 404, and `ProductPromo`'s `card` variant); and `.article-promo-thumb` / `.product-thumb` in `styles/molecules.css` (`ProductPromo`'s `interstitial` and `row` variants). If a new surface needs a product thumbnail, use `ProductCard` (or `midImage` centered): reach for the right-positioned hero treatment only for that one product-page hero.

## Sheet Pictures and Loops on Product Pages

The pictures beside the "how it works" rows (`SheetMedia.astro`) are drawn from the live Google Sheets, not screenshots. Dark and light follow the page's theme toggle, phones get their own tighter crop, and some play a short silent loop.

- **Never edit the files here.** They are made in the etsy repo: `cd brand/web && node render.mjs <template id>`, then copy `brand/out/web/{images,videos}/sheets` into `public/`. When a sheet changes, change the scene and render again.
- In a template's `howItWorks` row: `media: "expense-tracker"` (file name under `/images/sheets/<template id>/`), `mediaLoop: true` if it has a loop, `mediaSingle: true` for one picture that serves both themes, plus `imageAlt`. The build fails if a file is missing.
- **Layout** (owner's choice, December 2026): a river. Every row with `media` has its picture beside its heading and copy, an even 50/50 split on alternating sides (right first); below 960px they stack, words first. Never full width: the owner found that much too large. Pictures are crops drawn for this width, so the numbers stay readable. The panel has the same padding on all four sides, and the Pause button sits outside, under it. Pictures sit on the product's color (`PRODUCT_FIELDS`), which replaces the divider lines. Rows without `media` keep the old text rail.
- **What's included** runs full width under its own heading, three across with each icon beside its label. Every product has exactly six.
- **Page order**: pictures, buy button (`template_details_cta`), reviews, bundles, buyer's guide, articles and FAQ, more spreadsheets. Every buy button carries `data-theme-cta` so it follows the Dark / Light toggle.
- A loop opens on the same frame as its still. It loads near the screen, plays only while visible, has its own Pause button, and waits for a tap under reduced motion.
- About two or three loops per page, on rows where something happens. The rest stay still.
- Done: every product page has one in every middle section (December 2026), except the 50/30/20 Budget page, added later and still to do. The owner wants the same for any new product.

## SEO — Always Top of Mind

The primary goal of this site is organic Google discovery. Every change — new articles, layout updates, content edits — should support that. Specifically:

- Every article must have a unique, descriptive `title` and `description` in frontmatter (these become `<title>` and `<meta name="description">`).
- Use a clear, keyword-relevant slug for the article filename.
- Article content should use a logical heading hierarchy (`##` for main sections, `###` for subsections). Never skip heading levels.
- Internal links between articles improve crawlability — include them naturally in article body text where relevant.
- If the article has FAQ content, include it in the `faq` frontmatter array. This renders as collapsible Q&A with structured markup that search engines can surface.
- Structured data is generated, not written by hand: `ArticleLayout.astro` emits `Article` and `BreadcrumbList` JSON-LD from the frontmatter `title`, `description`, `pubDate` and `image`, and the `Faq` component adds `FAQPage` when `faq` is set. There is no `schema` frontmatter field (the content schema in `src/content.config.ts` doesn't define one, and no article uses it), so don't add one.
- All images must have descriptive, keyword-relevant `alt` text — never use empty `alt=""`. For article images, use the article title as alt text.
- Article titles (which become the JSON-LD `headline`) should be optimized for both SEO (search engines) and AEO (AI engines / answer engines). Use natural question-style or how-to phrasing that matches what people actually search for.
- Article slugs should match high-volume search phrases when possible (e.g. `how-to-pay-off-debt` instead of `debt-payoff`).
- The site already has a sitemap (`/sitemap-index.xml`), canonical URLs, and Open Graph tags — these are handled automatically by `BaseHead.astro`.
- Share images (`og:image`/`twitter:image`, set in `BaseHead.astro`) are always the page's own image, and image only: no text on them, since the platform already prints the title and description under the preview. An article shares its photo; a template page its product mockup; a tool or the quiz its own card, `public/images/og/tool-{toolId}.png` (the tool's line illustration on the navy stage, as on its `ToolCard`; `CalculatorLayout` picks it by URL, the quiz page passes it through `BaseLayout`'s `image` prop); every other page the site-wide `public/images/og-default.png` (the logo, mark and wordmark in ink, centered on the sunken sand `#F7F5F1`). The tool cards and the default are drawn by `node --experimental-strip-types scripts/generate-share-images.mjs` (Playwright, 1200x630) and committed, not built: rerun it when a tool is added or its illustration changes, or a new tool page shares a missing image.
- Social crawlers can't render SVG for link previews, so `BaseHead.astro` swaps an SVG image for its PNG counterpart (`.svg` to `.png`). `prebuild` runs `scripts/generate-og-images.mjs`, which rasterizes the archived `card-v4-*.svg` set for that.

## Click Tracking — `data-cta`

Two GA4 click handlers live in `BaseHead.astro`, and which one fires is decided by the link's host:

- **Etsy links** → `etsy_outbound_click`, with `link_label` taken from `data-cta` (or the link text as a fallback). Hrefs are never rewritten, so Etsy's own params stay intact.
- **Everything else carrying `data-cta`** (`<a>` or `<button>`) → `cta_click`, with the attribute's value as `cta_id`.

Etsy links are explicitly skipped by the second handler so one click can't be counted twice. A `<button data-cta>` has no `href`, so the handler only runs the Etsy-host check when `link.href` exists — buttons always fall through to `cta_click`.

- To track a new on-site link or button, add `data-cta="..."` and nothing else — no wiring required.
- **Name a CTA for what it is, not what it says.** `nav_cta`, not `find_your_budget_style`. Rewording a button then doesn't split its history in GA4.
- **Every distinct surface gets its own `cta_id`, down to the individual item where one exists.** Nav links, footer links, pagination arrows, article/template/tool cards, and product promo CTAs are each tagged per-instance (with a `:<id>` suffix) rather than sharing one generic tag for the whole group — that's what makes "which button" answerable from GA4 instead of just "was any button in this area clicked."
- Convention in use, grouped by surface:
  - **Header nav**: `nav_link:<id>` (desktop bar), `nav_menu_link:<id>` (mobile panel, kept separate so the two surfaces can be compared), `nav_cta` (header button).
  - **Footer**: `footer_link:<id>` (per nav item), `footer_promo_banner`, `footer_etsy_link`, `footer_youtube_link`. The two hub links are `footer_link:guide_couples` and `footer_link:guide_biweekly`.
  - **Topic hubs** (`HubLayout.astro`, every `/guides/` page; `<hub>` is the page's `hub` prop, `couples` or `biweekly`): `hub_hero_cta:<hub>:tool`, `hub_hero_cta:<hub>:template`, `hub_tool_card:<hub>:<toolId>`, `hub_article_card:<hub>:<articleId>`, `hub_product_card:<hub>:<slug>`, `hub_all_tools:<hub>`, `hub_all_articles:<hub>`, `hub_all_spreadsheets:<hub>`.
  - **Pagination** (`Pagination.astro`): `pagination_prev`, `pagination_page:<n>`, `pagination_next`.
  - **Topic/tag filters** (`TopicFilterTabs.astro`): `topic_filter_tab:<slug>` (`all` for the unfiltered tab).
  - **Tools index filters** (`tools/index.astro`): `tools_filter_tab:<id>` (`all`, `calculators`, `assessments`).
  - **Product promos** (`ProductPromo.astro`, every variant): `product_promo_cta:<slug>:<variant>`, `product_promo_thumb:<slug>:<variant>`, `product_promo_card:<slug>`, `product_promo_mini:<slug>`.
  - **Calculators**: `calc_product_link:<templateSlug>` for the `.calc-product-link` funnel CTA every calculator/assessment carries.
  - **Article listing/cards**: `articles_grid_item:<id>` (`ArticleGrid.astro`; search results clone the same server-rendered cards, so they carry it too), `article_related_link:<id>`, `article_share_button`, `article_share_email`, `article_pinterest_save`. Tool pages carry `calculator_pinterest_save`.
  - **Articles index extras** (`articles/[...page].astro`): `articles_index_product_card:<slug>` (the four product cards under the grid, which now link to the internal template pages), `articles_index_all_spreadsheets` (their section link), `articles_index_explore_all_cta` (the Etsy banner). This replaced `articles_index_resource_card:<name>`, which linked those cards straight to Etsy and keyed them by display name.
  - **Spreadsheets index** (`spreadsheets/index.astro`): `spreadsheets_index_card:<slug>` (these cards were untracked before the redesign), `spreadsheets_index_etsy_link`.
  - **Template pages** (`TemplateLayout.astro`): `template_hero_cta:<id>`, `template_footer_cta:<id>`, `template_bundle_cta:<id>:<name>`, `template_reviews_cta:<id>`, `template_related_article:<id>`, `template_more_spreadsheets_card:<id>`.
  - **Tool pages**: `tool_thumb_card:<toolId>` (`ToolCard`'s default, used by the tools index and About grids), `calculator_more_tools_item:<toolId>`, `calculator_more_tools_view_all`, `calculator_related_article:<id>` (`CalculatorLayout.astro`).
  - **Homepage** (`index.astro`): `index_hero_cta:spreadsheets`, `index_hero_cta:tools`, `index_spreadsheets_card:<templateSlug>`, `index_spreadsheets_view_all`, `index_tools_item:<toolId>`, `index_tools_view_all`, `index_featured_article`, `index_latest_article_card:<id>`, `index_latest_view_all`, `index_about_brief_cta`, `index_quiz_banner_cta`, `index_hero_pill:tools`, `index_review_product:<templateSlug>`, `index_tools_featured:<toolId>`, `index_closing_cta:spreadsheets`, `index_closing_cta:tools`. The centered hero retired `index_showcase:<templateSlug>` (the laptop stage's link). The redesign retired `index_hero_featured_article` (now `index_featured_article`, since the card is no longer in the hero) and the `home_*_row_*` ids.
  - **About** (`about.astro`): `tool_thumb_card:<toolId>`, `home_tools_row_view_all`, `home_spreadsheets_row_item:<id>`, `home_spreadsheets_row_view_all` (names predate the homepage redesign, when these were shared homepage/About rows; kept so About's history doesn't split).
  - **404 page** (`404.astro`): `not_found_home_cta`, `not_found_card:<id>` (one per recovery card, `tools` and the featured template's slug), `not_found_quick_link:<id>`. Worth watching as a group: a spike in one destination says what people are actually failing to find.
  - **Legal pages** (`privacy.astro`, `terms.astro`): `footer_link:privacy`, `footer_link:terms`, `privacy_etsy_link`, `privacy_contact_etsy`, `terms_etsy_link`, `terms_contact_etsy`, `terms_privacy_link`. The cookie banner's Accept/Decline and every "Cookie settings" button are deliberately untracked: recording a consent choice through the analytics it controls would be backwards.
  - **Style guide** (`style-guide.astro`, noindex): every live component demo carries `style_guide` (or `style_guide:<toolId>`), so any clicks there are easy to filter out.
  - Everything else not yet broken out this way still follows `<page>_<element>`.
- Card components take the full `data-cta` value as their `cta` prop (`ProductGrid` takes a `ctaPrefix` and appends `:<slug>`), so the id is always chosen by the page, never baked into the component. Keep an existing id when a surface is redesigned but still does the same job, so its GA4 history stays continuous.
- The header logo and footer logo are deliberately untracked — a logo click is "go home", not a choice between destinations, and it would swamp the nav numbers. In-article table-of-contents anchors are also untracked — they're internal wayfinding within a page a visitor is already on, not a destination choice.
- Note the ordering trap this fixed: the Etsy handler returns early for every non-Etsy host, so before the second handler existed, `data-cta` on an internal link recorded nothing at all. If you add a third handler, check it doesn't sit behind an early return meant for a different link type.

## Etsy Links — Share & Save Domain + UTM Tracking

Every user-clickable link to Etsy, anywhere on the site, must follow these rules (helper and rationale live in `src/consts.ts`):

- **Always use the `simplysheetdesign.etsy.com` domain**, never `www.etsy.com/listing/...` or `www.etsy.com/shop/...`. Only the shop subdomain earns the Etsy Share & Save fee credit — `www.etsy.com` links silently forfeit it (several shipped that way before this rule existed).
- **Every rendered Etsy link carries UTM params** (`utm_source=simplysheetdesign.com&utm_medium=referral`) so Etsy Shop Stats can separate site traffic from social links. UTMs don't affect the Share & Save credit.
- **In `.astro` frontmatter/markup**, never hand-append the params — use `withEtsyTracking(url)` from `src/consts.ts` (and `ETSY_SHOP_URL` for the bare shop link). In inline client scripts (`is:inline`, e.g. quiz/assessment result data) where the helper can't be imported, the full tagged URL is baked into the string literal.
- **Template frontmatter stays clean**: `darkListing`/`lightListing`/bundle URLs in `src/content/templates/` are bare `simplysheetdesign.etsy.com` URLs with no UTMs — `TemplateLayout.astro` tags them at render time. New templates just need the right domain.
- **Articles never link to Etsy directly** — body links and `ProductPromo` components point to internal `/spreadsheets/` pages (see "When a New Article Is Submitted"), so new articles need no Etsy URLs at all. The template page's own CTA carries the tracked link.
- **JSON-LD structured data is the one exception**: schema URLs (`sameAs` on the homepage, the product offer `url` in `TemplateLayout.astro`) stay as clean canonical URLs without UTMs.

## Privacy, Cookies & Legal Pages

The site has EU and UK traffic, so Google Analytics runs under Google Consent Mode v2 with a cookie banner. Keep all of this in step with what the site actually does.

- **Consent defaults** live in `BaseHead.astro`, before `gtag('config')`: ad signals denied everywhere (the site runs no ads); `analytics_storage` granted by default but denied in the EEA, UK, and Switzerland (Google matches that `region` list by IP). A stored choice (`localStorage` `ss-consent`, `granted`/`denied`) is applied as a `consent update`; Global Privacy Control counts as a decline until the visitor chooses.
- **The banner** is `src/components/CookieConsent.astro`, mounted once in `Footer.astro` so every page has it. It opens unprompted only when the browser's timezone is European (no request needed). A miss is still compliant, because Google's IP-based default keeps an EU visitor's cookies off regardless. Accept and Decline are equal-sized buttons; Decline also deletes any `_ga` cookies already set. Any element with `data-cookie-settings` reopens it (the footer's "Cookie settings", and one inline on `/privacy/`).
- **Pages**: `/privacy/` (privacy and cookie policy) and `/terms/` (terms of use and the not-financial-advice disclaimer), both on `src/layouts/LegalLayout.astro`. The footer's bottom row links both, plus "Cookie settings" and a one-line education-only disclaimer.
- **Settings in `src/consts.ts`**: `CONTACT_EMAIL` (empty means the pages send people to the Etsy shop's messages) and `LEGAL_UPDATED` (the "Last updated" date; bump it whenever either page's substance changes).
- **When you add a script, cookie, form, embed, or third-party service**, update the matching section of `privacy.astro` in the same change, and gate anything that sets non-essential cookies behind the same consent. The privacy page states analytics data is kept up to 14 months, which assumes GA4's data retention setting is 14 months.
- **Promotions**: don't claim a time limit ("this week", "today only") on a discount unless it really ends; a perpetual "limited-time" offer is deceptive pricing under FTC rules.

## Writing Style

- Avoid em dashes. Use a period, comma, or colon instead — em dashes used heavily read as AI-generated. A stray one or two is fine; a paragraph shouldn't have more than one.
- Don't use bold (`**text**`) for emphasis in article body text.

## When a New Article Is Submitted

Every time an article is provided, automatically do all of the following:

1. **Create the article file** in `src/content/articles/` as `.md` (or `.mdx` if it embeds a component).
2. **Choose the article's photo** from Unsplash (see "Article Card Images" below), add its entry to `src/data/article-photos.json`, and run `node scripts/generate-article-photos.mjs` to write `public/images/article-{slug}.jpg`. Commit the manifest and the JPEG.
   - **Always verify** the crop before committing: open or screenshot it and check it reads well at card size on the homepage and `/articles/`, and in the article's own 16:9 hero.
3. **Include the image path in frontmatter (same path for both fields)**:
   ```yaml
   image: '/images/article-{slug}.jpg'
   cardImage: '/images/article-{slug}.jpg'
   ```
4. **Pick the first tag deliberately**: it drives the related-articles ordering and the product cards at the bottom (it no longer sets a card colour).
5. **Verify all internal article links** actually exist by cross-referencing slugs in `src/content/articles/`. Remove or unlink any references to articles that don't exist.
6. **Assign the correct tag** in frontmatter so the product cards at the bottom of the article are relevant.
7. **Update related articles cross-links**: review existing articles and add natural internal links to/from the new article where topically relevant. Internal cross-linking improves both user navigation and SEO crawlability. The "Related articles" section at the bottom of each page is auto-generated (4 articles, those sharing a tag first), but in-body links between related topics are more valuable.
8. **Add natural template page links in body text** — where the article's topic connects to a product (e.g. an article about paying off debt mentioning a [debt payoff tracker](/spreadsheets/debt-payoff-tracker/)), weave in 1–2 internal links to the relevant `/spreadsheets/` pages. These should read as helpful tool suggestions, not sales pitches. Always link to the internal template page, never directly to Etsy — the template page has its own Etsy CTA. This creates an article → template page → Etsy funnel that keeps users on-site longer and builds internal link equity. If the link deserves a visual promo card mid-article (not just a plain text link), use the `<ProductPromo />` component — see "Product Promo Component" below. **Never hand-type product card HTML into an article** — that's what caused broken images in the past.
9. **Consider whether a reader poll fits** — not required for every article, but worth adding when the topic has a natural multi-way choice (a set of styles, methods, or preferences) and the article isn't already using a calculator or assessment. See "Reader Polls" below for how to add one.
10. **Fill in the schema-relevant frontmatter**: a unique `title`, `description` and `pubDate`, plus `faq` where the article has real questions. The layout turns these into the JSON-LD; there is no separate `schema` field.
11. **After merging to main**, remind the user to submit the new article URL for Google indexing at: https://search.google.com/search-console — use the URL Inspection tool and paste the full article URL (e.g. `https://www.simplysheetdesign.com/articles/{slug}/`), then click **Request Indexing**. If the article also has a standalone tool page, remind them to index that URL too.

## Article Card Images

Every article has one thumbnail, `public/images/article-{slug}.jpg` (1280×720, 16:9), used for both `image` and `cardImage`: the article's own hero, every article card, and its social preview (a JPEG, so `BaseHead.astro` uses it directly). It is a photograph from Unsplash.

- **Style**: warm, muted home scenes (a notebook on a wooden desk, mugs in low sun, a kitchen table) and quiet abstract textures (sand ripples, stacked stones, yarn, a kintsugi bowl) over literal finance imagery. No coins, piggy banks, or stock-photo handshakes. Pick something that rhymes with the article's idea (four colourful cups for the four budgeting styles, a cracked-and-mended bowl for why budgets fail) and avoid cold, saturated blues that clash with the site's warm palette.
- **Picking**: search with the Unsplash connector, look at the actual candidates (contact sheet of the 640px crops) rather than judging by the alt text, and prefer a subject that survives a 16:9 crop and a 400px-wide card.
- **Pipeline**: `src/data/article-photos.json` maps each article id to its Unsplash `photo` (the id in `images.unsplash.com/photo-{id}`), `page` (the `unsplash.com/photos/{id}` page), and the `photographer`/`username` credit. `node scripts/generate-article-photos.mjs` fetches whatever is missing (`--force` refetches all), crops to 16:9 with Unsplash's entropy crop, recompresses to mozjpeg q80, and writes the JPEG. Photos are self-hosted: nothing on the live site loads from Unsplash. The credit is recorded but not shown on article pages; it is listed with each photo on `/style-guide/`.
- **Network**: the script needs `images.unsplash.com` reachable (add it under the cloud environment's Allowed domains). It shells out to `curl`, which honours the environment's proxy.
- **Alt text** is the article title, as before.
- **Archive**: the generated print-collage cards (`card-v4-*`), their wireframes (`scripts/article-cards/wireframes/`), and the earlier v3 and v2 sets stay in the repo and are shown on `/style-guide/` under Archive. `generate-article-cards.mjs` reads each article's `cardImage` to find its wireframe, so it only runs for an article that still points at a `card-v4-*.svg`; it is no longer part of `prebuild`. To bring the collage back for an article, point its `image`/`cardImage` at `/images/card-v4-{name}.svg` and rerun it.

## Wireframe Overlay System (archived)

This system drew the retired v4 collage cards (see "Article Card Images"); it is kept for reference and for regenerating them. New articles do not need a wireframe.

Every article card's content was its wireframe: an ultra-thin vector chart glyph, grid-snapped and themed to the article's topic, drawn in `currentColor` in `scripts/article-cards/wireframes/{slug}.svg` (the generator renders it in ink inside the card's panel). It is a hairline drawing, never a fill-heavy illustration. The coordinates, layouts, and weights below are unchanged from the v2 cards; only the colour moved from white to `currentColor`.

### Safe zone

The wireframe is confined to a box that's **70% of canvas width and 60% of canvas height**, centered: `x="144" y="108" width="672" height="324"` (right/bottom edge at `x=816`, `y=432`; canvas center `480,270`). Never let wireframe content spill outside this box except where a grid-bleed rule (below) deliberately extends grid *lines* to the canvas edge — the actual chart content (curves, bars, nodes) still lives inside the box.

### Snap grid

Every start point, end point, and pivot in a path — and every marker — must land on this grid, never float in open space:

- **x:** `144, 256, 368, 480, 592, 704, 816` (main lines at 144/368/592/816, half-steps at 256/480/704)
- **y:** `108, 162, 216, 270, 324, 378, 432` (main lines at 108/216/324/432, half-steps at 162/270/378)

Bezier control points (the parts of a curve that aren't on the path itself) don't need to snap — only points the path actually passes through.

### Three grid layouts — pick one per article

Grid lines must never abruptly cut off mid-canvas or sit flush against one edge with empty space on the other side (an asymmetric left-anchored grid was tried and rejected for exactly this reason). Every article uses one of these three symmetric treatments:

**1. Centered Box (default/preferred)** — fully self-contained, for rules, frameworks, and comparisons:
```xml
<g stroke="currentColor" stroke-width="0.75" opacity="0.15">
  <rect x="144" y="108" width="672" height="324" fill="none" vector-effect="non-scaling-stroke"/>
  <line x1="368" y1="108" x2="368" y2="432" vector-effect="non-scaling-stroke"/>
  <line x1="592" y1="108" x2="592" y2="432" vector-effect="non-scaling-stroke"/>
  <line x1="144" y1="216" x2="816" y2="216" vector-effect="non-scaling-stroke"/>
  <line x1="144" y1="324" x2="816" y2="324" vector-effect="non-scaling-stroke"/>
</g>
```

**2. Full Horizontal Bleed** — all horizontal lines span the full canvas width (0–960) while the vertical columns stay centered at 70% width. For progression/timeline topics (the x-axis represents an ongoing period that extends beyond the frame):
```xml
<g stroke="currentColor" stroke-width="0.75" opacity="0.15">
  <line x1="144" y1="108" x2="144" y2="432" vector-effect="non-scaling-stroke"/>
  <line x1="368" y1="108" x2="368" y2="432" vector-effect="non-scaling-stroke"/>
  <line x1="592" y1="108" x2="592" y2="432" vector-effect="non-scaling-stroke"/>
  <line x1="816" y1="108" x2="816" y2="432" vector-effect="non-scaling-stroke"/>
  <line x1="0" y1="108" x2="960" y2="108" vector-effect="non-scaling-stroke"/>
  <line x1="0" y1="216" x2="960" y2="216" vector-effect="non-scaling-stroke"/>
  <line x1="0" y1="324" x2="960" y2="324" vector-effect="non-scaling-stroke"/>
  <line x1="0" y1="432" x2="960" y2="432" vector-effect="non-scaling-stroke"/>
</g>
```
The chart's actual baseline (the y-value the data grounds to) is usually one of these lines but drawn again as its own more visible line on top: `stroke-width="1"` `opacity="0.35"–"0.45"` (dashed `4,4` if the baseline is a reference/average rather than a hard floor), still spanning `x="0"` to `x="960"`.

**3. Full Vertical Bleed** — all vertical lines span the full canvas height (0–540) while the horizontal rows stay centered at 60% height. For growth-from-origin topics (comparisons that launch from a shared starting point, where the y-axis magnitude matters most):
```xml
<g stroke="currentColor" stroke-width="0.75" opacity="0.15">
  <line x1="144" y1="0" x2="144" y2="540" vector-effect="non-scaling-stroke"/>
  <line x1="368" y1="0" x2="368" y2="540" vector-effect="non-scaling-stroke"/>
  <line x1="592" y1="0" x2="592" y2="540" vector-effect="non-scaling-stroke"/>
  <line x1="816" y1="0" x2="816" y2="540" vector-effect="non-scaling-stroke"/>
  <line x1="144" y1="108" x2="816" y2="108" vector-effect="non-scaling-stroke"/>
  <line x1="144" y1="216" x2="816" y2="216" vector-effect="non-scaling-stroke"/>
  <line x1="144" y1="324" x2="816" y2="324" vector-effect="non-scaling-stroke"/>
  <line x1="144" y1="432" x2="816" y2="432" vector-effect="non-scaling-stroke"/>
</g>
```
Typically paired with an emphasized origin: the left wall (`x="144" y1="0" y2="540"`) and baseline (`y="432" x1="144" x2="816"`) drawn again at `stroke-width="1"` `opacity="0.4"`.

**Choosing a layout** — classify the topic, don't default to whatever looks easiest:
- Rule, framework, single-snapshot comparison, or a multi-option matrix (see below) → **Centered Box**.
- An ongoing timeline, habit, or trend the reader lives inside indefinitely (income arriving, expenses tracked daily, a budget slowly failing) → **Full Horizontal Bleed**.
- Two or more things growing/declining from a shared starting point where the magnitude (not the timeline) is the point (debt shrinking to zero, two payoff strategies diverging) → **Full Vertical Bleed**.

### Categorical Matrix (Centered Box variant, for multi-option topics)

When the topic is "which of these N options/styles/methods," don't draw a continuous line across the canvas — it implies a false progression between unrelated things. Instead divide the Centered Box into 3–4 equal vertical lanes and give each one exactly one small, fully isolated archetype (a bar cluster, a split circle, a smooth arc, a flat line, etc.). For 4 lanes, divider x-positions are `144, 312, 480, 648, 816`. **No path or shape may touch a divider's x-coordinate or cross into an adjacent lane** — inset every glyph with real margin (roughly 30–40px) from both lane edges. Two glyphs from different lanes must never share a coordinate; that reads as a bridge connecting them even if neither actually crosses the line.

### Path geometry

- Trend lines use smooth Cubic (`C`, `S`) or Quadratic (`Q`) Bezier curves — never a jagged hand-drawn zigzag.
- Sharp 90-degree steps are reserved for genuine step-charts (a debt payoff staircase, a manual-tracking staircase) — not used as a substitute for a smooth curve.
- Every on-curve point that represents actual data (not a bezier control handle) snaps to the grid above.

### Data node markers

Every meaningful terminus or vertex uses a compound marker, never a bare dot:
```xml
<circle cx="…" cy="…" r="6" fill="currentColor" opacity="0.3"/>
<circle cx="…" cy="…" r="2" fill="currentColor" opacity="1"/>
```
Scale down to `r="5"/"1.6"` opacity `0.25`/`0.8` for secondary/less-important points (a chart's start, vs. its emphasized end).

### Stroke and fill hierarchy

- **Primary lines** (the main trend/data path): `stroke-width="1.5"`, opacity `0.9`–`0.95`.
- **Secondary/comparison lines**: `stroke-width="1"`, opacity `0.4`–`0.5`, or `stroke-dasharray="4,4"`.
- **Grid lines** (the structural layout, not the data): `stroke-width="0.75"`, opacity `0.15`.
- **Area fills** under a primary trend line use `fill="url(#areaFade)"` (the generator defines it) and must close back along the chart's own meaningful baseline axis: never drop to the bottom of the safe zone or canvas. For a curve whose baseline sits mid-canvas (an oscillating income wave around its own zero-line, not the box floor), close the fill path back along that specific y-value so the fill only ever represents "area between the curve and its axis," nothing more.
- **Every stroked element** — grid lines, data paths, ring/circle outlines — carries `vector-effect="non-scaling-stroke"` so line weight stays crisp at any render size. Filled shapes (background, glow, motif, markers) don't need it.

### Verifying a new wireframe

After drafting, run `node scripts/generate-article-cards.mjs && node scripts/generate-og-images.mjs` and view the result to confirm: nothing floats off-grid, no line cuts off mid-canvas, the matrix (if used) has no lane bridging, and the drawing stays a hairline on the field rather than a heavy chart.

## Article Page Structure

Every article page renders in this order (handled by `src/layouts/ArticleLayout.astro`):

1. Article content
2. Related articles (4, tag matches first, as compact `ArticleCard`s)
3. FAQ section (if `faq` array exists in frontmatter)
4. Two recommended product cards (selected by article tag)

**Never hand-type a "Related:" links list, horizontal rule, or similar wrap-up block at the end of the article body.** The Related Articles section above is rendered automatically by `ArticleLayout.astro` — a manual one in the markdown just duplicates it directly above the real one. This has shown up before when an article was drafted with outside AI help (ChatGPT, Claude, etc.), which tends to tack on a "Related:" line as a sign-off. When drafting or importing article content, the body should end with the article's own closing paragraph and nothing else — no "Related:", "See also:", "Further reading", or "You might also like" line, and no trailing `---` divider. Internal links belong naturally inline within body paragraphs (see SEO section above), not clustered in a list at the end.

## Product Card Tag Mapping

The article's `tags` field determines which two Etsy products appear at the bottom. Defined in `ArticleLayout.astro`:

| Tag | Product 1 | Product 2 |
|---|---|---|
| `expense-tracking` | Budget Template | Savings Goals Tracker |
| `couples-budgeting` | Couples Budget | Budget Template |
| `debt-payoff` | Debt Payoff Tracker | Budget Template |
| `savings-goals` | Savings Goals Tracker | Budget Template |
| `irregular-income` | Budget Template | Savings Goals Tracker |
| `net-worth` | Budget Template | Savings Goals Tracker |
| `budgeting-styles` | Budget Template | Couples Budget |

`ALL_TAGS`/`TAG_MAP` are defined once in `src/consts.ts` and imported everywhere they're needed (homepage, articles listing, tag archive pages, `ArticleLayout.astro`). When adding a new tag, add it there and update the `tagProductMap` in `ArticleLayout.astro`.

**When a specific product fits an article better than its tag's pair, set `products` in the article's frontmatter** (exactly two template ids; the first also fills the sidebar mini promo). The tag table only knows the four oldest products, so articles about pay schedules or once-a-year costs name theirs. In the same way, each template's `relatedTemplates` (exactly three ids) picks its "More spreadsheets" cards. A new product should be added to both wherever it fits, or neither surface will ever show it.

## Product Promo Component

`src/components/ProductPromo.astro` is the **only** way to render a product promo anywhere in an article — including the end-of-article row (used automatically by `ArticleLayout.astro`) and any promo you add inside an article body. It looks up the product by slug from the `templates` collection (`src/content/templates/`), so name, description, badge, and image always match the template page — never hand-type this data or its HTML.

- Requires the article to be `.mdx` (component imports don't work in plain `.md`).
- Import: `import ProductPromo from '../../components/ProductPromo.astro';`
- `slug` — the template's collection id, e.g. `budget-spreadsheet`, `couples-budget-spreadsheet`, `debt-payoff-tracker`, `savings-goals-tracker`, `net-worth-tracker`, `credit-card-tracker`, `biweekly-paycheck-planner`, `wedding-budget-tracker`, `travel-budget-tracker`, `yearly-budget-planner`, `50-30-20-budget-spreadsheet`.
- `variant`:
  - `"interstitial"` (default choice for in-article use) — the standard style for a single product mention inside an article body. Uncropped product image in a padded box, optional badge, title, description, and a "View template" CTA button — the same visual treatment as the automatic end-of-article row. Takes an optional `label` prop for a short eyebrow line above the badge/title (e.g. `label="Built for two incomes"`).
  - `"card"`: renders the shared `ProductCard`, meant to sit inside a `<div class="product-cards">` wrapper alongside one sibling card for a 2-up grid. Use only when you specifically want two products side by side; otherwise prefer `"interstitial"`.
  - `"row"` — used internally by `ArticleLayout.astro` for the automatic end-of-article recommendations; don't use this variant directly in article bodies (it relies on being part of a list of recommended products for its spacing/border logic).
- The `interstitial` and `row` thumbnails (`.article-promo-thumb`, `.product-thumb`) use the same media treatment as `ProductCard`: `--radius-card`, the product's showcase color as the field, a gentle zoom on hover.
- If you need a new variant/layout for a promo, add it to this component (with matching CSS in `src/styles/molecules.css`) rather than writing one-off HTML in an article.

## Reader Polls

`src/components/Poll.astro` is a lightweight, single-question, click-to-vote poll — a quieter interactive option than a full calculator or assessment for articles that don't call for either. Not every article needs one; use it when the topic has a natural multi-way choice (styles, methods, preferences) and there isn't already a calculator/quiz covering the same ground.

- Requires the article to be `.mdx`. Import: `import Poll from '../../components/Poll.astro';`
- Props: `pollId` (string), `question` (string), `options` (array of `{ key, label }`).
- Votes are tallied for real across all visitors via `/api/poll.js`, a standalone Vercel Serverless Function backed by Upstash Redis (connected through the project's Vercel Storage tab). A visitor's own vote is remembered via `localStorage`, so refreshing shows their locked-in result instead of the question again.
- **Every poll must be registered in the `POLLS` allowlist at the top of `api/poll.js`** (`pollId` mapped to its list of valid option keys) before it will work — the API rejects votes for any `pollId`/option pair not in that list. Adding a `<Poll />` to an article without also adding its entry there will silently fail (shows the "couldn't record your vote" retry message).
- Placement: put it at a natural pause in the article (e.g. after a comparison table, or as a closing capstone once the article has made its case) rather than immediately after another interactive element like a calculator — stacking two interactive widgets back to back reads as cluttered.
- Existing polls: `budgeting-style` (in `budgeting-styles.mdx`) and `debt-payoff-method` (in `debt-snowball-vs-avalanche.mdx`) — check these for the pattern before adding a new one.

## Available Tags

Defined once in `ALL_TAGS`/`TAG_MAP` in `src/consts.ts`:

- `expense-tracking` — Expense Tracking
- `couples-budgeting` — Couples Budgeting
- `debt-payoff` — Debt Payoff
- `savings-goals` — Savings Goals
- `irregular-income` — Irregular Income
- `net-worth` — Net Worth
- `budgeting-styles` — Budgeting Styles

## Articles Listing & Pagination

The articles hub is statically paginated for SEO/AEO crawlability — there is no client-side "load more."

- `src/pages/articles/[...page].astro` generates `/articles/`, `/articles/2/`, `/articles/3/`, etc. via Astro's `paginate()`, `PAGE_SIZE = 12`.
- `src/pages/articles/tag/[tag]/[...page].astro` generates a real, independently indexable archive page per tag (e.g. `/articles/tag/debt-payoff/`, paginated the same way) instead of the old client-side `?tag=` filter. Each has its own unique title/meta description.
- `src/components/TopicFilterTabs.astro` renders the tag pill nav as real `<a>` links to these archive pages (not JS-driven).
- `src/components/ArticleGrid.astro` renders the static, crawlable grid for the current page (shared `ArticleCard`s in a `.card-grid`) plus a search/sort toolbar. Search and non-default sort span every page, so they switch to a client view built from *all* articles in scope (all articles, or all for the current tag): those cards are server-rendered with the same `ArticleCard` into an inert `<template>`, and the script filters, orders, and clones them. There is no client-side copy of the card markup to keep in sync (there used to be, and it drifted). Clearing search and resetting sort to "Newest first" restores the original static markup exactly.
- Both listing routes open with `PageHero` (breadcrumbs and `TopicFilterTabs centered` inside it). The centered tabs wrap onto centered lines on desktop and become one left-aligned scrolling row on phones (matching the hero, which left-aligns there). Never `justify-content: center` on that row: a centered row that overflows clips its first tabs out of scroll reach.
- `src/components/Pagination.astro` is the reusable numbered pager (prev/next arrows, active page as a filled circle). Takes `currentPage`, `lastPage`, `basePath`.
- Both listing route types emit `CollectionPage` and `ItemList` JSON-LD for AEO/structured data.
- If you add a new tag to `ALL_TAGS`, a new archive page is generated automatically at build time — no other wiring needed.

## Save to Pinterest

Every article and tool page has a "Pinterest" pill in its action row (`.action-row` / `.action-btn` in `molecules.css`, shared by `ArticleLayout` and `CalculatorLayout`), from `src/components/PinterestSave.astro`. It is a plain link to Pinterest's save page with the URL, image, and description prefilled: no Pinterest script, no cookies, so nothing to add to the CSP, the consent banner, or `privacy.astro`. Keep it that way; Pinterest's own widget script would need all three.

- The image is the page's own pin when `scripts/pins/queue.json` has a non-product entry whose `source` is the article id or tool slug (`pinImageFor()` in `src/utils/pins.ts`; a video pin uses its PNG still). Otherwise articles fall back to their photo and tools to their share card (`/images/og/tool-{toolId}.png`). So queueing a pin for a page upgrades its Save image automatically.
- Article audio narration was removed in November 2026 (component, MP3s, generator script). Don't bring it back without usage data that says people played it.

## Topic Hubs (`/guides/`)

Hub pages gather every tool, article, and spreadsheet on one subject behind a short guide, so a topic the site already ranks near has one strong page that links everything together. Added in November 2026 from Search Console data: the couples cluster (bill split, "budget spreadsheet for couples") and the paycheck cluster (biweekly, weekly, semi-monthly, three-paycheck months).

- `/guides/budgeting-for-couples/` and `/guides/biweekly-budget/`, both on `src/layouts/HubLayout.astro`: `PageHero` with two CTAs, a `ToolCard` grid, the guide (the page's default slot, `###` steps under the layout's `h2`, in the reading column on a surface band), an `ArticleCard` grid, a two-column `ProductGrid`, and `Faq layout="split"`. It emits `CollectionPage` (with an `ItemList` of everything linked) and `BreadcrumbList` JSON-LD.
- Pages pass ids, never card data: `toolUrls` (from `TOOLS`), `articleIds`, `templateSlugs`. An id that stops matching fails the build. Keep tool and article counts a multiple of 3.
- Linked from the footer's Site column and from the core article and tool pages for each topic. A new hub needs no CSS: copy one of the two pages.

## Homepage

- The featured article is pinned by slug in `src/pages/index.astro` (`const featuredSlug = '...'`), currently `how-to-split-bills-with-different-incomes`. It leads the homepage article grid as its first card. The owner has approved choosing whichever article performs best for that spot, so it can be changed when Search Console data supports a better pick. Base the choice on data (impressions, position, and which product the article funnels to), not preference, and update this line when it changes.

### Layout

An Acuity-inspired product page set in Geist: navy ink on white, soft showcase colors only in big rounded panels that frame product imagery, and quick, calm motion. It replaced the Granola-inspired editorial layout (charcoal bands, print texture, pill buttons) in the atomic redesign of December 2026. Most of it is shared components (see "Design System"); the proof band, the steps, the quiz band, the about note and the closing card are homepage markup in `src/pages/index.astro`.

Section order, top to bottom (the redesign kept the order, the DOM order and every heading level):

1. **Hero**: `PageHero size="hero"` on the white page, with no image: the pill above (`index_hero_pill:tools`), the H1 in `--text-hero` (56px max), a standfirst, and two CTAs that hug their labels and wrap on a phone (a primary button with the internal arrow to `/spreadsheets/`, a secondary outline button to `/tools/`). The owner asked for the hero centered and alone; an earlier two-column version with a laptop stage read as unprofessional. The page's own CSS drops the hero's bottom padding, because the articles band follows directly and brings its own top padding.
2. **Articles**: straight under the hero, at the owner's request. `SectionHead` + an even `.card-grid` of six `ArticleCard`s, the pinned article first, then the five newest (keep the total a multiple of 3): rounded photo tiles that lift on hover.
3. **Proof**: one `band--forest` band. Top, two halves of the content column: the `--text-section` statement ("Budget spreadsheets that actually get used.") on the left, three `FactRow`s with line icons on the right between hairline rules (stacks below 960px). Beneath, a quiet "From buyers on Etsy" label over three real Etsy reviews as white `ReviewCard`s on the green. The owner chose forest for this band; the about note further down stays navy. The reviews are picked from the templates collection by their opening words (`REVIEW_PICKS`), never hand-typed; a pick that stops matching drops out (and if none match, the band is just the statement and facts). Each links its product page (`index_review_product:<slug>`).
4. **Spreadsheets**: `SectionHead` + `ProductGrid layout="rail"`, which renders the `ShowcaseCarousel`, the page's signature moment: each product on its own showcase color (24px radius) with its mockup centered and the name and description under it, the active slide centered at full size, its neighbors peeking in from both edges a step smaller and a little lower. Round previous/next buttons sit under the row (`index_spreadsheets_rail:prev` / `:next`). No autoplay.
5. **How it works**: a centered `SectionHead` and three `StepItem` cards on a sunken band, each with a tinted label chip (sky, indigo and honey tints).
6. **Free tools**: a plain `SectionHead`, then an even `.card-grid` of six `ToolCard variant="card"` (the tool's white line art on the navy stage, name, two-line description), the pinned tool first (`featuredToolUrl`, currently the 50/30/20 calculator, tagged `index_tools_featured:<toolId>`), then the next five (`index_tools_item:<toolId>`). Keep the total a multiple of 3.
7. **Quiz band**: a contained light sky panel (`--field-sky-tint`, 24px radius) with a `kicker`, a display heading, the quiz CTA (`index_quiz_banner_cta`), and a static, `aria-hidden` card previewing question one.
8. **About note**: centered on `band--inverse` (navy), with the scroll-lit word effect: unlit words in `--color-on-inverse-dim` (3.28:1, the large-text floor, so a reader who stops mid-scroll can still read them), lit words white. A `btn-inverse` under it.
9. **FAQ**: `Faq layout="split"`; it emits the page's FAQPage JSON-LD. Keep the answers consistent with the template pages' own FAQs.
10. **Closing**: a contained navy panel (`.closing-card`, the same look as `CtaBanner`): a centered white display heading and two CTAs, `inverse` and `inverse-outline` (`index_closing_cta:spreadsheets`, `index_closing_cta:tools`).

- Tools into quiz, and FAQ into closing, are plain white bands in a row, so they share one section gap (see "Layout primitives"). Before that rule each pair left about 256px of empty page.

- **No traffic-light window dots anywhere on the site** (the red, yellow, green close/minimize/zoom circles). They were on the article cards, the tool mockups, the quiz preview, and the closing card, and the owner asked for all of them gone. Don't add them to a new card or illustration.

- Heading ranks: section headings are `h2`, card titles `h3`.

## Design System

Every page is assembled from an atomic system: tokens (three tiers, see "Design Tokens"), atoms, molecules, organisms, templates (the layouts in `src/layouts/`), and pages. The rule: **a new page or section should need no new card, grid, or section CSS of its own.** If it seems to, add a variant to the shared piece (so every page gets it) rather than a one-off. `/style-guide/` renders the system layer by layer, reading token values from the CSS at build time: every color swatch with its hex and WCAG contrast ratios, the type scale in Geist, spacing, radii, shadows, motion durations with a replay button, then every atom, molecule, and organism live. It is the place to check a change. `docs/redesign/inventory.md` records what moved where in the redesign.

### Files

- `src/styles/global.css` imports, in order: `fonts.css`, `tokens.css` (which imports `tokens/primitives.css`, `tokens/semantic.css`, `tokens/components.css`), `base.css` (reset, element defaults, `.prose`, the reveal keyframes), `atoms.css`, `molecules.css`, `organisms.css`. A shared class lives in the layer file for its tier; a component's own look lives in its scoped `<style>`.
- **Everything in `global.css` is inlined into every page's `<head>`** (`inlineStylesheets: 'always'`), so it is render-blocking on all 57 pages, and on a phone each extra kilobyte shows up in LCP. Two kinds of rule stay out of it for that reason. `src/styles/tools.css` (the tool frame, the shared tool vocabulary, and the product CTA under a tool) is imported by each tool component rather than by `global.css`, so only a page with a calculator, assessment, quiz or poll carries it. A component that renders on a page or two keeps its rules in its own `<style is:global>`, with the same selectors it would have had in a layer file: `ShowcaseCarousel`, `ReviewCard`, `StepItem`, `FactRow`, `StatTile`, `PillToggle`. Moving them out cut about 4.5KB of CSS from every other page. A rule that moves out of a layer file must not depend on coming after a layer rule of equal specificity, since component CSS can land before or after `global.css`: the carousel's slide rule became `.showcase .showcase-track > *` for exactly that reason, so it beats `.card`'s transition wherever it lands.
- Components live in `src/components/atoms/`, `molecules/`, and `organisms/`. The calculators, the quiz, the assessments, `Poll`, and `ProductPromo` stay at the `src/components/` root, because articles import them by path from MDX.

### Layout primitives (`organisms.css`)

- **`.band`**: a full-bleed section with `--space-section` vertical padding (64 to 128px). `.band--sunken` (also `.band--surface`) puts it on the warm `--color-bg-sunken`; `.band--inverse` is navy (`--color-bg-inverse`), with headings and copy on the `--color-on-inverse*` roles; `.band--forest` is the same on deep green (`--color-forest`, re-pointing the secondary and muted roles to `--color-on-forest-secondary`); `.band--flush-top` drops its top padding to continue the band above (a grid right under a `PageHero`).
- **Two plain bands in a row share one gap**: the second drops its top padding by itself. White on white has no edge to pad against, so stacking both paddings read as a hole in the page.
- **`.band-inner`**: holds content to `--max-width-content` (75rem). **`.band-main`** goes on the `<main>` of a band page, neutralizing the global `main` width and padding.
- **`.card-grid`** (3 columns, 2 at 960px, 1 at 600px), with `--2` and `--4`. Every card in a row is the same width: an uneven bento grid was removed at the owner's request, since uneven product cards read as a ranking.
- **`.kicker`**: a plain small sentence-case label above a display heading ("Budgeting style quiz"). Rare, and only above display-size heads; `.eyebrow-badge` stays the pointer on cards and promos.
- **`.content-block`** / **`.content-block-title`** / **`.content-block-foot`**: the closing chapters of a reading page (FAQ, related articles, more tools, recommended products): a rule, air, one heading size. Identical on articles, calculators, and template pages. **`.card-list`** stacks cards in a narrow column.
- **`.text-link`**: the quiet underlined "All articles →" link for section heads and list feet.
- The Granola system's grain, halftone, rings, and `--texture-field` collage are retired. Color comes from the showcase fields in big rounded panels, never from texture or a decorative gradient.

### Card anatomy (`molecules.css`)

One anatomy for every card: `.card` > `.card-media` (+ `--contain` for product mockups on the product's showcase color, `--art` for tool line art on the navy stage) + `.card-body` > `.card-title` / `.card-desc` / `.card-meta` / `.card-link`. The card is a contained tile: white surface (`--card-bg`), 16px radius (`--card-radius`), hairline border, rest shadow. On hover, behind `@media (hover: hover)`, it lifts 4px (`--card-lift`), takes the hover shadow, and its media scales to 1.03 (`--card-media-scale`) inside `overflow: hidden`, over `--duration-base` with `--ease-out`. The whole card stays one link. Media keep one aspect ratio per card type. Modifier: `.card--row` (media beside the body; stacks at 600px). `--card-lines` sets the description clamp.

- This reverses the Granola rule of "no container around a card" (the brief asked for contained cards). Don't strip the border and shadow off one card type; if the look needs to move, change the `--card-*` tokens so every card moves together.
- These rules are global, not scoped, on purpose: `ArticleGrid` clones cards on the client, and cards render inside `.prose` (the two-up product promos). Card text rules are written as `.card .card-x` (0,2,0) so they beat `.prose p` / `.prose h3` (0,1,1).

### Showcase fields

Each product owns one identity color, a soft mid tone, mapped in one place: `PRODUCT_FIELDS` in `src/consts.ts`. An element opts in with `data-showcase="<field>"`, which sets `--showcase-bg` and `--showcase-on` (its paired text color) for everything inside it (`tokens/components.css`). The same color appears everywhere that product is shown: the homepage carousel, the product page hero, product cards, bundles, and in-article promos.

| Template | Field |
|---|---|
| `budget-spreadsheet` | sage |
| `couples-budget-spreadsheet` | lilac |
| `debt-payoff-tracker` | clay |
| `savings-goals-tracker` (and the `sinking-funds-tracker` page) | ochre |
| `net-worth-tracker` | blue |
| `credit-card-tracker` | slate |
| `biweekly-paycheck-planner` | apricot |
| `wedding-budget-tracker` | rose |
| `travel-budget-tracker` | lagoon |
| `yearly-budget-planner` | lime |
| `50-30-20-budget-spreadsheet` | orchid |

- **These match Etsy.** The owner picked this set in December 2026 for the Etsy images, videos and PDFs, and asked for the site to match. The values are the `--product-*` primitives here and `brand/palette.js` in the etsy repo: change both together. The first pastel tints (too pale) and two deeper sets (too heavy) were turned down, so stay at this depth. `--field-sky-tint`, `--field-indigo-tint` and `--field-honey-tint` remain only for the homepage step chips and the quiz band.
- A showcase color is a field, never text color or small decoration.
- A new template adds one line to `PRODUCT_FIELDS`; nothing else needs wiring.

### Components (`src/components`)

- Atoms: `Button`, `IconButton` (round, 44px, inset ring), `Icon` (one stroke icon set drawn in `currentColor`), `TextLink`, `Badge`, `Tag`, `Label`, `Input`, `Select`, `PillToggle`, `Divider`, `Logo` (the wordmark), `FormattedDate`.
- Molecules: `ArticleCard`, `ProductCard`, `ToolCard`, `ReviewCard`, `StepItem`, `FactRow`, `StatTile`, `SectionHead`, `Breadcrumbs`, `TagPills`, `FilterTabs`, `TopicFilterTabs`, `Pagination`, `PaycheckFrequencyNav`, `PinterestSave`.
- Organisms: `Header`, `Footer`, `PageHero`, `ShowcaseCarousel`, `ProductGrid`, `ArticleGrid`, `Faq`, `CtaBanner`, `Toc`, `ReadingProgress`, `TableScroll`, `CookieConsent`.

- **`PageHero`**: the centered opener on every top-level page. `size="hero"` (homepage, `--text-hero`) or `"page"` (`--text-display`), always on the white page. Takes `crumbs` (rendered centered via `Breadcrumbs centered`). A hero with crumbs left-aligns all of its content below 600px, trail included, since a breadcrumb reads as a path from the left edge; heroes without crumbs (homepage, 404) stay centered at every width. Slots: `before` (badge, glyph), default (buttons, `TopicFilterTabs centered`), `after`. Used by the homepage, `/articles/` and tag archives, `/spreadsheets/`, `/tools/`, About, and the 404.
- **`SectionHead`**: the `h2` that opens a band: the title, the description under it, then the `.text-link`. `align="center"` is the default (the Acuity rhythm), `"start"` where a band reads from the left; `size="section"` (`--text-section`, default), `"display"` (`--text-display`), or `"compact"` (`--text-h2`, body-size description, paired with `align="start"`); optional `kicker`; `reveal` marks it for the scroll reveal.
- **Never put a centered `SectionHead` directly under a `PageHero`.** Two centered heads at nearly the same size read as two heroes stacked, and the owner asked for it gone. On a listing page the grid follows the hero and the first section's `h2` is `.sr-only`, with `FilterTabs` in the hero if the page has groups (`/tools/`). On a page whose sections differ in kind (the `/guides/` hubs), every head is `align="start" size="compact"`.
- **`FilterTabs`**: the tab row under a listing hero. `TopicFilterTabs` wraps it with links to the tag archives. `/tools/` passes section anchors, which its script turns into an in-place filter; without JavaScript they jump to the section, and `/tools/#assessments` links to a filtered view.
- **`ArticleCard`**: `variant="grid"` (listings, and the homepage, where the pinned article is simply the first card) or `"compact"` (small thumbnail row for "Related articles"; stays a row on phones). Build its data with `toArticleCard()` from `src/utils/articles.ts`, which is also where `getSortedArticles()` and `getRelatedArticles()` live.
- **`ProductCard`** / **`ProductGrid`**: every product card is the uncropped `midImage` centered on the product's showcase color, an optional `.badge-overlay`, then the name and description. Pass `template` and it reads everything from the collection; any field can be overridden, and extra attributes pass through to the `<a>` (the template page's bundle cards use this for their Etsy links and the theme toggle's `data-dark-url`/`data-light-url`). `ProductGrid` lays out a list of templates as `layout="grid"` in equal columns (`columns` 2/3/4, default 3) or `layout="rail"`, which renders a `ShowcaseCarousel` of `ProductCard variant="showcase"` slides (`label` names it, `railCta` tags its buttons).
- **`ShowcaseCarousel`**: native horizontal scrolling with snap points (swipe, trackpad, shift-wheel, and the keyboard once the track has focus), the active panel centered, its neighbors at `--showcase-peek-scale` (0.92) and a little lower, transforms over `--duration-slow`. Previous/next `IconButton`s under the row disable at either end. No autoplay: a row the visitor didn't move should stay where they left it. Its layout lives in the component's own `<style is:global>` (`.showcase`): global because the slides are child components that scoped styles can't reach, and in the component so it ships only with it.
- **`ToolCard`**: `variant="card"` (the tool's white line `illustration` on the navy stage; tools index, About, the 404, and the homepage) or `"row"` (list row with a Calculator/Assessment badge; calculator "More free tools").
- **`ReviewCard`**, **`StepItem`**, **`FactRow`**, **`StatTile`**: the proof and steps pieces. `StatTile` sets its figure in Geist Mono.
- **`Faq`**: the only FAQ. Renders the accordion and its FAQPage JSON-LD together (pass `schema={false}` only for demos), slug ids per question so `#question-slug` links open on arrival, animated collapse, a ring-and-plus icon. `layout="stack"` (reading columns; pass `class="content-block"`) or `"split"` (bands). `html` renders answers as trusted HTML (calculator pages).
- **`CtaBanner`**: the closing call to action: a contained navy panel (24px radius) inside the content width, a centered white heading, `inverse` and `inverse-outline` buttons. `external` swaps the arrow for the external-link glyph and opens a new tab. It replaced the texture-field collage.
- **`Toc`** / **`ReadingProgress`**: the sticky "On this page" rail with scroll-spy (default slot under the list for the mini promo) and the phone-width progress bar, shared by the article and calculator layouts.
- Helpers in `src/consts.ts`: `templateName()` (drops the "for Google Sheets & Excel" suffix on cards; it was an inline regex in seven places), `readTime()`, and `PRODUCT_FIELDS`. `toolId()` is in `src/data/tools.ts`.

Placement rules for a parent that needs to position a child component's root (e.g. aligning `.content-block` sections under a TOC grid) use `:global(...)`: Astro's attribute scoping does not reach a child component's elements.

## Motion

One small vanilla script, `src/scripts/motion.ts` (loaded by `BaseLayout`), plus CSS. No animation library. Animate only `opacity` and `transform`, so nothing shifts layout.

- Durations: `--duration-fast` (150ms) for color and background changes, `--duration-base` (250ms) for card lifts and the header fade, `--duration-slow` (500ms) for reveals, the carousel, and the review crossfade. Easings: `--ease-out` for most things, `--ease-in-out` for crossfades, `--ease-in` for button color changes.
- **Scroll reveal.** An element with `data-reveal`, or each child of a `data-reveal-stagger` container, fades in and rises 16px, once, when 15% of it enters the viewport (IntersectionObserver). Children stagger 60ms apart, capped at six. `SectionHead` takes a `reveal` prop. Never reveal the hero H1, the standfirst, or anything likely to be the LCP element.
- The hidden state only applies under `html.js` (an inline script in `BaseLayout`'s `<head>` adds the class before first paint) inside `prefers-reduced-motion: no-preference`. Without JavaScript, or with reduced motion, everything is simply visible.
- The reveal is a `backwards`-filled keyframe animation, not a transition on `transform`, so a card's own hover lift still works once it has revealed. A screenshot tool that forces `.is-revealed` and then resizes the page can catch cards mid-replay; that is the capture, not the site.
- **Anything that moves on its own gets a pause.** The product page reviews rotate every 6.5s on desktop. A pause/play button leads their controls (its `aria-label` switches between "Pause reviews" and "Play reviews"), a pointer over the reviews or focus inside them holds the current quote, and rotation starts stopped under reduced motion. That is WCAG 2.2.2. A new autoplaying piece needs all three.
- Lenis smooth scroll stays as it was, with its reduced-motion handling. It intercepts programmatic `scrollIntoView`, so a test that needs a scroll position should use `mouse.wheel`.
- Under reduced motion every item above collapses to an instant state change.

## Typography

Two faces from one family: **Geist** for every word of text (`--font-sans`, `--font-heading`, and `--font-body` all resolve to it), and **Geist Mono** only for calculator result figures and stat numbers (`--font-mono`). The "Simply Sheets" wordmark stays on Aspekta Variable via `--font-logo`. Hierarchy comes from size, tracking, and leading, not from weight and never from a third family. Geist replaced Inter (and, before that, Manrope and DM Sans) in the atomic redesign, as the free stand-in for the reference site's own faces.

- Self-hosted: `public/fonts/GeistVF.woff2` and `public/fonts/GeistMonoVF.woff2` (variable, weights 100 to 900). OFL 1.1, licence at `public/fonts/Geist-OFL-LICENSE.txt`; keep it there. The `@font-face` rules live in `src/styles/fonts.css`, which `global.css` imports and Astro inlines into every page, each with a metric-matched fallback: `Geist Fallback` is Arial at `size-adjust: 105.85%` with Geist's ascent and descent, so the swap doesn't shift layout; Geist Mono is as wide as Courier and needs no adjustment. `BaseHead.astro` preloads `GeistVF.woff2` only; the mono face appears below the fold.
- `InterVF.woff2` and its licence stay in `public/fonts/` because `scripts/pins/make_pin.py` renders pin images with Inter. The site's CSS no longer uses it.
- The site doesn't load fonts from Google Fonts' CDN: self-hosting lets the browser find the file while parsing the HTML instead of after a round trip to a third-party stylesheet. Don't swap this for a `<link>` to `fonts.googleapis.com`.
- The font tokens stay separate names so components can say what a piece of text is (`--font-sans` for UI and labels, `--font-body` on `body` once, inherited by reading copy), even though they resolve to one face.
- The logo mark is ink, not blue: `Logo.astro` draws it inline in `currentColor`, so it takes the wordmark's color, `--color-text` (`#222222`) in the header and white on the navy footer. `public/images/logo-svg.svg` is the same mark in `#222222`. So are the favicons (`favicon.ico` at 16/32/48px, `logo-favicon.png`), the app icons (`apple-touch-icon.png`, `icon-192`/`icon-512` and their maskable versions) and `logo-256px.jpg` (the publisher logo in JSON-LD): each is the mark in `#222222` on its own unchanged background.
- `--font-logo` (`"Aspekta Variable", system-ui, -apple-system, sans-serif`) is used in exactly two places, `.site-logo` in `Header.astro` and `.footer-logo-link` in `Footer.astro`. Its licence file (`public/fonts/Aspekta-OFL-LICENSE.txt`) stays in place. Don't point any other element at `--font-logo`.
- **Mono discipline.** Geist Mono is for figures that are results: calculator result values, the hero result card, and `StatTile`. Not prices (the product price is Geist at medium weight with tabular figures), and never words: the debt-free date and the three-paycheck month names render as text, excluded with `:not([data-role='date'], [data-role='value'])`.
- `font-variant-numeric: tabular-nums` on every number that sits in a column or updates live: calculator fields and results (the `.tool-frame` rule covers outputs and result values), tables, stat tiles, and prices.
- **Weight discipline: nothing on the site is heavier than 500** (an owner rule). There are two weights: body at `--weight-normal` (400); headings, card titles, FAQ questions, buttons, and small labels at `--weight-medium` (500). A `--weight-semibold` (600) for small labels existed and was removed, so nobody reaches for it again; a label is set apart by size, tracking, and the secondary tone instead. `b`, `strong`, `th`, and `optgroup`, which browsers draw at 700, are capped at 500 in `base.css`, so bold in prose, FAQ answers, calculator copy, or legal pages comes out medium. Reaching for bold on a heading is the wrong fix; make it bigger or tighten its tracking.
- Tracking is a hierarchy tool: `--tracking-hero` (-0.03em) for the homepage H1, `--tracking-display` (-0.025em) for page heroes and display heads, `--tracking-section` (-0.02em) for section heads, `--tracking-snug` (-0.01em) for headings and buttons, `--tracking-normal` (0) for body, `--tracking-label` (0.035em) for small labels in sentence case. Never set body copy at positive tracking.
- **No uppercase anywhere**: no `text-transform: uppercase`, no all-caps strings. Labels are sentence case.
- Headline steps above the h1 to h4 scale: `--text-hero` (36 to 56px, the homepage H1), `--text-display` (32 to 48px, page heroes and display section heads), `--text-section` (28 to 44px, the `h2` that opens a band). `--text-lead` (18 to 20px) is the standfirst under a hero or section title. They are capped well below the reference site's own sizes on purpose: a content site carries more than one idea per screen.
- Every heading and title takes `text-wrap: balance`, so no headline ends on a widow; running copy takes `text-wrap: pretty`. Leading: `--leading-display` (1.1) for display heads, `--leading-snug` (1.3) for small headings and wrapped questions, `--leading-body` (1.6), `--leading-prose` (1.7) for articles.

### Reading copy vs. UI text

`--text-read` and `--text-body` are 17px and 16px on desktop and diverge further on mobile, 18px vs. 16px. Which one to reach for is a question about what the text *is*:

- **`--text-read`** — prose meant to be read in paragraphs: article bodies (`.prose`), calculator intros, FAQ answers. It steps up on a phone, where the column is a third as wide and held further from the eye than the screen size suggests.
- **`--text-body`** — everything else at that size, including text that also has to fit a box: buttons, nav, card titles. It stays at 16px on mobile, where growing costs layout rather than buying legibility.

A paragraph inside a component is reading copy even though it lives in a component. `.debt-subtitle` in `DebtCalculator.astro` is the example: it makes the same kind of point as the article paragraph above it, so it takes `--text-read` and moves with it.

- **Don't hand-roll the bump.** `@media (max-width: 600px) { font-size: 1.125rem }` was written out in four separate places before this token existed, and two of them had already drifted: the template page's FAQ answers never got it at all, and the calculator layout's copy was dead — the `.faq-a` base rule was declared *after* the media query at equal specificity, so source order silently won. A token can't drift that way.
- **The small end of the scale also moves on mobile**, in the `@media (max-width: 600px)` block at the bottom of `tokens/semantic.css`: `--text-small` 14→15px and `--text-xs` 13→14px. This is what keeps calculators in step: they're built almost entirely out of those two tokens, and before the block existed their labels and captions rendered at desktop sizes inside enlarged body copy. The ramp stays in order on a phone: read (18) > body (16) > small (15) > xs (14).

## Eyebrows

The overline label above a heading on a card or promo is the shared `.eyebrow` class in `atoms.css`, always paired with `.eyebrow-badge`: the same chip as `.badge` (`--chip-bg` fill, `--chip-radius` 8px corners, 13px, sentence case). Never hand-roll one. A new visual label above a heading is a `<p>`, so the heading outline doesn't change.

- History: `.eyebrow` once rendered a tinted uppercase pill; that became `.eyebrow-plain` (quiet muted caps), which was replaced by `.eyebrow-badge` because the badge chip read better. `.eyebrow-plain` no longer exists; don't reintroduce it, a bare `.eyebrow` with neither modifier, or caps of any kind.
- The one exception is `.kicker` (see "Layout primitives"): a plain label above a display-size section head. It is not an eyebrow and doesn't replace one; keep it to display heads.
- `.eyebrow-badge` is applied everywhere `.eyebrow` is: `<p class="eyebrow eyebrow-badge">…</p>`, on the sitewide call sites (`ProductPromo`'s interstitial and mini labels, the template page's reviews label, the quiz's related-article label).
- `.eyebrow-badge` deliberately mirrors `.badge`'s values through the same `--chip-*` tokens, so the two can't drift: change the tokens, not one class.
- The base `.eyebrow` class supplies layout only: `display: flex` + `width: fit-content` (not `inline-flex`) so the eyebrow owns its own line rather than letting the next sibling wrap up beside it, `align-self: start` / `justify-self: start` so a flex or grid parent's `stretch` default doesn't pull it across the column, and the bottom margin. Keep both classes on every eyebrow: `.eyebrow` for layout, `.eyebrow-badge` for the look.
- If a local rule needs to adjust an eyebrow, keep it to layout (margins). Astro's scoped styles outrank the global `.eyebrow`/`.eyebrow-badge` classes, so restating color, size, or padding in a component's `<style>` silently wins and re-breaks it.

## Badges

`.badge` in `atoms.css` (the `Badge` and `Tag` atoms) is the **only** chip on the site: product badges ("Best Seller"), article tag pills, platform tags ("Google Sheets"), resource labels. `--chip-bg` fill (warm sand), `--chip-fg` text, 8px corners (`--chip-radius`: rounded rectangles, not pills), 13px, sentence case.

- There were seven near-identical definitions of this before they were consolidated, drifting apart on radius, fill, weight, and text tone. Don't add an eighth. A new badge is warranted only when it is genuinely a different *thing*, not when it appears on a different page.
- **A chip sits on white.** The sand fill only reads against the white page or a white card; on a sunken or emphasis surface it nearly vanishes (1.09:1 on `--color-bg-sunken`). So never put a `.badge` or `.eyebrow-badge` straight onto `.band--sunken`, the tool frame, or any sand panel: give the thing it labels a white surface instead. The sidebar mini promo was a sunken panel holding a chip, and read as one smudge; it is now a white panel with the card hairline. The style guide's demos of rows that carry a badge sit on `demo--white` for the same reason.
- `.badge-overlay` is the one variant: for a chip floating on a product thumbnail. The thumbnail field is a showcase color, so the standard sand fill could vanish against it: the overlay uses a surface fill plus a real border, and carries its own absolute positioning.
- **Local rules may set layout only** (margins, `align-self`). Anything visual belongs in `.badge`. Astro's scoped styles outrank it, so a component that restates `background`, `font-size`, or `border-radius` silently wins and re-forks the badge, which is exactly how the seven came about.
- Both render paths for article tags emit `.badge`: `TagPills.astro` and the client-rendered search results in `ArticleGrid.astro`. If you change one, the other already matches by construction; don't reintroduce a mirrored copy of the chip styles.
- `.compare-badge` in `DebtCalculator.astro` is deliberately *not* a `.badge`. It's an inline qualifier inside a dense comparison row ("Highest rate first"), not a label chip on a card, and a full chip would bloat that row, so it keeps a square chip and tighter padding. It does match `.badge`'s 13px: at 11px it read as unreadable fine print under an 18px paragraph on mobile. Its row (`.compare-meta`) wraps, because the method name plus two variable-width chips does not fit one line at 320px.

### Badges vs. eyebrows

They are different things and should not both appear on the same element:

- A **badge** is a factual attribute of the item ("Best Seller", "Excel", a tag).
- An **eyebrow** is an editorial pointer, saying why the thing below is here.

`ProductPromo`'s interstitial variant enforces this: when an article passes a `label`, the eyebrow renders and the template's generic `badge` stands down, because the article's framing is the more specific of the two.

Eyebrows are deliberately rare, a handful of places sitewide. They look identical to a badge, so the distinction that matters is semantic: reach for a badge when the label is a factual attribute, an eyebrow when it's editorializing about what's below it. Don't let the shared look tempt you into using one component's class for the other's job: `.badge` on something that should own its own line above a heading loses `.eyebrow`'s layout guarantees.

## Table Scroll Affordance

`TableScroll.astro` (included by both `ArticleLayout` and `CalculatorLayout`, so a table in a tool page's content sections gets the same treatment) wraps every `.prose table` in a `.table-scroll-wrap` and appends the scroll rail described below, at **every** viewport width, since the script doesn't check one.

Their CSS therefore has to live outside the `max-width: 600px` block, and visibility is gated on state classes the script sets only when the table genuinely overflows. When those styles were scoped to the mobile block, the hint had no styles at all on desktop and rendered as a stray, permanently visible line of text in the middle of the article. If you touch this, check a desktop article with a table before shipping.

The affordance is a single **scroll rail** — a drawn scrollbar under the table, shown only when `.is-scrollable` is set. It says both *that* there is more and *how much*, because the thumb's width is the visible fraction. Mobile browsers hide the native scrollbar until you're already scrolling, which is too late to advertise that you can.

Edge fades, a "Swipe to scroll" chip, and a one-time nudge animation were each tried and removed. The fades said "there is more" without saying how much; the chip covered the data it pointed at; the nudge was more motion than the job needed.

Three details that are load-bearing:

- **The script wraps `.prose table:not(.calc-table)`.** Calculator tables opt out of scrolling on purpose — they set `display: table` + `table-layout: fixed` so their columns stay aligned inside an article. Wrapping one gave it the wrap's mobile right-bleed while leaving it unable to scroll, producing a table 24px wider than the column, pinned flush to the screen edge with its last header clipped and unreachable.
- **The wrap bleeds to the screen edge; the rail does not.** The table running off the edge is the point; the rail is a control, so it stays inside the text column. That override lives *after* the base `.table-scroll-rail` rule — both are single-class selectors, so source order decides, and the same declaration placed in the earlier mobile block simply lost.
- **The last row carries no bottom rule.** The rail sits just under the table, and a rule on the final row landed directly above it so the two read as one doubled line.

## Buttons

`.btn` plus one variant, defined in `atoms.css`; the `Button` atom emits it (`variant`, `size`, `arrow`, `cta`). Rounded rectangles, not pills: `--btn-radius` is 12px. Medium weight, no shadows, color and background transitions on `--ease-in`, `:active` scale.

- Variants: `.btn-primary` (navy fill, `--color-action`), `.btn-secondary` (a navy outline on transparent, so a pair reads as one strong choice and one quieter one), `.btn-inverse` (white, for navy and forest fields), `.btn-inverse-outline` (a white outline on navy), `.btn-brand` (the sky field, `--color-brand`, navy text), `.btn-ghost`. Sizes: `.btn-sm` (36px), default (44px), `.btn-lg` (52px). `.calc-product-link` uses the secondary outline; the header CTA is primary.
- `--color-brand` is a **field color, never text.** It is not `--color-accent-info`, which is the link/UI blue that has to pass contrast as text and is far too dark to sit behind ink.
- **Buttons always hug their label, at every width.** None stretches to fill a phone: no `width: 100%` on a `.btn`, on `.calc-product-link`, or on a CTA wrapper that makes its button a block. The homepage hero's pair used to go full width and stack below 600px, and several CTAs did the same; all of that was removed at the owner's request. On a phone, a pair that doesn't fit one row simply wraps onto two lines of hugging buttons. Keep labels short enough to fit one line in a ~340px phone column. Answer tiles in quizzes, assessments, and polls are not buttons in this sense and stay full width.
- **Arrows only where they tell you something**, and never in a container:
  - `.btn-arrow` (the `Button` atom's `arrow="internal"`) adds one plain trailing arrow to a button that takes you to another page on the site. `.calc-product-link` carries the same arrow automatically. It is a mask filled with `currentColor` (the `--glyph-arrow` data URI in `atoms.css`), so it takes each variant's own text color with no per-variant wiring, and nudges right on hover. Don't type a `&rarr;` character into a button: an arrow character in a webfont is a fallback lottery and lands off-center and off-weight.
  - A button that leaves for Etsy (new tab) carries the up-right external-link icon instead (`class="arrow external-icon"`), never the forward arrow.
  - A button that acts in place (a form step, a toggle) or goes back ("Back to the homepage" on the 404) carries no arrow. The sinking-fund assessment's "Calculate your monthly savings" keeps one because it navigates to the calculator.
  - The arrow once sat in an inverted disc inside the pill's right edge. That was removed as heavier than the job needs; don't reintroduce a container around it.
  - Plain text links (`.text-link`, card links, the sidebar mini promo) keep their text `&rarr;`; this rule is about buttons.
- `.btn` stays `justify-content: center`, so a label and its arrow sit together as one centered group inside the button.

### Tap targets

Every control is at least 44 x 44px under a finger: default buttons and `IconButton` are 44px, inputs 44px (48 on a phone). Small standalone links and controls that draw smaller (breadcrumb links, `.text-link`, the footer logo, the homepage review product links, the hero pill, `.btn-sm`, `.pill-toggle`, and the calculator split pills) carry a transparent hit layer: a `::before` centered on the element, at least 44 x 44px ("Hit area" in `atoms.css`). Nothing moves.

- It is `::before` because `.btn-arrow` draws its glyph with `::after`.
- `overflow: hidden` clips the layer, which is why the header logo (clipped for its ellipsis) grows its own box to 44px tall instead.
- Inline links inside running text are exempt.
- A new small control joins the selector list rather than growing its drawn size. Check it by hit-testing 21px from its center, not by reading its box: `getBoundingClientRect()` doesn't see the layer.

## Navigation

`Header.astro` is a full-width bar, not a floating pill: sticky in normal flow, flush to the viewport top (never `position: fixed`, which would make every page reserve matching top padding by hand and hide its own first heading if it forgot), over a `saturate(180%) blur(16px)` backdrop filter, with a single hairline bottom border once the page scrolls: no shadow, no rounded corners. `.header-inner` pins the logo/links/CTA row to `--max-width` of content (its cap adds the gutter back, the way `main` is sized, so the logo and CTA land on the same edges as every band and the footer; a bare `--max-width` cap left the bar 48px narrower than the page) and centers it, while `.header-shell` itself spans the full viewport width so the border runs edge to edge, Stripe-nav style.

- At the top of the page the bar is transparent (`--header-bg`) over the white hero, and its bottom border is transparent too. The header script adds `.is-scrolled` once the page has moved 8px: the bar takes `--header-bg-scrolled` (92% white) and the `--header-border` hairline fades in. At the top there is nothing for a hairline to separate.
- Desktop (≥860px): logo on the left, the links centered, the CTA on the right (`minmax(0, 1fr) auto minmax(0, 1fr)`, so the links sit on the page's true center whatever the logo and CTA widths). The CTA is a small primary button (`btn btn-primary btn-sm`). The redesign brief moved the links back to the center and made the CTA primary; before it the owner had chosen the links right-aligned beside a soft `btn-secondary` pill. Below that the bar is **logo + menu button only**: the CTA is hidden, since the quiz already sits in the dropdown panel and a second pill beside the menu button both squeezed the wordmark and put two competing weights side by side.
- The menu button is a **ring, not a fill**: the `IconButton` look (`--icon-btn-size` 44px, a white surface, the `--icon-btn-ring` hairline, `--icon-btn-ring-hover` on hover) and an ink glyph. It was a solid ink disc, which made it the darkest element on the page sitting on the lightest and read as harsh. Bare bars with no container at all were tried too and dropped: without an edge the glyph stops reading as a control, and it needs a negative margin to sit right, because the 40px box is much wider than the mark inside it. The container still says "this is a button"; the glyph carries the contrast.
- **The ring is an inset box-shadow, never a `border`.** The two bars are absolutely positioned, so they resolve against the button's padding box — which `box-sizing: border-box` shrinks by the border width. A real 1px border drops the glyph a further 1px off centre, in the X state as well. The shadow draws an identical ring and leaves the geometry exactly as it was when the button was filled.
- Its `:hover` is behind `@media (hover: hover)`, unlike the fill it replaced. A stuck hover after a tap was nearly invisible as a slightly lighter ink disc; on a ghost control it leaves a filled panel sitting there.
- The mobile panel is a floating card hung under the bar with a blurred backdrop, not a full-screen takeover — the page stays visible behind it. It has a focus trap, Escape handling, and outside-click close; keep all three if you touch the script.
- **The panel's `left`/`right` match `.header-inner`'s own gutter** (`max(var(--space-md), env(safe-area-inset-*))`), not a plain `0`. Absolute positioning resolves against the *padding box* of the nearest positioned ancestor (`.header-inner`), which is the outer edge of that padding — so `0` ignored the gutter entirely and stretched the panel flush to the screen edges instead of floating inside it.
- **Below 860px the bar auto-hides on scroll**: it slides out on scroll-down (past its own height) and back in on scroll-up, via a `nav-hidden` class toggled by a scroll listener in the component's script, rather than staying permanently docked. It never hides while the dropdown is open. This is mobile-only — the script checks `matchMedia('(max-width: 859.98px)')` before touching the class, and the CSS forces `transform: none` at the desktop breakpoint as a second guard in case the class is still set after a resize. `position: sticky` is what makes this possible: the bar has to already be pinned to the viewport for a transform to bring it back mid-scroll, so don't swap it for `static` while working on this.
- **On open, focus goes to the panel itself** (`tabindex="-1"`, `outline: none`), not to its first link. Focusing the first link drew a focus ring around "Home" on some opens and not others, including after a plain tap: a link can legitimately show a ring, and whether it does after a programmatic `.focus()` is left to each browser's `:focus-visible` heuristic, which varies by engine and by what the user last did. Focusing the dialog is also what a screen reader wants — it announces "Menu, dialog" before the contents rather than jumping straight to "Home, link". The links keep their real rings on Tab. If you re-point this at an element inside the panel, the ring comes back.
- The focus trap's shift-Tab guard has to name the panel explicitly (`active === menu`), because `Node.contains()` counts a node as containing itself — otherwise the just-opened state reads as "already somewhere inside" and shift-Tab escapes the dialog on the first press.
- With the CTA gone from the mobile bar there is room for the full wordmark at every width, down to 320px (rechecked in the redesign at 320/360/390). `.site-logo` is `min-height: 2.75rem` so the logo is a full tap target; it can't take the shared hit layer, because its `overflow: hidden` (for the ellipsis) would clip it. If you add anything back to the bar, re-check 320/360/390px for truncation before shipping. It was tight enough to force a mark-only logo the last time something else lived there.
- Under edge-to-edge rendering (an installed PWA, or Android Chrome's default) the page draws behind the system status bar. `viewport-fit=cover` in `BaseHead.astro` is what makes `env(safe-area-inset-*)` report real values; the bar offsets by the top inset, and `body::before` in `base.css` paints a page-coloured shield over that strip so no content ever scrolls up behind the clock and battery. The shield has to be `position: fixed`: padding on `<body>` is part of the document flow and scrolls away, so it only holds content clear at scroll position zero. All of it collapses to nothing in an ordinary browser tab, where every inset is `0px`.
- Never re-set `padding-left`/`padding-right` (or a `padding-inline` shorthand) on `.header-inner` in a media query. It would reset the base rule's `max(--space-md, env(safe-area-inset-*))` back to a plain gutter and let a landscape notch clip the bar.
- `--header-offset` is the clearance below the bar. Sticky rails and `scroll-margin-top` on anchor targets read it — don't hardcode a pixel value, it needs to move in step if the header's height ever changes.

## Calculator Components

When building new calculators, follow the pattern in `src/components/BudgetCalculator.astro`:

- Generate a unique ID: `const id = Math.random().toString(36).slice(2, 10)`
- Use `<script is:inline define:vars={{ id }}>` for client-side JS
- Pill button pattern (`.calc-months-btn`, `.calc-split-btn`) for toggle selections
- `formatCurrency` / `formatInput` helper functions for currency display
- Buttons inside a calculator hug their label like every button on the site (see "Buttons")
- Place on Tools page (`src/pages/tools/`) and add to the tools index grid
- Every calculator must exist in **two places**: embedded in the relevant article (via `.mdx` import) and as a **standalone tool page** in `src/pages/tools/` with its own SEO-optimized slug, title, and description
- Tool page slugs should include "calculator" (e.g. `emergency-fund-calculator`) since that's what people search for
- Every standalone tool page uses `src/layouts/CalculatorLayout.astro` (mirrors the article layout: sticky TOC left rail with a `ProductPromo variant="mini"` link beneath it, content centered). The page passes `title`, `metaTitle`, `description`, `breadcrumbLabel`, `kind` (`calculator`/`assessment`), `toc` (section anchors), `faq` (renders collapsible Q&A + `FAQPage` JSON-LD), `tags` (drives the auto related-articles list), `productSlug`/`productLabel` (rail mini link + end-of-page interstitial), and `relatedToolUrls` (the "More free tools" grid, drawn from the registry in `src/data/tools.ts`). The calculator component goes in `slot="calculator"`; below it, 3–4 short `<h2 id="...">` content sections (~400–700 words total, question-style headings, natural internal links to articles and `/spreadsheets/` pages). The layout emits `WebApplication` + `BreadcrumbList` JSON-LD automatically; the FAQPage JSON-LD comes from the shared `Faq` component (with `html`, since answers may contain links). "More free tools" is a list of `ToolCard variant="row"` and "Related articles" a list of compact `ArticleCard`s, both as `.content-block` sections, exactly as on article pages.
- When adding a new tool, also add it to the `TOOLS` registry in `src/data/tools.ts` — the tools index page and every "More free tools" grid read from it
- Product CTAs in calculator and assessment components sit *outside* the calculator container, ~24px below it: a `<div class="calc-cta-divider">` followed by `<a class="calc-product-link">`. Both classes live in `src/styles/tools.css`, not in the component's scoped `<style>`: every tool shares one definition, so a new calculator just uses the two classes and inherits the look. The treatment is the secondary/outline button (`btn-secondary` styling), hugging its label and left aligned at every width, with the shared trailing arrow drawn by `atoms.css` (don't add an arrow character to the markup). It was a quiet blue text link before; don't reintroduce that, and don't make it a filled `btn-primary` either. The tool page's rail link and end-of-page promo carry the rest of the product funnel. CTAs that link to another free tool (e.g. assessment → calculator) stay as buttons inside the container.
- **Every calculator, assessment, and poll is contained in `.tool-frame`** (`src/styles/tools.css`), added to the component's own root element next to its `.calc` / `.quiz` / `.gsc` / `.sfc` / `.visualizer` / `.poll` class, never as a wrapper in a page. So a tool is framed identically inside an article and on its tool page. The frame is a sunken field (`--tool-bg`, the warm `--color-bg-sunken`) with a hairline edge, `--tool-radius` (24px) corners and `--tool-pad` padding, and no shadow. Inputs and answer tiles are white and sit on the field; the hero result is a white card (`--tool-result-bg`) on the rest shadow (`--tool-result-shadow`), so it is the one thing in the frame that lifts. A tool draws any other white surface (tracks, tiles, secondary cards) with `--tool-surface`. The Granola frame was a flat warm field with no edge, and it flipped `--color-bg-panel` to white inside itself so result cards turned white without being edited; that token and the flip are gone, and each surface now names its own role. It tightens its padding and radius (to `--radius-card`) below 600px so multi-row tools keep their width. The `.calc-cta-divider` + `.calc-product-link` pair stays outside the frame. A new calculator adds `tool-frame` to its root and `import '../styles/tools.css';` to its frontmatter, and needs nothing else.
- **One shared tool vocabulary.** What makes the calculators one family lives in `tools.css`, not in each component: every rule there leads with `html .tool-frame` (0,2,1), one type selector above a tool's own scoped class (0,2,0), and sets only the look. Widths, grids, and spacing stay with the component. A new calculator that reuses the existing class names (`.calc-field`, `.calc-split-btn`, `.calc-highlight`, `.calc-result-value`, `.quiz-option`) gets all of it for free; one that invents a new name joins the matching `:is()` list.
  - **Fields** (`.calc-field` and kin, selects, date and custom inputs): white `--input-bg`, `--input-radius` (8px), a 1px `--input-border` edge, which is `--color-border-control` (`#858F9D`, 3.27:1 on white, because a field's boundary needs 3:1), `--input-border-hover` on hover, and on focus the navy `--input-border-focus` plus a 1px ring of the same color. `--input-height` is 44px, 48 on a phone. A prefixed field's wrapper carries the edge and the focus ring; its input stretches to the full height so the whole drawn field takes the tap.
  - **Toggles** (`.calc-split-btn`, `.tp-pill`, `.gsc-tip-btn`): the `PillToggle` atom's look, white with a `--color-border` edge, `--radius-chip` corners, `--btn-height-sm`; the selected state fills with the action navy.
  - **The hero result** (`.calc-highlight`, `.quiz-result-tip`): a white card with the card border, `--radius-card`, and the rest shadow.
  - **Answer tiles** in quizzes, assessments, and polls: white on the field, 12px corners (`--radius-button`), ink once chosen. Tinted icon chips and progress tracks stay edgeless.
  - No 1.5px borders and no `--color-text-muted` hover edges: those mismatches were cleaned up together, and one edge weight inside a frame is what keeps a dense tool calm.
- Calculators stay uniform with each other: labels above fields (`.calc-label`, `--text-small`, `--color-text`), bordered `.calc-field` inputs at `--input-height`, the single `.calc-highlight` card reserved for the hero result, its figure in Geist Mono (see "Typography"), and supporting numbers as flush label/value rows or a `.calc-table`, in tabular figures. Inputs never get wrapped in a gray filled panel, and row controls (hide/remove) belong in the row's own flow, never absolutely positioned over a field. `DebtFreeDateCalculator.astro` is the reference for a multi-row calculator.

### Calculator Color System

Calculators and assessments stay grayscale-first, but may use a small, consistent set of semantic accent tokens (defined in `tokens.css`) for progress bars, result icons, and status indicators — never as arbitrary decoration:

- `--color-accent-positive` / `--color-accent-positive-bg` (green) — favorable, on track, more of this is good (e.g. the savings share of a 50/30/20 split, a "ready" assessment result).
- `--color-accent-caution` / `--color-accent-caution-bg` (amber/orange) — discretionary or worth a second look, not bad, just flexible (e.g. "wants" spending, an "almost there" assessment result).
- `--color-accent-critical` / `--color-accent-critical-bg` (red) — needs attention. Use sparingly.
- `--color-accent-info` / `--color-accent-info-bg` (blue) — neutral or essential, no judgment attached (e.g. "needs" spending, a valid alternative path).

Don't apply these to a comparison between two equally valid choices (debt snowball vs. avalanche, the four budgeting styles, etc.) — coloring one option green and the other something else implies it's objectively better when it isn't. Those stay grayscale, or keep their own separate identity colors if they already have them.

The debt snowball vs. avalanche comparison (`DebtCalculator.astro`) uses `--color-debt-avalanche` (the site's accent blue, `--color-accent-info`) for the avalanche bar and `--color-debt-snowball` (a dedicated slate) for the snowball bar, both defined in `tokens.css`. No green/red judgment implied — just enough distinction to tell the two bars apart. The bars themselves plot total interest paid (shorter is better), with the actual dollar-and-months advantage stated in the copy below them, computed from a small illustrative payoff simulation in the component's script — not a color-coded "winner."

## Content Schema

Defined in `src/content.config.ts`. Key optional fields:

- `image`: article photo path, `/images/article-{slug}.jpg` (see "Article Card Images"; same file as `cardImage`)
- `cardImage`: same file as `image`
- `tags` — array of tag slugs
- `products`: two template ids for the end-of-article cards, overriding the tag mapping
- `faq` — array of `{ question, answer }` objects
- `relatedProduct` — `{ name, url }` (currently unused in layout)

## Design Tokens

Three tiers in `src/styles/tokens/`, imported in order by `src/styles/tokens.css`:

1. **Primitives** (`primitives.css`): raw values named for what they are. `--ink-900`, `--navy-900`/`--navy-800`, the `--slate-*` steps, the `--sand-*` steps, the showcase hues (`--indigo-*`, `--honey-*`, `--chartreuse-*`, `--sky-*`, `--forest-*`, `--oxblood-*`), the signal scales, `--space-1` to `--space-10` (a 4px base), `--radius-8` to `--radius-24`, `--ms-*` durations, `--curve-*` easings, and `--shadow-rgb`. **Components never read a primitive.**
2. **Semantic** (`semantic.css`): roles. Text, surfaces, inverse roles, borders, action, focus, the showcase fields (`--field-*`), the calculator accents, the type scale, leading, tracking, weights, t-shirt spacing (`--space-2xs` to `--space-3xl`), `--space-section`, widths, radii by job, shadows, durations, and easings.
3. **Component** (`components.css`): knobs per component, reading semantic roles only: `--btn-*`, `--icon-btn-*`, `--chip-*`, `--input-*`, `--card-*`, `--header-*`, `--footer-bg`, `--tool-*`, `--showcase-*`, `--toc-active`, `--focus-ring-*`. The `[data-showcase]` field rules live here too.

Key tokens:

- Colors: `--color-text`, `--color-text-heading`, `--color-text-secondary`, `--color-text-muted`, `--color-bg`, `--color-bg-sunken`, `--color-border`, `--color-action`, etc. (see "Surfaces" below).
- Spacing: `--space-2xs` (4) through `--space-3xl` (128); `--space-section` (64 to 128px) is a band's vertical padding.
- Layout: `--max-width` (header, 75rem), `--max-width-content` (band content, 75rem), `--max-width-narrow` (reading column, 42rem), `--gutter-page`, `--header-offset`.
- Radius by job: `--radius-input` and `--radius-chip` (8px), `--radius-button` (12px), `--radius-card` (16px), `--radius-panel` (24px: showcase panels, the tool frame, the quiz and closing panels), `--radius-full`.
- Shadows: `--shadow-rest` (cards at rest), `--shadow-hover`, `--shadow-overlay` (menus, the cookie banner), `--shadow-focus-halo` (a soft ring around focused fields), `--shadow-image-edge` (an inset hairline that keeps a pale photo from bleeding into white). They are navy-tinted (`--shadow-rgb` is 27, 39, 55), so a lifted card picks up the brand's ink rather than grey.
- Motion: `--duration-fast`/`-base`/`-slow` (150/250/500ms), `--ease-out`, `--ease-in-out`, `--ease-in` (see "Motion").
- Typography: `--text-body`, `--text-read`, `--text-h1` through `--text-h4`, `--text-small`, `--text-xs`; weights `--weight-normal` (400) and `--weight-medium` (500), and nothing heavier.
- The Granola-era alias names (`--radius-sm`/`md`/`lg`/`xl`, `--tracking-tight`/`heading`/`caps`, `--color-btn*`, `--text-body-lg`, `--space-band`, `--tint-sky`, `--color-bg-panel`, the `--gradient-*` and texture tokens) are gone. Use the names above.
- **No decorative gradients**, and components don't hard-code a hex or an `rgba()`: add a token.

### Surfaces are a layering vocabulary

Navy ink on white, a warm sunken sand, and deep navy for inverse fields. Which surface to use is a question about depth, not taste:

- `--color-bg` and `--color-bg-surface` (both `#FFFFFF`): the page, and cards on it. A card reads as raised by its hairline edge and the rest shadow.
- There is no hero wash. A cream gradient (`--color-bg-wash`, `#FBF2E2`) used to fade down from the top of every `PageHero`; the owner found it too yellow and asked for it removed in December 2026, so heroes sit on white. Don't bring it back, lighter or not.
- `--color-bg-sunken` (`#F7F5F1`): a recessed band (`.band--sunken`), the tool frame, and media fields with no showcase color. `--color-bg-emphasis` (`#EFEBE4`) is the next step: chips and hover fills.
- `--color-bg-inverse` (`#1B2737`, deep navy): the about band, the closing panel, the footer, and the tool card stage, with `--color-on-inverse` (white, 15.09:1), `--color-on-inverse-secondary` (`#C3CCD7`, 9.30:1), and `--color-on-inverse-muted` (`#A9B4C2`, 7.18:1) for text on it. `--color-on-inverse-dim` (`#6B7686`, 3.28:1) is only for the unlit words of the homepage's scroll-lit note, which are large text; it was 1.67:1 for a while, which made a half-scrolled note unreadable.
- `--color-forest` (`#24432F`): the second dark field (`.band--forest`), white text 10.94:1, `--color-on-forest-secondary` (`#B7CDBD`) 6.50:1.
- The showcase fields (see "Showcase fields"): bold color only in big rounded panels around product imagery, never as text color or small decoration.

Text: `--color-text` (`#222222`) for body copy, `--color-text-heading` (`#283849`, navy) for headings, `--color-text-secondary` (`#4B5767`), `--color-text-muted` (`#56606E`). Links and primary buttons use the navy action color.

Borders come in four weights: `--color-border-hairline` (cards, subtle dividers), `--color-border` (default), `--color-border-strong` (emphasized and hover edges), and `--color-border-control` (`#858F9D`, 3.27:1 on white) for input edges, which need 3:1 as the boundary of a field.

Every text role has to clear WCAG AA (4.5:1) against white, the sunken and emphasis sands, *and* any showcase field it can sit on. On the product fields only heading ink passes (5.65:1 at worst), so put secondary and muted text on the page or the card body, never on the field. The style guide prints these ratios for every swatch; check any new text color against all of them before shipping it.

Every interactive element shows a visible `:focus-visible` ring: `--focus-ring-width` (2px) of `--focus-ring-color` (navy; components on navy fields re-point it to white) at a 2px offset.
