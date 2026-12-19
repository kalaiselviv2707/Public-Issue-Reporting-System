import api from './api';

export async function getAllIssues() {
  const response = await api.get('/issue');
  return Array.isArray(response.data) ? response.data : [];
}

export async function searchIssuesByTitle(title) {
  try {
    const response = await api.get(`/issue/${encodeURIComponent(title.trim())}`);
    return Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    // Backend returns 404 when no issues match the title regex
    if (error.response?.status === 404) {
      return [];
    }
    throw error;
  }
}

export async function createIssue({ title, description, category, location, image }) {
  const payload = {
    title: title.trim(),
    description: description.trim(),
    category,
    location: location.trim(),
    image: image ? image.trim() : '',
  };
  const response = await api.post('/addIssueTrack', payload);
  return response.data;
}

export async function updateIssue(id, { title, description, category, location }) {
  const response = await api.put(`/updateIssue/${id}`, {
    title: title.trim(),
    description: description.trim(),
    category,
    location: location.trim(),
  });
  return response.data;
}
