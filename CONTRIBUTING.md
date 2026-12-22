# Contributing to Thread Lens

Thread Lens is a T3 Code client for Even Realities G2. We welcome changes that make it easier to start, read, steer or finish a T3 thread on glasses. Keep those everyday tasks usable without extra services or accounts.

[Join the developer discussion](https://github.com/astorrer/threadlens/issues/1) · [Report a bug or propose a feature](https://github.com/astorrer/threadlens/issues/new/choose) · [Glasses controls](docs/wiki/Glasses-controls.md)

## Start with the demo

Use npm with Node 22 (22.13 or later) or Node 24+. Fork the repository on GitHub, then replace YOUR-USERNAME with your handle.

```sh
git clone https://github.com/YOUR-USERNAME/threadlens.git
cd threadlens
git switch -c improve-thread-reader
npm ci
npm run dev
```

Open [the demo](http://localhost:5173/#demo) in a browser for the phone interface. For the glasses display, run `npm run simulate` in a second terminal and tap the first screen. You can test the demo without a T3 server, credentials or glasses.

## Find the right code

| Change | Start here |
| --- | --- |
| Gestures, menus and text layout | [Glasses controller](src/glasses/controller.ts) and [screens](src/glasses/screens.ts) |
| Phone settings | [Phone tabs](src/phone/tabs) and [defaults](src/settings.ts) |
| Pairing, routes and session handling | [Fleet](src/fleet.ts) and [T3 client](src/t3) |
| Sample threads for tests or screenshots | [Demo machine](src/t3/demo.ts) |
| User guides | [Wiki sources](docs/wiki) and [reference](docs/REFERENCE.md) |

## Submit a change

Keep a pull request focused on one behavior. Add a regression test for a fix when practical. Run the same checks as GitHub before submitting.

```sh
npm run check
```

For a fast pass, `npm run lint` runs ESLint on TypeScript, React hooks and Node scripts. The full check also runs tests, type-checks, builds the app, checks its network whitelist and prepares the Even Hub files in `build/release/`. Keep personal builds, package IDs, server addresses, codes and credentials out of commits. Use demo data for screenshots.

Push the branch to your fork and [open a pull request against main](https://github.com/astorrer/threadlens/compare). Describe what changed, how you tested it and what remains unverified. Documentation fixes are welcome too.

## Tests and coverage

GitHub runs these on every pull request, and all of them must pass:

- **Overall coverage** cannot drop below the minimums in [vitest.config.ts](vitest.config.ts). `npm run check` includes this.
- **Changed lines** in `src/` need 80% coverage. After `npm run check`, commit your work, run `git fetch origin` and `npm run coverage:diff` to list uncovered lines. In a fork, compare with the main repository: `npm run coverage:diff -- upstream/main`.
- **Glasses navigation** runs in the Even Hub simulator and compares three screens with the images in `assets/screenshots/`. On x64 Linux with a display, run `npm run test:simulator`.

Pick the closest starting point for a new test:

- **Glasses:** [journeys.test.ts](src/glasses/journeys.test.ts) taps and swipes through the demo, reads the display and picks menu items by name.
- **T3 connection:** [machine.test.ts](src/t3/machine.test.ts) runs the real client against a [pretend T3 server](test/t3Server.ts).
- **Phone:** [tabs.test.tsx](src/phone/tabs.test.tsx) clicks through the settings.

If you change a tested glasses screen on purpose, run `npm run screenshots` on x64 Linux with a display to retake every glasses image, and look at them before committing. Without one, download `test-results` from the failed run, check the new frame and replace the matching reference image in the same PR.

## Branches and reviews

Start a short-lived branch from current `main`. Use a descriptive name such as `fix/voice-countdown` or `feat/thread-reader`. Open one PR per change. Keep it current with `main`, resolve review threads and pass `test-and-pack`. First-time contributors may need a maintainer to approve the workflow run.

Maintainers review changes before merging. GitHub does not require a second reviewer while the project has one maintainer. Prefer squash for a single change and a merge commit when preserving individual authors. Tag the exact tested commit after the version ships. See [Maintaining Thread Lens](docs/MAINTAINING.md).

Use [private reporting](SECURITY.md) for security concerns.

## Share work from a fork

Already have a patch? Link the commit or PR in [the discussion](https://github.com/astorrer/threadlens/issues/1). A maintainer can help integrate it. For imports, preserve Git authorship with `git cherry-pick -x` when practical. For adaptations, link the source commit and explain what changed. Keep applicable license notices and update [NOTICE](NOTICE) and the [credits](README.md#credits).

## Test on real glasses

Useful reports include the build, phone OS, glasses firmware, input device, gesture sequence and what happened. Try these checks on a disposable thread.

- Pause a voice countdown, switch threads on the phone and confirm cancellation.
- Pin a thread on the glasses and check the T3 desktop sidebar.
- Change networks with a thread open and check whether live updates return.

[Share a test result](https://github.com/astorrer/threadlens/issues/1) even if you have no code changes.
