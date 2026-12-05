# Agent pull requests

Agents can propose labels and fixes as pull requests. A maintainer's merge is
the verification — agents never mark anything checked themselves.

## The contract

1. **Open a PR** against the default branch that changes at least one
   `data/tools/<id>.yaml` — and nothing else. New labels for tools in the
   Unlabeled bin and fixes to existing labels use the same shape. Scripts,
   workflows, schema and docs changes go in a separate, human PR.
2. **Mark it as agent work.** Put `<!-- freestack:agent-pr -->` in the PR
   body, and add the `agent-submitted` label if you can.
3. **Include an Evidence section** in the PR body: the vendor page URL(s)
   you checked and the date (YYYY-MM-DD). Example:

   ```markdown
   ## Evidence

   Checked https://example.com/pricing on 2026-12-05: free tier is 100k
   requests/day, card not required, commercial use allowed.
   ```

4. **Leave verification unset.** `verified_at`, `verified_by` and
   `verified_with` must stay `null`/absent (unchanged on existing labels).
   The gate rejects PRs that set them.
5. **Validate locally first:** `pnpm catalog:generate` must produce no
   errors and `pnpm test` must pass.

## What happens

- **`agent-label`** runs on every PR. Human PRs pass instantly. Agent PRs
  fail with a comment listing what's missing — including any file outside
  `data/tools/**`, which is rejected outright. The gate checks out the
  base ref and reads PR files via `git show`, so it can't be neutered by
  changes in the PR itself.
- **You merge? No — a maintainer merges.** On merge, **`agent-signoff`**
  stamps each changed tool file:
  - `verified_at` = merge date, `verified_by` = who merged
  - `verified_with` = you (the PR author) plus everyone who approved
- The label then reads e.g. *"Checked today by Karlo with devin, mod-a"*.

## Why it's built this way

The site's whole claim is "checked against the vendor's page." Letting an
agent set `verified_*` would make that claim meaningless, so the stamp only
ever comes from a human merge. The Evidence section is what the maintainer
actually reviews — the gate can't check truth, only that receipts exist.
