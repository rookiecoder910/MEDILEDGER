import { atom, selector } from 'recoil';

// Auth state
export const userState = atom({
  key: 'userState',
  default: {
    isAuthenticated: false,
    user: null,
    token: null,
    role: null,
  },
});

// Loading states
export const loadingState = atom({
  key: 'loadingState',
  default: {
    auth: false,
    documents: false,
    upload: false,
    requests: false,
  },
});

// Error states
export const errorState = atom({
  key: 'errorState',
  default: {
    auth: null,
    documents: null,
    upload: null,
    requests: null,
    general: null,
  },
});

// Documents state
export const documentsState = atom({
  key: 'documentsState',
  default: {
    uploaded: [],
    shared: [],
    pending: [],
  },
});

// Requests state
export const requestsState = atom({
  key: 'requestsState',
  default: {
    pending: [],
    approved: [],
    denied: [],
  },
});

// Notifications state
export const notificationsState = atom({
  key: 'notificationsState',
  default: [],
});

// UI state
export const uiState = atom({
  key: 'uiState',
  default: {
    sidebarOpen: false,
    theme: 'dark',
    notifications: true,
  },
});

// Selectors for computed values
export const pendingRequestsCount = selector({
  key: 'pendingRequestsCount',
  get: ({ get }) => {
    const requests = get(requestsState);
    return requests.pending.length;
  },
});

export const sharedDocumentsCount = selector({
  key: 'sharedDocumentsCount',
  get: ({ get }) => {
    const documents = get(documentsState);
    return documents.shared.length;
  },
});

export const isLoading = selector({
  key: 'isLoading',
  get: ({ get }) => {
    const loading = get(loadingState);
    return Object.values(loading).some(Boolean);
  },
});

export const hasErrors = selector({
  key: 'hasErrors',
  get: ({ get }) => {
    const errors = get(errorState);
    return Object.values(errors).some(error => error !== null);
  },
});