# test-pane

Live pane of the test runs Claude makes through Bash: pass/fail per test, flaky tests flagged, rerun only the failed ones, and a Fix with Claude prompt draft.

Version 0.1.0. Part of [claude-mods](../README.md).

## Install

```
/plugin marketplace add ReesMehorst/claude-mods
/plugin install test-pane@reesmehorst
```

A live pane of the tests Claude runs through Bash. It opens by itself on the first test run
of a session (closing it keeps it closed; `/tests` brings it back).

- **Picks up** pytest, jest, vitest, `go test`, `cargo test`, `node --test`, mocha, `bun test`,
  `deno test`, and `npm`/`pnpm`/`yarn test` scripts (plus make, rspec, gradle and the like,
  counted from their summary line). Background runs are skipped.
- **Per test**: failures first, then a skipped count and a folded *N passed* list (`p`);
  *Output* (`o`) shows the last 40 lines of the run.
- **Flaky**: a test that both passed and failed with no file edited in between gets a
  *flaky* pill and a toast; the pane lists every flaky test of the session. Edits are counted
  from Edit/Write calls and from Bash commands that may write.
- **Rerun failed** (`x`) builds a command for just the failing tests from the run's own
  command (`pytest -v ids`, `-t` for jest/vitest/bun, `-run` for go, `--exact` for cargo,
  `--test-name-pattern`, `--grep`, `--filter`) and runs it in the session's folder.
  **Rerun all** (`a`) repeats the command. Pane reruns are listed with the rest.
- **Fix with Claude** (`f`) puts the failing names (flaky ones set apart) and the output tail
  in the prompt box as a draft. Nothing is sent until you press Enter.
- The last 8 of up to 30 runs sit at the bottom; pick one to view it, *Clear* empties the list.

## Commands

- `/tests`: open the pane again after closing it.

## Develop

```
claude plugin validate ./test-pane
claude plugin test ./test-pane
```
