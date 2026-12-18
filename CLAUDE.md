# Project notes for Claude Code

## graphify: read the map first

A knowledge graph of this project lives in `graphify-out/` (local only, git-ignored).

1. Before opening other files, read `graphify-out/GRAPH_REPORT.md` for the overview.
2. Then ask the graph instead of reading whole folders:
   - `graphify query "<keywords>"`: what relates to a topic
   - `graphify explain "<name>"`: one component or concept and its links
   - `graphify callers <name>`, `graphify importers <file>`, `graphify def <name>`: exact `file:line`
3. Open only the files and lines those commands point to. Read the source before editing it;
   the graph shows structure, not full content.
4. After changing code, run `graphify update .` (local, no API cost).

If `graphify-out/` or the `graphify` command is missing, work from the source files as usual.

Limits:
- Not in the graph: photos under `public/`, CSS rules, and git-ignored files such as `DESIGN.md`.
- `graphify update .` refreshes code only. Notes about existing `.md` files stay as they were, so if
  one changed, read the file itself.
- `PORTFOLIO_DATA_INPUT.md` holds old sample data. The real data is in `src/data/portfolio.ts`
  and `src/data/site.ts`.
- Keep `graphify-out/.gitignore`. Without it Tailwind scans the graph and adds unused CSS to the site.
