// Only the public site key is returned by /api/auth/config. Supabase owns secret verification.
export function turnstileConfig(env = process.env) {
  const key = env.TURNSTILE_SITE_KEY?.trim();
  if (!key) return {};
  if (!/^[A-Za-z0-9_-]{10,128}$/.test(key) || /^1x0{10,}|^2x0{10,}|^3x0{10,}/.test(key)) throw Error('Use a real public TURNSTILE_SITE_KEY, not a placeholder or test key.');
  return { turnstileSiteKey: key };
}
