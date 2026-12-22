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

- Area names, per-area flood figures and the risk thresholds live only in `src/lib/flood-data.ts`; pages and the result card read from it. Why: one place to swap demo figures for real data.
- The report and check pages share `ResultCard` and the `useAnalysis` hook (form, loading, result). Why: the result must look the same from both pages.
- Risk colours come from the `risk-high`, `risk-medium` and `risk-low` tokens in `src/styles.css`, never hard-coded colour classes. Why: one definition of red, yellow and green.
- Flood risk figures are demo figures with a timed loading step; no photo is analysed by AI. Why: the brief asked for demo data.
- Accounts, roles, reports, watched areas and alerts are saved in Lovable Cloud and read through `src/lib/reports-data.ts` and `src/lib/portal-session.ts` with the browser client; row-level security decides who may read or change each row. Why: the database, not the page, is what keeps residents out of authority data.
- Roles live in `user_roles` only, never on `profiles`; an email in `authority_invites` gets the authority role once confirmed. Why: a role on a profile lets a user promote themselves.
- Resident pages sit under `src/routes/_resident/`, authority pages under `src/routes/_authority/`; each gate decides with `portalRedirect` in `src/lib/portal-rules.ts`. Why: one tested rule for who goes where.
- Authority-only UI (report actions, reporter contact, map) lives in `src/components/authority-parts.tsx` and is imported only by `_authority` routes. Why: nothing from the authority side may appear for residents.
- Both dashboards build their badges, stat boxes and report photos from `src/components/dashboard-parts.tsx`. Why: risk and status look the same everywhere.
