# Thread Lens security policy

Please [report security concerns privately on GitHub](https://github.com/astorrer/threadlens/security/advisories/new). Include the affected version, platform, observed behavior and potential impact. Use sample data and redact addresses, pairing links, tokens, private conversations, logs and audio. Avoid posting sensitive details in issues or pull requests.

If a phone is lost or a session may have been exposed, revoke its Thread Lens sessions on the T3 server. [Revocation instructions](docs/wiki/Connections-and-privacy.md#revoke-access).

If you self-host the optional widget bridge with glasses pop-ups, keep it private to your tailnet or VPN and set `BRIDGE_PATH` to a random secret path prefix (matching `VITE_WIDGET_ENDPOINT`) so `/notify` polls require that secret in addition to the phone's Even ID.

## Maintenance

Fixes target the current main branch and the next Even Hub build. Maintainers should acknowledge reports privately, coordinate a fix, test it and publish an advisory when appropriate. Keep report details out of public CI.

Release reviews cover requested scopes, destinations for recordings and messages, changes to the network whitelist, storage, dependencies and workflow permissions. Dependabot updates receive the same checks and review as other contributions. No store credentials belong in CI.

The project has automated checks and a [maintainer review checklist](docs/MAINTAINING.md). No independent security audit has been completed.
