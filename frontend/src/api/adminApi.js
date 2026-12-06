import axiosInstance from './axiosInstance';

export async function getAdminDashboard() {
  const { data } = await axiosInstance.get('/admin/dashboard');
  return data.data;
}

export async function getAdminUsers(params) {
  const { data } = await axiosInstance.get('/admin/users', { params });
  return data.data.users;
}

export async function getAdminUserDetails(userId) {
  const { data } = await axiosInstance.get(`/admin/users/${userId}`);
  return data.data.user;
}

export async function createAdminUser(payload) {
  const { data } = await axiosInstance.post('/admin/users', payload);
  return data.data.user;
}

export async function getAdminStores(params) {
  const { data } = await axiosInstance.get('/admin/stores', { params });
  return data.data.stores;
}

export async function createAdminStore(payload) {
  const { data } = await axiosInstance.post('/admin/stores', payload);
  return data.data.store;
}
