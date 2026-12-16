# The shared tax table

> 🧪 Training artifact — part of the xghcollab curriculum, not part of the orders-api product.

`@<org>/shared-tax-table` is the tax rate table, published as a package so that
every repository in the organization reads the same numbers.

## What it exports

| Export                       | What it is                                                   |
| ---------------------------- | ------------------------------------------------------------ |
| `TAX_RATES_BPS`              | Tax rates in basis points, by region                         |
| `taxRateBps(region)`         | The rate for a region; throws for an unknown region          |
| `taxCents(subtotal, region)` | The tax on a subtotal, in cents, rounded half away from zero |

## Who owns it

The package is published from the repository that holds the module. That
repository is the one that owns the tax rates: a change to a rate is made
there, released there, and reaches every consumer through the version range.

## How a consumer installs it

```json
{
  "dependencies": {
    "@<org>/shared-tax-table": "^0.1.0"
  }
}
```

```bash
npm install
```

The registry is GitHub Packages, so the consumer needs an `.npmrc` that points
at it and carries a token with `read:packages`:

```
//npm.pkg.github.com/:_authToken=<token>
registry=https://npm.pkg.github.com/
```

The consumer's build fails if the dependency is wrong — a version that does not
exist, a registry that does not answer. That is the point: the dependency is a
declaration the platform checks, not a copy nobody notices is stale.

## How a consumer proposes a change back upstream

The consumer does not edit the package, and it does not fork the module into
its own repository. It opens an **issue** in the repository that owns the
module, describing what it needs:

1. Open an issue in the owning repository, and link the consumer's own issue
   to it. The proposal comes before the pull request — that is the
   InnerSource courtesy norm, and it is what stops a contribution from
   arriving as a surprise.
2. Review it with the owning team.
3. Send the change as a pull request, from the repository that owns the code
   into the repository that consumes it.

The pull request crosses repositories, which means the head repository has to
be a **fork** of the target. GitHub rejects every other cross-repository pull
request, and the error it gives — _"Something went wrong while executing your
query"_ — does not say so. `setup.md` §3.1 creates the fork for exactly this
reason.

## The three options, and why this one

| Option                              | What it costs                                                      |
| ----------------------------------- | ------------------------------------------------------------------ |
| **A — publish a package**           | A registry, a version range, and a publish step                    |
| B — a workspace across repositories | Both repositories have to be cloned and built together             |
| C — a git submodule                 | The consumer's build needs the submodule's repository to exist too |

Option A is the one enterprises use, and it is the one that keeps the shared
code _shared_: the version range is a declaration, and the platform can tell
when it stops resolving.

<!-- produced-by: Lab 10 — innersource-reuse -->
