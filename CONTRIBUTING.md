# Contributing to Thread Lens

Thread Lens is a T3 Code client for Even Realities G2. We welcome changes that make it easier to start, read, steer or finish a T3 thread on glasses. Keep those everyday tasks usable without extra services or accounts.

[Join the developer discussion](https://github.com/astorrer/threadlens/issues/1) · [Report a bug or propose a feature](https://github.com/astorrer/threadlens/issues/new/choose) · [Glasses controls](docs/wiki/Glasses-controls.md)

## Start with the demo

Use Node.js 22.12 or later and npm. Fork the repository on GitHub, then replace YOUR-USERNAME with your handle.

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
npm test
npm run pack
```

The package command type-checks the app, builds it, scans the network whitelist and produces `thread-lens.ehpk`. Keep personal builds, package IDs, server addresses, codes and credentials out of commits. Use demo data for screenshots.

Push the branch to your fork and [open a pull request against main](https://github.com/astorrer/threadlens/compare). Describe what changed, how you tested it and what remains unverified. Documentation fixes are welcome too.

## Share work from a fork

Already have a patch? Link the commit or PR in [the discussion](https://github.com/astorrer/threadlens/issues/1). A maintainer can help integrate it. For imports, preserve Git authorship with `git cherry-pick -x` when practical. For adaptations, link the source commit and explain what changed. Keep applicable license notices and update [NOTICE](NOTICE) and the [credits](README.md#credits).

## Test on real glasses

Useful reports include the build, phone OS, glasses firmware, input device, gesture sequence and what happened. Try these checks on a disposable thread.

- Pause a voice countdown, switch threads on the phone and confirm cancellation.
- Pin a thread on the glasses and check the T3 desktop sidebar.
- Change networks with a thread open and check whether live updates return.

[Share a test result](https://github.com/astorrer/threadlens/issues/1) even if you have no code changes.
