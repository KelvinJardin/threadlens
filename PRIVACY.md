# Privacy policy: Thread Lens

_Last updated: 2026-12-22_

Thread Lens is a client for [T3 Code](https://github.com/pingdotgg/t3code) servers that you run yourself. It has no backend of its own, no accounts, no analytics and no tracking.

## What the app connects to

Only the T3 Code servers you pair it with, at the addresses you enter or approve. If you pair a T3 Connect address, traffic can pass through the managed tunnel. When both addresses are paired, the app checks reachability and switches automatically. From those servers it reads your threads and, for the Dashboard and Usage pages, the machine's CPU and memory, usage limits for each account a server reports (including accounts behind a usage-limit proxy, shown by email), scheduled tasks and token spend. It can also, when you ask on the glasses, run or pause a scheduled task, allow or deny an approval, or spend a reset credit. It shows them on your glasses and phone and stores none of them.

## Permissions

| Permission | What it is used for |
|---|---|
| **Network** | Reading your pinned threads from your own T3 server and sending your messages to it. The app's network whitelist covers Tailscale HTTPS addresses (`*.ts.net`) and T3 Connect addresses (`*.t3coderelay.com`) used to reach self-hosted servers. |
| **Glasses microphone** | Recording a voice message while you hold the touchpad. Recording starts only while you hold, and stops when you release, double tap, or leave the app. |

## Voice recordings

A recording is sent only to the T3 server you are talking to, and only when you release to send. Empty, very short or silent recordings are discarded on the device and never uploaded. The T3 server turns it into text with its own local speech model, and the text is sent to your thread; if it cannot, the recording is attached to the thread as a WAV file and the agent transcribes it on that machine. This app does not transcribe audio itself or send it anywhere else. In demo mode nothing is uploaded at all.

## Stored on your phone

- Each paired address, its session ID when available, and its access token (issued by your server when you pair, revocable there at any time with `t3 auth session revoke`).
- Your settings for new threads, and which threads you have already seen.

These stay in the Even Realities app's storage on your phone. Removing a machine deletes its local tokens. To invalidate the sessions on the server, follow the revocation instructions shown after removal.

## Contact

Questions or issues: open an issue at https://github.com/astorrer/threadlens/issues
