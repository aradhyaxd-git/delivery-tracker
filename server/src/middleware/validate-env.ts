import { env } from "@/config/env";

export function validateEnvOrThrow(): void {
  const problems: string[] = [];

  if (env.jwt.accessSecret.length < 16) problems.push("JWT_ACCESS_SECRET is too short (use 32+ random chars)");
  if (env.jwt.refreshSecret.length < 16) problems.push("JWT_REFRESH_SECRET is too short (use 32+ random chars)");
  if (env.mfa.encryptionKey.length !== 64) {
    problems.push(
      "MFA_ENCRYPTION_KEY must be a 64-char hex string. Generate: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\""
    );
  }
  if (!env.google.clientId) problems.push("GOOGLE_CLIENT_ID is not set — Google SSO will fail at runtime");

  if (problems.length > 0) {
    // eslint-disable-next-line no-console
    console.error("Environment validation failed:\n" + problems.map((p) => `  - ${p}`).join("\n"));
    process.exit(1);
  }
}