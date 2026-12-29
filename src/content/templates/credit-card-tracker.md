---
title: "Credit Card Tracker for Google Sheets & Excel"
metaTitle: "Credit Card Tracker Spreadsheet for Google Sheets & Excel"
description: "Track balances, payments, and utilization across all your credit cards, with the days left until each due date and a flag on any card over your utilization limit."
sku: "CCTDARK"
price: 9.99
platforms: ["google-sheets", "excel"]
darkListing: "https://simplysheetdesign.etsy.com/listing/4514327629/credit-card-tracker-google-sheets-and"
lightListing: "https://simplysheetdesign.etsy.com/listing/4514328028/credit-card-tracker-google-sheets-and"
heroImage: "/images/featured budget thumbnail-credit card tracker-right-positioned-v2.png"
lightImage: "/images/featured budget thumbnail-credit card tracker-light-theme-right-positioned-v2.png"
midImage: "/images/featured budget thumbnail-credit card tracker-v2.png"
midImageLight: "/images/featured budget thumbnail-credit card tracker-light-theme-v2.png"
features:
  - "Track multiple credit cards in one view"
  - "Balance and credit limit tracking"
  - "Utilization percentage for each card"
  - "Days until each payment is due"
  - "Monthly payment logging"
  - "Works with Google Sheets and Microsoft Excel"
howItWorks:
  - heading: "How it works"
    media: "how-it-works"
    mediaLoop: true
    imageAlt: "Adding a card with its credit limit, balance, APR, minimum payment, due date and color, while the totals update"
    body: >-
      The spreadsheet has three tabs: <strong>Dashboard</strong>, <strong>Payment Log</strong>,
      and a hidden Data tab for color settings. On the Dashboard, each row represents one credit
      card. Enter the card name, credit limit, current balance, APR, minimum payment, due date
      (as MM/DD), and pick a color.
  - heading: "Utilization tracking"
    media: "utilization"
    mediaLoop: true
    imageAlt: "Changing the utilization threshold from 30% to 50% and back, which changes which cards are marked Good, Fair or High"
    body: >-
      A utilization threshold dropdown at the top sets when a card gets flagged. The default is
      30%, the standard benchmark for maintaining a healthy credit score. Each card shows its
      individual utilization percentage, and the Dashboard shows your overall utilization across
      all cards.
  - heading: "Tracking payments"
    media: "payments"
    mediaLoop: true
    imageAlt: "Logging a payment, then typing the new balance on the Dashboard, which moves the card from High to Good"
    body: >-
      Every payment goes in the <strong>Payment Log</strong> tab: date, which card, amount, and
      an optional note. The log is your record. When a card's balance changes, type the new one on the Dashboard, and its available credit, utilization, and status recalculate.
  - heading: "What the Dashboard shows"
    media: "dashboard"
    imageAlt: "Dashboard with total balance, total available, overall utilization, a chart of each card, and days until due and status for five cards"
    body: >-
      Each card gets its own utilization bar, available credit amount, days until due date, and
      a status indicator (Good, Fair, or High, based on your threshold). Summary cards at
      the top show total balance, total available credit, and overall utilization at a glance.
  - heading: "Available in dark and light themes"
    media: "themes"
    mediaSingle: true
    imageAlt: "The credit card dashboard shown half in the dark theme and half in the light theme"
    body: >-
      Both themes are functionally identical. Use the toggle above to switch between them.
relatedTemplates:
  - "debt-payoff-tracker"
  - "budget-spreadsheet"
  - "biweekly-paycheck-planner"
relatedArticles:
  - "how-to-pay-off-debt"
tags: ["debt-payoff"]
order: 6
faq:
  - question: "How many cards can I track?"
    answer: "Up to 50, each with its own balance, limit, and due date."
  - question: "Does it calculate credit utilization?"
    answer: "Yes. It shows utilization per card and your overall utilization across all cards, which is one of the biggest factors in your credit score."
  - question: "What goes in a spreadsheet for keeping track of credit cards?"
    answer: "One row per card with its name, credit limit, current balance, APR, minimum payment, and due date, plus a payment log. This tracker is laid out exactly that way, and it works out each card's utilization and flags any card over your chosen threshold."
  - question: "Can I use this alongside the Debt Payoff Tracker?"
    answer: "Yes. The Credit Card Tracker covers utilization and due dates, and the Debt Payoff Tracker covers paying balances down over time, so each fills in what the other leaves out."
---

## Who this credit card tracker is for

This one is narrower than it looks. It is built for people whose debt sits on revolving credit and who care about utilization as well as balances. If you have several cards, a credit score you are actively trying to move, and due dates spread across the month, this is the right tool.

If your goal is purely to clear what you owe and the mix includes loans as well as cards, the [debt payoff tracker](/spreadsheets/debt-payoff-tracker/) is the better fit. It handles any debt with a payment schedule and it ranks them by payoff strategy, which this one does not. The two overlap, and buying both only makes sense if you want utilization monitoring alongside a payoff plan.

If you carry one card and pay it in full every month, you do not need this. Your utilization is already fine and there is nothing here for you to track.

## What you need before you start

Per card: the name, the credit limit, the current balance, the APR, the minimum payment, and the due date as MM/DD.

The credit limit is the one people leave blank, and without it the sheet cannot do the only thing it exists for. Utilization is balance divided by limit, so a missing limit means no percentage, no status indicator, and no overall figure. It is on your statement and in your card's app, and it is worth five minutes to collect all of them at once.

Take balances from your statement rather than the app. App balances usually include pending charges that have not posted, and utilization is reported against the statement balance, so working from the app leaves you chasing a difference that is not really there.

## Using it in Google Sheets or Excel

Functionally identical, so pick where you will open it. Google Sheets syncs across devices and is the one you will check when a due date is coming. Excel makes sense if you already live in it or want the file stored locally.

Copy the file before entering anything. Card data is tedious to re-enter, and overwriting a formula in the original with nothing to restore from means doing all of it again.

## Understanding the utilization threshold

The dropdown at the top sets when a card gets flagged, and it defaults to 30%. That number is a widely used benchmark. Credit scoring treats utilization as a continuous input, so 31% does not trigger anything and 29% does not unlock anything. Lower is better, more or less smoothly, and the effect is strongest as you approach the limit.

Two details are worth knowing because they change how you use the sheet. Utilization is generally reported at the statement date, not the due date, so a card paid in full every month can still report high if the statement cuts while the balance is up. And both per-card and overall utilization matter, which is why the Dashboard shows each card individually as well as your total. One maxed card among several empty ones is not the same as an even spread, even when the totals match.

Set the threshold to whatever you are working toward. If you are preparing for a mortgage application, tightening it to 10% turns the status column into a live checklist.

## Due dates and the payment log

Each card shows days until its due date, which is the part of this tracker that earns its place fastest. Multiple cards means multiple dates, and a missed payment costs a late fee plus a mark that outlasts the fee by years.

Every payment goes in the Payment Log tab: date, card, amount, optional note. The log is your record of what you paid and when. The Dashboard works from the balance you type for each card, so update that balance when a new statement arrives, and available credit, utilization, and status recalculate.

Log the payment when you make it. A tracker updated once a month cannot warn you about a due date four days out.

## What this will not fix

A tracker measures the balance but does not change it. If the dashboard stays full month after month, the usual cause is the spending going onto the cards.

If balances hold steady while you make payments, spending is replacing what you pay off, and no amount of monitoring closes that loop. Fixing that is a job for your budget, and a [budget spreadsheet](/spreadsheets/budget-spreadsheet/) is the thing that frees up the money the cards are waiting for. [Where is my money going](/articles/where-is-my-money-going/) is the faster diagnostic if you have never broken your spending down.

If the balances are real and you are ready to attack them, the order matters. [How to pay off debt](/articles/how-to-pay-off-debt/) covers the choice between clearing balances and building a cushion first, [snowball versus avalanche](/articles/debt-snowball-vs-avalanche/) covers the two payoff orders, and the [debt free date calculator](/tools/debt-free-date-calculator/) shows how much sooner you finish for each extra hundred a month. Those decisions live outside this sheet, which is deliberately about the state of your cards rather than the plan for them.
