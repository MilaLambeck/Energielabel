import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

// Users API
export const userAPI = {
  // Maak of update gebruiker
  createOrUpdate: async (userData) => {
    console.log('🌐 API Call: POST /api/users', userData);
    try {
      const response = await axios.post(`${API_BASE_URL}/users`, userData);
      console.log('✅ API Response:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ API Error:', error.response?.data || error.message);
      throw error;
    }
  },
  
  // Haal specifieke gebruiker op
  getUser: async (username) => {
    const response = await axios.get(`${API_BASE_URL}/users/${username}`);
    return response.data;
  },
  
  // Haal alle gebruikers op
  getAllUsers: async () => {
    const response = await axios.get(`${API_BASE_URL}/users`);
    return response.data;
  },
  
  // Check of gebruiker bestaat
  exists: async (username) => {
    try {
      await axios.get(`${API_BASE_URL}/users/${username}`);
      return true;
    } catch (error) {
      if (error.response?.status === 404) {
        return false;
      }
      throw error;
    }
  }
};

// Woningdata API
export const dataAPI = {
  // Sla woninggegevens op
  save: async (username, onderdeel, gegevens) => {
    const response = await axios.post(`${API_BASE_URL}/data`, {
      username,
      onderdeel,
      gegevens
    });
    return response.data;
  },
  
  // Haal woninggegevens voor specifieke gebruiker op
  getByUser: async (username) => {
    const response = await axios.get(`${API_BASE_URL}/data/${username}`);
    return response.data;
  },
  
  // Haal alle woningdata op
  getAll: async () => {
    const response = await axios.get(`${API_BASE_URL}/data`);
    return response.data;
  }
};

// Health check
export const healthCheck = async () => {
  const response = await axios.get(`${API_BASE_URL}/health`);
  return response.data;
};

export default {
  userAPI,
  dataAPI,
  healthCheck
};
