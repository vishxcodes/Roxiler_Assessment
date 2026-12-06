import axiosInstance from './axiosInstance';

export async function getOwnerDashboard(params) {
  const { data } = await axiosInstance.get('/owner/dashboard', { params });
  return data.data;
}
