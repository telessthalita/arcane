## Spec-driven workflow

Read `docs/sdd/README.md` and the relevant `specs/NNN-name/spec.md` before changing
product behavior. Pick the process level first (README, "Quanto SDD cada mudança
precisa"): level 1 = full spec + tests for behavior changes; level 2 = short spec for
visual/text changes that involve a decision; level 3 = no spec, descriptive commit, for
plain Figma matching, typos and refactors. When unsure, use the higher level; if behavior
changes mid-work, stop and write the spec first. Always keep existing specs' tests
passing. Record requirements and acceptance criteria before implementation;
keep `plan.md`, `tasks.md`, and `validation.md` aligned with the change. Map tests to
acceptance criteria and report actual evidence and pending checks. Update the spec
before implementing requirement changes. `docs/sdd/baseline.md` describes the current
architecture and the technical backlog. Preserve existing design and credits.

## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
