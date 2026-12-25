# Privacy policy: Thread Lens

_Last updated: 2026-12-22_

Thread Lens is a client for [T3 Code](https://github.com/pingdotgg/t3code) servers that you run yourself. It has no backend of its own, no accounts, no analytics and no tracking.

## What the app connects to

Only the T3 Code servers you pair it with, at the addresses you enter or approve. If you pair a T3 Connect address, traffic can pass through the managed tunnel. When both addresses are paired, the app checks reachability and switches automatically. From those servers it reads your threads, the next message T3 suggests for them (if you turned that on in T3) and, for the Dashboard and Usage pages, the machine's CPU and memory, usage limits for each account a server reports (including accounts behind a usage-limit proxy, shown by email), scheduled tasks and token spend. The Help page has a link to the project on GitHub, which opens only when you tap it. If the pairing allows it, the phone also asks a machine for its own T3 Connect address so it can offer it. It can also, when you ask on the glasses, run or pause a scheduled task, allow or deny an approval, or spend a reset credit. It shows them on your glasses and phone and stores none of them.

## Permissions

| Permission | What it is used for |
|---|---|
| **Network** | Reading your threads from your own T3 server and sending your messages, answers and approvals to it. The app's network whitelist covers Tailscale HTTPS addresses (`*.ts.net`) and T3 Connect addresses (`*.t3coderelay.com`) used to reach self-hosted servers. |
| **Glasses microphone** | Hold to record, or choose hands-free recording in the menu. In hands-free mode you can release the touchpad and tap to finish. Double tap pauses recording. |

## Voice recordings

When recording finishes, transcription on your paired T3 server can start during the countdown. Cancelling stops delivery to the thread. It cannot retract audio already submitted for transcription. Empty, very short or silent recordings are discarded on the device and never uploaded. The T3 server turns it into text with its own local speech model, and the text is sent to your thread; if it cannot, the recording is attached to the thread as a WAV file and the agent transcribes it on that machine. This app does not transcribe audio itself or send it anywhere else. In demo mode nothing is uploaded at all.

## Reading replies aloud

This is off until you turn it on. When a reply is read, its text goes to your paired T3 server, which returns the audio. With a local voice model it stays on that machine. If you choose a cloud voice (Grok, OpenRouter or ElevenLabs), your T3 server sends the text to that provider with the key you saved in T3. The app never contacts the provider or sees the key.

If you also review voice messages before sending, a swipe reads your own message back the same way. The recording is transcribed on your T3 server at that moment, before you decide to send it, and the words go to the voice you chose. The spoken version the T3 voice makes of your message is kept in memory while you review it, so hearing it again does not make it again. It is never saved on the phone, and is dropped once you send or discard the message.

## Dashboard widget and glasses pop-ups

Only builds you make yourself with your own widget bridge have these. The Even Realities app on your phone polls your bridge directly for the widget and for pop-ups about once a minute, and delivers pop-ups to the glasses over Bluetooth — pop-up text does not pass through Even's servers. Each widget request sends the widget key, your pop-up choices, daily budget and time zone, and an ID that Even assigns to your phone. Your bridge stores that ID with your choices and the IDs of the pop-ups it already showed, so it knows where a pop-up may go and does not repeat one. When a run finishes or fails, the bridge reads that thread's latest reply, for the summary. A pop-up carries the thread's name, and a short summary of its question or reply if you ask for one.

## Stored on your phone

- Each paired address, its session ID when available, and its access token (issued by your server when you pair, revocable there at any time with `t3 auth session revoke`).
- Your settings for new threads, and which threads you have already seen.
- With reading aloud on, the replies read aloud, also those you stopped partway: their text, the server's address, the audio and its word timings, at most 5 replies and 50 MB, so hearing one again does not make it again. Each is removed an hour after it was kept, the next time the app opens or reads aloud; turning reading aloud off removes them all at once.

Thread Lens uses both Even Hub storage and the embedded browser’s local storage on your phone. Removing a machine deletes its local tokens. To invalidate the sessions on the server, follow the revocation instructions shown after removal.

## Contact

Questions or issues: open an issue at https://github.com/astorrer/threadlens/issues
