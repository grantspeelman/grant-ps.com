# CLAUDE.md

Personal blog for grant-ps.com. Read `README.md` for the workflow.

- Finding things: "Where things live" in `README.md` maps each concern to its file, test and check commands, the environment, and what CI runs.
- Publishing: use the `/publish <slug>` skill. Redesigns: `/regenerate-site`. Follow them exactly.
- The primary agent coordinates and delegates every repository change (code, docs, configuration, anything else) to sub-agents, rather than making it itself.
- A sub-agent that didn't implement a change reviews it. The work isn't done until every review finding is addressed.
- Never alter, add to, reorder or omit the author's prose. The markdown is the text; fix the HTML, never the markdown.
- Never change a published slug. Every page uses `design/shell.md`.
- No em-dashes in any copy you write. Do not invent facts about Grant; use `TODO(grant)` placeholders.
- Never commit `drafts/`, fixture or test posts under `site/posts/`, or secrets.
- `bin/guard` and `bin/meta --check` must pass before a commit (the pre-commit hook enforces this). `bin/check-pages` must pass before you hand a page to Grant.
- Keep pull request titles and descriptions simple and high level. Add a Mermaid diagram where it helps explain the change.
- Design: mobile first and WCAG 2.2 AA, per `design/BRIEF.md`.
- The original build brief is `PLAN.md`; the build story is in `BUILD_LOG.md`.
