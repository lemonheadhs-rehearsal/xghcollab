# Offboarding checklist

> 🧪 Training artifact — part of the xghcollab curriculum, not part of the orders-api product.

Somebody is leaving. This is the checklist. **The order matters.**

## 1. Capture a credential, so you can prove the access is gone

Before anything is removed, keep a copy of the person's credential. You cannot
"try an action as them" once the credential is gone, so the credential has to
outlive the removal — by exactly one step.

```bash
TEACH_TOKEN="$(gh auth token --user "$TEACHME")"
```

## 2. Teams first, then the organization

Removing the organization membership first leaves the team memberships
dangling, and the next `DELETE` answers 404 — which reads like "already
gone" and hides the fact that the team memberships were never removed.

```bash
gh api --method DELETE "orgs/$ORG/teams/$TEAM_CORE/memberships/$TEACHME"
gh api --method DELETE "orgs/$ORG/teams/$TEAM_PLATFORM/memberships/$TEACHME"
gh api --method DELETE "orgs/$ORG/teams/$TEAM_WEB/memberships/$TEACHME"
gh api --method DELETE "orgs/$ORG/memberships/$TEACHME"
```

## 3. Prove the access is gone

Using the credential captured in step 1:

```bash
GH_TOKEN="$TEACH_TOKEN" gh api "repos/$REPO_SLUG" --jq .full_name 2>&1 | head -2
```

It has to fail. If it answers, the removal did not take, and you are still
running a departing colleague's access.

## 4. Now revoke the credential

Only once the access is proven gone:

```bash
gh auth logout --user "$TEACHME"
```

## 5. Re-invite them, if the labs need a rerun

The organization membership alone is not enough. The teammate must be back in
the teams too, or the review, the bypass and the code-owner approval all fail
on the next run.

```bash
gh api --method PUT "orgs/$ORG/memberships/$TEACHME" --jq .state
gh api --method PUT "orgs/$ORG/teams/$TEAM_CORE/memberships/$TEACHME"
gh api --method PUT "orgs/$ORG/teams/$TEAM_PLATFORM/memberships/$TEACHME"
gh api --method PUT "orgs/$ORG/teams/$TEAM_WEB/memberships/$TEACHME"
```

Note the order: the organization membership comes first, because a team
membership cannot become active while the organization membership is still
pending.

## What a real enterprise runs

| Step                        | Why                                                                   |
| --------------------------- | --------------------------------------------------------------------- |
| Revoke the SSO session       | Their token stops working everywhere, not just in the repositories     |
| Remove the IdP account      | The group membership is the source of truth, not the repository's       |
| Remove the repository access | The teams' repository grants, in the order above                        |
| Rotate the shared secrets   | A credential they had is a credential they still have                   |
| Check the audit log         | What did they push, merge or download in their last week                |

On GitHub Enterprise with EMU, deprovisioning at the identity provider does
the first three steps automatically. Without EMU, "they still had access to
three repositories" is a real and common incident — and the audit log is how
you find out what they did with it.

<!-- produced-by: Lab 12 — governance-drill -->
