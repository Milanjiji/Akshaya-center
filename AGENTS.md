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

## 6. Mandatory Visual QA
After implementing any UI change:

1. Start the development server.
2. Open the actual website in a browser.
3. Capture screenshots at desktop (1440px), tablet (768px), and mobile (390px).
4. Inspect alignment, spacing, typography, overflow and overlapping.
5. Compare the result against the supplied reference.
6. Fix every obvious visual defect.
7. Capture screenshots again after fixing.

Never claim the UI is complete based only on successful compilation.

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

<!-- END:nextjs-agent-rules -->