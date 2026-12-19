#!/usr/bin/env node
'use strict';

const tls = require('node:tls');
const net = require('node:net');

const DAY_MS = 24 * 60 * 60 * 1000;

function printHelp() {
  console.log(`Nightpulse SSL Expiry Check CLI (Free MIT Teaser)

Usage:
  node ssl-expiry-check.js [options] <host[:port]> [host2[:port] ...]

Options:
  --warn-days <n>   Warning threshold in days (default: 14)
  --timeout <ms>    TLS connection timeout in ms (default: 8000)
  --json            Output machine-readable JSON
  --help            Show this help message

Exit codes:
  0  All targets OK (> warn-days)
  1  Invalid arguments or connection error
  2  At least one certificate is expired or within --warn-days`);
}

function parseArgs(argv) {
  let warnDays = 14;
  let timeoutMs = 8000;
  let json = false;
  const targets = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      return { help: true };
    }
    if (arg === '--json') {
      json = true;
      continue;
    }
    if (arg === '--warn-days') {
      warnDays = Number(argv[++i]);
      if (!Number.isFinite(warnDays) || warnDays < 0) {
        throw new Error('Invalid --warn-days value.');
      }
      continue;
    }
    if (arg === '--timeout') {
      timeoutMs = Number(argv[++i]);
      if (!Number.isFinite(timeoutMs) || timeoutMs < 500) {
        throw new Error('Invalid --timeout value.');
      }
      continue;
    }
    if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`);
    }
    const [hostPart, portPart] = arg.split(':');
    const host = (hostPart || '').trim();
    const port = portPart ? Number(portPart) : 443;
    if (!host || !Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error(`Invalid target: ${arg}`);
    }
    targets.push({ host, port });
  }

  return { help: false, warnDays, timeoutMs, json, targets };
}

function checkTarget({ host, port }, warnDays, timeoutMs) {
  return new Promise((resolve) => {
    let settled = false;
    const servername = net.isIP(host) === 0 ? host : undefined;
    const socket = tls.connect(
      { host, port, servername, rejectUnauthorized: false, timeout: timeoutMs },
      () => {
        if (settled) return;
        settled = true;
        try {
          const cert = socket.getPeerCertificate(false);
          socket.end();
          if (!cert || !cert.valid_to) {
            resolve({ host, port, status: 'ERROR', error: 'No peer certificate returned.' });
            return;
          }
          const expiresAt = new Date(cert.valid_to).toISOString();
          const daysRemaining = Math.floor((new Date(cert.valid_to).getTime() - Date.now()) / DAY_MS);
          const status = daysRemaining < 0 ? 'EXPIRED' : daysRemaining <= warnDays ? 'WARN' : 'OK';
          resolve({
            host,
            port,
            status,
            daysRemaining,
            expiresAt,
            cn: cert.subject?.CN || host,
            issuer: cert.issuer?.CN || cert.issuer?.O || 'Unknown',
          });
        } catch (err) {
          socket.destroy();
          resolve({ host, port, status: 'ERROR', error: err.message });
        }
      }
    );

    const fail = (msg) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve({ host, port, status: 'ERROR', error: msg });
    };

    socket.setTimeout(timeoutMs, () => fail(`Timed out after ${timeoutMs}ms`));
    socket.on('error', (err) => fail(err.message || 'TLS connection failed'));
  });
}

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`[ERROR] ${err.message}`);
    process.exit(1);
  }

  if (opts.help) {
    printHelp();
    process.exit(0);
  }

  if (!opts.targets.length) {
    printHelp();
    process.exit(1);
  }

  const results = await Promise.all(
    opts.targets.map((t) => checkTarget(t, opts.warnDays, opts.timeoutMs))
  );

  if (opts.json) {
    console.log(JSON.stringify({ warnDays: opts.warnDays, results }, null, 2));
  } else {
    for (const r of results) {
      if (r.status === 'ERROR') {
        console.log(`[ERROR]   ${r.host}:${r.port} - ${r.error}`);
      } else {
        console.log(
          `[${r.status.padEnd(7)}] ${r.host}:${r.port} | ${r.daysRemaining}d left | expires ${r.expiresAt.slice(0, 10)} | CN=${r.cn} | Issuer=${r.issuer}`
        );
      }
    }
  }

  if (results.some((r) => r.status === 'ERROR')) process.exit(1);
  if (results.some((r) => r.status === 'EXPIRED' || r.status === 'WARN')) process.exit(2);
  process.exit(0);
}

main();
