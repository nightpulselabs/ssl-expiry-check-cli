# ssl-expiry-check-cli

Zero-dependency Node.js CLI (`18+`) to check SSL/TLS certificate expiration dates on one or multiple hosts — ideal for quick checks, cron jobs, and CI pipelines.

> **Looking for full Entra ID Secret, SAML SSO & Multi-Tenant SSL Monitoring?**
> Check out **[Nightpulse Entra ID & SSL Expiry Radar ($29, one-time)](https://nightpulselabs.gumroad.com/l/entra-ssl-expiry-radar)** — includes a self-hosted dark-mode web dashboard, Entra ID App Secrets & SAML Signing Certificates, Teams/Slack/Discord/SMTP alerts with deduplication, CSV/JSON/PDF exports, and Docker support.

---

## Quickstart

```bash
node ssl-expiry-check.js example.com:443 --warn-days 30
```

Multiple targets & JSON output:

```bash
node ssl-expiry-check.js example.com github.com:443 --warn-days 14 --json
```

### Options

- `--warn-days <n>` — Warning threshold in days (default: `14`)
- `--timeout <ms>` — TLS handshake timeout in milliseconds (default: `8000`)
- `--json` — Print machine-readable JSON
- `--help` — Show help

### Exit Codes

- `0` — All certificates are OK (`> warn-days`)
- `1` — Invalid arguments or TLS connection error
- `2` — At least one certificate is expired or within `--warn-days`

---

## Security & Architecture

- **Zero Dependencies:** Uses only Node.js built-in `node:tls` and `node:net` modules.
- **Read-Only TLS Handshake:** Performs only a standard TLS handshake to inspect the peer X.509 certificate.
- **Zero Telemetry:** No analytics, no phone-home requests, and no stored credentials.

---

## License

MIT License — Nightpulse Labs (`nightpulselabs@proton.me`).
