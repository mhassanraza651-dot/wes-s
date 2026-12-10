import { z } from 'zod';

export const EnvSchema = z
  .object({
    DATABASE_URL: z.string().url('DATABASE_URL must be a valid PostgreSQL connection string'),
    REDIS_URL: z.string().default('redis://localhost:6379'),
    PORT: z.coerce.number().default(4000),
    API_PORT: z.coerce.number().default(4000),
    FRONTEND_URL: z.string().default('http://localhost:3000'),
    NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
    JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
    JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
    WEBAUTHN_RP_ID: z.string().default('localhost'),
    WEBAUTHN_RP_NAME: z.string().default('Multi-Game Platform PKR Demo'),
    WEBAUTHN_ORIGIN: z.string().default('http://localhost:3000'),
    PAYMENT_MODE: z.enum(['mock', 'production']).default('mock'),
    REAL_MONEY_GAMING_ENABLED: z
      .string()
      .transform((val) => val === 'true')
      .default('false'),
    COMPLIANCE_APPROVAL_VERIFIED: z
      .string()
      .transform((val) => val === 'true')
      .default('false'),
    PAYMENT_WEBHOOK_SECRET: z.string().default('mock-payment-hmac-webhook-secret-key-32-chars'),
    ENCRYPTION_KEY: z.string().default('0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'),
    ADMIN_BOOTSTRAP_TOKEN: z.string().default('setup-token-gaming-demo-2026'),
  })
  .refine(
    (env) => {
      // Hard gate: Real money cannot be enabled without explicit verified compliance approval
      if (env.REAL_MONEY_GAMING_ENABLED && !env.COMPLIANCE_APPROVAL_VERIFIED) {
        return false;
      }
      return true;
    },
    {
      message:
        'CRITICAL SECURITY / COMPLIANCE VIOLATION: REAL_MONEY_GAMING_ENABLED cannot be activated without verified legal and provider compliance approval (COMPLIANCE_APPROVAL_VERIFIED=true). System boot halted.',
      path: ['REAL_MONEY_GAMING_ENABLED'],
    },
  );

export type EnvConfig = z.infer<typeof EnvSchema>;

export function validateEnv(config: Record<string, unknown>): EnvConfig {
  const result = EnvSchema.safeParse(config);
  if (!result.success) {
    const errorMessages = result.error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join('\n');
    throw new Error(`Environment validation failed:\n${errorMessages}`);
  }
  return result.data;
}
