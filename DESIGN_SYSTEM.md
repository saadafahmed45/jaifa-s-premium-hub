# JAIFA — Brand Identity, Design System & Homepage Visual Hierarchy

## 1. Brand Positioning & Creative Direction

**Brand Name:** JAIFA  
**Atelier Subtitle:** Dhaka Heritage & Contemporary Couture  
**Category:** Luxury Artisanal Women's & Contemporary South Asian Fashion (Three-Piece Ensembles, Co-Ord Sets, Kashmiri Kurtis, Handloom Phirans, Silk & Organza Dupattas, Festive & Bridal Editions).

JAIFA synthesizes three complementary design pillars:
1. **Luxury Fashion Editorial** — Generous negative space, museum-grade typography, full-bleed campaign compositions, and artisanal storytelling.
2. **Modern Minimalist E-Commerce** — Architectural 1px hairlines, crisp product proportions, effortless filtering, transparent pricing, and unobtrusive controls.
3. **Premium Boutique Shopping Experience** — Interactive Shop-the-Look styling, persistent wishlist, slide-over shopping bag, bespoke sizing guidance, and concierge order care.

Design Principles:
- Flat, matte, tactile surfaces inspired by raw silk, handmade paper, and warm stone.
- Zero noisy gradients, zero heavy shadows, zero glassmorphism gimmicks.
- Editorial pacing: alternating full-bleed imagery, asymmetric category grids, breathable 4-column product galleries, and calm Champagne story bands.

---

## 2. Color System

| Token | Name | Hex | Role & Usage |
| :--- | :--- | :--- | :--- |
| `--ivory` | **Pearl Blush Cream** | `#FDF7F5` | Primary page canvas, airy sunlit blush backgrounds |
| `--champagne` | **Blush Silk Rose** | `#F4E1E3` | Announcement strip, editorial split panels, image mats, review band |
| `--beige` | **Dusty Rose Beige** | `#DFC4C8` | 1px architectural hairlines, input borders, subtle hover fills |
| `--espresso` | **Velvet Cocoa-Plum** | `#342327` | Primary ink typography, primary CTAs, dark luxury footer canvas |
| `--burgundy` | **Dusty Rosewood** | `#9A5665` | Editorial badges (*Signature*, *Sale*), satin accents, active indicators |
| `--taupe` | **Warm Mauve Taupe** | `#7D6368` | Secondary captions, metadata, currency/strikethrough prices, placeholders |
| `--pure-white` | **Pure White** | `#FFFFFF` | Clean product gallery surfaces, quick-view modals, crisp contrast badges |

Derived Functional Tokens:
- `--cocoa-soft`: `rgba(52, 35, 39, 0.72)` (editorial body paragraphs)
- `--cocoa-hairline`: `rgba(52, 35, 39, 0.12)` (subtle section dividers)
- `--rosewood-soft`: `rgba(154, 86, 101, 0.08)` (delicate alert/tag tint)

---

## 3. Typography & Scale

### Typefaces (`next/font/google`)
- **Display / Editorial Serif:** `Cormorant Garamond` (`400`, `500`, `600`, `700`, normal + italic)
  - Used for: Hero display titles, section headings, brand wordmark (`JAIFA`), product editorial titles on PDP, pull quotes, category labels.
  - Tracking: `-0.02em` on large display (`>= 40px`), `-0.01em` on medium headings.
- **Interface / Body Sans:** `Inter` (`300`, `400`, `500`, `600`)
  - Used for: Navigation links, micro-labels (`uppercase`, `tracking-[0.18em]`, `11px`), body copy (`15px–16px`, `line-height: 1.65`), pricing, sizing pills, forms.

### Type Hierarchy
- **Hero Display (`H1`):** `clamp(2.75rem, 5.5vw, 5.25rem)` · Cormorant Garamond `400` · `line-height: 1.02`
- **Section Heading (`H2`):** `clamp(2rem, 3.6vw, 3.25rem)` · Cormorant Garamond `400` · `line-height: 1.1`
- **Card / Sub-Heading (`H3`):** `1.25rem–1.5rem` · Cormorant Garamond `500`
- **Editorial Eyebrow / Kicker:** `0.6875rem` (`11px`) · Inter `500` · `letter-spacing: 0.22em` · uppercase · Muted Taupe / Burgundy
- **Body Copy:** `0.9375rem` (`15px`) · Inter `400` · `line-height: 1.65`
- **Price / UI Meta:** `0.8125rem–0.875rem` · Inter `400/500` · `tabular-nums`

---

## 4. Spacing, Layout & Elevation

- **Container Max Width:** `1440px` (`max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12`)
- **Vertical Section Rhythm:** `py-16 md:py-24 lg:py-28`
- **Grid Gutters:** `gap-4 sm:gap-6 lg:gap-8`
- **Border Radius Philosophy:** Crisp architectural edges (`0px`–`2px` on cards & images; pill or `2px` minimal on interactive tags/hotspots).
- **Motion Language (`Framer Motion`):**
  - Primary curve: `cubic-bezier(0.22, 1, 0.36, 1)` (`duration: 0.65s–0.85s`)
  - Stagger delay: `0.06s` per product card
  - Hover transitions: `0.35s` image crossfade + subtle `1.03` scale inside `overflow-hidden` frames
  - Respects `prefers-reduced-motion`.

---

## 5. Homepage Visual Hierarchy (Sections A–M)

1. **A. Premium Navigation**
   - `34px` minimal announcement bar (`#342327` or `#F4E1E3` with dismiss).
   - Sticky 3-zone header: Left navigation (`New Arrivals`, `Collections`, `Shop`), Centered `JAIFA` wordmark, Right navigation (`Atelier`, `Lookbook`) + Search, Wishlist, Account, Bag triggers.
   - Hover/click full-width Mega Menu with collection links + curated editorial preview card.
   - Scroll transition from translucent over Hero to crisp `#FDF7F5` with `1px` `#DFC4C8` hairline.
2. **B. Cinematic Fashion Hero**
   - Full-bleed campaign Swiper slider (`88svh`–`94svh`), subtle slow Ken Burns zoom on active slide, minimal progress indicators, tailored mobile framing.
   - Editorial composition: season eyebrow, large Cormorant Garamond headline with italic inflection, concise story line, `Shop New Collection` CTA.
3. **C. Editorial Category Showcase**
   - Asymmetric 5-category showcase grid: 1 commanding 2-row anchor card (*Three-Piece Ensembles*) + 4 structured editorial cards (*Co-Ord Sets*, *Kashmiri Kurtis*, *Handloom Phirans*, *Silk Dupattas*).
4. **D. New Season Collection**
   - 4-column desktop / 2-column mobile grid of 8 seasonal pieces. Large `3:4` portrait imagery, secondary hover photo crossfade, quick-add size bar, quick-view modal trigger, wishlist toggle, and Burgundy sale/edition pills.
5. **E. Signature Collection**
   - Asymmetric 50/50 split screen: full-height editorial portrait paired with a `#F4E1E3` Champagne storytelling canvas featuring craft notes and `Explore Collection` CTA.
6. **F. Best Sellers**
   - Horizontal Swiper.js product carousel with custom hairline prev/next arrows, progress indicator, and full product card interactions.
7. **G. Fashion Campaign**
   - Full-width atmospheric campaign interlude (*Monsoon & Mist / Winter Solitude*) with minimalist bottom-aligned serif statement and `Shop the Look` anchor CTA.
8. **H. Shop the Look**
   - Interactive dual-pane styling module: switchable editorial looks with clickable pulsing hotspots mapped to individual pieces; selecting a hotspot highlights the garment card with instant size & `Add to Bag` action.
9. **I. Brand Story**
   - Layered architectural storytelling band contrasting primary atelier portrait with macro embroidery detail, highlighting Dhaka handwork, natural textiles, and made-to-order tailoring.
10. **J. Customer Reviews**
    - Calm Champagne band hosting a Swiper.js client testimonial carousel with verified garment attribution.
11. **K. Instagram Editorial Gallery**
    - Curated 6-frame visual diary (`@jaifa.atelier`) with hover story captions and quick shop modal trigger.
12. **L. Newsletter**
    - Minimalist centered Warm Ivory / Champagne dispatch signup wired to MongoDB `/api/newsletter`.
13. **M. Luxury Footer**
    - Deep Espresso `#342327` multi-column footer: brand philosophy, Shop links, Client Care, Legal/Policies, BDT (`৳`) / USD (`$`) currency switch, and social channels.
