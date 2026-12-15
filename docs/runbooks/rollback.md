# Rollback runbook

> 🧪 Training artifact — part of the xghcollab curriculum, not part of the orders-api product.

The other half of the 23:40 page: how to take a bad release back.

## Decide whether to roll back

Roll back when the release is the cause. Do not roll back when the release
merely _contains_ the moment things broke — that is a coincidence, and rolling
back takes the good half of the release with it.

Two questions, in this order:

1. Did the bad behaviour start when this release went out? Check the
   deployment history against the symptom.
2. Is there a smaller forward fix? A forward fix keeps the release's other
   changes; a rollback discards all of them.

## Roll back to the previous release

Every release in this repository has a tag, and the previous one is the target:

```bash
gh release list --repo "$REPO_SLUG"
gh release view v0.1.0 --repo "$REPO_SLUG"
```

Deploy the previous tag rather than reverting commits. A revert creates a new
commit and a new release; a redeploy of the old tag changes nothing but the
running version, and it is the version people already tested.

```bash
git switch main
git checkout v0.1.0
```

If the deployment is a workflow, run it against the tag:

```bash
gh workflow run release.yml --repo "$REPO_SLUG" --ref v0.1.0 -f target=production
```

`--ref` picks the revision the workflow is dispatched from, so the tag's own
workflow file and the tag's own code are what run.

**Production still waits for a reviewer.** The environment's protection rule
does not care that this is an emergency — that is the point of it. A rollback
that needs no approval is a rollback that nobody can point at afterwards. If
it is genuinely urgent, use the bypass actor, and know that the audit trail
will show it.

## When the rollback is itself a change

If you have to revert a commit rather than redeploy an older tag, revert it on
a branch and let it go through the same gate as any other change:

```bash
git switch -c fix/revert-v0.1.1
git revert <sha>
```

A revert that skips the gate is the same mistake the hotfix path avoids: the
emergency becomes the thing nobody checks.

## Afterwards

- The deployment history is the record of what was running when. Lab 12
  queries it.
- If the release went out through the bypass, the audit trail already names
  who authorised it. Find it in Lab 12 rather than in someone's memory.
- If the bad release was a hotfix, the reconciliation in `hotfix.md` still
  applies: `main` and production have to end up agreeing again.

<!-- produced-by: Lab 09 — hotfix-path -->
