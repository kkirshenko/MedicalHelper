
───

version: alpha
name: rmsintez.ru
description: Design system tokens and implementation guidance for the RadioMedSintez marketing site, based on the homepage screenshot and extracted styleguide.
colors:
primary: "#c5dbea"
secondary: "#ffffff"
tertiary: "#000000"
neutral:
0: "#ffffff"
100: "#f6f8fb"

200: "#e5e7eb"
900: "#000000"
surface: "#ffffff"
on-surface: "#000000"
background: "#ffffff"
accent: "#c5dbea"
text: "#000000"
error: "#d92d20"
typography:
fontFamily:
base: "Manrope"
fallback: "sans-serif"
headline-display:
fontFamily: "Manrope"
fontSize: 72px
fontWeight: 500
lineHeight: 78px

letterSpacing: -3.6px
headline-lg:
fontFamily: "Manrope"
fontSize: 52px
fontWeight: 500
lineHeight: 78px
letterSpacing: -3.6px
headline-md:
fontFamily: "Manrope"
fontSize: 38px
fontWeight: 400
lineHeight: 56px
letterSpacing: -1.92px
body-lg:
fontFamily: "Manrope"
fontSize: 20px
fontWeight: 400

lineHeight: 28px
letterSpacing: -0.8px
body-md:
fontFamily: "Manrope"
fontSize: 16px
fontWeight: 400
lineHeight: 24px
letterSpacing: 0px
body-sm:
fontFamily: "Manrope"
fontSize: 14px
fontWeight: 400
lineHeight: 20px
letterSpacing: 0px
label-lg:
fontFamily: "Manrope"
fontSize: 16px

fontWeight: 400
lineHeight: 24px
letterSpacing: 0px
label-md:
fontFamily: "Manrope"
fontSize: 14px
fontWeight: 400
lineHeight: 20px
letterSpacing: 0px
label-sm:
fontFamily: "Manrope"
fontSize: 12px
fontWeight: 400
lineHeight: 16px
letterSpacing: 0px
rounded:
none: 0px

sm: 4px
md: 8px
lg: 16px
xl: 24px
full: 9999px
spacing:
xs: 8px
sm: 22px
md: 34px
lg: 130px
xl: 170px
components:
button:
primary:
borderRadius: {rounded.sm}
borderWidth: 1px
borderStyle: solid

padding: 8px 16px
fontSize: 16px
fontWeight: 400
minWidth: 120px
minHeight: 40px
textDecoration: none
boxShadow: none
backgroundColor: "#000000"
color: "#ffffff"
borderColor: transparent
fontFamily: "Manrope"
secondary:
borderRadius: {rounded.sm}
borderWidth: 1px
borderStyle: solid
padding: 8px 16px
fontSize: 16px

fontWeight: 400
minWidth: 120px
minHeight: 40px
textDecoration: none
boxShadow: none
backgroundColor: transparent
color: "#000000"
borderColor: "#000000"
fontFamily: "Manrope"
link:
borderRadius: {rounded.none}
borderWidth: 0px
borderStyle: none
padding: 0px
fontSize: 16px
fontWeight: 400
minWidth: 0px

minHeight: 0px
textDecoration: underline
boxShadow: none
backgroundColor: transparent
color: "#000000"
borderColor: transparent
fontFamily: "Manrope"
card:
backgroundColor: "#ffffff"
borderColor: "#e5e7eb"
borderRadius: {rounded.md}
borderWidth: 1px
borderStyle: solid
padding: 16px
boxShadow: none
textColor: "#000000"

Overview

rmsintez.ru is a clean, clinical, and highly spacious B2B/B2C healthcare marketing site. The visual language is minimal, bright, and technical: white surfaces, pale cyan-blue accent fields, and large black typography. Use generous whitespace, soft geometric motifs, and restrained UI chrome. The homepage hero combines strong editorial messaging with a large abstract medical illustration built from dots and circles.

The tone should feel trustworthy, scientific, calm, and production-grade. Prefer direct statements, short navigation labels, and prominent primary actions such as order/request and learn more.


Colors

Use a mostly white palette with one soft blue accent.

•	primary / accent: #c5dbea for large background fields, hero gradients, and subtle decorative shapes.
•	secondary / surface: #ffffff for page background, cards, and button surfaces.
•	tertiary / on-surface / text: #000000 for primary text and high-contrast UI elements.
•	neutral.200: #e5e7eb for thin card borders and separators.
•	error: reserve for validation and destructive states only.


Guidance:
•	Use black text on white or pale blue backgrounds.
•	Avoid heavy fills, saturated colors, or multiple accent hues.
•	The hero may use a very light gradient from white to #c5dbea, but keep contrast calm and controlled.

Typography

The site uses Manrope throughout. Type is large, geometric, and tightly tracked, with display headings carrying the visual hierarchy.

Tokens
•	headline-display: 72px / 78px, weight 500, letter spacing -3.6px
•	headline-lg: 52px / 78px, weight 500, letter spacing -3.6px
•	headline-md: 38px / 56px, weight 400, letter spacing -1.92px
•	body-lg: 20px / 28px, weight 400, letter spacing -0.8px
•	body-md: 16px / 24px, weight 400
•	body-sm: 14px / 20px, weight 400
•	label-lg: 16px / 24px, weight 400
•	label-md: 14px / 20px, weight 400
•	label-sm: 12px / 16px, weight 400

Usage

•	Use headline-display for the homepage hero statement and other top-of-page claims.
•	Use headline-lg and headline-md for section titles and feature headings.
•	Use body-lg for supporting copy in hero, lead-ins, and overview blocks.
•	Use smaller label styles for nav, tags, metadata, and utility text.
•	Keep headings left-aligned unless a layout explicitly requires otherwise.
•	Preserve the compact, slightly negative letter-spacing seen in the hero.

Layout

The layout is a wide, desktop-first marketing composition with substantial whitespace and an 

asymmetric hero.

Grid and spacing
•	Use generous outer margins and large vertical section spacing.
•	Use spacing.lg (130px) and spacing.xl (170px) for section separation and major breathing room.
•	Use spacing.md (34px) between related blocks.
•	Use spacing.sm (22px) and spacing.xs (8px) for local component spacing.

Hero structure
•	Top navigation is minimal and horizontally distributed across the header.

•	The hero content sits left-of-center with a very large headline and a single primary CTA beneath it.
•	A large abstract decorative illustration occupies the right side and can bleed close to the viewport edge.
•	Include a compact stat block under the CTA when needed; it should read as a small supporting summary rather than a promotional banner.

General composition
•	Prefer simple single-column text sections and two-column content blocks.
•	Keep image and illustration treatments airy and background-like.
•	Do not crowd content; this design depends on wide spacing and large-scale typography.


Elevation & Depth

Depth is intentionally minimal.

•	Shadows are effectively absent throughout the system.
•	Use borders, spacing, and contrast instead of elevation.
•	Cards should remain flat with boxShadow: none.
•	Buttons should not appear raised; use color fill and border only.
•	If a state needs emphasis, prefer opacity, color shift, or border emphasis over shadow.

Shapes

Geometry is simple and soft.

•	rounded.none: 0px for text links and hard-edged separators.
•	rounded.sm: 4px for primary and secondary buttons.
•	rounded.md: 8px for cards.
•	rounded.lg and rounded.xl are available but should be used sparingly.
•	rounded.full: use for circular motifs, badges, or decorative pills when needed.

Decorative visual language:
•	Circles and dotted clusters echo the medical/technical motif in the screenshot.

•	Thin rings and soft circular outlines are acceptable as background decoration only.
•	Avoid sharp angular ornamentation unless it serves a functional chart or diagram.

Components

Buttons
Use the provided button patterns consistently.

Primary button
•	Black background, white text.
•	4px radius.
•	Minimum size: 120px × 40px.
•	Use for the main conversion action, such as 

“Оформить заказ”.

Secondary button
•	Transparent background, black border and text.
•	Same size and radius as primary.
•	Use for secondary conversion actions and alternate entry points.

Link button
•	Plain text link with underline.
•	No border, no background, no padding.
•	Use for inline navigation like “подробнее”.

Cards
•	White background, 1px light gray border, 8px radius.
•	Flat, non-elevated containers for products, process steps, and informational modules.
•	Use cards to structure repeated content such as product types, workflow steps, or partner items.

Navigation
•	Header navigation is text-only and compact.
•	Use uppercase or small-cap-like labels sparingly for a precise technical feel.
•	Keep spacing even and avoid heavy hover treatments.

Hero media / illustration
•	The hero illustration is decorative and should not compete with the headline.
•	Prefer vector or abstract dot-based forms, thin rings, and soft gradients.
•	Keep contrast low and use #ffffff and #c5dbea only.

Do's and Don'ts

Do
•	Do use Manrope for all text.
•	Do keep the page bright, airy, and predominantly white.
•	Do let the hero headline dominate the first 

viewport.
•	Do use #c5dbea as the single accent color for large background areas and illustration.
•	Do keep buttons simple, flat, and high-contrast.
•	Do align content to a clean left edge and use strong spacing rhythm.
•	Do use black text for maximum readability.
•	Do keep cards and sections visually light with minimal borders.

Don't
•	Don't introduce additional brand colors, gradients with multiple hues, or decorative shadows.
•	Don't use rounded corners larger than the existing system unless necessary for a pill or avatar.

•	Don't center long-form editorial text by default.
•	Don't make buttons glossy, elevated, or gradient-filled.
•	Don't use dense layouts, heavy dividers, or complex chrome.
•	Don't turn decorative illustration into primary content; it should support the messaging only.
•	Don't use more than one accent color in the same component without a strong functional reason.
.
 

Tailwind v4
@import "tailwindcss";

@custom-variant dark (&:is(.dark *));

:root {
--background: #ffffff;
--foreground: #000000;
--card: #ffffff;
--card-foreground: #000000;
--popover: #ffffff;
--popover-foreground: #000000;
--primary: #000000;
--primary-foreground: #ffffff;
--secondary: #f6f9fc;
--secondary-foreground: #0a0a0a;
--muted: #f2f2f2;
--muted-foreground: #666666;
--accent: #c5dbea;
--accent-foreground: #0a0a0a;

--destructive: #dc2626;
--destructive-foreground: #ffffff;
--border: #e5e7eb;
--input: #e5e7eb;
--ring: #c5dbea;
--chart-1: #c5dbea;
--chart-2: #000000;
--chart-3: #f6f9fc;
--chart-4: #5b3a98;
--chart-5: #86d1e3;
--sidebar: #f5f5f5;
--sidebar-foreground: #000000;
--sidebar-primary: #000000;
--sidebar-primary-foreground: #ffffff;
--sidebar-accent: #c5dbea;
--sidebar-accent-foreground: #0a0a0a;
--sidebar-border: #e5e7eb;
--sidebar-ring: #c5dbea;
--font-sans: Manrope, ui-sans-serif, system-ui, sans-serif;

--font-serif: ui-serif, Georgia, serif;
--font-mono: ui-monospace, SFMono-Regular, Menlo, monospace;
--radius: 0.5rem;
--shadow-x: 0px;
--shadow-y: 2px;
--shadow-blur: 3px;
--shadow-spread: 0px;
--shadow-opacity: 0.18;
--shadow-color: hsl(0 0% 15%);
--shadow-2xs: 0px 2px 3px 0px hsl(0 0% 15% / 0.09);
--shadow-xs: 0px 2px 3px 0px hsl(0 0% 15% / 0.09);
--shadow-sm: 0px 2px 3px 0px hsl(0 0% 15% / 0.18), 0px 1px 2px -1px hsl(0 0% 15% / 0.18);
--shadow: 0px 2px 3px 0px hsl(0 0% 15% / 0.18), 0px 1px 2px -1px hsl(0 0% 15% / 0.18);
--shadow-md: 0px 2px 3px 0px hsl(0 0% 15% / 0.18), 0px 2px 4px -1px hsl(0 0% 15% / 0.18);

--shadow-lg: 0px 2px 3px 0px hsl(0 0% 15% / 0.18), 0px 4px 6px -1px hsl(0 0% 15% / 0.18);
--shadow-xl: 0px 2px 3px 0px hsl(0 0% 15% / 0.18), 0px 8px 10px -1px hsl(0 0% 15% / 0.18);
--shadow-2xl: 0px 2px 3px 0px hsl(0 0% 15% / 0.45);
--tracking-normal: -0.05em;
--spacing: 0.3125rem;
}

.dark {
--background: #171715;
--foreground: #f5f5f4;
--card: #272725;
--card-foreground: #f5f5f4;
--popover: #272725;
--popover-foreground: #f5f5f4;
--primary: #4d4d4d;
--primary-foreground: #ffffff;
--secondary: #414648;

--secondary-foreground: #ffffff;
--muted: #2d2d2b;
--muted-foreground: #9c9c9b;
--accent: #c5dbea;
--accent-foreground: #0a0a0a;
--destructive: #ef4444;
--destructive-foreground: #ffffff;
--border: #434342;
--input: #434342;
--ring: #c5dbea;
--chart-1: #c5dbea;
--chart-2: #4d4d4d;
--chart-3: #414648;
--chart-4: #5b3a98;
--chart-5: #86d1e3;
--sidebar: #222220;
--sidebar-foreground: #f5f5f4;
--sidebar-primary: #4d4d4d;
--sidebar-primary-foreground: #ffffff;
--sidebar-accent: #c5dbea;

--sidebar-accent-foreground: #0a0a0a;
--sidebar-border: #434342;
--sidebar-ring: #c5dbea;
--font-sans: Manrope, ui-sans-serif, system-ui, sans-serif;
--font-serif: ui-serif, Georgia, serif;
--font-mono: ui-monospace, SFMono-Regular, Menlo, monospace;
--radius: 0.5rem;
--shadow-x: 0px;
--shadow-y: 2px;
--shadow-blur: 3px;
--shadow-spread: 0px;
--shadow-opacity: 0.18;
--shadow-color: hsl(0 0% 5%);
--shadow-2xs: 0px 2px 3px 0px hsl(0 0% 5% / 0.09);
--shadow-xs: 0px 2px 3px 0px hsl(0 0% 5% / 0.09);
--shadow-sm: 0px 2px 3px 0px hsl(0 0% 5% / 

0.18), 0px 1px 2px -1px hsl(0 0% 5% / 0.18);
--shadow: 0px 2px 3px 0px hsl(0 0% 5% / 0.18), 0px 1px 2px -1px hsl(0 0% 5% / 0.18);
--shadow-md: 0px 2px 3px 0px hsl(0 0% 5% / 0.18), 0px 2px 4px -1px hsl(0 0% 5% / 0.18);
--shadow-lg: 0px 2px 3px 0px hsl(0 0% 5% / 0.18), 0px 4px 6px -1px hsl(0 0% 5% / 0.18);
--shadow-xl: 0px 2px 3px 0px hsl(0 0% 5% / 0.18), 0px 8px 10px -1px hsl(0 0% 5% / 0.18);
--shadow-2xl: 0px 2px 3px 0px hsl(0 0% 5% / 0.45);
}

@theme inline {
--color-background: var(--background);
--color-foreground: var(--foreground);
--color-card: var(--card);
--color-card-foreground: var(--card-foreground);
--color-popover: var(--popover);
--color-popover-foreground: var(--popover-

foreground);
--color-primary: var(--primary);
--color-primary-foreground: var(--primary-foreground);
--color-secondary: var(--secondary);
--color-secondary-foreground: var(--secondary-foreground);
--color-muted: var(--muted);
--color-muted-foreground: var(--muted-foreground);
--color-accent: var(--accent);
--color-accent-foreground: var(--accent-foreground);
--color-destructive: var(--destructive);
--color-destructive-foreground: var(--destructive-foreground);
--color-border: var(--border);
--color-input: var(--input);
--color-ring: var(--ring);
--color-chart-1: var(--chart-1);

--color-chart-2: var(--chart-2);
--color-chart-3: var(--chart-3);
--color-chart-4: var(--chart-4);
--color-chart-5: var(--chart-5);
--color-sidebar: var(--sidebar);
--color-sidebar-foreground: var(--sidebar-foreground);
--color-sidebar-primary: var(--sidebar-primary);
--color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
--color-sidebar-accent: var(--sidebar-accent);
--color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
--color-sidebar-border: var(--sidebar-border);
--color-sidebar-ring: var(--sidebar-ring);

--font-sans: var(--font-sans);
--font-mono: var(--font-mono);
--font-serif: var(--font-serif);

--radius-sm: calc(var(--radius) - 4px);
--radius-md: calc(var(--radius) - 2px);
--radius-lg: var(--radius);
--radius-xl: calc(var(--radius) + 4px);

--shadow-2xs: var(--shadow-2xs);
--shadow-xs: var(--shadow-xs);
--shadow-sm: var(--shadow-sm);
--shadow: var(--shadow);
--shadow-md: var(--shadow-md);
--shadow-lg: var(--shadow-lg);
--shadow-xl: var(--shadow-xl);
--shadow-2xl: var(--shadow-2xl);
}

@layer base {
•	{
@apply border-border outline-ring/50;
}

body {
@apply bg-background text-foreground;
}
}

CSS variables



/* rmsintez.ru — design tokens (vanilla CSS) */
:root {
--background: #ffffff;
--foreground: #000000;
--card: #ffffff;
--card-foreground: #000000;
--popover: #ffffff;
--popover-foreground: #000000;
--primary: #000000;
--primary-foreground: #ffffff;
--secondary: #f6f9fc;
--secondary-foreground: #0a0a0a;
--muted: #f2f2f2;
--muted-foreground: #666666;
--accent: #c5dbea;
--accent-foreground: #0a0a0a;
--destructive: #dc2626;
--destructive-foreground: #ffffff;
--border: #e5e7eb;

--input: #e5e7eb;
--ring: #c5dbea;
--chart-1: #c5dbea;
--chart-2: #000000;
--chart-3: #f6f9fc;
--chart-4: #5b3a98;
--chart-5: #86d1e3;
--sidebar: #f5f5f5;
--sidebar-foreground: #000000;
--sidebar-primary: #000000;
--sidebar-primary-foreground: #ffffff;
--sidebar-accent: #c5dbea;
--sidebar-accent-foreground: #0a0a0a;
--sidebar-border: #e5e7eb;
--sidebar-ring: #c5dbea;
--font-sans: Manrope, ui-sans-serif, system-ui, sans-serif;
--font-serif: ui-serif, Georgia, serif;
--font-mono: ui-monospace, SFMono-Regular, Menlo, monospace;

--radius: 0.5rem;
--shadow-x: 0px;
--shadow-y: 2px;
--shadow-blur: 3px;
--shadow-spread: 0px;
--shadow-opacity: 0.18;
--shadow-color: hsl(0 0% 15%);
--shadow-2xs: 0px 2px 3px 0px hsl(0 0% 15% / 0.09);
--shadow-xs: 0px 2px 3px 0px hsl(0 0% 15% / 0.09);
--shadow-sm: 0px 2px 3px 0px hsl(0 0% 15% / 0.18), 0px 1px 2px -1px hsl(0 0% 15% / 0.18);
--shadow: 0px 2px 3px 0px hsl(0 0% 15% / 0.18), 0px 1px 2px -1px hsl(0 0% 15% / 0.18);
--shadow-md: 0px 2px 3px 0px hsl(0 0% 15% / 0.18), 0px 2px 4px -1px hsl(0 0% 15% / 0.18);
--shadow-lg: 0px 2px 3px 0px hsl(0 0% 15% / 0.18), 0px 4px 6px -1px hsl(0 0% 15% / 0.18);
--shadow-xl: 0px 2px 3px 0px hsl(0 0% 15% / 

0.18), 0px 8px 10px -1px hsl(0 0% 15% / 0.18);
--shadow-2xl: 0px 2px 3px 0px hsl(0 0% 15% / 0.45);
--tracking-normal: -0.05em;
--spacing: 0.3125rem;
}

.dark {
--background: #171715;
--foreground: #f5f5f4;
--card: #272725;
--card-foreground: #f5f5f4;
--popover: #272725;
--popover-foreground: #f5f5f4;
--primary: #4d4d4d;
--primary-foreground: #ffffff;
--secondary: #414648;
--secondary-foreground: #ffffff;
--muted: #2d2d2b;
--muted-foreground: #9c9c9b;

--accent: #c5dbea;
--accent-foreground: #0a0a0a;
--destructive: #ef4444;
--destructive-foreground: #ffffff;
--border: #434342;
--input: #434342;
--ring: #c5dbea;
--chart-1: #c5dbea;
--chart-2: #4d4d4d;
--chart-3: #414648;
--chart-4: #5b3a98;
--chart-5: #86d1e3;
--sidebar: #222220;
--sidebar-foreground: #f5f5f4;
--sidebar-primary: #4d4d4d;
--sidebar-primary-foreground: #ffffff;
--sidebar-accent: #c5dbea;
--sidebar-accent-foreground: #0a0a0a;
--sidebar-border: #434342;
--sidebar-ring: #c5dbea;

--font-sans: Manrope, ui-sans-serif, system-ui, sans-serif;
--font-serif: ui-serif, Georgia, serif;
--font-mono: ui-monospace, SFMono-Regular, Menlo, monospace;
--radius: 0.5rem;
--shadow-x: 0px;
--shadow-y: 2px;
--shadow-blur: 3px;
--shadow-spread: 0px;
--shadow-opacity: 0.18;
--shadow-color: hsl(0 0% 5%);
--shadow-2xs: 0px 2px 3px 0px hsl(0 0% 5% / 0.09);
--shadow-xs: 0px 2px 3px 0px hsl(0 0% 5% / 0.09);
--shadow-sm: 0px 2px 3px 0px hsl(0 0% 5% / 0.18), 0px 1px 2px -1px hsl(0 0% 5% / 0.18);
--shadow: 0px 2px 3px 0px hsl(0 0% 5% / 0.18), 0px 1px 2px -1px hsl(0 0% 5% / 0.18);

--shadow-md: 0px 2px 3px 0px hsl(0 0% 5% / 0.18), 0px 2px 4px -1px hsl(0 0% 5% / 0.18);
--shadow-lg: 0px 2px 3px 0px hsl(0 0% 5% / 0.18), 0px 4px 6px -1px hsl(0 0% 5% / 0.18);
--shadow-xl: 0px 2px 3px 0px hsl(0 0% 5% / 0.18), 0px 8px 10px -1px hsl(0 0% 5% / 0.18);
--shadow-2xl: 0px 2px 3px 0px hsl(0 0% 5% / 0.45);
}
