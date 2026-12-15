# Governance summary

> 🧪 Training artifact — part of the xghcollab curriculum, not part of the orders-api product.

One page: what governs this repository, who can bypass it, and where the
record of that is.

## The rules

| Ruleset           | Target      | Requires                                                       |
| ----------------- | ----------- | -------------------------------------------------------------- |
| `main-protection` | `main`      | One approving review, the CI checks, a code-owner review        |
| `hotfix-track`   | `hotfix/**` | No history rewriting                                             |

Every applicable rule aggregates and **the most restrictive wins**. A ruleset
that targets `hotfix/**` cannot relax anything about `main`.

## Who owns what

`team-core` owns `/src/domain/` — the core money logic. `team-platform` owns
everything else by default, and `/docs/runbooks/`. `team-web` owns
`/curriculum/`. The last matching `CODEOWNERS` pattern wins.

## Who may bypass

One entry: the `team-core` team, with bypass mode `always`. Short on purpose,
and every bypass through it is recorded.

## The emergency path

Branch `hotfix/<ticket>-<slug>` off `main`, cut the release **before**
merging, merge as a bypass actor, and reconcile `main` into the sprint branch
once the sprint work lands.

## Where the record is

| Question                                    | Where to look                                        |
| ------------------------------------------- | ---------------------------------------------------- |
| Which pull requests touched a path?         | `curriculum/scripts/audit-trail.sh --path src/domain/` |
| Which merges bypassed a rule, and who?      | the same script's bypass section                     |
| Which commits reached `main`?               | the same script's commits section                    |
| Which approval unblocked a deployment?      | the deployment's review, in the deployments section   |

The script reads it all from the public API, so the trail can be reconstructed
after the fact — which is the difference between "we shipped fast" and "we
shipped fast, and anyone can prove exactly who authorised it".

## The governance model, in full

`docs/adr/ADR-0002-release-governance.md` — the rulesets, the ownership map,
the bypass list, the emergency path, and the audit answers for the last
ninety days.

<!-- produced-by: Lab 12 — governance-drill -->
