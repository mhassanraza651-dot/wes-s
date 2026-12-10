import { PrismaClient, UserRole, UserStatus, TransactionType, TransactionStatus } from '@prisma/client';
import argon2 from 'argon2';
import crypto from 'crypto';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Starting Seed Script ---');

  // 1. Seed the 4 authoritative games
  const games = [
    {
      name: 'Dragon vs Tiger',
      slug: 'dragon-tiger',
      status: 'ACTIVE' as const,
      configuration: {
        minBet: 1000, // 10 PKR
        maxBet: 500000, // 5,000 PKR
        houseEdge: 0.03,
        bettingWindowSec: 10,
        roundDurationSec: 15,
        payouts: {
          DRAGON: 1.0, // 1:1
          TIGER: 1.0, // 1:1
          TIE: 8.0, // 8:1
        },
      },
    },
    {
      name: 'Jackpot',
      slug: 'jackpot',
      status: 'ACTIVE' as const,
      configuration: {
        ticketPrice: 5000, // 50 PKR
        maxTicketsPerUser: 10,
        roundDurationSec: 60,
        houseFeeRate: 0.05, // 5% house fee
      },
    },
    {
      name: 'European Roulette',
      slug: 'roulette',
      status: 'ACTIVE' as const,
      configuration: {
        minBet: 1000, // 10 PKR
        maxBet: 500000, // 5,000 PKR
        houseEdge: 0.027, // 2.7%
        bettingWindowSec: 20,
        roundDurationSec: 30,
      },
    },
    {
      name: 'Aviator',
      slug: 'aviator',
      status: 'ACTIVE' as const,
      configuration: {
        minBet: 1000, // 10 PKR
        maxBet: 1000000, // 10,000 PKR
        houseEdge: 0.03, // 3%
        bettingWindowSec: 8,
        minMultiplier: 1.0,
        maxMultiplier: 100.0,
      },
    },
  ];

  for (const gameData of games) {
    const game = await prisma.game.upsert({
      where: { slug: gameData.slug },
      update: {
        name: gameData.name,
        status: gameData.status,
        configuration: gameData.configuration,
      },
      create: {
        name: gameData.name,
        slug: gameData.slug,
        status: gameData.status,
        configuration: gameData.configuration,
      },
    });
    console.log(`✓ Seeded game: ${game.name} (${game.slug})`);
  }

  // 2. Seed Demo Admin & Demo User
  const passwordHash = await argon2.hash('DemoPassword123!', {
    memoryCost: 65536,
    timeCost: 3,
  });

  // Admin user
  const adminUser = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@gamingplatform.local',
      fullName: 'System Administrator',
      phone: '+923000000000',
      passwordHash,
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
    },
  });
  console.log(`✓ Seeded admin user: ${adminUser.username} (${adminUser.id})`);

  // Demo player user
  const demoUser = await prisma.user.upsert({
    where: { username: 'demoplayer' },
    update: {},
    create: {
      username: 'demoplayer',
      email: 'player@gamingplatform.local',
      fullName: 'Demo Player',
      phone: '+923001234567',
      passwordHash,
      role: UserRole.USER,
      status: UserStatus.ACTIVE,
    },
  });
  console.log(`✓ Seeded demo player: ${demoUser.username} (${demoUser.id})`);

  // Ensure demo player has a PKR Demo Wallet with initial PKR 50 credit
  const existingWallet = await prisma.wallet.findUnique({
    where: { userId: demoUser.id },
  });

  if (!existingWallet) {
    const initialCredit = 5000n; // 50.00 PKR in paisa
    const wallet = await prisma.wallet.create({
      data: {
        userId: demoUser.id,
        currency: 'PKR',
        availableBalance: initialCredit,
        reservedBalance: 0n,
        hasClaimedDemo: true,
      },
    });

    // Record immutable ledger transaction
    await prisma.walletTransaction.create({
      data: {
        walletId: wallet.id,
        userId: demoUser.id,
        type: TransactionType.DEMO_CREDIT,
        amount: initialCredit,
        currency: 'PKR',
        status: TransactionStatus.COMPLETED,
        idempotencyKey: crypto.randomUUID(),
        metadata: {
          note: 'Initial welcome demo credit of PKR 50.00',
        },
        completedAt: new Date(),
      },
    });
    console.log(`✓ Created demo wallet with initial PKR 50.00 for ${demoUser.username}`);
  }

  console.log('--- Seeding Completed Successfully ---');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
