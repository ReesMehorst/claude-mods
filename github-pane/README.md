# github-pane

Live GitHub pane for the current repo: PRs with CI and review state, workflow runs, issues and what needs you, plus repo notifications; details, approve, ready, merge, checkout, rerun, failed logs, mark read and a Fix with Claude prompt draft in place.

Version 0.9.0. Part of [claude-mods](../README.md).

## Install

```
/plugin marketplace add ReesMehorst/claude-mods
/plugin install github-pane@reesmehorst
```

`/github` opens a live pane for the repo you're in (needs the [`gh`](https://cli.github.com) CLI, signed in).

- **This branch**: the PR for your checked-out branch, pinned above the tabs.
- Tabs: **Pull requests**, **Checks** (workflow runs), **Issues**, **For me**
  (review requests, your PRs, issues assigned to you), **Notifications** (unread, this repo).
  Hotkeys `1`–`5`, `r` refresh.
  In the desktop app the tabs are one segmented row with a count pill each (red when the tab
  has failing items); in a narrow pane they become a full-width **View** dropdown and rows drop the branch.
- Each row: CI status, title, branch → base, author, review state, age.
  In the desktop app a row is two lines, with review and CI as coloured pills; a selected
  row opens a card under it with its actions and details: the PR description as formatted
  markdown, reviewers with a state pill each, failed logs and checks in a code block.
- Select a row for actions: open on GitHub, `c` checkout a PR, `x` rerun failed jobs,
  `l` show the failed-step log inline, `e` mark a notification read.
- On a failed run or PR: `f` **Fix with Claude** puts the failed log and a fix request in
  the prompt box as a draft. Nothing is sent until you press Enter.
- On a PR: `d` details (diff stat, mergeable state, reviewers, description), `a` approve
  (not on your own PRs), `y` mark a draft ready, `m` squash-merge and delete the branch.
  Merge asks for a second `m` press; changing the selection or Close cancels it. In the
  desktop app the first press shows a confirm card with Merge and Cancel instead.
- Desktop app: a full-width **Filter** field above the list (click it, then type; ctrl+U clears) narrows the tab by title, `#n`, branch or
  author; switching tabs clears it. An empty tab says why it is empty.
- Refreshes every 60 s while the pane is open, with toasts when a PR's checks turn red,
  your review is requested, your PR is approved, or a run on your PR's branch finishes.
  Errors back off (up to 10 min); no repo or `gh` signed out pauses polling until `r`.

<img width="724" height="978" alt="image" src="https://github.com/user-attachments/assets/1c2217b3-0fcb-4dc6-a153-a09ec6912e1d" />
<img width="722" height="928" alt="image" src="https://github.com/user-attachments/assets/7282696a-db99-4a64-95e6-11548bd338f0" />

## Commands

- `/github`: open the pane.

## Requirements

The [`gh`](https://cli.github.com) CLI, signed in (`gh auth login`), run inside a GitHub repo.

## Develop

```
claude plugin validate ./github-pane
claude plugin test ./github-pane
```
