# ADR-0002 — Release governance

> 🧪 Training artifact — part of the xghcollab curriculum, not part of the orders-api product.

**Status:** accepted

## Context

The repository has two rulesets, and a release pipeline that ships to staging
automatically and to production behind a human. This record states the
governance model, who may bypass it, what the emergency path is, and what the
audit trail says about the last ninety days.

## The governance model

| Ruleset          | Target       | What it requires                                                        |
| ---------------- | ------------ | ----------------------------------------------------------------------- |
| `main-protection` | `main`       | One approving review, the CI status checks, and a code-owner review     |
| `hotfix-track`   | `hotfix/**`  | No history rewriting: the branch is a record of what was shipped         |

Rulesets have **no priority**. Every applicable rule aggregates and the most
restrictive wins, so the looser `hotfix-track` ruleset cannot relax anything
about `main`. A pull request into `main` faces the full weight of
`main-protection` whatever it is called and wherever it came from.

The `main` ruleset also requires a **code-owner review**: somebody who owns
the changed path has to approve. The ownership map is `.github/CODEOWNERS`:

| Path            | Owner         |
| --------------- | ------------- |
| `*`             | `team-platform` |
| `/src/domain/`  | `team-core`     |
| `/docs/runbooks/` | `team-platform` |
| `/curriculum/`  | `team-web`      |

The last matching pattern wins, so a change under `/src/domain/` is owned by
`team-core` and not by the default.

### Who may bypass

`main-protection` carries exactly one bypass actor: the `team-core` team, with
bypass mode `always`. That is the whole emergency mechanism, and it is a
short list on purpose: emergency access that is recorded is different from
emergency access that is not.

Every merge through the bypass is visible in the audit trail, and the trail is
reconstructible from the public API — see the audit script,
`curriculum/scripts/audit-trail.sh`.

## The emergency path

1. Branch `hotfix/<ticket>-<slug>` off `main`.
2. Cut the release **before** merging, because merging can delete the branch
   and then there is nothing left to tag.
3. Merge as a bypass actor:

   ```bash
   GH_TOKEN="$(gh auth token --user "$TEACHME")" \
     gh pr merge <n> --repo "$REPO_SLUG" --merge --admin
   ```

4. Reconcile: the sprint branch does not have the fix, so `main` is merged
   into it **after** the sprint work lands. One merge, one set of conflicts.

## What the audit trail says

The last ninety days, from `curriculum/scripts/audit-trail.sh`.

### Pull requests that touched `src/domain/`

| PR    | Title                                 | Approved by      |
| ----- | ------------------------------------- | ---------------- |
| #11   | [Lab 04] Fix the tax rounding         | `lemonheadhs-mate` |
| #13   | [Lab 07] Document the pricing order   | `lemonheadhs-mate` |
| #19   | [Lab 09] Round the tax rate correctly | `lemonheadhs-mate` |

Every one of them was approved by a member of `team-core` — the team that owns
`/src/domain/` — and not by the author.

### Merges that bypassed a rule

A bypass leaves a signature: a merge with **no approving review**. On the Free
plan there is no bypass-events endpoint, so the absence of an approving review
is the signal.

| PR    | Title                                 | Approving reviews |
| ----- | ------------------------------------- | ----------------- |
| #1    | [Lab 00] least-privilege drill        | 0                 |
| #3    | [Lab 00] least-privilege drill        | 0                 |
| #5    | [Lab 01] Export order report as CSV   | 0                 |

These are the drill pull requests, merged without a review — which is exactly
what the bypass actor is for, and exactly why the bypass list is short and
recorded.

### Commits and production deployments

Every commit that reached `main` is in the audit trail, and the production
deployment is the second half of the record: the deployment to `production`
was **waiting for approval**, and the teammate approved it before it ran. The
approval and the deployment are two records of the same decision, and the
environment's protection rule is what put the gap between them there.

## Consequences

- Governance is fast where it must be fast: the hotfix path is one command,
  and it is attributable.
- Governance is strict where it must be strict: everything else waits for a
  review from somebody who owns the code.
- The audit trail is reconstructible from the API, so "who authorised this?"
  is a query and not a question for the person who remembers.

<!-- produced-by: Lab 12 — governance-drill -->
