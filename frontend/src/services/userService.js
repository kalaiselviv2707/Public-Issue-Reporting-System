import api from './api';

export async function getMyProfile() {
  const response = await api.get('/myProfile');
  return response.data;
}

export async function updateProfile({ name, age, phonenumber }) {
  const response = await api.put('/updateProfile', {
    name: name.trim(),
    age: Number(age),
    phonenumber: phonenumber.trim(),
  });
  return response.data;
}

export async function getMyIssues() {
  const response = await api.get('/myIssues');
  return Array.isArray(response.data) ? response.data : [];
}

export async function getMyIssueById(id) {
  const response = await api.get(`/myissue/${id}`);
  return response.data;
}

export async function getMyNotifications() {
  const response = await api.get('/myNotifications');
  return Array.isArray(response.data) ? response.data : [];
}
