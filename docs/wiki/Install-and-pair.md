# Install and pair

## Try a demo

With Node 22 (22.13 or later) or Node 24+, clone the project and start the development build.

```sh
git clone https://github.com/astorrer/threadlens.git
cd threadlens
npm ci
npm run dev
```

In another terminal in that directory, run `npm run simulate`. Tap the first screen to load sample threads. On a phone, choose **Try the demo** in Machines. The demo works offline after the app loads. To create a package for Even Hub, run `npm run pack`. The output is `thread-lens.ehpk`.

## Connect a real machine

1. Start the T3 server. For a Tailscale address, connect the phone and computer to the same tailnet and run `t3 pair --tailscale` on the running server. Use the HTTPS address ending in `.ts.net`.
2. In **Machines**, choose your permissions. On your computer, run the command shown on the phone. The default is `t3 auth pairing create --scope orchestration:read --scope orchestration:operate --scope relay:read`.
3. Enter the HTTPS address and the fresh code, then tap **Connect**. You can also paste a pairing link instead. Keep codes and links private.
4. Open **Threads** on the glasses. Pinned threads are at the top; pin one in T3, in the phone’s list or from the glasses menu. If nothing appears, tap the machine under **Machines**, choose **Test connection** and confirm the thread is active and awake.

**Read only** is enough to follow replies. Operate access lets you start and steer threads and respond to approvals. Diagnostics and provider management are optional. Changes to requested permissions take effect on a fresh pairing.

New installations default to **Auto** for new threads. Choose another mode under **Voice → Permissions**. Saved choices and existing threads keep their settings.

[Glasses controls](Glasses-controls.md) · [Connection options](Connections-and-privacy.md)
