⚠️ DEGRADED: single-context (the dual-agent run stopped on a usage limit and its agents ended with a session restart; Assessment B's detector and browser evidence was recovered from disk, and Assessment A ran inline)

# Design critique: atomic redesign

Target: homepage, `/spreadsheets/budget-spreadsheet/`, `/tools/50-30-20-budget-calculator/`, `/articles/budgeting-styles/`, at 390 and 1440. Copy and structure are frozen, so every fix below is visual or behavioral. The taste-skill review ran in the same pass, and its findings are folded in.

## Design health score

| # | Heuristic | Score | Key issue |
|---|-----------|-------|-----------|
| 1 | Visibility of system status | 3 | Calculators update live, the TOC tracks the reader, carousel buttons disable at the ends. The review rotator gave no way to see or stop its timer until this pass. |
| 2 | Match system / real world | 4 | Plain language throughout; prices, dates and figures read as people say them. |
| 3 | User control and freedom | 3 | Menu closes on Escape and outside click. Reviews rotated with no pause and kept rotating under reduced motion (fixed). |
| 4 | Consistency and standards | 3 | One card anatomy, one button set, one tool frame. The reading layouts leave the right of the page open at 1440, unlike every band page. |
| 5 | Error prevention | 3 | Numeric fields with prefixes and clamped sliders; pill toggles over free text. |
| 6 | Recognition rather than recall | 3 | Breadcrumbs, a TOC on every long page, labels above every field. |
| 7 | Flexibility and efficiency | 3 | Article search and sort, keyboard-operable carousels, FAQ deep links. |
| 8 | Aesthetic and minimalist design | 3 | Calm and focused. The homepage runs ten sections, and stacked white bands left 256px holes (fixed). |
| 9 | Error recovery | 3 | The poll's retry message and the calculators' empty states hold up; no destructive actions exist. |
| 10 | Help and documentation | 3 | An FAQ closes every product, tool and article page. |
| | **Total** | **31/40** | **Good** |

## Design specificity verdict

**LLM assessment.** Mostly authored. The strongest signature is the one the brief asked for: each product owns a showcase color, and that color frames its real spreadsheet mockup everywhere it appears (homepage carousel, product hero, product cards, bundles, in-article promos). Navy ink on white with one cream wash at the top gives the site a temperament no stock finance template has. The weaker part is rhythm: three bands in a row (articles, steps, tools) open with the same centered head over a three-card grid, which is the most interchangeable layout on the web. With structure frozen, that is a follow-up, not a fix for this pass.

**Deterministic scan.** 8 browser runs, 4 rules:

- `low-contrast`, 51 to 56 instances on `/`: the unlit words of the scroll-lit note, 1.67:1 on navy. Real, and a regression: the Granola version was 2.05:1. Fixed.
- `tight-leading`, 5 instances: FAQ questions that wrap at 390 sat at 1.25. Real. Fixed.
- `line-length`: 19 instances on the product page (94 to 103 characters), 3 on the calculator page and 3 on the article (86 to 88). The product page ones are real and fixed. The reading column is deferred (below).
- `overused-font`, 8 instances: false positive. The brief sets one family, Geist, on purpose.

The detector caught the contrast regression, which the visual review missed: the full-page screenshots show the note half-lit, which reads as intended. The visual review caught everything else below, none of which a markup scan can see.

## What's working

1. Product imagery leads. Every product surface shows the real spreadsheet large, on its own color, and the colors are consistent across pages.
2. The type system carries hierarchy by size and tracking alone, and balanced headings keep every title free of widows at 390 and 1440.
3. The tool frame is one quiet, consistent object: white fields on a warm sheet, Geist Mono reserved for result figures, the same toggle and result-card language in every calculator.

## Priority issues

- **[P1] The product page reviews rotated with no pause control.** Every 6.5 seconds, forever, including under reduced motion and while the pointer rested on the quote being read. That fails WCAG 2.2.2, and the brief's "same controls" line for ReviewsCarousel. Fix: a pause/play button first in the controls, hover and focus inside hold the current quote, and rotation starts stopped under reduced motion. Suggested command: /impeccable harden. **Fixed.**
- **[P2] Small tap targets.** Breadcrumbs 22px, section text links 24px, the header logo 31px, the review product links 24px, the hero pill, small buttons and calculator split pills 36px: all under the owner's 44px rule. Fix: a transparent 44 x 44px hit layer centered on each, so nothing moves; the header logo box grows to 44px instead, since its overflow clip would hide the layer. Suggested command: /impeccable adapt. **Fixed.**
- **[P2] The unlit words of the about note were nearly invisible** (1.67:1). They are real copy, and a reader who stops mid-scroll sees most of the paragraph that way. Fix: a new `--slate-550` at 3.28:1, the large-text floor; lit words stay 4.6 times brighter, so the effect still reads. Suggested command: /impeccable colorize. **Fixed.**
- **[P2] Holes where two white bands stack.** Tools into the quiz band, and the FAQ into the closing card, each left about 256px of empty page, the two paddings added together. Fix: a system rule that two plain bands in a row share one section gap. Suggested command: /impeccable layout. **Fixed.**
- **[P3] Product page detail copy ran about 100 characters a line at 1440.** Fix: a 33em measure (about 72 characters of Geist) on the copy above the screenshots. `ch` doesn't work here, because Geist's "0" is far wider than its average letter. Suggested command: /impeccable typeset. **Fixed.**
- **[P3] FAQ questions wrapped at 1.25 leading on phones.** Fix: `--leading-snug` to 1.3. Suggested command: /impeccable typeset. **Fixed.**
- **[P3] The "See all Etsy reviews" link floated mid-column, aligned with nothing.** Fix: the side column hangs off the card's edges, controls level with its top and the link level with its bottom. Suggested command: /impeccable layout. **Fixed.**
- **[P3] The reading column runs about 87 characters a line at 1440** (17px Geist in a 42rem column). Narrowing `--max-width-narrow` would move every table, tool frame and promo in the column, so it is left for a follow-up with the owner. Suggested command: /impeccable typeset. **Follow-up.**

## Persona red flags

**Jordan, first-timer.** The hero says what is sold and offers two plain actions. At 1440 the first screen shows the articles section heading before any product; the spreadsheet carousel arrives on screen three. That is the owner's chosen order, so it stays, but it is the first thing to test with real visitors.

**Casey, distracted on a phone.** Before this pass Casey had to hit a 22px breadcrumb and 36px calculator pills; both now take 44px taps. The product page runs 19 screens at 390, and the review list was already capped at three for Casey's sake.

**Riley, stress tester.** Riley parks the pointer on a long review to read it, and before this pass it changed under them. They turn on reduced motion and the quotes kept rotating. Both are fixed. The longest review sets the card's height so the page never jumps, which leaves short quotes with empty space below; that is the cheaper failure.

## Minor observations

- The step chips and the couples budget panel use the brief's indigo family. The taste skill bans violet in a page's own design; the brief names indigo as a showcase hue, so the brief wins.
- The navy closing card sits one section gap above the navy footer. The brief asks for exactly this; it reads heavy, but not broken.
- Article and calculator pages keep the original layout (TOC rail, reading column, open right side at 1440). It is unchanged from before the redesign.
- Footer "Home" and "Tools" links are 44px tall but 40px wide, with nothing beside them.

Questions skipped: the brief asks for an autonomous run through to a draft PR. Eight priority issues were listed; seven are fixed in this pass, and the eighth is recorded as a follow-up in the PR.
