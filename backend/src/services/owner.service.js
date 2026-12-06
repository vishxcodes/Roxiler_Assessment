const prisma = require('../config/prisma');
const { resolveSort, sortItems } = require('../utils/sortHelper');

function roundRating(value) {
  return value == null ? null : Number(value.toFixed(1));
}

async function getOwnerDashboard(ownerId, query) {
  const stores = await prisma.store.findMany({
    where: { ownerId },
    select: {
      id: true,
      name: true,
      email: true,
      address: true,
    },
  });

  const storeIds = stores.map((s) => s.id);
  if (storeIds.length === 0) {
    return {
      stores: [],
      averageRating: null,
      totalRatings: 0,
      ratings: [],
    };
  }

  const [overallAgg, ratings] = await Promise.all([
    prisma.rating.aggregate({
      where: { storeId: { in: storeIds } },
      _avg: { rating: true },
      _count: { rating: true },
    }),
    prisma.rating.findMany({
      where: { storeId: { in: storeIds } },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            address: true,
          },
        },
        store: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    }),
  ]);

  const mappedRatings = ratings.map((entry) => ({
    id: entry.id,
    userId: entry.user.id,
    userName: entry.user.name,
    userEmail: entry.user.email,
    userAddress: entry.user.address,
    storeId: entry.store.id,
    storeName: entry.store.name,
    rating: entry.rating,
    updatedAt: entry.updatedAt,
  }));

  const { field, order } = resolveSort(
    query.sortBy,
    query.sortOrder,
    ['userName', 'userEmail', 'userAddress', 'storeName', 'rating', 'updatedAt'],
    'updatedAt',
    'desc'
  );

  return {
    stores,
    averageRating: roundRating(overallAgg._avg.rating),
    totalRatings: overallAgg._count.rating,
    ratings: sortItems(mappedRatings, field, order),
  };
}

module.exports = {
  getOwnerDashboard,
};
