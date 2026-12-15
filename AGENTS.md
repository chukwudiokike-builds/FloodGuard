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
- Flood results are demo figures with a timed loading step; no photo is analysed or stored and there is no backend. Why: the brief asked for demo data.
- The demo reports, city totals, demo user, watched areas and alerts for the two dashboards live in `src/lib/demo-reports.ts`; each report names an area and takes its flood figures from `AREA_DATA`. Why: figures stay in one place and never disagree between pages.
- Both dashboards build their badges, stat boxes and report photos from `src/components/dashboard-parts.tsx`. Why: risk and status look the same everywhere.
- Dashboard actions (mark as cleared, send alert, edit profile, watch an area) only change what is on screen; nothing is saved or sent. Why: demo with no backend.
