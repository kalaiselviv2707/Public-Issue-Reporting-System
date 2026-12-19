export const TOKEN_STORAGE_KEY = 'civicpulse_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY) || sessionStorage.getItem(TOKEN_STORAGE_KEY);
}

export function storeToken(token, rememberMe = true) {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  if (rememberMe) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
  }
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  sessionStorage.removeItem(TOKEN_STORAGE_KEY);
}

// Matches backend/models/Issue.js enum exactly: ["Road", "Water", "Electricity", "Garbage", "Drainage", "Other"]
export const ISSUE_CATEGORIES = [
  {
    value: 'Road',
    label: 'Road Damage',
    description: 'Potholes, cracked pavements, damaged speed breakers, and unsafe intersections.',
  },
  {
    value: 'Water',
    label: 'Water Problems',
    description: 'Pipe leaks, contaminated supply, low water pressure, and broken mains.',
  },
  {
    value: 'Electricity',
    label: 'Street Lights & Power',
    description: 'Non-working streetlights, exposed wiring, and dark public pathways.',
  },
  {
    value: 'Garbage',
    label: 'Garbage Collection',
    description: 'Overflowing bins, uncollected waste, illegal dumping, and sanitation.',
  },
  {
    value: 'Drainage',
    label: 'Drainage Problems',
    description: 'Blocked storm drains, waterlogging, sewage overflow, and clogged gutters.',
  },
  {
    value: 'Other',
    label: 'Other Issues',
    description: 'Damaged public benches, park hazards, signage, and general civic concerns.',
  },
];

// Matches backend/models/Issue.js status enum exactly
export const ISSUE_STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

export function getCategoryLabel(categoryValue) {
  const match = ISSUE_CATEGORIES.find((item) => item.value === categoryValue);
  return match ? match.label : categoryValue || 'Other';
}

export function getStatusClass(status) {
  switch (status) {
    case 'Pending':
      return 'pending';
    case 'Assigned':
      return 'assigned';
    case 'In Progress':
      return 'in-progress';
    case 'Resolved':
      return 'resolved';
    case 'Rejected':
      return 'rejected';
    default:
      return 'pending';
  }
}

export function formatDate(dateString) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateString) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function computeIssueStats(issues = []) {
  return issues.reduce(
    (acc, item) => {
      acc.total += 1;
      if (item.assignedTo) acc.assigned += 1;
      if (item.status === 'Pending') acc.pending += 1;
      else if (item.status === 'In Progress') acc.inProgress += 1;
      else if (item.status === 'Resolved') acc.resolved += 1;
      else if (item.status === 'Rejected') acc.rejected += 1;
      return acc;
    },
    { total: 0, pending: 0, assigned: 0, inProgress: 0, resolved: 0, rejected: 0 }
  );
}
