import axios from 'axios';

const API_URL = 'http://localhost:5000';

export const jsonService = {
  getArticles: async () => {
    try {
      const response = await axios.get(`${API_URL}/articles`);
      return response.data;
    } catch (error) {
      console.error("Erreur lors de la récupération des articles", error);
      throw error;
    }
  },
  getCategories: async () => {
    try {
      const response = await axios.get(`${API_URL}/categories`);
      return response.data;
    } catch (error) {
      console.error("Erreur lors de la récupération des catégories", error);
      throw error;
    }
  },

  createArticle: async (payload) => {
    const response = await axios.post(`${API_URL}/articles`, payload);
    return response.data;
  },

  updateArticle: async (id, payload) => {
    const response = await axios.put(`${API_URL}/articles/${id}`, payload);
    return response.data;
  },

  deleteArticle: async (id) => {
    await axios.delete(`${API_URL}/articles/${id}`);
  },

  createCategory: async (payload) => {
    const response = await axios.post(`${API_URL}/categories`, payload);
    return response.data;
  },

  updateCategory: async (id, payload) => {
    const response = await axios.put(`${API_URL}/categories/${id}`, payload);
    return response.data;
  },

  deleteCategory: async (id) => {
    await axios.delete(`${API_URL}/categories/${id}`);
  },

  getSettings: async () => {
    try {
      const response = await axios.get(`${API_URL}/settings`);
      return response.data;
    } catch {
      return {
        companyName: 'Entreprise Demo SARL',
        defaultTaxRate: 20,
        currency: 'MAD'
      };
    }
  },

  updateSettings: async (settings) => {
    const response = await axios.put(`${API_URL}/settings`, settings);
    return response.data;
  }
};