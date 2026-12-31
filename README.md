# Jose Arellano, portfolio

A plain static website: HTML, CSS, and one JavaScript file. There is nothing to install and no build step, which is why it deploys to Cloudflare Pages (or any static host) for free.

```
index.html          the whole page, plus the case study templates at the bottom
css/styles.css      all styling
js/main.js          orbs, scroll effects, nav, skills, case study modal
assets/
  fonts/            DM Sans (self-hosted, so no Google Fonts request)
  images/           put your photos and project images here
  favicon.svg
```

## 1. Preview it on your computer

Unzip the folder and double-click `index.html`. It opens in your browser and works as-is.

## 2. Fill in the empty spots

| What | Where | How |
| --- | --- | --- |
| Your photo | `assets/images/avatar.jpg` | Save a square photo with that exact name. Until then a soft placeholder shows. |
| Work card covers | `index.html`, search for `work-card__media` | Put the image in `assets/images/`, then change `<div class="work-card__media"></div>` to `<div class="work-card__media"><img src="assets/images/navigation-cover.jpg" alt="Describe the image"></div>`. Aim for about 768 x 360 px. On phones the image is cropped slightly, so keep the important part centered. |
| Case study images | `index.html`, search for `class="ph"` | Each empty `<div class="ph" ...></div>` is a placeholder. Put an `<img src="assets/images/..." alt="...">` inside it (just `<img ...>`, no closing tag). The comments next to each one say which image goes there. |
| Skill descriptions | `index.html`, search for `skill__desc` | Only User Research came from your design. The other four are starter text. |
| About and Fun | `index.html`, search for `Coming soon` | These are stand-ins so the nav links have somewhere to go. Replace them, or delete the section and its link in the header. |

Image tips: use JPG or WebP, keep each file under roughly 300 KB, and use short lowercase names with dashes (no spaces).

## 3. Add another case study

1. In `index.html`, find the work card for the project. Its `data-case="..."` value is its ID (for example `appointment-matching`).
2. Scroll to the bottom and copy the whole `<template id="case-navigation">` block.
3. Paste it below, change the ID to `case-` plus that value (`case-appointment-matching`), and edit the text.
4. Reorder, delete, or reuse these building blocks as you like: `cs-hero` (title, callout, role line), `cs-results` (stat box), `cs-panel--cream` with `cs-split` (cream card with heading and text), `cs-section` (dark section), `cs-test` (image plus list card), `cs-gallery` (swipeable images), `cs-panel--brown` (closing card), `cs-foot` (next project button).

Cards without a template of their own open a "Coming soon" sheet, so the + button always works.

## 4. Put it on GitHub (no command line needed)

1. Create a free account at github.com.
2. Click **+** (top right) then **New repository**. Name it something like `jose-portfolio`, choose Public or Private, and click **Create repository**.
3. On the empty repo page, click **uploading an existing file** (or **Add file > Upload files**).
4. Open the unzipped folder on your computer, select everything **inside** it (`index.html`, `css`, `js`, `assets`, and so on), and drag it into the browser window. Do not drag the outer folder itself: `index.html` has to sit at the top level of the repo.
5. Wait for the upload to finish, type a short note like "First version", and click **Commit changes**.

To change something later: open the file on GitHub, click the pencil icon, edit, and commit. To add images, open `assets/images`, then **Add file > Upload files**.

## 5. Publish it with Cloudflare Pages

1. Create a free account at cloudflare.com.
2. In the dashboard, go to **Workers & Pages** and click **Create**. Cloudflare has been merging Pages into its Workers product, so if you land on a Workers screen, look for a **Pages** tab or a link that says something like "Looking to deploy Pages?" The goal is to deploy this repo as a static site with no build step.
3. Choose **Connect to Git**, authorize GitHub, and pick your repo.
4. Settings: leave the framework as **None**, leave the **build command empty**, and set the **output directory** to `/` (or leave it blank if the field allows it).
5. Click **Save and Deploy**. After a minute you will have an address like `jose-portfolio.pages.dev`.

From then on, every time you commit a change on GitHub, Cloudflare republishes automatically.

### Custom domain (optional, about $10-15 a year)

In Cloudflare, go to **Domain Registration** to buy one, then open your Pages project, **Custom domains**, and add it. Cloudflare sets up the DNS and HTTPS for you.

## Notes

- **Motion:** the orbs, logo, and scroll effects switch to a calm static version for visitors whose device is set to "reduce motion".
- **Fonts:** DM Sans is bundled in `assets/fonts` under the SIL Open Font License (copy included).
- **Browsers:** current Chrome, Safari, Firefox, and Edge. The glass blur effect needs `backdrop-filter`, which all of them support.
