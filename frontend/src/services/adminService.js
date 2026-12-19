import api from './api';

export async function getAdminAllUsers() {
  const response = await api.get('/allUsers');
  return Array.isArray(response.data) ? response.data : [];
}

export async function getAdminAllIssues() {
  const response = await api.get('/allIssues');
  return Array.isArray(response.data) ? response.data : [];
}

export async function updateIssueStatus(id, status) {
  const response = await api.put(`/updateIssueStatus/${id}`, { status });
  return response.data;
}

export async function getIssueStatusHistory(id) {
  try {
    const response = await api.get(`/issueStatus/${id}`);
    return Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    if (error.response?.status === 404) {
      return [];
    }
    throw error;
  }
}

export async function assignIssue(id, assignedTo) {
  const response = await api.put(`/assignIssue/${id}`, { assignedTo });
  return response.data;
}

export async function deleteUserById(id) {
  const response = await api.delete(`/deleteUser/${id}`);
  return response.data;
}
