---
name: design
description: Core UI/UX design rules, mistakes to avoid, and visual standards for Akshaya Center. Check this every time designing or editing UI.
---

# UI/UX Design Standards & Lessons Learned

Whenever building or modifying any UI on this project, ALWAYS adhere to these principles and avoid past mistakes:

## 0. Design System First (UI Tasks Only)
- **Before building or editing any page or UI component:** read `DESIGN_GUIDE.md` first to see available tokens, components (`components/ui/`), and section patterns (`components/patterns/`).
- Use `styles/tokens.css` and existing components only—never hard-code hex values or one-off UI markup.
- If a required element does not exist yet, add it to `components/ui/` (or `components/patterns/`), showcase it on `/design-system`, and update `DESIGN_GUIDE.md` first.
- **Do NOT read** `components/design-system/DesignSystemClient.tsx` unless you are adding/editing a showcase block there (to avoid unnecessary token usage), and skip design system files altogether on non-UI tasks.

## 1. Container / "Card" Wrapper
- **What is wanted:** Complete simplicity — no unnecessary card boxes, no container borders, no shadows. Just the elements sitting directly and cleanly on the canvas unless explicitly asked to wrap.
- **Mistake to avoid:** Defaulting to standard generic SaaS habits by placing everything inside an enclosed card with borders, drop shadows, or decorative gradient bars.

## 2. Background Color
- **What is wanted:** When a clean or white background is requested, use pure 100% white (`#FFFFFF`).
- **Mistake to avoid:** Adding off-white/tinted backgrounds (like `#F1F9FB` or grays) behind elements that dilute clean simplicity.

## 3. The Inputs (Avoid "Forehead" Issues)
- **What is wanted:** Clean, standard text inputs with simple, clear placeholders (`placeholder="Email or username"` / `placeholder="Password"`), where text is vertically centered.
- **Mistake to avoid:** Over-engineering floating labels inside inputs that force extra top padding and bloated heights, creating an awkward, empty gap above the text ("forehead like a playground").

## 4. Border Radius Consistency
- **What is wanted:** Strict visual consistency — if buttons are capsules (`rounded-full`), inputs must match with the same capsule curve (`rounded-full`), and heights should align.
- **Mistake to avoid:** Mixing capsule buttons with squarish (`rounded-xl`) inputs, creating an uneven, mismatched shape hierarchy.

## 5. Token Efficiency & User Browser QA
- **What is wanted:** Make direct, high-quality code edits. Let the USER inspect the site in their browser.
- **Mistake to avoid:** NEVER spawn automated browser subagents on every small edit; it burns unnecessary tokens and adds friction. Only use browser tools when explicitly requested by the user.

## 6. No Obvious / Redundant Subtitles Under Titles
- **What is wanted:** Clean, strong, self-explanatory titles. Let the section name speak for itself (e.g. simply `Citizen Enquiries`, `Center Settings`, `Admin Users`).
- **Mistake to avoid:** Adding obvious filler explanatory micro-copy or subtitles under headings (such as `"Manage accounts authorized to access the Kendra portal."`, `"Submissions from the website contact form. Directly edit status or notes."`). Remove these redundant subtitles.
