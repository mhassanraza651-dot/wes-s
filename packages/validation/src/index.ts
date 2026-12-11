import { z } from 'zod';
import {
  ALLOWED_TOP_UP_AMOUNTS,
  GameSlug,
  MIN_GAME_START_BALANCE,
} from '@gaming-platform/shared-types';

// Auth Validation Schemas
export const RegisterSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
    username: z
      .string()
      .trim()
      .min(3, 'Username must be at least 3 characters')
      .max(30, 'Username cannot exceed 30 characters')
      .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, underscores, and dashes'),
    email: z.string().trim().toLowerCase().email('Invalid email address'),
    phone: z
      .string()
      .trim()
      .regex(/^(\+92|0)?3[0-9]{9}$/, 'Invalid Pakistani phone number (e.g. +923001234567 or 03001234567)'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
      .regex(/[a-z]/, 'Password must include at least one lowercase letter')
      .regex(/[0-9]/, 'Password must include at least one number')
      .regex(/[^A-Za-z0-9]/, 'Password must include at least one special character'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type RegisterDto = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
  identifier: z.string().trim().min(3, 'Identifier is required'), // username, email or phone
  password: z.string().min(1, 'Password is required'),
});

export type LoginDto = z.infer<typeof LoginSchema>;

// Passkey challenge & verification
export const PasskeyRegistrationOptionsRequestSchema = z.object({
  // options can be requested without payload once authenticated
});

export const PasskeyAuthenticationOptionsRequestSchema = z.object({
  username: z.string().trim().optional(),
});

// Demo Wallet Schemas
export const DemoTopUpSchema = z.object({
  amount: z
    .number()
    .int('Amount must be an integer minor unit (paisa)')
    .refine((val) => ALLOWED_TOP_UP_AMOUNTS.includes(val as (typeof ALLOWED_TOP_UP_AMOUNTS)[number]), {
      message: 'Top-up amount must be one of PKR 100, 200, 300, 500, or 1,000 (in minor units: 10000, 20000, etc.)',
    }),
  idempotencyKey: z.string().uuid('Valid idempotencyKey UUID required'),
});

export type DemoTopUpDto = z.infer<typeof DemoTopUpSchema>;

// Game Entry Schemas
export const DragonTigerEntrySchema = z.object({
  selection: z.enum(['DRAGON', 'TIGER', 'TIE']),
  amount: z.number().int().positive('Wager amount must be positive'),
  idempotencyKey: z.string().uuid(),
});

export const RouletteBetSchema = z.object({
  type: z.enum([
    'SINGLE',
    'COLOR_RED',
    'COLOR_BLACK',
    'EVEN',
    'ODD',
    'LOW_1_18',
    'HIGH_19_36',
    'DOZEN_1',
    'DOZEN_2',
    'DOZEN_3',
    'COLUMN_1',
    'COLUMN_2',
    'COLUMN_3',
  ]),
  value: z.number().int().min(0).max(36).optional(),
  amount: z.number().int().positive('Bet amount must be positive'),
});

export const RouletteEntrySchema = z.object({
  bets: z.array(RouletteBetSchema).min(1, 'At least one bet required'),
  idempotencyKey: z.string().uuid(),
});

export const AviatorWagerSchema = z.object({
  amount: z.number().int().positive('Wager amount must be positive'),
  autoCashoutMultiplier: z
    .number()
    .min(1.01, 'Auto cash-out must be at least 1.01x')
    .max(100.0, 'Auto cash-out cannot exceed 100x')
    .optional(),
  idempotencyKey: z.string().uuid(),
});

export const AviatorCashoutSchema = z.object({
  roundId: z.string().uuid(),
  entryId: z.string().uuid(),
  idempotencyKey: z.string().uuid(),
});

export const JackpotEntrySchema = z.object({
  tickets: z.number().int().positive('Must purchase at least 1 ticket'),
  idempotencyKey: z.string().uuid(),
});

export const GameEntryRequestSchema = z.object({
  gameSlug: z.nativeEnum(GameSlug),
  roundId: z.string().uuid().optional(),
  payload: z.record(z.any()),
  idempotencyKey: z.string().uuid(),
});

// Admin Adjustment Schema
export const AdminWalletAdjustmentSchema = z.object({
  targetUserId: z.string().uuid(),
  amount: z.number().int('Adjustment must be integer in minor units'),
  reason: z.string().min(5, 'Detailed reason required for audit'),
  stepUpToken: z.string().min(10, 'Step-up authentication token required for sensitive actions'),
  idempotencyKey: z.string().uuid(),
});

// Provably Fair Verification Schema
export const VerifyRoundSchema = z.object({
  roundId: z.string().uuid(),
});
