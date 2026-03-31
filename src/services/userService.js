import api from './api';

const userService = {
  // User
  getUserProfile: () => api.get('/users/profile'),
  updateUserProfile: (formData) =>
    api.patch('/users/profile', formData, {headers: {'Content-Type': 'multipart/form-data'}}),
  getFollowing: (params) => api.get('/users/following', {params}),

  // Creator
  getAllCreators: (params) => api.get('/creators', {params}),
  getCreatorProfile: (id) => api.get(`/creators/${id}`),
  getMyCreatorProfile: () => api.get('/creators/me/profile'),
  updateCreatorProfile: (formData) =>
    api.patch('/creators/me/profile', formData, {headers: {'Content-Type': 'multipart/form-data'}}),

  // Follow
  follow: (creatorId) => api.post(`/follows/${creatorId}`),
  unfollow: (creatorId) => api.delete(`/follows/${creatorId}`),
  checkFollow: (creatorId) => api.get(`/follows/${creatorId}/status`),
  getMyFollowers: (params) => api.get('/follows/me/followers', {params}),

  // Admin
  getAdminDashboard: () => api.get('/admin/dashboard'),
  getAllUsers: (params) => api.get('/admin/users', {params}),
  getAllAdminCreators: (params) => api.get('/admin/creators', {params}),
  getAllAdminAudios: (params) => api.get('/admin/audios', {params}),
  toggleAccountStatus: (accountId) => api.patch(`/admin/accounts/${accountId}/toggle-status`),
  deleteAccount: (accountId) => api.delete(`/admin/accounts/${accountId}`),
};

export default userService;
