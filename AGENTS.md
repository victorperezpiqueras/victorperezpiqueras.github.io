# Agent instructions

## Content

`src/assets/data.json` is the only source of texts for the website and the CV, and
merging to `main` publishes both. Read "Editing content" and "CV" in
[`README.md`](README.md) before changing it.

- Write each fact once and share it between the website and the CV. Give the CV its
  own version, next to the shared one, only when the shared one doesn't fit.
- State only what the user has told you about their career. Recruiters read it, so
  ask for a missing detail instead of filling it in.
- After a change that reaches the CV, run `npm run cv` and look at
  `src/assets/cv.pdf`: the length check doesn't notice a page that looks wrong.
- When the CV doesn't fit, shorten texts. Its font sizes and bottom margin stay as
  they are.

## Behaviour

`openspec/specs/` describes what visitors can do. Update the affected spec directly,
in the same PR as the code and its test in `tests/`.

## Worktrees

Worktrees are inside the main checkout, so Node also finds the packages installed
there. A dependency missing from `package.json` works in the worktree and only fails
in CI. After adding an import, check that its package is in `package.json`.

## Local preview

Run `npm run cv` once, so that "View CV" works, and then
`npm run dev -- --port <free port>`. The website is at `/` and the CV template at
`/cv/`; both reload as you edit.

## GitHub issues

The repo has no GitHub Project, so issues have no status to update.

Use only these labels. Don't create others.

| Label       | Use for                                   |
| ----------- | ----------------------------------------- |
| `feature`   | New or changed functionality for visitors |
| `bug`       | Something that doesn't work as it should  |
| `tech debt` | Refactors, upgrades and cleanup           |
| `infra`     | CI, deployment and tooling                |
| `docs`      | Documentation only                        |
| `new-book`  | A book for the agent to add to the shelf  |
