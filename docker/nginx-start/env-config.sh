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

# Optional temporary basic auth for the whole site (except /readiness).
# Enabled only when BASIC_AUTH_PASSWORD is set; nginx-default.conf includes
# /tmp/basic-auth*.conf, so nothing is enforced when the file is absent.
# Files go to /tmp, never the web root, so nginx can't serve them.
if [ -n "${BASIC_AUTH_PASSWORD:-}" ]; then
  printf '%s:{PLAIN}%s\n' "${BASIC_AUTH_USER:-vety}" "$BASIC_AUTH_PASSWORD" > /tmp/htpasswd
  printf 'auth_basic "Restricted";\nauth_basic_user_file /tmp/htpasswd;\n' > /tmp/basic-auth.conf
fi
