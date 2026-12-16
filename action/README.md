# Hatchling pull request reaction

Your Hatchling mascot comments on each pull request and reacts to how it is going. It keeps one comment and updates it, so a pull request never fills up with bot messages.

| Mood | When | The mascot |
| --- | --- | --- |
| `working` | A pull request is opened or gets new commits | waits and watches |
| `passed` | Your test workflow finishes without a failure | cheers |
| `failed` | Your test workflow fails or times out | looks worried |
| `review` | A draft is marked ready for review | thinks |
| `merged` | The pull request is merged | celebrates |

You need a saved mascot. Make one at [get-hatchling.com](https://get-hatchling.com), open it in the dashboard, and copy its id from the **Pull requests** tab. That page also writes the workflow file below for you. The Action works on every Hatchling plan; on the Free plan the mascot carries the Hatchling mark and a "Made with Hatchling" strip.

## Set it up

Add this file to your repository as `.github/workflows/hatchling.yml`. Change `CI` to the name of the workflow that runs your tests.

```yaml
name: Hatchling

on:
  pull_request:
    types: [opened, reopened, synchronize, ready_for_review, closed]
  workflow_run:
    workflows: ["CI"]
    types: [completed]

permissions:
  contents: read
  pull-requests: write

jobs:
  react:
    runs-on: ubuntu-latest
    steps:
      - uses: DarshanKrishna-DK/hatchling-plugin/action@main
        with:
          mascot-id: 00000000-0000-0000-0000-000000000000
```

Open a pull request and the mascot shows up in a comment. When your tests finish, the same comment changes to passed or failed.

### Inside a test job

If you would rather not add a second workflow, put the step at the end of the job that runs your tests. The job needs `pull-requests: write`.

```yaml
      - uses: DarshanKrishna-DK/hatchling-plugin/action@main
        if: always()
        with:
          mascot-id: 00000000-0000-0000-0000-000000000000
          status: ${{ job.status }}
```

## Inputs

| Input | Default | What it does |
| --- | --- | --- |
| `mascot-id` | required | The id of a saved Hatchling mascot. |
| `mood` | `auto` | `auto`, `working`, `passed`, `failed`, `review` or `merged`. With `auto` the mood comes from `status` when it is set, otherwise from the event. |
| `status` | empty | A result to react to: `success`, `failure`, `cancelled` or `skipped`. Pass `job.status` or `needs.<job>.result`. |
| `message` | empty | One line of plain text shown under the mascot in place of the default line. |
| `size` | `140` | Width of the mascot in pixels, 64 to 512. |
| `pr-number` | empty | The pull request to comment on. Only needed when the event does not name one. |
| `github-token` | the workflow token | A token that may write pull request comments. |
| `site` | `https://get-hatchling.com` | The Hatchling site that serves the image. |

Outputs: `mood` (the mood shown, or empty) and `comment-id`.

## Good to know

- **Pull requests from forks.** GitHub gives a read-only token to `pull_request` runs from a fork, so the "working" comment is skipped there and the step still passes. The `workflow_run` trigger runs in your repository with the rights above, so fork pull requests still get passed and failed.
- **It never fails your build.** Any problem is logged as a notice or a warning and the step ends with success.
- **Out of order runs.** If a quick test run finishes before the "working" step starts, the result stays: a late "working" never replaces passed or failed for the same commit.
- **Closed without a merge.** The comment is left as it is.
- **What is sent.** The script talks only to the GitHub API of the repository it runs in. The mascot is an image at `https://get-hatchling.com/reaction/<mascot id>.svg?mood=<mood>`, loaded by GitHub when someone views the comment. Nothing from your code, your pull request or your secrets is sent to Hatchling.
- **No dependencies.** One Node script, `react.cjs`, run with the Node that ships on GitHub runners. Its tests are in `react.test.cjs`: `node --test action/`.

## The image on its own

The image works anywhere Markdown does, without the Action:

```markdown
![Checks passed](https://get-hatchling.com/reaction/00000000-0000-0000-0000-000000000000.svg?mood=passed&size=140)
```

`mood` is one of the five above and `size` is 64 to 512. Lifetime mascots can also be loaded as `.gif` or `.png`.
