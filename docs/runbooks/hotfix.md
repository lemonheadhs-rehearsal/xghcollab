# Hotfix runbook

> 🧪 Training artifact — part of the xghcollab curriculum, not part of the orders-api product.

It is 23:40, production is throwing errors, and `main` is mid-sprint and not
releasable. This is what you do.

## Before you touch anything

**Predict, then check.** The `main` ruleset wants one approving review and
the CI status checks. The `hotfix/**` ruleset is looser. Ask yourself which
one applies to a pull request **into** `main` from `hotfix/42-tax-rounding`,
and write the answer down.

The answer is _neither, in your favour_. A ruleset targeting `hotfix/**`
governs pushes to hotfix branches and pull requests **into** hotfix branches.
It does not relax the rules on `main`. Rulesets have no priority: every
applicable rule aggregates, and the most restrictive wins. A looser ruleset can
never relax a stricter one.

So the hotfix pull request faces the full weight of `main`, and it cannot be
approved by you — you wrote it.

## The mechanism that works: the bypass list

`main`'s ruleset carries a bypass list, and the teammate account is on it.
Check it before you need it:

```bash
gh api repos/$REPO_SLUG/rulesets/<ruleset-id> --jq '.bypass_actors'
```

Open the pull request the ordinary way — branch `hotfix/42-tax-rounding` off
`main`, the fix committed on it, pushed, and a pull request against `main`
titled `[Lab 09] Round the tax rate correctly`, because the `pr-title` check
on `main` rejects anything else.

Then merge it **as the teammate**, who is a bypass actor:

```bash
GH_TOKEN="$(gh auth token --user "$TEACHME")" \
  gh pr merge <n> --repo "$REPO_SLUG" --merge --admin
```

`--admin` never reaches the server. It only tells the CLI not to refuse
locally on a blocked pull request. The server decides, and it decides because
the token belongs to a bypass actor.

### Who may authorise a bypass

Only a user who is on the bypass list of the ruleset guarding the target
branch. That list is the mechanism: it is short, it is written down, and
every merge made through it is attributable to one of its members.

An emergency that "somebody had to push it" is not a process. An emergency
that one named person authorised is.

### How the authorisation is recorded

Every bypass lands in the audit trail: who merged, when, and which pull
request. Lab 12 builds the query that finds it. The record is the difference
between "we shipped fast" and "we shipped fast, and anyone can prove exactly
who authorised it".

## The other real answer: do not merge to `main`

Ship the fix from the hotfix branch without merging it: tag a release on the
branch, deploy it, and let `main` catch up later.

```bash
gh release create v0.1.1 --target hotfix/42-tax-rounding \
  --generate-notes --title "v0.1.1" --repo "$REPO_SLUG"
```

**Cut the release before you merge, not after.** Merging can delete the
branch, and then there is nothing left to tag.

Both paths are legitimate and they cost different things:

| Path                                | What it costs                                                                    |
| ----------------------------------- | -------------------------------------------------------------------------------- |
| Merge to `main` under the bypass    | `main` now carries a change nobody reviewed properly, and the sprint has to cope |
| Release from the hotfix branch only | `main` and production disagree until someone reconciles them                     |

The second is cheaper in code review and more expensive in divergence. Pick
the one your team can actually reconcile, and write down which it was.

## The reconciliation step

The sprint branch was cut before the fix, so it no longer has it. Bring the
fix back **after** the sprint work lands, not during it:

```bash
git switch feat/sprint-reconcile
git merge main
```

**Do not cherry-pick during an active sprint.** A cherry-pick brings one
commit forward and leaves the branch's history to diverge from `main`'s; the
next time `main` is merged in, the same lines conflict again — and now the
conflict is between two edits of the same lines rather than between two
branches. The rule is: land the sprint work first, then take `main` in one
merge. One merge, one set of conflicts, one resolution.

<!-- produced-by: Lab 09 — hotfix-path -->
