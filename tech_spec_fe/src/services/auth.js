import axios from 'axios';

// Use relative path for LDAP authentication (proxied through nginx)
const LDAP_URL = '/authenticate';

// Token storage
const TOKEN_KEY = 'tech_spec_jwt_token';
const USER_KEY = 'tech_spec_user';

const authService = {
  /**
   * Authenticate user via LDAP
   */
  login: async (uid, password) => {
    try {
      const response = await axios.post(`${LDAP_URL}`, {
        uid,
        password
      });

      if (response.data.success && response.data.token) {
        // Store token and user info
        localStorage.setItem(TOKEN_KEY, response.data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(response.data.user));
        return { success: true, user: response.data.user };
      }
      return { success: false, message: response.data.message };
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        message: error.response?.data?.detail || 'Login failed. Please try again.'
      };
    }
  },

  /**
   * Logout user
   */
  logout: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  /**
   * Get stored JWT token
   */
  getToken: () => {
    return localStorage.getItem(TOKEN_KEY);
  },

  /**
   * Get stored user info
   */
  getUser: () => {
    const userStr = localStorage.getItem(USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  },

  /**
   * Check if user is authenticated
   */
  isAuthenticated: () => {
    return !!localStorage.getItem(TOKEN_KEY);
  },

  /**
   * Validate if token is still valid (not expired)
   */
  isTokenValid: () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return false;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const now = Date.now() / 1000;
      return payload.exp > now;
    } catch (error) {
      return false;
    }
  }
};

export default authService;
