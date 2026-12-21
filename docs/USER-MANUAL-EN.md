---
title: SSL Expiry Check CLI
subtitle: User Manual
version: v1.0.0
lang: en
brand: Nightpulse Labs
date: 2026-12-21
footer: Nightpulse Labs · SSL Expiry Check CLI User Manual
description: Complete user manual for the free, zero-dependency Node.js CLI to inspect SSL/TLS certificate expiration dates across one or multiple hosts in terminal, cron jobs, and CI pipelines.
---

# 1. Overview & Features

**SSL Expiry Check CLI** (`ssl-expiry-check.js`) is a free, MIT-licensed, zero-dependency Node.js 18+ command-line tool that inspects SSL/TLS X.509 certificate expiration dates on one or multiple hosts and ports.

## Key Capabilities

- **Zero Dependencies:** Uses exclusively Node.js core modules (`node:tls` and `node:net`) — zero `npm install` needed.
- **Multi-Target & Custom Ports:** Check any number of hosts in one invocation (`example.com`, `api.internal.local:8443`).
- **SNI Support:** Automatically sets TLS Server Name Indication (`servername`) for hostname targets while safely omitting SNI for raw IP addresses.
- **CI/Cron Exit Codes:** Returns `0` (all OK), `1` (argument/connection error), or `2` (expired or within `--warn-days`).
- **JSON Output:** Pass `--json` for structured machine output including `daysRemaining`, `expiresAt`, `cn`, and `issuer`.

---

# 2. Requirements, Architecture & Security

| Component | Requirement | Notes |
| --- | --- | --- |
| Runtime | Node.js 18 LTS or newer | Uses core `node:tls` and `node:net` only |
| Outbound Network | TCP access to target host & port (default `443`) | Read-only TLS handshake |

## Security Architecture

- **Read-Only Inspection:** Performs only a standard TLS handshake (`getPeerCertificate`) and immediately closes the socket.
- **Zero Telemetry & Zero Stored Secrets:** No credentials, no external endpoints, no analytics.

---

# 3. Step-by-Step Installation

1. Clone or download the repository to a local folder, e.g. `C:\Tools\ssl-expiry-check-cli` or `/opt/ssl-expiry-check-cli`.
2. Run directly with Node.js (no `npm install` required):
   ```bash
   node ssl-expiry-check.js --help
   node ssl-expiry-check.js example.com:443 --warn-days 30
   ```

---

# 4. Configuration & Parameters

| Option | Default | Description |
| --- | --- | --- |
| `<host[:port]>` | Port `443` | One or more target hosts (IP or DNS name) with optional port |
| `--warn-days <n>` | `14` | Remaining-day threshold below which status becomes `WARN` (exit code `2`) |
| `--timeout <ms>` | `8000` | TLS handshake timeout in milliseconds (minimum `500`) |
| `--json` | `false` | Outputs a machine-readable JSON result array |
| `--help` / `-h` | — | Prints usage instructions |

## Exit Codes

| Code | Meaning |
| --- | --- |
| `0` | All target certificates are valid and `> --warn-days` |
| `1` | Invalid CLI arguments or TLS connection/timeout error |
| `2` | At least one certificate is expired (`< 0` days) or within `--warn-days` |

---

# 5. Operation & Practical Workflows

```bash
# Single host with 30-day warning threshold
node ssl-expiry-check.js example.com:443 --warn-days 30

# Multiple hosts including custom port and JSON output
node ssl-expiry-check.js example.com github.com:443 mail.example.com:993 --warn-days 14 --json
```

> [!TIP]
> Need a self-hosted dark-mode web dashboard covering **Entra ID App Secrets**, **SAML SSO Certificates**, multi-tenant SSL monitoring, Teams/Slack/SMTP alerts, and PDF/CSV audit exports? Check out **Nightpulse Entra ID & SSL Expiry Radar**.

---

# 6. Maintenance, Updates & Backup

- Single stateless file (`ssl-expiry-check.js`); update via `git pull` or fresh download.

---

# 7. Troubleshooting & FAQ

| Issue | Cause & Solution |
| --- | --- |
| `Timed out after 8000ms` | Firewall blocks outbound traffic to the target port or host is unreachable. Increase `--timeout 15000` if needed. |
| `No peer certificate returned` | Target port is not speaking TLS (e.g., plain HTTP on port 80). |
| `Invalid target` | Use `hostname` or `hostname:port` without `https://` prefix or URL path. |

---

## License

MIT License — provided as-is by **Nightpulse Labs** (`info@nightpulselabs.com`).
