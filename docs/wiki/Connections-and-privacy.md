# Connections and privacy

## Choose how to connect

Pair just the Tailscale address to stay on your tailnet. To opt into fallback, pair the same server’s HTTPS address ending in `.t3coderelay.com` with a second code. **Machines** offers this address when the machine reports it, and asks for the same permissions. The address stays the same across restarts. If the environment IDs match, the two addresses share one machine entry. Each keeps its own session. The phone shows the selected route and periodically checks whether Tailscale is available again.

**Experimental** — the relay must accept direct pairing and WebSockets. Thread Lens does not sign into your T3 account or discover hosted machines. Test the connection before relying on it. A phone network change can interrupt an in-flight send. Check the thread before retrying.

## Troubleshoot

- In **Machines**, tap the machine, then **Test connection** to check the host, session, socket and send permissions.
- If reading works but sending fails, confirm that the session has operate access and the connection permits secure WebSockets.
- If the same machine appears twice, verify that both addresses point to the same T3 environment.
- To disconnect for a while, tap the machine and turn off **Use this machine**. Its threads and stats are hidden and it stays paired. **Remove** deletes both local pairings.

## Revoke access

T3 prevents a client from revoking its own active session. After removal, run the commands shown on the phone on your T3 host. If you lost the phone or the session ID is unavailable, run `t3 auth session list`, identify the Thread Lens entries and run `t3 auth session revoke <session-id>` for each. Never post tokens, codes, pairing links or private hostnames in issues.

[Privacy policy](https://github.com/astorrer/threadlens/blob/main/PRIVACY.md) · [Technical reference](https://github.com/astorrer/threadlens/blob/main/docs/REFERENCE.md)
