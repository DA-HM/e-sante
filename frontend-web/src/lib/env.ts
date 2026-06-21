// Utility to safely read and validate environment URL variables
export function getEnvVar(key: string, fallback = ''): string {
  const value = (process.env as Record<string, string | undefined>)[key];
  if (!value) return fallback;
  try {
    // Validate that it's an absolute URL
    // new URL will throw if invalid
    new URL(value);
    return value;
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn(`Invalid environment variable for ${key}: ${value}. Falling back to ${fallback}`);
    return fallback;
  }
}
