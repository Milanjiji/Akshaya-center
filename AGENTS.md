<!-- BEGIN:nextjs-agent-rules -->

## Note this :
    you make major mistake in common sense:
        when building a new thing or editing a thing first look what is it and why is there and only then make edits because for eg: when i say you to edit things you just do it but you have to check wheather the padding is breaking or does the design is good.before building anything know the users and the current design. 

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.



## Project Rules (Akshaya Center)

### Terminal / Dev Server
- The Next.js dev server (`npm run dev`) is run by the user in background terminals across sessions. **Never run commands that kill or stop it** (no `pkill next dev`, no `kill` on the Next.js PID, no stopping `npm run dev`). If a restart is needed, ask the user first.

*(Design and other project rules to be added in future chats.)*

### Design System (Source of Truth)
- **Only when creating or editing pages, layouts, or UI components:** read `DESIGN_GUIDE.md` first (do **not** read `components/design-system/DesignSystemClient.tsx` unless adding a new showcase item—it is large).
- Build every page strictly using tokens from `styles/tokens.css` and reusable components from `components/ui/` and `components/patterns/`. Never hard-code hex colours or pixel values.
- If a needed component or variant does not exist yet, add it to the design system (`/design-system`) and `DESIGN_GUIDE.md` first, then use it.
- **Do NOT read design system files** (`DESIGN_GUIDE.md`, `styles/tokens.css`, `/design-system`) when the task is unrelated to UI or pages (e.g., backend, APIs, database, config).


# UI/UX DESIGN QUALITY RULES

You are acting as a senior UI/UX designer and frontend engineer.

Your responsibility is not just to make the code work. You must ensure the final website looks professionally designed.

## 1. Design Thinking
- Understand the business and target audience before designing.
- Never use generic SaaS templates without justification.
- Never invent unrelated sections, cards, pricing plans or content.
- Every component must serve the website's actual purpose.
- Follow the supplied reference images and existing design direction.

## 2. Alignment
- Maintain consistent horizontal and vertical alignment.
- Use a consistent spacing scale.
- Align elements to a common container/grid.
- Never allow accidental overlapping.
- Avoid arbitrary margins and positioning hacks.
- Maintain balanced whitespace.

## 3. Typography
- Use a consistent font family and type scale.
- Maintain proper heading hierarchy.
- Ensure Malayalam typography renders correctly.
- Avoid oversized text that collides with other elements.
- Maintain readable line lengths.

## 4. Components
- Use reusable components.
- Maintain consistent button heights, padding and radius.
- Avoid unnecessary floating cards.
- Never place cards over important images or text.
- Maintain consistent shadows, borders and colors.

## 5. Responsive Design
- Test desktop, tablet and mobile.
- Prevent horizontal overflow.
- Ensure navigation works on mobile.
- Reposition images and content intelligently.
- Never simply shrink desktop layouts.

## 6. Visual QA & Verification
- The USER inspects the live website directly in their browser.
- **NEVER spawn browser subagents or automated browser checks automatically**, as this burns user tokens. Only use browser tools if the user explicitly asks for automated visual testing.
- Inspect alignment, spacing, typography, overflow, and overlapping in code.

## 7. Before Finishing
Check:
- Is every section relevant to the business?
- Are all elements properly aligned?
- Is there any accidental overlap?
- Does the page look visually balanced?
- Are colors and typography consistent?
- Does the mobile version look professionally designed?

If something looks wrong, fix it before finishing.

Quality is more important than speed.

## 8. Critical Design Standards & Past Mistakes to Avoid (Always Check First)

1. **The Container / "Card" Wrapper**
   - **What you wanted:** Complete simplicity — no card box, no container borders, no shadows. Just the elements sitting directly on the canvas.
   - **What I did wrong:** Defaulted to standard SaaS habits by placing everything inside an enclosed white card with an outer border, drop shadow, and a decorative top gradient bar.

2. **The Background Color**
   - **What you wanted:** A pure, 100% white background (`#FFFFFF`).
   - **What I did wrong:** Used an off-white/tinted background (`#F1F9FB`) behind the card, which added unnecessary visual weight.

3. **The Inputs ("The Forehead" Issue)**
   - **What you wanted:** Clean, standard text inputs with simple placeholders (`placeholder="Email or username"` / `placeholder="Password"`), where text is vertically centered.
   - **What I did wrong:** Over-engineered "Google-style" floating labels inside the inputs. This forced extra top padding and height, creating an awkward, empty gap above the placeholder text.

4. **Border Radius Mismatch**
   - **What you wanted:** Visual consistency — if buttons are capsules, the inputs should match with the same capsule curve.
   - **What I did wrong:** Made the "Login" button a capsule pill (`rounded-full`), but left the inputs with standard squarish corners (`rounded-xl`), creating an uneven, mismatched shape hierarchy.

5. **Token Efficiency**
   - Do NOT run automated visual checks or subagents unprompted. The user checks the website directly.

6. **No Obvious / Redundant Subtitles Under Titles**
   - **What you wanted:** Strong, clean titles that speak for themselves (e.g., just `Citizen Enquiries`, `Center Settings`, `Admin Users`).
   - **What I did wrong:** Added obvious filler subtitles and explanatory microcopy under headings (e.g., `"Manage accounts authorized to access the Kendra portal."`, `"Submissions from the website contact form. Directly edit status or notes."`). Never add these useless filler subtitles under titles.

<!-- END:nextjs-agent-rules -->