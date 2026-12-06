import axiosInstance from './axiosInstance';

export async function registerUser(payload) {
  const { data } = await axiosInstance.post('/auth/register', payload);
  return data.data;
}

export async function loginUser(payload) {
  const { data } = await axiosInstance.post('/auth/login', payload);
  return data.data;
}

export async function fetchCurrentUser() {
  const { data } = await axiosInstance.get('/auth/me');
  return data.data.user;
}

export async function updatePassword(payload) {
  const { data } = await axiosInstance.patch('/auth/password', payload);
  return data;
}

export async function logoutUser() {
  const { data } = await axiosInstance.post('/auth/logout');
  return data;
}
