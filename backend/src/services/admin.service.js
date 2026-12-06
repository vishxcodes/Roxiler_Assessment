const bcrypt = require('bcryptjs');
const { Role } = require('@prisma/client');
const prisma = require('../config/prisma');
const AppError = require('../utils/appError');
const { resolveSort, sortItems } = require('../utils/sortHelper');

function roundRating(value) {
  return value == null ? null : Number(value.toFixed(1));
}

async function getDashboardStats() {
  const [totalUsers, totalStores, totalRatings] = await Promise.all([
    prisma.user.count(),
    prisma.store.count(),
    prisma.rating.count(),
  ]);

  return { totalUsers, totalStores, totalRatings };
}

async function createUser({ name, email, password, address, role }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError('A user with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, email, passwordHash, address, role },
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
      role: true,
      createdAt: true,
    },
  });

  return user;
}

async function listUsers(query) {
  const where = {};
  if (query.name) where.name = { contains: query.name };
  if (query.email) where.email = { contains: query.email };
  if (query.address) where.address = { contains: query.address };
  if (query.role) where.role = query.role;

  const { field, order } = resolveSort(
    query.sortBy,
    query.sortOrder,
    ['name', 'email', 'address', 'role', 'createdAt'],
    'createdAt',
    'desc'
  );

  const users = await prisma.user.findMany({
    where,
    orderBy: { [field]: order },
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
      role: true,
      createdAt: true,
    },
  });

  return users;
}

async function getUserDetails(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
      role: true,
      createdAt: true,
      ownedStores: {
        select: {
          id: true,
          name: true,
          email: true,
          address: true,
        },
      },
    },
  });

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const result = {
    id: user.id,
    name: user.name,
    email: user.email,
    address: user.address,
    role: user.role,
    createdAt: user.createdAt,
  };

  if (user.role === Role.STORE_OWNER) {
    const storeIds = user.ownedStores.map((s) => s.id);
    if (storeIds.length === 0) {
      result.rating = null;
      result.stores = [];
    } else {
      const [overallAgg, perStoreAgg] = await Promise.all([
        prisma.rating.aggregate({
          where: { storeId: { in: storeIds } },
          _avg: { rating: true },
          _count: { rating: true },
        }),
        prisma.rating.groupBy({
          by: ['storeId'],
          where: { storeId: { in: storeIds } },
          _avg: { rating: true },
          _count: { rating: true },
        }),
      ]);

      const statsByStoreId = new Map(
        perStoreAgg.map((row) => [
          row.storeId,
          {
            averageRating: roundRating(row._avg.rating),
            totalRatings: row._count.rating,
          },
        ])
      );

      result.rating = roundRating(overallAgg._avg.rating);
      result.totalRatings = overallAgg._count.rating;
      result.stores = user.ownedStores.map((store) => ({
        ...store,
        ...(statsByStoreId.get(store.id) || { averageRating: null, totalRatings: 0 }),
      }));
    }
  }

  return result;
}

async function createStore({ name, email, address, ownerId, owner }) {
  const existingStore = await prisma.store.findUnique({ where: { email } });
  if (existingStore) {
    throw new AppError('A store with this email already exists.', 409);
  }

  return prisma.$transaction(async (tx) => {
    let resolvedOwnerId = ownerId;

    if (owner) {
      const existingOwner = await tx.user.findUnique({ where: { email: owner.email } });
      if (existingOwner) {
        throw new AppError('A user with the store owner email already exists.', 409);
      }
      const passwordHash = await bcrypt.hash(owner.password, 10);
      const createdOwner = await tx.user.create({
        data: {
          name: owner.name,
          email: owner.email,
          address: owner.address,
          passwordHash,
          role: Role.STORE_OWNER,
        },
      });
      resolvedOwnerId = createdOwner.id;
    } else {
      const existingOwner = await tx.user.findUnique({ where: { id: resolvedOwnerId } });
      if (!existingOwner) {
        throw new AppError('Selected store owner does not exist.', 404);
      }
      if (existingOwner.role !== Role.STORE_OWNER) {
        throw new AppError('Selected user must have the STORE_OWNER role.', 400);
      }
    }

    const store = await tx.store.create({
      data: {
        name,
        email,
        address,
        ownerId: resolvedOwnerId,
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    return {
      id: store.id,
      name: store.name,
      email: store.email,
      address: store.address,
      ownerId: store.ownerId,
      owner: store.owner,
      rating: null,
      totalRatings: 0,
      createdAt: store.createdAt,
    };
  });
}

async function listStores(query) {
  const where = {};
  if (query.name) where.name = { contains: query.name };
  if (query.email) where.email = { contains: query.email };
  if (query.address) where.address = { contains: query.address };

  const stores = await prisma.store.findMany({
    where,
    include: {
      owner: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  const storeIds = stores.map((s) => s.id);
  const ratingStats = storeIds.length
    ? await prisma.rating.groupBy({
        by: ['storeId'],
        where: { storeId: { in: storeIds } },
        _avg: { rating: true },
        _count: { rating: true },
      })
    : [];

  const statsMap = new Map(
    ratingStats.map((row) => [
      row.storeId,
      {
        rating: roundRating(row._avg.rating),
        totalRatings: row._count.rating,
      },
    ])
  );

  const mapped = stores.map((store) => {
    const stat = statsMap.get(store.id) || { rating: null, totalRatings: 0 };
    return {
      id: store.id,
      name: store.name,
      email: store.email,
      address: store.address,
      ownerId: store.ownerId,
      owner: store.owner,
      rating: stat.rating,
      totalRatings: stat.totalRatings,
      createdAt: store.createdAt,
    };
  });

  const { field, order } = resolveSort(
    query.sortBy,
    query.sortOrder,
    ['name', 'email', 'address', 'rating', 'createdAt'],
    'createdAt',
    'desc'
  );

  return sortItems(mapped, field, order);
}

module.exports = {
  getDashboardStats,
  createUser,
  listUsers,
  getUserDetails,
  createStore,
  listStores,
};
