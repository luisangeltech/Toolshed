# Changesets

This directory is managed by [Changesets](https://github.com/changesets/changesets).

When you make a change that should be released (a bug fix, a new feature, a breaking
change), run:

```bash
npx changeset
```

This asks which packages changed, what kind of bump they need (patch/minor/major),
and a short description of the change — then writes a markdown file here describing it.
Commit that file along with your code change.

When it's time to release, run `npx changeset version` to bump versions and update
`CHANGELOG.md` based on the accumulated changeset files, then `npx changeset publish`
to publish to npm (not used yet in this repo — see ROADMAP.md F11).

Read the [changesets documentation](https://github.com/changesets/changesets/tree/main/docs)
for more information.
