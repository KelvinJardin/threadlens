# Work on Thread Lens together

Thread Lens is an independent T3 Code client for Even Realities G2. Changes that make a T3 task easier to read, start, steer or finish on glasses belong here. Keep ordinary thread use independent of other apps, accounts, notification platforms and hosted services.

## Already have a fork?

[Meet the other G2 developers and share a test result](https://github.com/astorrer/threadlens/issues/1).

Link your commit or pull request in [an issue](https://github.com/astorrer/threadlens/issues). Include what you tested, which parts you want to share and any work you want to keep experimental. A focused patch is easiest to review. If your change also fits [T3 Code G2](https://github.com/xrehpicx/t3-g2), link the upstream work so we can test it together.

For imports, preserve the author with a cherry-pick where practical. For adaptations, link the source commit, describe what changed and credit the source author in NOTICE and the README. Keep the license and any applicable notices. Never commit personal package IDs, server addresses or credentials.

## Testing a change

Run `npm ci`, `npm test` and `npm run pack`. The package build type-checks and scans the network whitelist. Use `npm run dev` and `npm run simulate` in separate terminals. Include a demo screenshot for visible changes.

A useful G2 report includes the app build, phone OS, glasses firmware, input device, exact gesture sequence and expected and actual result. Say whether you used the simulator or real hardware. Remove private information before attaching logs or screenshots.

Good shared tests include cancelling a queued reply while the phone switches threads, checking that pinning updates T3 on desktop, and reconnecting an open thread after changing networks. Use a disposable thread for actions that change server state.
