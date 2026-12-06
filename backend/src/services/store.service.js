const prisma = require('../config/prisma');
const AppError = require('../utils/appError');
const { resolveSort, sortItems } = require('../utils/sortHelper');

function roundRating(value) {
  return value == null ? null : Number(value.toFixed(1));
}

async function listStoresForUser(userId, query) {
  const where = {};
  if (query.name) where.name = { contains: query.name };
  if (query.address) where.address = { contains: query.address };

  const stores = await prisma.store.findMany({
    where,
    select: {
      id: true,
      name: true,
      address: true,
      createdAt: true,
    },
  });

  const storeIds = stores.map((s) => s.id);

  const [overallStats, userRatings] = storeIds.length
    ? await Promise.all([
        prisma.rating.groupBy({
          by: ['storeId'],
          where: { storeId: { in: storeIds } },
          _avg: { rating: true },
          _count: { rating: true },
        }),
        prisma.rating.findMany({
          where: {
            userId,
            storeId: { in: storeIds },
          },
          select: { storeId: true, rating: true },
        }),
      ])
    : [[], []];

  const overallMap = new Map(
    overallStats.map((row) => [
      row.storeId,
      {
        overallRating: roundRating(row._avg.rating),
        totalRatings: row._count.rating,
      },
    ])
  );

  const userRatingMap = new Map(userRatings.map((r) => [r.storeId, r.rating]));

  const mapped = stores.map((store) => {
    const overall = overallMap.get(store.id) || { overallRating: null, totalRatings: 0 };
    return {
      id: store.id,
      name: store.name,
      address: store.address,
      overallRating: overall.overallRating,
      totalRatings: overall.totalRatings,
      userRating: userRatingMap.get(store.id) ?? null,
      createdAt: store.createdAt,
    };
  });

  const { field, order } = resolveSort(
    query.sortBy,
    query.sortOrder,
    ['name', 'address', 'overallRating', 'userRating', 'createdAt'],
    'name',
    'asc'
  );

  return sortItems(mapped, field, order);
}

async function upsertStoreRating(userId, storeId, ratingValue) {
  const store = await prisma.store.findUnique({ where: { id: storeId } });
  if (!store) {
    throw new AppError('Store not found.', 404);
  }

  const savedRating = await prisma.rating.upsert({
    where: {
      userId_storeId: {
        userId,
        storeId,
      },
    },
    update: { rating: ratingValue },
    create: {
      userId,
      storeId,
      rating: ratingValue,
    },
  });

  const aggregate = await prisma.rating.aggregate({
    where: { storeId },
    _avg: { rating: true },
    _count: { rating: true },
  });

  return {
    storeId,
    userRating: savedRating.rating,
    overallRating: roundRating(aggregate._avg.rating),
    totalRatings: aggregate._count.rating,
  };
}

module.exports = {
  listStoresForUser,
  upsertStoreRating,
};
