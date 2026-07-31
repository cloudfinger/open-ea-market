export function requireEnv(name: string) {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`${name} is not set`);
  }

  return value;
}

export function requirePositiveNumberEnv(name: string) {
  const value = requireEnv(name);
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    throw new Error(`${name} must be a positive number`);
  }

  return parsed;
}

export function getAppUrl() {
  return requireEnv("NEXT_PUBLIC_APP_URL").replace(/\/$/, "");
}

export function getDefaultCurrency() {
  return requireEnv("NEXT_PUBLIC_DEFAULT_CURRENCY").toUpperCase();
}

export function getEmailFrom() {
  return requireEnv("EMAIL_FROM");
}

export function getBrevoSenderName() {
  return requireEnv("BREVO_SENDER_NAME");
}

export function getDefaultSiteName() {
  return requireEnv("DEFAULT_SITE_NAME");
}

export function getDefaultSiteNameEn() {
  return requireEnv("DEFAULT_SITE_NAME_EN");
}

export function getDefaultSiteDescription(locale: string) {
  return locale === "en"
    ? requireEnv("DEFAULT_SITE_DESCRIPTION_EN")
    : requireEnv("DEFAULT_SITE_DESCRIPTION");
}
