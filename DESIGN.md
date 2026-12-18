# Design

How marketing pages are put together. Start here; topics with their own guide
link out to it.

## Guides

- **Product shots:** the console images on marketing pages, and the shot kit
  that builds them. See [docs/product-shots.md](docs/product-shots.md).
- **Theming:** colors are semantic tokens (`bg-canvas`, `text-ink`,
  `text-accent-ink`…), defined in `src/app/globals.css`. See Theming in the
  [README](README.md#theming).

## Feature rows

A feature row is the eyebrow, title, copy and product shot that alternate down
product and solution pages (`FeatureRow`, and `features` in `SolutionPage`).
These rules keep their links the same everywhere.

### The arrow link

- **Every feature ends with one arrow link** under its copy, for example
  "Explore Workbenches →" (`ArrowLink`, or `link` on a `SolutionPage`
  feature).
- **Label it "Explore" plus the product name**, as the copy names it:
  "Explore Upgrade Assistant", "Explore the Kubernetes dashboard".
- **Link the product the feature is about.** That is usually the first one the
  copy names. When it isn't, link the one the feature is really about: in
  "Automate promotions, validated before production", that's Sentinels, not
  Pipelines.
- **Only one arrow link per feature.** Other products get inline links (below).

### Inline links

- **One product named: no inline links.** The arrow link covers it, and plain
  copy reads better.
- **Two or more products named: link each one inline**, as well as the arrow
  link. Link a product's name once, where it first appears, in the accent
  style (`text-accent-ink underline underline-offset-4`).
- **Link product names only**, not generic words like "dashboard" or
  "pipeline".

### Example

> [Pipelines](#) move changes from dev to staging to prod and open the PR at
> each stage for you. Checks you set between stages decide when a change moves
> on, such as a manual sign-off or integration tests with [Sentinels](#) to
> validate the change.
>
> **Explore Sentinels →**
