# Security incident runbook

> 🧪 Training artifact — part of the xghcollab curriculum, not part of the orders-api product.

A secret leaked. It is in a commit, in a pull request, in a log, in a chat
message, or in a build artifact. This is what you do, in this order.

## 1. Rotate first, then remove

**Rotate the credential before you remove it from anywhere.**

The moment a credential is pushed, it is on GitHub's servers, in the push
protection logs, in the event stream, and — if push protection was off — in
somebody's clone. Assume it was harvested. A credential that is removed from
the repository but still valid is still a leak; the removal only tidies up
what the attacker already has.

So:

1. **Rotate.** Issue the new credential at the provider, and revoke the old
   one. Then update whatever consumes it.
2. **Remove.** Take the old value out of the history, the branch, the pull
   request, the logs.
3. **Record.** Note what leaked, when, and where it went.

The order is not negotiable. Removing first is the mistake that leaves a
working credential in an attacker's hands with nothing left to show it was
ever noticed.

## 2. Find out how far it went

```bash
gh api repos/$REPO_SLUG/secret-scanning/alerts --jq '.[] | "\(.secret_type) \(.state) \(.created_at)"'
gh api repos/$REPO_SLUG/secret-scanning/alerts --jq '.[] | .locations_url'
```

Push protection blocks the secret from reaching the repository at all. When
it does not, the alert is the record of where it went — which repositories,
which pull requests, which commits.

Check the audit trail as well. The audit log records pushes, including the
pushes that were refused, so it is the place to find out whether someone else
pushed the same value before you noticed it.

## 3. Remove it from the history

A secret in a commit is in the commit forever. Rewriting the history is
possible — `git filter-repo`, or the BFG — and it is disruptive: every
clone has to be replaced, every open pull request has to be reopened, and
every fork has to be fixed by hand.

**Rotate first.** If the credential is dead, rewriting the history is
clean-up, not containment, and it can wait for a quiet moment.

If the credential is still live and you cannot rotate it, rewrite the history
now, and accept the disruption.

## 4. Say what happened

Write it down where the next person will look:

- What leaked, and where.
- When it leaked, and for how long it was valid.
- What you did, in order.
- What you changed so it cannot happen the same way twice.

The audit trail in Lab 12 is the machine-readable version of the same fact.
This document is the version a person reads.

## 5. Stop it happening again

The point of a scanner is that the next one is caught by a machine:

| Control                         | What it stops                                |
| ------------------------------- | -------------------------------------------- |
| Secret-scanning push protection | A secret reaching the repository at all      |
| `gitleaks` in CI                | A secret in a commit that protection missed  |
| `osv-scanner` in CI             | A dependency with a known advisory           |
| A Semgrep rule                  | A pattern the built-in scanners do not cover |
| Dependabot                      | An outdated dependency sitting still         |

The repository's own history is the best evidence for which of those was
missing: the secret in `src/infra/config.ts` reached the branch, and the push
was refused. The refusal is the control working.

<!-- produced-by: Lab 11 — supply-chain-security -->
