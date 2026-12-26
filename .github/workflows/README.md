# Shared workflows

The workflows that the Streamyfin repositories share. Each repository keeps its triggers
and a call; the work is written here once.

| Workflow | What it checks | Permissions the caller gives |
| --- | --- | --- |
| `pr-title.yml` | The title follows Conventional Commits, and so does the message of a single commit | `pull-requests: read` |
| `dependency-review.yml` | The pull request adds no runtime dependency with a high or critical vulnerability, unless the inputs say otherwise | `contents: read` |
| `codeql.yml` | CodeQL, for the languages given | `contents: read`, `security-events: write` |

## Call a workflow

```yaml
name: PR title

on:
  pull_request:
    types: [opened, edited, synchronize, reopened]

permissions: {}

jobs:
  title:
    name: PR title
    uses: streamyfin/.github/.github/workflows/pr-title.yml@<commit> # main
    permissions:
      pull-requests: read
```

- Call a commit of `main`, and keep `# main` after it: Renovate reads it to move the commit.
  A change made here then reaches a repository through a pull request that runs its checks.
  Renovate opens it on the first day of the month. For a fix that cannot wait, tick the update
  in the dependency dashboard of the repository.
- The options of each workflow are described at the top of its file.
- A check is named after both jobs, `PR title / Conventional Commits` here. That is the
  name to give to a branch rule.
- `dependency-review.yml` needs the dependency graph, in the security settings of the
  repository. `codeql.yml` needs the default setup of CodeQL to be off,
  and a public repository: on a private one CodeQL also needs `actions: read`, which this
  workflow does not ask for.

## Use the Renovate base

It is in `renovate-presets/default.json`, and only reaches a repository that extends it:

```json
{
  "$schema": "https://docs.renovatebot.com/renovate-schema.json",
  "extends": ["github>streamyfin/.github//renovate-presets/default"]
}
```

A rule for one repository goes in the file of that repository, after `extends`.
