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

## Fonovox architecture
- Keep the TanStack Start file router; public sections have separate leaf routes and panel children share the painel layout, so navigation and metadata remain explicit.
- Demo persistence uses only demo_* Lovable Cloud tables with no client policies; all reads and writes go through server functions with the privileged server client, so browsers can never touch the tables directly.
- Manager access by allow-listed email counts only for Google, Apple or Microsoft sign-ins (verified email); email/password accounts need app_metadata.role, because email sign-up is auto-confirmed.
- Use server functions for validated writes and public SSR reads, with TanStack Query invalidation for all demo consumers; never persist business records in browser storage.
- Booking creation uses the transactional demo_book function and advisory-lock slot trigger, so concurrent overlapping requests cannot both succeed.
- Article media uses private demo-images storage with persisted paths and freshly signed display URLs, because workspace policy blocks public buckets.
- Preserve official uploaded assets via .asset.json pointers and a square local favicon; define Fonovox colors and typography centrally in styles.css.
- Tests live in src/test, shared public UI in components/fonovox, and business helpers in lib; no helpers or tests under routes.
