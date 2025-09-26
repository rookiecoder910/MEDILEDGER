// Enhanced API service with caching, retry logic, and better error handling
const API_BASE_URL = import.meta.env?.VITE_API_URL || 'http://localhost:3000';

class ApiService {
  constructor() {
    this.cache = new Map();
    this.requestQueue = new Map();
  }

  // Enhanced request method with retry logic
  static async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    // Add auth token if available
    const token = this.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Retry logic
    const maxRetries = options.retries || 3;
    let attempt = 0;

    while (attempt < maxRetries) {
      try {
        const response = await fetch(url, config);
        const data = await response.json();

        if (!response.ok) {
          if (response.status === 401) {
            this.handleUnauthorized();
            throw new Error('Unauthorized');
          }
          throw new Error(data.error || 'API request failed');
        }

        return data;
      } catch (error) {
        attempt++;
        if (attempt >= maxRetries) {
          console.error(`API Error after ${maxRetries} attempts:`, error);
          throw error;
        }
        // Wait before retry (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      }
    }
  }

  // Cache management
  static getCacheKey(endpoint, params = {}) {
    return `${endpoint}:${JSON.stringify(params)}`;
  }

  static setCache(key, data, ttl = 5 * 60 * 1000) { // 5 minutes default
    const expiry = Date.now() + ttl;
    this.cache = this.cache || new Map();
    this.cache.set(key, { data, expiry });
  }

  static getCache(key) {
    this.cache = this.cache || new Map();
    const cached = this.cache.get(key);
    if (cached && cached.expiry > Date.now()) {
      return cached.data;
    }
    this.cache.delete(key);
    return null;
  }

  static clearCache() {
    this.cache = new Map();
  }

  // Token management
  static getToken() {
    return localStorage.getItem('token');
  }

  static setToken(token) {
    localStorage.setItem('token', token);
  }

  static removeToken() {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('user');
  }

  static handleUnauthorized() {
    this.removeToken();
    window.location.href = '/login';
  }

  // Enhanced Patient API methods with caching
  static async uploadDocument(title, file, description, documentType) {
    const formData = new FormData();
    formData.append('title', title);
    formData.append('file', file);
    formData.append('description', description || '');
    formData.append('documentType', documentType);

    const result = await this.request('/api/patient/documents/upload', {
      method: 'POST',
      body: formData,
      headers: {}, // Let browser set Content-Type for FormData
    });

    this.clearCache(); // Clear cache after upload
    return result;
  }

  static async grantAccess(documentId, hospitalId, expiryDate) {
    const result = await this.request('/api/patient/permission/grant', {
      method: 'POST',
      body: JSON.stringify({ documentId, hospitalId, expiryDate }),
    });

    this.clearCache(); // Clear cache after grant
    return result;
  }

  static async getPendingRequests(useCache = true) {
    const cacheKey = this.getCacheKey('/api/patient/pending-requests');
    
    if (useCache) {
      const cached = this.getCache(cacheKey);
      if (cached) return cached;
    }

    const result = await this.request('/api/patient/pending-requests');
    this.setCache(cacheKey, result, 2 * 60 * 1000); // 2 minutes cache
    return result;
  }

  static async getPatientDocuments(useCache = true) {
    const cacheKey = this.getCacheKey('/api/patient/documents');
    
    if (useCache) {
      const cached = this.getCache(cacheKey);
      if (cached) return cached;
    }

    const result = await this.request('/api/patient/documents');
    this.setCache(cacheKey, result);
    return result;
  }

  // Enhanced Hospital API methods
  static async requestPatientDocument(patientEmail, documentType, reason, expiryDate) {
    return this.request('/api/hospital/request-patient-document', {
      method: 'POST',
      body: JSON.stringify({ patientEmail, documentType, reason, expiryDate }),
    });
  }

  static async getGrantedDocuments(useCache = true) {
    const cacheKey = this.getCacheKey('/api/hospital/documents');
    
    if (useCache) {
      const cached = this.getCache(cacheKey);
      if (cached) return cached;
    }

    const result = await this.request('/api/hospital/documents');
    this.setCache(cacheKey, result);
    return result;
  }

  static async downloadDocument(documentId) {
    const result = await this.request(`/api/documents/${documentId}/download`, {
      method: 'GET',
    });
    
    // Track download in audit log
    this.request('/api/audit/log', {
      method: 'POST',
      body: JSON.stringify({
        action: 'download',
        resource: 'document',
        resourceId: documentId
      }),
    }).catch(console.error); // Don't fail download if audit fails

    return result;
  }

  // Enhanced Auth methods
  static async login(email, password, role) {
    const endpoint = role === 'patient' ? '/api/patient/signin' : '/api/hospital/signin';
    const response = await this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (response.token) {
      this.setToken(response.token);
      localStorage.setItem('role', response.role);
      localStorage.setItem('user', JSON.stringify(response.user));
      this.clearCache(); // Clear cache on login
    }

    return response;
  }

  static async signup(email, password, confirmPassword, role, name, additionalData = {}) {
    const endpoint = role === 'patient' ? '/api/patient/signup' : '/api/hospital/signup';
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify({ 
        email, 
        password, 
        confirmPassword, 
        role, 
        name,
        ...additionalData 
      }),
    });
  }

  static async refreshToken() {
    try {
      const response = await this.request('/api/auth/refresh', {
        method: 'POST',
      });
      
      if (response.token) {
        this.setToken(response.token);
        return response;
      }
    } catch (error) {
      this.handleUnauthorized();
      throw error;
    }
  }

  static async logout() {
    try {
      await this.request('/api/auth/logout', {
        method: 'POST',
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      this.removeToken();
      this.clearCache();
    }
  }

  // Utility methods
  static async getProfile() {
    const cacheKey = this.getCacheKey('/api/profile');
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const result = await this.request('/api/profile');
    this.setCache(cacheKey, result, 10 * 60 * 1000); // 10 minutes cache
    return result;
  }

  static async updateProfile(profileData) {
    const result = await this.request('/api/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });

    this.clearCache(); // Clear cache after profile update
    return result;
  }

  static async getNotifications() {
    const cacheKey = this.getCacheKey('/api/notifications');
    const cached = this.getCache(cacheKey);
    if (cached) return cached;

    const result = await this.request('/api/notifications');
    this.setCache(cacheKey, result, 1 * 60 * 1000); // 1 minute cache for notifications
    return result;
  }

  // Health check
  static async healthCheck() {
    return this.request('/api/health');
  }
}

// Auto-refresh token before expiry
setInterval(async () => {
  const token = ApiService.getToken();
  if (token) {
    try {
      // Check if token is about to expire (implement JWT decode)
      await ApiService.refreshToken();
    } catch (error) {
      console.error('Auto refresh failed:', error);
    }
  }
}, 15 * 60 * 1000); // Check every 15 minutes

export default ApiService;