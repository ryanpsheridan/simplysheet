# Redesign inventory

The record of what the atomic redesign moved where. Written in phase 0, before
any visual change, and kept as the map of the old component set onto the new
layers. The facts in each entry (props, importers, `data-cta` values) were read
from the source at the start of the work.

## Routes

Every route the build emits (61 HTML files, counting `/404.html`):

- `/`, `/about/`, `/404.html`, `/privacy/`, `/terms/`, `/style-guide/` (noindex)
- `/articles/`, `/articles/2/`, 19 article pages under `/articles/<slug>/`
- `/articles/tag/<tag>/` for each of the seven tags in `ALL_TAGS`
- `/spreadsheets/`, six template pages under `/spreadsheets/<slug>/`, and
  `/spreadsheets/sinking-funds-tracker/` (its own page, not a template)
- `/tools/` and 13 tool pages under `/tools/<slug>/`
- `/guides/budgeting-for-couples/`, `/guides/biweekly-budget/`
- `/quiz/budgeting-style/`
- Redirect stubs: `/calculators/50-30-20-budget-calculator/`,
  `/tools/debt-snowball-avalanche-calculator/`

## Layouts (templates)

| Layout | Used by | Shape |
|---|---|---|
| `BaseLayout` | homepage, indexes, About, 404, legal, hubs, quiz, style guide | Header, slot, Footer, Lenis |
| `ArticleLayout` | `/articles/<slug>/` | Breadcrumbs, TOC rail + reading column, related, FAQ, product rows |
| `CalculatorLayout` | 13 tool pages | Breadcrumbs, TOC rail + reading column, tool, prose, FAQ, more tools, related, promo |
| `TemplateLayout` | six template pages | product hero, details, guide, bundles, reviews, extras, more spreadsheets |
| `HubLayout` | two `/guides/` pages | PageHero, tools, guide, articles, products, FAQ |
| `LegalLayout` | `/privacy/`, `/terms/` | PageHero, reading column |

## Atomic layers

```
src/components/
  atoms/       Button, IconButton, TextLink, Icon, Badge, Tag, Label, Input,
               Select, PillToggle, Divider, Logo, FormattedDate
  molecules/   ArticleCard, ProductCard, ToolCard, ReviewCard, StepItem,
               FactRow, StatTile, FormField, AccordionItem, NavLink,
               Breadcrumbs, Pagination, TopicFilterTabs, TagPills, ActionRow,
               PinterestSave, PaycheckFrequencyNav, SectionHead
  organisms/   Header, Footer, PageHero, Section, CardGrid, ProductGrid,
               ShowcaseCarousel, Faq, CtaBanner, Toc, ReadingProgress,
               TableScroll, CookieConsent, ArticleGrid
src/components/  (unchanged paths) BaseHead, ProductPromo, Poll, every
               calculator and assessment, BudgetingStyleQuiz
```

The card base, the tool frame, and the reviews carousel are CSS organisms
rather than components: the card anatomy has to stay global because
`ArticleGrid` clones server-rendered cards on the client and cards render
inside `.prose`; the tool frame is the root class of each tool component; the
reviews carousel is TemplateLayout's own markup and inline script.

Where the CSS lives, and why some of it left the shared layers in phase 9:
`global.css` is inlined into every page head, so every rule in it is
render-blocking on all 57 pages. The vitals check showed text-LCP pages 40 to
90ms slower than the baseline under a throttled phone, and padding the old
homepage with 12KB of unused CSS reproduced the whole gap. Two groups moved
out, with their selectors unchanged:

- `src/styles/tools.css`: the tool frame, the shared tool vocabulary, and the
  `.calc-cta-divider` / `.calc-product-link` pair, out of `organisms.css`.
  Each tool component imports it, so only pages with a tool carry it.
- `<style is:global>` in the component: `ShowcaseCarousel` (from
  `organisms.css`), `ReviewCard`, `StepItem`, `FactRow`, `StatTile` (from
  `molecules.css`), `PillToggle` (from `atoms.css`). Each renders on the
  homepage, the style guide, or both. The carousel's slide rule became
  `.showcase .showcase-track > *` so it still beats `.card` wherever the
  component CSS lands relative to `global.css`.

Components that MDX articles import by relative path stay where they are:
`ProductPromo`, `Poll`, `BudgetCalculator`, `BillSplitCalculator`,
`DebtCalculator`, `EmergencyFundCalculator`, `ExpenseTrackingReadiness`,
`PaycheckCalculator`, `SinkingFundCalculator`, `ThreePaycheckCalculator`. The
other tools (`DebtFreeDateCalculator`, `GroupBillSplitCalculator`,
`BudgetingStyleQuiz`) stay beside them so every tool lives in one place.

## Components

### ArticleCard

- Now: `src/components/ArticleCard.astro`
- Layer: molecule
- New path: `src/components/molecules/ArticleCard.astro`
- Props: `article: ArticleCardData`, `variant?: 'grid' | 'compact'`, `cta: string`, `level?: 'h2' | 'h3'`, `desc?: boolean`, `eager?: boolean`
- Imported by: `src/components/ArticleGrid.astro`, `src/layouts/ArticleLayout.astro`, `src/layouts/CalculatorLayout.astro`, `src/layouts/HubLayout.astro`, `src/layouts/TemplateLayout.astro`, `src/pages/index.astro`, `src/pages/style-guide.astro`
- data-cta rendered: `{cta}`

### ArticleGrid

- Now: `src/components/ArticleGrid.astro`
- Layer: organism
- New path: `src/components/organisms/ArticleGrid.astro`
- Props: `articles: ArticleCardData[]`, `all: ArticleCardData[]`
- Imported by: `src/pages/articles/[...page].astro`, `src/pages/articles/tag/[tag]/[...page].astro`
- data-cta rendered: `(prop) articles_grid_item:${article.id}`

### BaseHead

- Now: `src/components/BaseHead.astro`
- Layer: document head (stays)
- New path: `src/components/BaseHead.astro`
- Props: `title: string`, `description: string`, `image?: string`, `noindex?: boolean`, `type?: 'website' | 'article'`, `pubDate?: Date`, `updatedDate?: Date`
- Imported by: `src/layouts/ArticleLayout.astro`, `src/layouts/BaseLayout.astro`, `src/layouts/CalculatorLayout.astro`, `src/layouts/TemplateLayout.astro`
- data-cta rendered: none

### BillSplitCalculator

- Now: `src/components/BillSplitCalculator.astro`
- Layer: stays at current path (imported by MDX, or a tool beside those that are), recomposed from atoms
- New path: `src/components/BillSplitCalculator.astro`
- Props: none
- Imported by: `src/content/articles/how-to-split-bills-with-different-incomes.mdx`, `src/pages/tools/bill-split-calculator.astro`
- data-cta rendered: `calc_product_link:couples-budget-spreadsheet`, `(prop) calc_product_link:couples-budget-spreadsheet`

### Breadcrumbs

- Now: `src/components/Breadcrumbs.astro`
- Layer: molecule
- New path: `src/components/molecules/Breadcrumbs.astro`
- Props: `crumbs: Crumb[]`, `centered?: boolean`
- Imported by: `src/components/PageHero.astro`, `src/layouts/ArticleLayout.astro`, `src/layouts/CalculatorLayout.astro`, `src/layouts/TemplateLayout.astro`, `src/pages/quiz/budgeting-style.astro`
- data-cta rendered: none

### BudgetCalculator

- Now: `src/components/BudgetCalculator.astro`
- Layer: stays at current path (imported by MDX, or a tool beside those that are), recomposed from atoms
- New path: `src/components/BudgetCalculator.astro`
- Props: `simplified?: boolean`
- Imported by: `src/content/articles/50-30-20-budget-rule.mdx`, `src/pages/tools/50-30-20-budget-calculator.astro`
- data-cta rendered: `calc_product_link:budget-spreadsheet`, `(prop) calc_product_link:budget-spreadsheet`

### BudgetingStyleQuiz

- Now: `src/components/BudgetingStyleQuiz.astro`
- Layer: stays at current path (imported by MDX, or a tool beside those that are), recomposed from atoms
- New path: `src/components/BudgetingStyleQuiz.astro`
- Props: none
- Imported by: `src/pages/quiz/budgeting-style.astro`
- data-cta rendered: `budgeting_quiz_result_cta`, `calc_product_link:budget-spreadsheet`, `(prop) budgeting_quiz_result_cta`, `(prop) calc_product_link:budget-spreadsheet`

### CardRail

- Now: `src/components/CardRail.astro`
- Layer: organism (becomes ShowcaseCarousel)
- New path: `src/components/organisms/ShowcaseCarousel.astro`
- Props: `label: string`, `cta?: string`
- Imported by: `src/components/ProductGrid.astro`
- data-cta rendered: `{cta ? '${cta}`

### CookieConsent

- Now: `src/components/CookieConsent.astro`
- Layer: organism
- New path: `src/components/organisms/CookieConsent.astro`
- Props: none
- Imported by: `src/components/Footer.astro`
- data-cta rendered: none

### CtaBanner

- Now: `src/components/CtaBanner.astro`
- Layer: organism
- New path: `src/components/organisms/CtaBanner.astro`
- Props: `title: string`, `desc?: string`, `href: string`, `label: string`, `cta: string`, `external?: boolean`, `level?: 'h2' | 'h3'`
- Imported by: `src/pages/articles/[...page].astro`, `src/pages/spreadsheets/index.astro`, `src/pages/style-guide.astro`
- data-cta rendered: `{cta}`

### DebtCalculator

- Now: `src/components/DebtCalculator.astro`
- Layer: stays at current path (imported by MDX, or a tool beside those that are), recomposed from atoms
- New path: `src/components/DebtCalculator.astro`
- Props: `showHeader?: boolean`
- Imported by: `src/content/articles/debt-snowball-vs-avalanche.mdx`, `src/content/articles/how-to-pay-off-debt.mdx`, `src/pages/tools/debt-snowball-vs-avalanche-calculator.astro`
- data-cta rendered: `calc_product_link:debt-payoff-tracker`, `(prop) calc_product_link:debt-payoff-tracker`

### DebtFreeDateCalculator

- Now: `src/components/DebtFreeDateCalculator.astro`
- Layer: stays at current path (imported by MDX, or a tool beside those that are), recomposed from atoms
- New path: `src/components/DebtFreeDateCalculator.astro`
- Props: none
- Imported by: `src/pages/tools/debt-free-date-calculator.astro`
- data-cta rendered: `calc_product_link:debt-payoff-tracker`, `(prop) calc_product_link:debt-payoff-tracker`

### EmergencyFundCalculator

- Now: `src/components/EmergencyFundCalculator.astro`
- Layer: stays at current path (imported by MDX, or a tool beside those that are), recomposed from atoms
- New path: `src/components/EmergencyFundCalculator.astro`
- Props: none
- Imported by: `src/content/articles/emergency-fund-sizing.mdx`, `src/pages/style-guide.astro`, `src/pages/tools/emergency-fund-calculator.astro`
- data-cta rendered: `calc_product_link:savings-goals-tracker`, `(prop) calc_product_link:savings-goals-tracker`

### ExpenseTrackingReadiness

- Now: `src/components/ExpenseTrackingReadiness.astro`
- Layer: stays at current path (imported by MDX, or a tool beside those that are), recomposed from atoms
- New path: `src/components/ExpenseTrackingReadiness.astro`
- Props: none
- Imported by: `src/content/articles/track-expenses-before-budgeting.mdx`, `src/pages/tools/expense-tracking-readiness.astro`
- data-cta rendered: `expense_readiness_result_cta`, `calc_product_link:budget-spreadsheet`, `(prop) expense_readiness_result_cta`, `(prop) calc_product_link:budget-spreadsheet`

### Faq

- Now: `src/components/Faq.astro`
- Layer: organism (items as AccordionItem molecules)
- New path: `src/components/organisms/Faq.astro`
- Props: `items: FaqItem[]`, `title?: string`, `desc?: string`, `layout?: 'stack' | 'split'`, `html?: boolean`, `schema?: boolean`, `id?: string`, `class?: string`
- Imported by: `src/layouts/ArticleLayout.astro`, `src/layouts/CalculatorLayout.astro`, `src/layouts/HubLayout.astro`, `src/layouts/TemplateLayout.astro`, `src/pages/index.astro`, `src/pages/style-guide.astro`
- data-cta rendered: none

### Footer

- Now: `src/components/Footer.astro`
- Layer: organism
- New path: `src/components/organisms/Footer.astro`
- Props: none
- Imported by: `src/layouts/ArticleLayout.astro`, `src/layouts/BaseLayout.astro`, `src/layouts/CalculatorLayout.astro`, `src/layouts/TemplateLayout.astro`
- data-cta rendered: `footer_promo_banner`, `footer_link:home`, `footer_link:articles`, `footer_link:tools`, `footer_link:guide_couples`, `footer_link:guide_biweekly`, `footer_link:budgeting_quiz`, `footer_link:about`, `footer_link:budget-spreadsheet`, `footer_link:couples-budget-spreadsheet`, `footer_link:debt-payoff-tracker`, `footer_link:savings-goals-tracker`, `footer_link:spreadsheets_view_all`, `footer_etsy_link`, `footer_link:privacy`, `footer_link:terms`, `(prop) footer_promo_banner`, `(prop) footer_link:home`, `(prop) footer_link:articles`, `(prop) footer_link:tools`, `(prop) footer_link:guide_couples`, `(prop) footer_link:guide_biweekly`, `(prop) footer_link:budgeting_quiz`, `(prop) footer_link:about`, `(prop) footer_link:budget-spreadsheet`, `(prop) footer_link:couples-budget-spreadsheet`, `(prop) footer_link:debt-payoff-tracker`, `(prop) footer_link:savings-goals-tracker`, `(prop) footer_link:spreadsheets_view_all`, `(prop) footer_etsy_link`, `(prop) footer_link:privacy`, `(prop) footer_link:terms`

### FormattedDate

- Now: `src/components/FormattedDate.astro`
- Layer: atom (unused)
- New path: `src/components/atoms/FormattedDate.astro`
- Props: `date: Date`
- Imported by: nothing
- data-cta rendered: none

### GroupBillSplitCalculator

- Now: `src/components/GroupBillSplitCalculator.astro`
- Layer: stays at current path (imported by MDX, or a tool beside those that are), recomposed from atoms
- New path: `src/components/GroupBillSplitCalculator.astro`
- Props: none
- Imported by: `src/pages/tools/group-bill-split-calculator.astro`
- data-cta rendered: `calc_product_link:budget-spreadsheet`, `(prop) calc_product_link:budget-spreadsheet`

### Header

- Now: `src/components/Header.astro`
- Layer: organism
- New path: `src/components/organisms/Header.astro`
- Props: none
- Imported by: `src/layouts/ArticleLayout.astro`, `src/layouts/BaseLayout.astro`, `src/layouts/CalculatorLayout.astro`, `src/layouts/TemplateLayout.astro`
- data-cta rendered: `nav_link:${link.id}`, `nav_cta`, `nav_menu_link:${link.id}`, `(prop) nav_link:${link.id}`, `(prop) nav_cta`, `(prop) nav_menu_link:${link.id}`

### PageHero

- Now: `src/components/PageHero.astro`
- Layer: organism
- New path: `src/components/organisms/PageHero.astro`
- Props: `title: string`, `desc?: string`, `size?: 'hero' | 'page'`, `crumbs?: Crumb[]`
- Imported by: `src/layouts/HubLayout.astro`, `src/layouts/LegalLayout.astro`, `src/pages/404.astro`, `src/pages/about.astro`, `src/pages/articles/[...page].astro`, `src/pages/articles/tag/[tag]/[...page].astro`, `src/pages/index.astro`, `src/pages/spreadsheets/index.astro`, `src/pages/tools/index.astro`
- data-cta rendered: none

### Pagination

- Now: `src/components/Pagination.astro`
- Layer: molecule
- New path: `src/components/molecules/Pagination.astro`
- Props: `currentPage: number`, `lastPage: number`, `basePath: string`
- Imported by: `src/pages/articles/[...page].astro`, `src/pages/articles/tag/[tag]/[...page].astro`
- data-cta rendered: `pagination_prev`, `pagination_page:${p}`, `pagination_next`, `(prop) pagination_prev`, `(prop) pagination_page:${p}`, `(prop) pagination_next`

### PaycheckCalculator

- Now: `src/components/PaycheckCalculator.astro`
- Layer: stays at current path (imported by MDX, or a tool beside those that are), recomposed from atoms
- New path: `src/components/PaycheckCalculator.astro`
- Props: `showFrequencyToggle?: boolean`, `defaultFrequency?: PayFrequencyKey`
- Imported by: `src/content/articles/budget-biweekly-paycheck.mdx`, `src/content/articles/how-to-calculate-monthly-income.mdx`, `src/pages/tools/biweekly-paycheck-calculator.astro`, `src/pages/tools/semi-monthly-paycheck-calculator.astro`, `src/pages/tools/weekly-paycheck-calculator.astro`
- data-cta rendered: `calc_product_link:budget-spreadsheet`, `(prop) calc_product_link:budget-spreadsheet`

### PaycheckFrequencyNav

- Now: `src/components/PaycheckFrequencyNav.astro`
- Layer: molecule
- New path: `src/components/molecules/PaycheckFrequencyNav.astro`
- Props: `current: PayFrequencyKey`
- Imported by: `src/pages/tools/biweekly-paycheck-calculator.astro`, `src/pages/tools/semi-monthly-paycheck-calculator.astro`, `src/pages/tools/weekly-paycheck-calculator.astro`
- data-cta rendered: none

### PinterestSave

- Now: `src/components/PinterestSave.astro`
- Layer: molecule
- New path: `src/components/molecules/PinterestSave.astro`
- Props: `sourceId: string`, `fallbackImage: string`, `description: string`, `cta: string`, `label?: string`
- Imported by: `src/layouts/ArticleLayout.astro`, `src/layouts/CalculatorLayout.astro`
- data-cta rendered: `{cta}`

### Poll

- Now: `src/components/Poll.astro`
- Layer: stays at current path (imported by MDX, or a tool beside those that are), recomposed from atoms
- New path: `src/components/Poll.astro`
- Props: `pollId: string`, `question: string`, `options: PollOption[]`
- Imported by: `src/content/articles/budgeting-styles.mdx`, `src/content/articles/debt-snowball-vs-avalanche.mdx`
- data-cta rendered: none

### ProductCard

- Now: `src/components/ProductCard.astro`
- Layer: molecule
- New path: `src/components/molecules/ProductCard.astro`
- Props: `template?: CollectionEntry<'templates'>`, `href?: string`, `image?: string`, `name?: string`, `desc?: string | false`, `badge?: string`, `linkLabel?: string`, `cta: string`, `level?: 'h2' | 'h3'`, `class?: string`, `[attr: string]: unknown`
- Imported by: `src/components/ProductGrid.astro`, `src/components/ProductPromo.astro`, `src/layouts/TemplateLayout.astro`, `src/pages/404.astro`, `src/pages/style-guide.astro`
- data-cta rendered: `{cta}`

### ProductGrid

- Now: `src/components/ProductGrid.astro`
- Layer: organism (CardGrid of ProductCards)
- New path: `src/components/organisms/ProductGrid.astro`
- Props: `templates: CollectionEntry<'templates'>[]`, `ctaPrefix: string`, `layout?: 'grid' | 'rail'`, `columns?: 2 | 3 | 4`, `level?: 'h2' | 'h3'`, `label?: string`, `railCta?: string`
- Imported by: `src/layouts/HubLayout.astro`, `src/layouts/TemplateLayout.astro`, `src/pages/about.astro`, `src/pages/articles/[...page].astro`, `src/pages/index.astro`, `src/pages/spreadsheets/index.astro`, `src/pages/style-guide.astro`
- data-cta rendered: `(prop) ${ctaPrefix}:${t.id}`

### ProductPromo

- Now: `src/components/ProductPromo.astro`
- Layer: stays at current path (imported by MDX, or a tool beside those that are), recomposed from atoms
- New path: `src/components/ProductPromo.astro`
- Props: `slug: string`, `variant?: 'card' | 'interstitial' | 'row' | 'mini'`, `label?: string`
- Imported by: `src/content/articles/budgeting-styles.mdx`, `src/content/articles/couples-budgeting.mdx`, `src/content/articles/how-to-budget-an-extra-paycheck.mdx`, `src/content/articles/how-to-calculate-monthly-income.mdx`, `src/content/articles/how-to-split-bills-with-different-incomes.mdx`, `src/content/articles/sinking-fund-vs-emergency-fund.mdx`, `src/content/articles/track-expenses-without-burnout.mdx`, `src/layouts/ArticleLayout.astro`, `src/layouts/CalculatorLayout.astro`
- data-cta rendered: `product_promo_thumb:${slug}:interstitial`, `product_promo_cta:${slug}:interstitial`, `product_promo_mini:${slug}`, `product_promo_thumb:${slug}:row`, `product_promo_cta:${slug}:row`, `(prop) product_promo_thumb:${slug}:interstitial`, `(prop) product_promo_cta:${slug}:interstitial`, `(prop) product_promo_card:${slug}`, `(prop) product_promo_mini:${slug}`, `(prop) product_promo_thumb:${slug}:row`, `(prop) product_promo_cta:${slug}:row`

### ReadingProgress

- Now: `src/components/ReadingProgress.astro`
- Layer: organism (with Toc)
- New path: `src/components/organisms/ReadingProgress.astro`
- Props: none
- Imported by: `src/layouts/ArticleLayout.astro`, `src/layouts/CalculatorLayout.astro`
- data-cta rendered: none

### SectionHead

- Now: `src/components/SectionHead.astro`
- Layer: molecule
- New path: `src/components/molecules/SectionHead.astro`
- Props: `title: string`, `desc?: string`, `href?: string`, `linkLabel?: string`, `cta?: string`, `align?: 'start' | 'center'`, `size?: 'section' | 'display'`, `kicker?: string`, `id?: string`, `level?: 'h1' | 'h2'`
- Imported by: `src/layouts/HubLayout.astro`, `src/pages/about.astro`, `src/pages/articles/[...page].astro`, `src/pages/index.astro`, `src/pages/style-guide.astro`, `src/pages/tools/index.astro`
- data-cta rendered: `{cta}`

### SinkingFundCalculator

- Now: `src/components/SinkingFundCalculator.astro`
- Layer: stays at current path (imported by MDX, or a tool beside those that are), recomposed from atoms
- New path: `src/components/SinkingFundCalculator.astro`
- Props: `mode?: 'full' | 'assessment' | 'calculator'`
- Imported by: `src/content/articles/sinking-fund-vs-emergency-fund.mdx`, `src/content/articles/sinking-funds-explained.mdx`, `src/pages/tools/sinking-fund-assessment.astro`, `src/pages/tools/sinking-fund-calculator.astro`
- data-cta rendered: `calc_product_link:savings-goals-tracker`, `(prop) calc_product_link:savings-goals-tracker`

### TableScroll

- Now: `src/components/TableScroll.astro`
- Layer: organism (prose behavior)
- New path: `src/components/organisms/TableScroll.astro`
- Props: none
- Imported by: `src/layouts/ArticleLayout.astro`, `src/layouts/CalculatorLayout.astro`
- data-cta rendered: none

### TagPills

- Now: `src/components/TagPills.astro`
- Layer: molecule (Tag atoms)
- New path: `src/components/molecules/TagPills.astro`
- Props: `tags?: string[]`, `tagMap: Record<string, string>`
- Imported by: `src/components/ArticleCard.astro`, `src/layouts/ArticleLayout.astro`, `src/pages/style-guide.astro`
- data-cta rendered: none

### ThreePaycheckCalculator

- Now: `src/components/ThreePaycheckCalculator.astro`
- Layer: stays at current path (imported by MDX, or a tool beside those that are), recomposed from atoms
- New path: `src/components/ThreePaycheckCalculator.astro`
- Props: `defaultYear?: number`, `schedule whose 2027 paydays start Jan 1. */`, `defaultPayday?: string`
- Imported by: `src/content/articles/budget-biweekly-paycheck.mdx`, `src/content/articles/how-to-budget-an-extra-paycheck.mdx`, `src/pages/tools/three-paycheck-months-calculator.astro`
- data-cta rendered: `calc_product_link:budget-spreadsheet`, `(prop) calc_product_link:budget-spreadsheet`

### Toc

- Now: `src/components/Toc.astro`
- Layer: organism
- New path: `src/components/organisms/Toc.astro`
- Props: `entries: Entry[]`, `heading?: string`
- Imported by: `src/layouts/ArticleLayout.astro`, `src/layouts/CalculatorLayout.astro`
- data-cta rendered: none

### ToolCard

- Now: `src/components/ToolCard.astro`
- Layer: molecule
- New path: `src/components/molecules/ToolCard.astro`
- Props: `tool: Tool`, `variant?: 'card' | 'row'`, `the grid cards have always carried, so GA4 history stays continuous. */`, `cta?: string`, `level?: 'h2' | 'h3'`, `active?: boolean`
- Imported by: `src/layouts/CalculatorLayout.astro`, `src/layouts/HubLayout.astro`, `src/pages/about.astro`, `src/pages/index.astro`, `src/pages/style-guide.astro`, `src/pages/tools/index.astro`
- data-cta rendered: `{cta}`

### TopicFilterTabs

- Now: `src/components/TopicFilterTabs.astro`
- Layer: molecule
- New path: `src/components/molecules/TopicFilterTabs.astro`
- Props: `tags: { slug: string; label: string }[]`, `activeSlug: string`, `centered?: boolean`
- Imported by: `src/pages/articles/[...page].astro`, `src/pages/articles/tag/[tag]/[...page].astro`
- data-cta rendered: `topic_filter_tab:all`, `topic_filter_tab:${tag.slug}`, `(prop) topic_filter_tab:all`, `(prop) topic_filter_tab:${tag.slug}`

### ArticleLayout

- Now: `src/layouts/ArticleLayout.astro`
- Layer: template
- New path: `src/layouts/ArticleLayout.astro`
- Props: none
- Imported by: `src/pages/articles/[...slug].astro`
- data-cta rendered: `article_share_button`, `article_share_email`, `(prop) article_share_button`, `(prop) article_share_email`, `(prop) article_pinterest_save`, `(prop) article_related_link:${r.id}`

### BaseLayout

- Now: `src/layouts/BaseLayout.astro`
- Layer: template
- New path: `src/layouts/BaseLayout.astro`
- Props: `title: string`, `description: string`, `noindex?: boolean`
- Imported by: `src/layouts/HubLayout.astro`, `src/layouts/LegalLayout.astro`, `src/pages/404.astro`, `src/pages/about.astro`, `src/pages/articles/[...page].astro`, `src/pages/articles/tag/[tag]/[...page].astro`, `src/pages/index.astro`, `src/pages/quiz/budgeting-style.astro`, `src/pages/spreadsheets/index.astro`, `src/pages/style-guide.astro`, `src/pages/tools/index.astro`
- data-cta rendered: none

### CalculatorLayout

- Now: `src/layouts/CalculatorLayout.astro`
- Layer: stays at current path (imported by MDX, or a tool beside those that are), recomposed from atoms
- New path: `src/layouts/CalculatorLayout.astro`
- Props: `title: string`, `metaTitle: string`, `description: string`, `breadcrumbLabel: string`, `kind?: 'calculator' | 'assessment'`, `toc: TocEntry[]`, `faq?: FaqEntry[]`, `tags?: string[]`, `productSlug: string`, `productLabel?: string`, `relatedToolUrls?: string[]`
- Imported by: `src/pages/tools/50-30-20-budget-calculator.astro`, `src/pages/tools/bill-split-calculator.astro`, `src/pages/tools/biweekly-paycheck-calculator.astro`, `src/pages/tools/debt-free-date-calculator.astro`, `src/pages/tools/debt-snowball-vs-avalanche-calculator.astro`, `src/pages/tools/emergency-fund-calculator.astro`, `src/pages/tools/expense-tracking-readiness.astro`, `src/pages/tools/group-bill-split-calculator.astro`, `src/pages/tools/semi-monthly-paycheck-calculator.astro`, `src/pages/tools/sinking-fund-assessment.astro`, `src/pages/tools/sinking-fund-calculator.astro`, `src/pages/tools/three-paycheck-months-calculator.astro`, `src/pages/tools/weekly-paycheck-calculator.astro`
- data-cta rendered: `calculator_more_tools_view_all`, `(prop) calculator_pinterest_save`, `(prop) calculator_more_tools_item:${toolId(tool)}`, `(prop) calculator_more_tools_view_all`, `(prop) calculator_related_article:${r.id}`

### HubLayout

- Now: `src/layouts/HubLayout.astro`
- Layer: template
- New path: `src/layouts/HubLayout.astro`
- Props: `hub: string`, `title: string`, `metaTitle: string`, `description: string`, `lead: string`, `breadcrumbLabel: string`, `toolUrls: string[]`, `articleIds: string[]`, `templateSlugs: string[]`, `primaryToolUrl: string`, `primaryToolLabel: string`, `templateLabel: string`, `toolsTitle: string`, `toolsDesc: string`, `guideTitle: string`, `articlesTitle: string`, `articlesDesc: string`, `templatesTitle: string`, `templatesDesc: string`, `faq: FaqItem[]`
- Imported by: `src/pages/guides/biweekly-budget.astro`, `src/pages/guides/budgeting-for-couples.astro`
- data-cta rendered: `hub_hero_cta:${p.hub}:tool`, `hub_hero_cta:${p.hub}:template`, `(prop) hub_hero_cta:${p.hub}:tool`, `(prop) hub_hero_cta:${p.hub}:template`, `(prop) hub_all_tools:${p.hub}`, `(prop) hub_tool_card:${p.hub}:${toolId(tool)}`, `(prop) hub_all_articles:${p.hub}`, `(prop) hub_article_card:${p.hub}:${article.id}`, `(prop) hub_all_spreadsheets:${p.hub}`, `(prop) hub_product_card:${p.hub}`

### LegalLayout

- Now: `src/layouts/LegalLayout.astro`
- Layer: template
- New path: `src/layouts/LegalLayout.astro`
- Props: `title: string`, `metaTitle: string`, `description: string`
- Imported by: `src/pages/privacy.astro`, `src/pages/terms.astro`
- data-cta rendered: none

### TemplateLayout

- Now: `src/layouts/TemplateLayout.astro`
- Layer: template
- New path: `src/layouts/TemplateLayout.astro`
- Props: none
- Imported by: `src/pages/spreadsheets/[...slug].astro`, `src/pages/spreadsheets/sinking-funds-tracker.astro`
- data-cta rendered: `template_hero_cta:${id}`, `template_footer_cta:${id}`, `template_reviews_cta:${id}`, `(prop) template_hero_cta:${id}`, `(prop) template_footer_cta:${id}`, `(prop) template_bundle_cta:${id}:${b.name}`, `(prop) template_reviews_cta:${id}`, `(prop) template_related_article:${a.id}`, `(prop) template_more_spreadsheets_card`

## Pages

| Route file | data-cta literals and prefixes |
|---|---|
| `src/pages/404.astro` | `not_found_home_cta`, `not_found_card:tools`, `not_found_quick_link:${link.id}`, `(prop) not_found_home_cta`, `(prop) not_found_card:tools`, `(prop) not_found_card:${featuredSlug}`, `(prop) not_found_quick_link:${link.id}` |
| `src/pages/about.astro` | `(prop) home_tools_row_view_all`, `(prop) home_spreadsheets_row_view_all`, `(prop) home_spreadsheets_row_item` |
| `src/pages/articles/[...page].astro` | `(prop) articles_index_all_spreadsheets`, `(prop) articles_index_product_card`, `(prop) articles_index_explore_all_cta` |
| `src/pages/articles/[...slug].astro` | none (from layouts and components) |
| `src/pages/articles/tag/[tag]/[...page].astro` | none (from layouts and components) |
| `src/pages/guides/biweekly-budget.astro` | none (from layouts and components) |
| `src/pages/guides/budgeting-for-couples.astro` | none (from layouts and components) |
| `src/pages/index.astro` | `index_hero_pill:tools`, `index_hero_cta:spreadsheets`, `index_hero_cta:tools`, `index_review_product:${r.template.id}`, `index_quiz_banner_cta`, `index_about_brief_cta`, `index_closing_cta:spreadsheets`, `index_closing_cta:tools`, `(prop) index_hero_pill:tools`, `(prop) index_hero_cta:spreadsheets`, `(prop) index_hero_cta:tools`, `(prop) index_latest_view_all`, `(prop) index_featured_article`, `(prop) index_latest_article_card:${article.id}`, `(prop) index_review_product:${r.template.id}`, `(prop) index_spreadsheets_view_all`, `(prop) index_spreadsheets_card`, `(prop) index_tools_view_all`, `(prop) index_quiz_banner_cta`, `(prop) index_about_brief_cta`, `(prop) index_closing_cta:spreadsheets`, `(prop) index_closing_cta:tools` |
| `src/pages/privacy.astro` | `privacy_etsy_link`, `privacy_contact_etsy`, `(prop) privacy_etsy_link`, `(prop) privacy_contact_etsy` |
| `src/pages/quiz/budgeting-style.astro` | none (from layouts and components) |
| `src/pages/spreadsheets/[...slug].astro` | none (from layouts and components) |
| `src/pages/spreadsheets/index.astro` | `(prop) spreadsheets_index_card`, `(prop) spreadsheets_index_etsy_link` |
| `src/pages/spreadsheets/sinking-funds-tracker.astro` | none (from layouts and components) |
| `src/pages/style-guide.astro` | `(prop) style_guide`, `(prop) style_guide:${toolId(t)}` |
| `src/pages/terms.astro` | `terms_etsy_link`, `terms_privacy_link`, `terms_contact_etsy`, `(prop) terms_etsy_link`, `(prop) terms_privacy_link`, `(prop) terms_contact_etsy` |
| `src/pages/tools/50-30-20-budget-calculator.astro` | none (from layouts and components) |
| `src/pages/tools/bill-split-calculator.astro` | none (from layouts and components) |
| `src/pages/tools/biweekly-paycheck-calculator.astro` | none (from layouts and components) |
| `src/pages/tools/debt-free-date-calculator.astro` | none (from layouts and components) |
| `src/pages/tools/debt-snowball-vs-avalanche-calculator.astro` | none (from layouts and components) |
| `src/pages/tools/emergency-fund-calculator.astro` | none (from layouts and components) |
| `src/pages/tools/expense-tracking-readiness.astro` | none (from layouts and components) |
| `src/pages/tools/group-bill-split-calculator.astro` | none (from layouts and components) |
| `src/pages/tools/index.astro` | none (from layouts and components) |
| `src/pages/tools/semi-monthly-paycheck-calculator.astro` | none (from layouts and components) |
| `src/pages/tools/sinking-fund-assessment.astro` | none (from layouts and components) |
| `src/pages/tools/sinking-fund-calculator.astro` | none (from layouts and components) |
| `src/pages/tools/three-paycheck-months-calculator.astro` | none (from layouts and components) |
| `src/pages/tools/weekly-paycheck-calculator.astro` | none (from layouts and components) |
