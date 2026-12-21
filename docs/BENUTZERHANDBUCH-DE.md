---
title: SSL Expiry Check CLI
subtitle: Benutzerhandbuch
version: v1.0.0
lang: de
brand: Nightpulse Labs
date: 2026-12-21
footer: Nightpulse Labs · SSL Expiry Check CLI Benutzerhandbuch
description: Vollständiges Benutzerhandbuch für das kostenlose, dependency-freie Node.js-CLI zur Prüfung von SSL-/TLS-Zertifikatslaufzeiten auf einem oder mehreren Hosts im Terminal, per Cron oder in CI-Pipelines.
---

# 1. Überblick & Funktionsumfang

**SSL Expiry Check CLI** (`ssl-expiry-check.js`) ist ein kostenloses, MIT-lizenziertes und vollständig dependency-freies Node.js-18+-Kommandozeilen-Tool zur schnellen Prüfung von SSL-/TLS-X.509-Zertifikatslaufzeiten auf einem oder mehreren Hosts und Ports.

## Funktionsumfang

- **Null Abhängigkeiten:** Nutzt ausschließlich Node.js-Kernmodule (`node:tls` und `node:net`) — kein `npm install` nötig.
- **Mehrere Ziele & beliebige Ports:** Prüft beliebig viele Hosts in einem Aufruf (`example.com`, `api.internal.local:8443`).
- **SNI-Unterstützung:** Setzt Server Name Indication (`servername`) automatisch für Hostnamen und lässt es bei reinen IP-Adressen korrekt weg.
- **CI-/Cron-fähige Exit-Codes:** Liefert `0` (alle OK), `1` (Argument-/Verbindungsfehler) oder `2` (abgelaufen oder innerhalb `--warn-days`).
- **JSON-Ausgabe:** Mit `--json` erhältst du strukturierte Daten inkl. `daysRemaining`, `expiresAt`, `cn` und `issuer`.

---

# 2. Voraussetzungen, Architektur & Sicherheit

| Komponente | Anforderung | Hinweis |
| --- | --- | --- |
| Runtime | Node.js 18 LTS oder neuer | Nur `node:tls` und `node:net` |
| Ausgehendes Netzwerk | TCP-Zugriff auf Zielhost & Port (Standard `443`) | Reiner Read-Only-TLS-Handshake |

## Sicherheitsarchitektur

- **Reine Leseprüfung:** Führt lediglich einen Standard-TLS-Handshake (`getPeerCertificate`) aus und schließt den Socket sofort wieder.
- **Zero Telemetry & keine gespeicherten Secrets:** Keine Zugangsdaten, keine externen Endpunkte, kein Tracking.

---

# 3. Schritt-für-Schritt-Installation

1. Repository in einen lokalen Ordner klonen oder entpacken, z. B. `C:\Tools\ssl-expiry-check-cli` oder `/opt/ssl-expiry-check-cli`.
2. Direkt mit Node.js starten (kein `npm install` erforderlich):
   ```bash
   node ssl-expiry-check.js --help
   node ssl-expiry-check.js example.com:443 --warn-days 30
   ```

---

# 4. Konfiguration & Parameter

| Option | Standard | Beschreibung |
| --- | --- | --- |
| `<host[:port]>` | Port `443` | Ein oder mehrere Zielhosts (IP oder DNS-Name) mit optionalem Port |
| `--warn-days <n>` | `14` | Resttage-Schwelle, ab der der Status `WARN` (Exit-Code `2`) wird |
| `--timeout <ms>` | `8000` | TLS-Handshake-Timeout in Millisekunden (Minimum `500`) |
| `--json` | `false` | Maschinenlesbare JSON-Ausgabe |
| `--help` / `-h` | — | Zeigt die Hilfe an |

## Exit-Codes

| Code | Bedeutung |
| --- | --- |
| `0` | Alle Zielzertifikate sind gültig und `> --warn-days` |
| `1` | Ungültige Argumente oder TLS-Verbindungs-/Timeout-Fehler |
| `2` | Mindestens ein Zertifikat ist abgelaufen (`< 0` Tage) oder innerhalb `--warn-days` |

---

# 5. Bedienung & Praxisbeispiele

```bash
# Einzelner Host mit 30-Tage-Warnschwelle
node ssl-expiry-check.js example.com:443 --warn-days 30

# Mehrere Hosts inkl. Sonderport und JSON-Ausgabe
node ssl-expiry-check.js example.com github.com:443 mail.example.com:993 --warn-days 14 --json
```

> [!TIP]
> Du möchtest ein selbst gehostetes Dark-Mode-Dashboard für **Entra-ID-App-Secrets**, **SAML-SSO-Zertifikate**, Multi-Tenant-SSL-Monitoring, Teams-/Slack-/SMTP-Alerts und PDF-/CSV-Audit-Exporte? Schau dir **Nightpulse Entra ID & SSL Expiry Radar** an.

---

# 6. Wartung, Updates & Backup

- Einzelne zustandslose Datei (`ssl-expiry-check.js`); Updates erfolgen per `git pull` oder Neu-Download.

---

# 7. Troubleshooting & FAQ

| Problem | Ursache & Lösung |
| --- | --- |
| `Timed out after 8000ms` | Firewall blockiert den Zielport oder Host ist nicht erreichbar. Bei langsamen Zielen `--timeout 15000` nutzen. |
| `No peer certificate returned` | Zielport spricht kein TLS (z. B. unverschlüsseltes HTTP auf Port 80). |
| `Invalid target` | Nur `hostname` oder `hostname:port` ohne `https://`-Präfix und ohne Pfad angeben. |

---

## Lizenz

MIT-Lizenz — bereitgestellt As-Is durch **Nightpulse Labs** (`info@nightpulselabs.com`).
