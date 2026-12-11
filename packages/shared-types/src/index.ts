// Common enums and types for the Multi-Game Platform

export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
  SUPPORT = 'SUPPORT',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  LOCKED = 'LOCKED',
  SELF_EXCLUDED = 'SELF_EXCLUDED',
}

export const SUPPORTED_CURRENCY = 'PKR' as const;
export type Currency = typeof SUPPORTED_CURRENCY;

export enum TransactionType {
  DEMO_CREDIT = 'DEMO_CREDIT',
  DEPOSIT = 'DEPOSIT',
  WITHDRAWAL = 'WITHDRAWAL',
  WAGER_DEBIT = 'WAGER_DEBIT',
  PAYOUT_CREDIT = 'PAYOUT_CREDIT',
  REFUND = 'REFUND',
  ADJUSTMENT = 'ADJUSTMENT',
}

export enum TransactionStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  REVERSED = 'REVERSED',
}

export enum GameSlug {
  DRAGON_TIGER = 'dragon-tiger',
  JACKPOT = 'jackpot',
  ROULETTE = 'roulette',
  AVIATOR = 'aviator',
}

export enum GameStatus {
  ACTIVE = 'ACTIVE',
  MAINTENANCE = 'MAINTENANCE',
  DISABLED = 'DISABLED',
}

export enum RoundStatus {
  WAITING = 'WAITING',
  BETTING_OPEN = 'BETTING_OPEN',
  RUNNING = 'RUNNING',
  CRASHED = 'CRASHED',
  SETTLED = 'SETTLED',
  CANCELLED = 'CANCELLED',
}

export enum EntryStatus {
  PENDING = 'PENDING',
  WON = 'WON',
  LOST = 'LOST',
  REFUNDED = 'REFUNDED',
  CANCELLED = 'CANCELLED',
}

export enum PaymentProvider {
  MOCK = 'MOCK',
  EASYPAISA = 'EASYPAISA',
  JAZZCASH = 'JAZZCASH',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  REVERSED = 'REVERSED',
}

// Provably Fair Interfaces
export interface ProvablyFairCommitment {
  roundId: string;
  roundNumber: number;
  seedCommitment: string; // SHA-256 hash of serverSeed:clientSeed:nonce
}

export interface ProvablyFairVerification {
  roundId: string;
  roundNumber: number;
  serverSeed: string;
  clientSeed: string;
  nonce: number;
  seedCommitment: string;
  outcome: Record<string, unknown>;
  verified: boolean;
}

// Game Specific Action Payloads
export type DragonTigerSelection = 'DRAGON' | 'TIGER' | 'TIE';

export interface DragonTigerBet {
  selection: DragonTigerSelection;
  amount: number; // minor units (e.g., PKR cents or whole PKR integer)
}

export type RouletteBetType =
  | 'SINGLE'
  | 'COLOR_RED'
  | 'COLOR_BLACK'
  | 'EVEN'
  | 'ODD'
  | 'LOW_1_18'
  | 'HIGH_19_36'
  | 'DOZEN_1'
  | 'DOZEN_2'
  | 'DOZEN_3'
  | 'COLUMN_1'
  | 'COLUMN_2'
  | 'COLUMN_3';

export interface RouletteBetItem {
  type: RouletteBetType;
  value?: number; // 0-36 for SINGLE
  amount: number;
}

export interface AviatorWagerPayload {
  amount: number;
  autoCashoutMultiplier?: number; // e.g. 2.50
}

export interface AviatorCashoutPayload {
  roundId: string;
  entryId: string;
}

export interface JackpotEntryPayload {
  tickets: number; // or fixed amount
}

// Wallet and Financial
export interface WalletBalanceSummary {
  currency: Currency;
  availableBalance: number; // In minor units (1 PKR = 100 paisas) or fixed integer
  availableBalanceFormatted: string; // "PKR 250.00"
  reservedBalance: number;
  isDemo: true;
}

export const INITIAL_DEMO_CREDIT_AMOUNT = 5000; // PKR 50.00 in minor units (paisa)
export const MIN_GAME_START_BALANCE = 5000; // PKR 50.00 in minor units (paisa)
export const ALLOWED_TOP_UP_AMOUNTS = [10000, 20000, 30000, 50000, 100000] as const; // 100, 200, 300, 500, 1000 PKR

// Real-Time Socket Events
export interface SocketRoundCreatedEvent {
  gameSlug: GameSlug;
  roundId: string;
  roundNumber: number;
  status: RoundStatus;
  seedCommitment: string;
  startedAt: string;
  bettingClosesAt: string;
}

export interface SocketMultiplierUpdateEvent {
  gameSlug: GameSlug.AVIATOR;
  roundId: string;
  multiplier: number;
  timestamp: number;
}

export interface SocketRoundEndedEvent {
  gameSlug: GameSlug;
  roundId: string;
  outcome: Record<string, unknown>;
  seedReveal?: string;
  status: RoundStatus;
}

export interface SocketBalanceUpdatedEvent {
  userId: string;
  availableBalance: number;
  reservedBalance: number;
  currency: Currency;
  reason: TransactionType;
}

// User / Auth Interfaces
export interface JwtUserPayload {
  sub: string;
  username: string;
  email: string;
  role: UserRole;
  sessionId: string;
}

export interface DeviceSession {
  id: string;
  deviceInfo: string;
  ip: string;
  createdAt: string;
  expiresAt: string;
  isCurrent: boolean;
}
