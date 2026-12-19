import api from './api';

export const userService = {
  getMyProfile: async () => {
    const { data } = await api.get('/users/me');
    return data.data;
  },

  updateProfile: async (payload) => {
    const { data } = await api.put('/users/me', payload);
    return data.data.user;
  },

  updatePassword: async (payload) => {
    const { data } = await api.put('/users/me/password', payload);
    return data;
  },

  listUsers: async () => {
    const { data } = await api.get('/users');
    return data.data.users;
  },
};
