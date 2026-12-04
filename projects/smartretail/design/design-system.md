# SmartRetail Design System — "Bold Dark"

Design rules for the SmartRetail sales and inventory web app. The three screens in this folder (`login.svg`, `dashboard.svg`, `products.svg`) follow these rules. Use them for every new screen too.

**Style in one sentence:** a deep navy interface with teal as the single action color, violet as a supporting brand color, and calm gray-blue text, built for long monitoring sessions with high contrast.

---

## 1. Color

### Base (backgrounds and lines)

| Token | Hex | Use |
|---|---|---|
| `bg` | `#0B1120` | Page background, header background |
| `sidebar` | `#0E1628` | Sidebar background |
| `surface` | `#131C31` | Cards, inputs, secondary buttons |
| `surface-2` | `#1A2540` | Tooltips, progress-bar tracks, raised elements inside cards |
| `border` | `#22304D` | 1px card and input borders, section dividers |
| `grid` | `#1C2843` | Chart gridlines, table row dividers (quieter than `border`) |

### Text

| Token | Hex | Use | Contrast on `surface` |
|---|---|---|---|
| `text` | `#F1F5F9` | Headings, values, primary content | 15.6 : 1 |
| `text-2` | `#94A3B8` | Labels, secondary content, inactive nav | 6.7 : 1 |
| `muted` | `#7C8BA1` | Captions, table headers, axis labels, placeholders | 4.9 : 1 |

All text pairs meet WCAG AA (4.5 : 1) for normal text.

### Brand and accent

| Token | Hex | Use |
|---|---|---|
| `teal` (primary) | `#2DD4BF` | Primary buttons, active nav, links, focus rings, current-period data |
| `on-teal` | `#042F2E` | Text and icons placed on teal (7.8 : 1) |
| `violet` | `#8B5CF6` | Brand gradient partner, secondary data series |
| Brand gradient | `#2DD4BF → #8B5CF6` (135°) | Logo mark only (and the avatar, reversed) |

### Status

| Token | Hex | Meaning |
|---|---|---|
| `success` | `#22C55E` | In stock, store open, synced |
| `warning` | `#F59E0B` | Low stock (1–24 units, or a store with fewer than 15 low-stock items) |
| `danger` | `#F43F5E` | Out of stock, a store with 15 or more low-stock items, notification dot |

### Category colors (fixed: always the same color for the same category)

| Category | Hex |
|---|---|
| Electronics | `#2DD4BF` teal |
| Groceries | `#8B5CF6` violet |
| Home & Living | `#38BDF8` sky |
| Apparel | `#F59E0B` amber |
| Beauty | `#F472B6` pink |

Store colors follow the same idea: **Downtown = teal, Riverside Mall = violet, Northgate Plaza = sky.**

### Tinted backgrounds

A pill, an icon chip or a highlight never uses a solid accent fill. It uses the accent color at **14% opacity** (12% for the active nav item) with the text or icon in the full accent color. The one exception is primary buttons and the active filter tab, which use solid teal with `on-teal` text.

---

## 2. Typography

**Font family:** Inter. Fallbacks: Segoe UI, Helvetica, Arial, sans-serif. Inter is built into Figma.

| Style | Size / line height | Weight | Letter spacing | Use |
|---|---|---|---|---|
| Display | 44 / 54 | 700 | -1 | Login headline only |
| H1 | 32 / 40 | 700 | -0.6 | Login form title |
| Page title | 20 / 28 | 700 | -0.2 | Header title on app pages |
| KPI value | 28 / 36 | 700 | -0.5 | Large numbers on KPI cards |
| H2 / Card title | 16 / 24 | 600 | 0 | Card and chart titles |
| Body | 14 / 20 | 500–600 | 0 | Table cells, nav items, product names |
| Body small | 13 / 18 | 400–600 | 0 | Subtitles, labels, buttons, inputs |
| Caption | 12 / 16 | 400–600 | 0 | Notes, pills, SKUs |
| Overline | 11 / 16 | 600 | +0.6 to +1, UPPERCASE | Table column headers, sidebar section labels |

Rules:
- Use only weights 400, 500, 600 and 700.
- Money always has a `$` and thousands separators: `$1,284,560`. Use `$488.1K` or `$1.28M` only where space is tight (chart legends, donut center).
- Percentages have one decimal: `+21.0%`. Use `▲` for an increase and `▼` for a decrease.
- Dates: `Nov 1 – Nov 30, 2026`, using an en dash with spaces.

---

## 3. Spacing and layout

**Base unit: 4 px.** Every spacing value is one of: `4, 8, 12, 16, 20, 24, 32, 48, 64`.

| Rule | Value |
|---|---|
| Frame size | 1440 × 900 (desktop) |
| Sidebar width | 248 |
| Header height | 72 |
| Page padding (content edges) | 32 |
| Gap between cards | 24 |
| Card inner padding | 24 |
| Gap between label and its field | 12 |
| Gap between form fields | 40 (label to label) |
| Table row height | 60 (product table), 48 (compact table) |

**Content grid:** the content area runs from x = 280 to x = 1408 (1128 px wide).
- KPI row: 4 columns of 264 px with 24 px gaps.
- Chart row: 744 + 360 (about a 2 : 1 split).
- Tables use the full width.

---

## 4. Shape and elevation

| Element | Corner radius |
|---|---|
| Cards, chart containers, preview panels | 16 |
| Buttons, inputs, nav items, search, dropdowns | 10 |
| Icon chips (40 × 40), product thumbnails (44 × 44) | 10 |
| Pagination buttons, small key hints | 8 / 5 |
| Pills, tabs, badges | Fully rounded (height ÷ 2) |
| Progress bars | 2–3 |

**Elevation:** there are no drop shadows. Depth comes from steps in background color (`bg → surface → surface-2`) plus a 1px `border`. Focus is shown with a 1.5px teal border and a 3px teal halo at 15% opacity.

---

## 5. Components

### Buttons
| Variant | Fill | Text | Height |
|---|---|---|---|
| Primary | `teal` | `on-teal`, 13–15 / 700 | 40 (toolbar), 48 (forms) |
| Secondary | `surface` + 1px `border` | `text`, 13 / 600, 20px icon in `text-2` | 40 |
| Link | none | `teal`, 13 / 600, optional → arrow | — |

### Inputs
- Height 48, `surface` fill, 1px `border`, radius 10.
- 20px leading icon in `muted` (in `teal` while focused); text starts 48px from the left edge.
- Label above the field: 13 / 600 in `text`.
- Placeholder text in `muted`. Entered text 15 / 500 in `text`.

### Sidebar navigation
- Each item is 44 tall, 48 from the top of one item to the top of the next, with a 20px icon and a 14px label.
- Active item: teal background at 12% opacity, a 3px teal bar on the left edge, teal icon, and the label in `text` at 600.
- Inactive item: icon and label in `text-2`.
- Count badges, such as Inventory "38", use `danger` at 18% opacity.

### Header
- Page title and subtitle on the left.
- Then search (with a ⌘K hint), the store filter, the date range, notifications, a divider and the user menu.
- Every control is 40 tall.

### KPI card
- Label (13, `text-2`), then the value (28 / 700), then a trend pill and a short note in `muted`.
- A 40 × 40 icon chip sits in the top-right corner, tinted with the metric's color.

### Pills and badges
- Height 24, 10px side padding, 12 / 600 text in the accent color, background at 14% opacity.
- Status pills start with a 6px dot.

### Tables
- Column headers use the Overline style in `muted`, followed by a 1px `border` divider.
- Rows are divided by 1px `grid` lines.
- Numbers are left-aligned in their own column. Prices use 600 weight.
- Stock cells show the unit count above a 120 × 4 progress bar (full width = 500 units), colored by status.
- The footer shows "Showing X–Y of Z" on the left and pagination on the right. The current page uses the solid teal style.

### Product thumbnails
- A 44 × 44 tile in the category color at 14% opacity, with a 1px border in the category color at 30% opacity.
- The tile holds a simple flat illustration of the product.
- When real photos are available, put them in the same 44 × 44 frame with radius 10.

---

## 6. Charts

| Rule | Detail |
|---|---|
| Current period | Teal line, 2.5px, with a teal area fill fading from 32% to 0% |
| Comparison period | `muted` line, 1.75px, dashed 5 / 4 |
| Gridlines | Horizontal only, 1px `grid`. There are no vertical gridlines or axis lines. |
| Axis labels | 11–12px in `muted`. The latest period is shown in teal at 600. |
| Highlighted point | 6px circle filled with `bg`, with a 3px teal outline, a dashed drop line and a `surface-2` tooltip |
| Donut | 18px ring with gaps of about 3° between segments. The total goes in the center. The legend sits on the right and shows name, value and percentage. |
| Category colors | Always use the fixed category palette in section 1 |

---

## 7. Icons

- Outline style on a 20 × 20 grid, with a 1.75px stroke and round caps and joins.
- Inactive icons use `text-2`, active icons `teal`, and icons inside inputs `muted`.
- The logo mark is a 36 × 36 rounded square (radius 10) filled with the brand gradient. It holds three rising white bars, one for each store, showing growth.
- The wordmark is "Smart" in `text` and "Retail" in `teal`, at 18–20 / 700.

---

## 8. Sample data used in the designs

All figures are fictional but consistent with each other.

| Metric | Value |
|---|---|
| Total revenue (Jan–Nov 2026) | $1,284,560 (+14.1% vs 2025) |
| Total orders | 18,742 (+9.8%) |
| Total products | 1,286 (+36 new this month) |
| Revenue growth, Nov vs Oct | +21.0% (Oct was +11.3%, so +9.7 points) |
| Monthly revenue 2026 ($K) | 92, 88, 101, 107, 112, 118, 121, 116, 124, 138, 167 |
| Monthly revenue 2025 ($K) | 85, 80, 90, 95, 98, 104, 106, 102, 108, 118, 140 |
| Sales by category | Electronics 38%, Groceries 24%, Home & Living 18%, Apparel 12%, Beauty 8% |
| Stores (revenue / orders / low-stock items) | Downtown $512,340 / 7,214 / 12 · Riverside Mall $438,910 / 6,402 / 7 · Northgate Plaza $333,310 / 5,126 / 19 |

---

## 9. Importing into Figma

1. Open a Figma design file.
2. Drag `login.svg`, `dashboard.svg` and `products.svg` from Finder onto the canvas. You can also use **Main menu → File → Place image…** or copy the SVG code and paste it.
3. Each screen arrives as a 1440 × 900 frame with named layers, such as "Sidebar", "Header", "KPI/Total Revenue" and "Row/Ceramic Table Lamp".
4. Optional: select all the text and set the font to **Inter** if Figma picked a fallback font.
5. Optional: turn the colors in section 1 into Figma color styles so every screen uses them.
