## Spec-driven workflow

Read `docs/sdd/README.md` and the relevant `specs/NNN-name/spec.md` before changing
product behavior. Record requirements and acceptance criteria before implementation;
keep `plan.md`, `tasks.md`, and `validation.md` aligned with the change. Map tests to
acceptance criteria and report actual evidence and pending checks. Update the spec
before implementing requirement changes. The baseline is retrospective documentation,
not proof that the original site followed SDD. Preserve existing design and credits.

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
