#!/usr/bin/env bash
set -euo pipefail

: "${BACKUP_PASSPHRASE_FILE:?Set BACKUP_PASSPHRASE_FILE to a private passphrase file}"
workdir=$(mktemp -d)
trap 'rm -rf "$workdir"' EXIT

node scripts/backup-db.mjs "$workdir/app.sqlite" >/dev/null
gzip -n "$workdir/app.sqlite"
gpg --batch --yes --pinentry-mode loopback \
  --passphrase-file "$BACKUP_PASSPHRASE_FILE" \
  --symmetric --cipher-algo AES256 \
  --output "$workdir/app.sqlite.gz.gpg" "$workdir/app.sqlite.gz"
base64 -w0 "$workdir/app.sqlite.gz.gpg"
