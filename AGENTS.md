<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->


## Project rules

- App state is client-side in `src/lib/store.ts` (localStorage), loaded after hydration by `AppShell`; screens read it with `useStore()`. Why: the user asked for localStorage persistence, and SSR must render the same splash for everyone.
- Rules that decide points, redeeming, ranks and daily rotation are pure functions in `src/lib/game.ts`, tested in `src/test/game.test.ts`; actions with side effects (toasts, WhatsApp thread) live in `src/lib/actions.ts`. Why: rules stay testable without a browser.
- Lifetime points (`points`) only go up; redeeming adds to `spent`. Leaderboards read `points`, never the spendable balance. Why: redeeming must not lower rank.
- Leaflet code lives only in `src/components/app/MapView.tsx` and is loaded through `MapLazy` (ClientOnly + lazy). Why: Leaflet touches `window` at import and breaks SSR.
- AI calls go through server functions in `src/lib/ai.functions.ts`. Built-in AI keeps the `@lovable.dev/ai-gateway` streaming path in `ai.server.ts`; optional own-provider calls use `custom-ai.server.ts`, with tab-memory-only keys in `ai-config.ts`. The client falls back to local answers or "manual review" when a call fails. Why: provider credentials stay out of persisted app data and the demo keeps working offline.
- Seed photos are referenced by key and resolved with `photoSrc()` in `src/lib/photos.ts`; user photos are downscaled data URLs. Why: keeps localStorage small.
- Screens outside the five tabs use `SubPage` and are linked from Profile. Why: the tab bar stays at five items.
- Migrated from an uploaded code archive; the app keeps its demo sign-in and on-device data. Why: the source had no database or real accounts.
