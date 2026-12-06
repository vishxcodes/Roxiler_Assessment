import axiosInstance from './axiosInstance';

export async function getUserStores(params) {
  const { data } = await axiosInstance.get('/stores', { params });
  return data.data.stores;
}

export async function submitStoreRating(storeId, rating) {
  const { data } = await axiosInstance.put(`/stores/${storeId}/rating`, { rating });
  return data.data;
}
