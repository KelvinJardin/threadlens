# Maintaining Thread Lens

## Triage

Use [Issues](https://github.com/astorrer/threadlens/issues) as the shared queue. Start with [needs triage](https://github.com/astorrer/threadlens/issues?q=is%3Aopen+label%3A%22needs+triage%22), confirm the T3 workflow and ask for demo reproduction steps. Remove that label after review. Mark work that needs real glasses with **hardware test**. Use **good first issue** for self-contained tasks with a clear expected outcome.

Group accepted changes into a version milestone when planning a release. Use **release** for packaging or review tasks. Link duplicate work back to the original contributor. Direct sensitive reports to [private reporting](../SECURITY.md).

## Merge policy

Keep one integration branch, `main`. Require a pull request, current branch, successful GitHub Actions `test-and-pack` check and resolved review threads. Block deletion and force pushes. A second approval would prevent the sole maintainer from merging their own work, so the required approval count is zero. Revisit it when another maintainer can review.

Inspect the diff before approving a first-time contributor workflow. Pay particular attention to install scripts, package lock changes, Actions permissions and code that handles phone storage, audio or pairing. Check the source credits for imported work. Use a merge commit for contributions with meaningful authorship history. Delete completed topic branches when no longer needed.

## Release review

- Check the [Actions run](https://github.com/astorrer/threadlens/actions/workflows/checks.yml) for the intended commit. Confirm the package ID, version, SDK floor and expected network and microphone permissions.
- Review the [security dashboard](https://github.com/astorrer/threadlens/security), dependency update PRs and outstanding private reports before a release. Record decisions privately where appropriate. Review branch rules and repository access when maintainers change.
- Test demo navigation, read-only pairing, cancelling a voice message, switching threads, reconnecting and unpairing. Report which checks used G2 hardware.
- Follow the [Even Hub release procedure](RELEASING.md). Keep published versions traceable to one commit and package checksum.

The repository uses a standard hosted Linux runner. Build artifacts from main expire after seven days. Keep release records separately. The wiki has its own Git history. When changing a guide in `docs/wiki`, copy it to the wiki repository after merging, with internal links as wiki URLs:

```sh
git clone https://github.com/astorrer/threadlens.wiki.git ../threadlens.wiki
for f in docs/wiki/*.md; do
  sed -E 's#\]\(([A-Z][A-Za-z-]*)\.md(\#[a-z-]*)?\)#](https://github.com/astorrer/threadlens/wiki/\1\2)#g' "$f" > "../threadlens.wiki/$(basename "$f")"
done
```
