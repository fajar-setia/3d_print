#!/usr/bin/env bash
set -euo pipefail

# Install this reviewed file as root-owned /usr/local/sbin/3d-sales-auto-deploy.
# Never execute a script fetched from the repository with root privileges.
umask 077
exec 9>/run/lock/3d-sales-auto-deploy.lock
flock -n 9 || exit 0

repo=https://github.com/fajar-setia/3d_print.git
base=/var/lib/openbot/OpenBot/Shared/3d_printProject
app=$base/app
state=/var/lib/3d-sales-auto-deploy/last-sha
backup_dir=/var/backups/3d-sales-manager
passphrase_file=/var/lib/openbot/.config/OpenBot/agent-api-keys/.vault/agent-ac4b3ddc-01bb-4ade-85c0-954df9d2cd1c/THREED_ADMIN_PASSWORD
current=$(cat "$state")
remote=$(runuser -u openbot -- git ls-remote "$repo" refs/heads/main | awk '{print $1}')
[[ $remote =~ ^[0-9a-f]{40}$ ]] || { echo 'Cannot resolve main'; exit 1; }
[[ $remote != "$current" ]] || exit 0

stage=$(mktemp -d "$base/.auto-deploy.XXXXXXXX")
backup_tmp=$(mktemp -d /run/3d-sales-db.XXXXXXXX)
chown openbot:openbot "$stage" "$backup_tmp"
trap 'rm -rf -- "$stage" "$backup_tmp"' EXIT
runuser -u openbot -- git clone --quiet --depth=1 --branch main "$repo" "$stage/repo"
actual=$(runuser -u openbot -- git -C "$stage/repo" rev-parse HEAD)
[[ $actual == "$remote" ]] || { echo 'main moved during fetch; retry next run'; exit 1; }

runuser -u openbot -- env -u DATABASE_URL bash -c 'cd "$1" && npm ci --ignore-scripts --no-audit --no-fund && npm rebuild @prisma/engines --ignore-scripts=false && npm run typecheck && npm run build' _ "$stage/repo"
test -f "$stage/repo/.next/BUILD_ID"

# Require an explicitly prepared database before taking the pre-deploy backup.
: "${DATABASE_URL:?Set DATABASE_URL via the service environment file}"
runuser -u openbot -- node "$stage/repo/scripts/migrate-db.mjs" --check
install -d -m 0700 "$backup_dir" /var/lib/3d-sales-auto-deploy
test -r "$passphrase_file"
runuser -u openbot -- node "$stage/repo/scripts/backup-db.mjs" "$backup_tmp/app.dump" >/dev/null
stamp=$(date -u +%Y%m%dT%H%M%SZ)
gpg --batch --yes --pinentry-mode loopback --passphrase-file "$passphrase_file" \
  --symmetric --cipher-algo AES256 --output "$backup_dir/pre-deploy-$stamp.dump.gpg" "$backup_tmp/app.dump"
gpg --batch --quiet --pinentry-mode loopback --passphrase-file "$passphrase_file" \
  --decrypt "$backup_dir/pre-deploy-$stamp.dump.gpg" | pg_restore --file=/dev/null
if [[ -d "$app/data/product-images" ]]; then
  tar -C "$app/data" -czf "$backup_tmp/product-images.tar.gz" product-images
  gpg --batch --yes --pinentry-mode loopback --passphrase-file "$passphrase_file" \
    --symmetric --cipher-algo AES256 --output "$backup_dir/pre-deploy-$stamp.product-images.tar.gz.gpg" "$backup_tmp/product-images.tar.gz"
  gpg --batch --quiet --pinentry-mode loopback --passphrase-file "$passphrase_file" \
    --decrypt "$backup_dir/pre-deploy-$stamp.product-images.tar.gz.gpg" | tar -tzf - >/dev/null
fi

rollback="$app/.autodeploy-rollback-$stamp"
install -d -m 0700 -o openbot -g openbot "$rollback"
runuser -u openbot -- rsync -a --exclude=.git --exclude=data --exclude=.next --exclude=node_modules \
  --exclude='.next.rollback-*' --exclude='.autodeploy-rollback-*' --exclude=backups \
  "$app/" "$rollback/source/"

activate() {
  systemctl stop 3d-sales-manager || return 1
  runuser -u openbot -- mv "$app/.next" "$rollback/next" || return 1
  runuser -u openbot -- mv "$app/node_modules" "$rollback/node_modules" || return 1
  runuser -u openbot -- rsync -a --delete --exclude=.git --exclude=data --exclude=.next --exclude=node_modules \
    --exclude='.next.rollback-*' --exclude='.autodeploy-rollback-*' --exclude=backups \
    "$stage/repo/" "$app/" || return 1
  runuser -u openbot -- mv "$stage/repo/.next" "$app/.next" || return 1
  runuser -u openbot -- mv "$stage/repo/node_modules" "$app/node_modules" || return 1
  systemctl start 3d-sales-manager || return 1
}

restore() {
  systemctl stop 3d-sales-manager || true
  if [[ -d "$rollback/next" && -d "$app/.next" ]]; then runuser -u openbot -- mv "$app/.next" "$stage/failed-next"; fi
  if [[ -d "$rollback/node_modules" && -d "$app/node_modules" ]]; then runuser -u openbot -- mv "$app/node_modules" "$stage/failed-node_modules"; fi
  runuser -u openbot -- rsync -a --delete --exclude=.git --exclude=data --exclude=.next --exclude=node_modules \
    --exclude='.next.rollback-*' --exclude='.autodeploy-rollback-*' --exclude=backups \
    "$rollback/source/" "$app/"
  if [[ -d "$rollback/next" ]]; then runuser -u openbot -- mv "$rollback/next" "$app/.next"; fi
  if [[ -d "$rollback/node_modules" ]]; then runuser -u openbot -- mv "$rollback/node_modules" "$app/node_modules"; fi
  systemctl start 3d-sales-manager
}

if ! activate; then
  echo 'Activation failed; restoring previous build' >&2
  restore
  exit 1
fi

healthy() {
  local page auth
  page=$(curl --silent --output /dev/null --write-out '%{http_code}' --max-time 5 http://127.0.0.1:3100/dashboard || true)
  auth=$(curl --silent --output /dev/null --write-out '%{http_code}' --max-time 5 http://127.0.0.1:3100/api/auth/me || true)
  [[ $page == 200 && $auth == 401 ]]
}

for _ in {1..12}; do
  if healthy; then
    printf '%s\n' "$remote" > "$state"
    echo "Deployed $remote"
    exit 0
  fi
  sleep 2
done

echo 'Health check failed; restoring previous build' >&2
restore
exit 1
