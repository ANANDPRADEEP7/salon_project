#!/usr/bin/env bash
set -e

PORT="${PORT:-10000}"

# Configure Apache to listen on Render's assigned port
sed -i "s/Listen 80/Listen ${PORT}/" /etc/apache2/ports.conf
sed -i "s/:80>/:${PORT}>/" /etc/apache2/sites-available/000-default.conf

# Ensure Laravel writable directories exist
mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache
chmod -R 775 storage bootstrap/cache

# Production caches & safe idempotent migrations when runtime env vars are present
if [ -n "${APP_KEY:-}" ]; then
  php artisan config:cache || true
  php artisan route:cache || true
  php artisan view:cache || true

  if [ -n "${DB_URL:-${DB_HOST:-}}" ]; then
    php artisan migrate --force || true
    if php artisan tinker --execute="echo \App\Models\Service::count();" 2>/dev/null | grep -qx "0"; then
      php artisan db:seed --force || true
    fi
  fi
fi

php artisan storage:link 2>/dev/null || true

exec apache2-foreground

