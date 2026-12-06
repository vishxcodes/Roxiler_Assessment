require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient, Role } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  const adminPasswordHash = await bcrypt.hash('Admin@1234', 10);
  const ownerPasswordHash = await bcrypt.hash('Owner@1234', 10);
  const userPasswordHash = await bcrypt.hash('User@12345', 10);

  // 1. System Administrator
  await prisma.user.upsert({
    where: { email: 'admin@storerating.com' },
    update: {},
    create: {
      name: 'System Administrator Account',
      email: 'admin@storerating.com',
      passwordHash: adminPasswordHash,
      address: '100 Platform Headquarters, Tech Park, Bengaluru 560001',
      role: Role.SYSTEM_ADMIN,
    },
  });

  // 2. Store Owners
  const owner1 = await prisma.user.upsert({
    where: { email: 'owner1@storerating.com' },
    update: {},
    create: {
      name: 'Alexandria Vance StoreOwner',
      email: 'owner1@storerating.com',
      passwordHash: ownerPasswordHash,
      address: '42 Market Street, Downtown District, Mumbai 400001',
      role: Role.STORE_OWNER,
    },
  });

  const owner2 = await prisma.user.upsert({
    where: { email: 'owner2@storerating.com' },
    update: {},
    create: {
      name: 'Benjamin Carter StoreOwner',
      email: 'owner2@storerating.com',
      passwordHash: ownerPasswordHash,
      address: '88 Heritage Avenue, Indiranagar, Bengaluru 560038',
      role: Role.STORE_OWNER,
    },
  });

  // 3. Normal Users
  const user1 = await prisma.user.upsert({
    where: { email: 'user1@storerating.com' },
    update: {},
    create: {
      name: 'Catherine Mercer NormalUser',
      email: 'user1@storerating.com',
      passwordHash: userPasswordHash,
      address: '15 Sunrise Apartments, Koramangala, Bengaluru 560034',
      role: Role.NORMAL_USER,
    },
  });

  const user2 = await prisma.user.upsert({
    where: { email: 'user2@storerating.com' },
    update: {},
    create: {
      name: 'Daniel Kensington Reviewer',
      email: 'user2@storerating.com',
      passwordHash: userPasswordHash,
      address: '210 Lakeview Residency, Baner, Pune 411045',
      role: Role.NORMAL_USER,
    },
  });

  // 4. Stores
  const store1 = await prisma.store.upsert({
    where: { email: 'freshmart@stores.com' },
    update: {},
    create: {
      name: 'FreshMart Organic Supermarket',
      email: 'freshmart@stores.com',
      address: '42 Market Street, Downtown District, Mumbai 400001',
      ownerId: owner1.id,
    },
  });

  const store2 = await prisma.store.upsert({
    where: { email: 'brewcraft@stores.com' },
    update: {},
    create: {
      name: 'BrewCraft Specialty Coffee Roasters',
      email: 'brewcraft@stores.com',
      address: '88 Heritage Avenue, Indiranagar, Bengaluru 560038',
      ownerId: owner2.id,
    },
  });

  const store3 = await prisma.store.upsert({
    where: { email: 'techhaven@stores.com' },
    update: {},
    create: {
      name: 'TechHaven Electronics & Gadgets',
      email: 'techhaven@stores.com',
      address: '501 Cyber Hub Road, Gurugram 122002',
      ownerId: owner1.id,
    },
  });

  // 5. Initial Ratings
  const sampleRatings = [
    { userId: user1.id, storeId: store1.id, rating: 5 },
    { userId: user2.id, storeId: store1.id, rating: 4 },
    { userId: user1.id, storeId: store2.id, rating: 4 },
    { userId: user2.id, storeId: store3.id, rating: 3 },
  ];

  for (const item of sampleRatings) {
    await prisma.rating.upsert({
      where: {
        userId_storeId: {
          userId: item.userId,
          storeId: item.storeId,
        },
      },
      update: { rating: item.rating },
      create: item,
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
