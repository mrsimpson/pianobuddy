# Brief: a chapter or round for a sub-agent

Fill the brackets. Send everything in the block to each sub-agent.

```text
Add the chapter/round "<title>" to the lernapps app in <repo>, on the branch <branch>, in your own git worktree.

Read first, in this order: .agents/skills/app-content/SKILL.md (it takes precedence), then the skills
lernapps-<archetype> and lernapps-cli; for an explainer also references/rules.md of lernapps-explainer-design; for
questions with options also lernapps-content-questions.

Competencies, one slice each, in this order:
1. "Ich kann …" (<id of the map> | none)
   - Content: <page or questions, with ids>
   - Exercise: pattern "<name from the guide>", varied as <…>
   - Second source: <address and exact title, verified> | none
2. …

Change only: <the files of this chapter or round>. Do not change: the content guide, the plan, <the shared files>.
Write what the shared files need into your report instead.

Per slice: content, exercise, `npx --no -- lernapps check` green, one commit. Never bypass a hook.

Report: branch, commits, per competency the ids of its page or questions and exercises, the patterns used, what the
shared files need, what you could not verify.
```
