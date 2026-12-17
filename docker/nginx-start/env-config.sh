# Sourced by the ubi9/nginx image's run script at container start.
# Writes the allowlisted runtime variables into env-config.js, which index.html
# loads before the app bundle. Only names listed here are exposed to the browser.

write_env_config() {
  local name value
  printf 'window.__ENV__ = {\n'
  for name in VITE_API_BASE_URL VITE_LOCIZE_PROJECT_ID VITE_OIDC_AUTHORITY \
    VITE_OIDC_CLIENT_ID VITE_OIDC_SCOPE VITE_OIDC_API_AUDIENCE \
    VITE_OIDC_PROFILE_API_AUDIENCE VITE_SENTRY_DSN VITE_SENTRY_ENVIRONMENT \
    VITE_SENTRY_TRACES_SAMPLE_RATE; do
    if [ -n "${!name:-}" ]; then
      value=$(printf '%s' "${!name}" | sed -e 's/\\/\\\\/g' -e 's/"/\\"/g')
      printf '  %s: "%s",\n' "$name" "$value"
    fi
  done
  printf '};\n'
}

write_env_config > /opt/app-root/src/env-config.js
unset -f write_env_config

# Optional pre-launch notice: while AVAILABLE_SOON is set, every request except
# the health probes is answered with availablesoon.html until the site opens on
# 7.1.2027 00:00 Helsinki time (2027-01-06T22:00Z). nginx checks the date on
# every request, so the app goes live without a restart. $time_iso8601 is the
# container's local time, which is UTC in the ubi9 image.
#
# Exception: the app is open to everyone 17.12.2026 10:00 - 18.12.2026 09:00
# Helsinki time (2026-12-17T08:00Z - 2026-12-18T07:00Z).
if [ -n "${AVAILABLE_SOON:-}" ]; then
  cat > /tmp/available-soon.conf <<'CONF'
set $available_soon "";
if ($time_iso8601 ~ "^(2026-|2027-01-0[1-5]T|2027-01-06T([01][0-9]|2[01]):)") {
    set $available_soon 1;
}
if ($time_iso8601 ~ "^(2026-12-17T(0[89]|1[0-9]|2[0-3]):|2026-12-18T0[0-6]:)") {
    set $available_soon "";
}
if ($available_soon) {
    rewrite ^/(?!(healthz|readiness)$) /availablesoon.html last;
}
CONF
fi
