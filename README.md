# <img src="assets/icon.png" width="24" alt=""> Thread Lens

**T3 Code on Even Realities G2 glasses.** Follow a running task, review an approval request or start a thread by voice. Thread Lens runs in Even Hub on your phone and connects directly to the T3 server you pair.

[Field guide](https://github.com/astorrer/threadlens/wiki) · [Setup](#setup) · [Full reference](docs/REFERENCE.md) · [Privacy](PRIVACY.md) · [Contribute](CONTRIBUTING.md)

| Find the thread that needs you | Manage it from the glasses |
| --- | --- |
| ![Threads with running and waiting states](assets/screenshots/list.png) | ![Thread list menu with Settle, Snooze and Unpin](assets/screenshots/menu.png) |
| **Choose a project for a voice request** | **Read a table without scrolling sideways** |
| ![New thread with a project picker](assets/screenshots/compose.png) | ![Build results formatted as labelled rows](assets/screenshots/table.png) |
| **Swipe through what needs you and each machine** | **See what is left across your accounts** |
| ![Dashboard card listing two threads that need you](assets/screenshots/dashboard.png) | ![Usage limits for Claude and Codex accounts](assets/screenshots/usage.png) |

*Even Hub simulator captures using sample threads.*

## Development and releases

Run `npm run check` after `npm ci` to run the same lint, test, build and store checks as [GitHub Actions](https://github.com/astorrer/threadlens/actions/workflows/checks.yml). [Contributor workflow](CONTRIBUTING.md) · [Even Hub releases](docs/RELEASING.md) · [Security reporting](SECURITY.md)

## What’s new in 0.4.0

- **Send what T3 suggests.** When a thread finishes, T3’s suggested next message shows in full under it and leads the menu. Turn on **Suggest next prompt** in T3 under Settings → Labs.
- **One swipe, one step.** If the glasses report a swipe twice, cards and lists no longer skip.
- **Swipe check** under Help shows what the glasses reported.

[Earlier releases](CHANGELOG.md)

## Setup

Try the app with sample data before pairing. With Node 22 (22.13 or later) or Node 24+, run these commands in the checkout.

```sh
npm ci
npm run dev
```

Run `npm run simulate` in another terminal and tap the first screen for the demo. To build the Even Hub package, run `npm run pack`. It writes `thread-lens.ehpk`.

1. Start your T3 server. For Tailscale, put the computer and phone on the same tailnet and run `t3 pair --tailscale` on the running server.
2. In **Machines**, paste the pairing link. If pairing by address instead, use the HTTPS address and a fresh code from the command shown in the app.
3. On the glasses, swipe to it and tap to open. Hold to record, then release to start the countdown.

**T3 Connect is experimental.** Thread Lens pairs directly with an HTTPS relay address. Account sign-in and automatic discovery are unavailable. [Connection setup and limitations](docs/REFERENCE.md#setup) · [Revoking sessions](docs/wiki/Connections-and-privacy.md#revoke-access)

## On your phone

| Follow and pin threads | Pair a machine | Get help |
| --- | --- | --- |
| ![Threads](assets/screenshots/phone-threads.png) | ![Machines](assets/screenshots/phone-machines.png) | ![Help](assets/screenshots/phone-help.png) |

New installs use **Auto** for new threads. Set your preference in **Voice → Permissions**. Saved choices and existing threads keep their settings. Server transcription can start during the countdown, before the message goes to the thread.

[Gesture guide](docs/wiki/Glasses-controls.md) · [Pages, alerts and usage](docs/REFERENCE.md#on-the-glasses) · [Optional Dashboard widget](docs/REFERENCE.md#dashboard-widget-optional)

## Credits

| Contributor | Work included in Thread Lens |
| --- | --- |
| [Raj Sharma · xrehpicx](https://github.com/xrehpicx/t3-g2) | Original T3 Code G2 app, T3 client, glasses interface and voice workflow |
| [Aaron Storrer · astorrer](https://github.com/astorrer) | [Safer pairing and approvals](https://github.com/xrehpicx/t3-g2/pull/3), [machine and project picker](https://github.com/xrehpicx/t3-g2/pull/4), route handling and integration |
| [Kelvin Jardin](https://github.com/KelvinJardin/t3-g2) | [Project picker idea](https://github.com/xrehpicx/t3-g2/pull/2), [transcription](https://github.com/xrehpicx/t3-g2/pull/6), [widget](https://github.com/xrehpicx/t3-g2/pull/7), [machine toggle](https://github.com/xrehpicx/t3-g2/pull/8), [page turns](https://github.com/xrehpicx/t3-g2/pull/9) and [pinning](https://github.com/KelvinJardin/t3-g2/commit/b8c9182) |
| [Seth Rose · TheSethRose](https://github.com/TheSethRose/t3-g2) | [Settle, undo, snooze and stop](https://github.com/TheSethRose/t3-g2/commit/d672e1a) and their tests |
| [h3cz](https://github.com/h3cz/t3-g2) | [Reliable voice cancellation, destination capture and controller tests](https://github.com/xrehpicx/t3-g2/pull/5) |
| [tootster](https://github.com/tootster/t3-g2) | [Markdown table formatting](https://github.com/tootster/t3-g2/commit/865ad20) adapted to the Thread Lens reader |
| [Nick Schirmer · GlanceCode](https://github.com/sousyllc/glancecode) | [Ignoring repeated swipe reports](https://github.com/sousyllc/glancecode/blob/main/app/src/input.ts), adapted under its MIT license |

The idea of offering T3’s suggested reply on the glasses comes from [t3ven-realities](https://github.com/willgosnold/t3ven-realities). None of its code is used here.

Have a patch in another fork or a G2 to test with? [Join the shared effort](https://github.com/astorrer/threadlens/issues/1). We focus on T3 workflows that benefit from being on the glasses.

[MIT license](LICENSE) · [Notices](NOTICE). Independent of Even Realities and T3 Tools.
