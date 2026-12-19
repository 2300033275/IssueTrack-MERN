import api from './api';

export const issueService = {
  getStats: async (scope = 'all') => {
    const { data } = await api.get('/issues/stats', { params: { scope } });
    return data.data;
  },

  getIssues: async (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value !== undefined && value !== '' && value !== 'All')
    );
    const { data } = await api.get('/issues', { params: cleanParams });
    return data.data;
  },

  getIssueById: async (id) => {
    const { data } = await api.get(`/issues/${id}`);
    return data.data.issue;
  },

  createIssue: async (payload) => {
    const { data } = await api.post('/issues', payload);
    return data.data.issue;
  },

  updateIssue: async (id, payload) => {
    const { data } = await api.put(`/issues/${id}`, payload);
    return data.data.issue;
  },

  updateIssueStatus: async (id, status) => {
    const { data } = await api.patch(`/issues/${id}/status`, { status });
    return data.data.issue;
  },

  deleteIssue: async (id) => {
    const { data } = await api.delete(`/issues/${id}`);
    return data;
  },
};
