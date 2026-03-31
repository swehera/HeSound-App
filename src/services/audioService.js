import api from './api';
import Config from '@config';

const audioService = {
  uploadAudio: (formData, onProgress) =>
    api.post('/audios/upload', formData, {
      headers: {'Content-Type': 'multipart/form-data'},
      onUploadProgress: (e) => {
        if (onProgress) onProgress(Math.round((e.loaded * 100) / e.total));
      },
      timeout: 120000,
    }),

  getMyAudios: (params) => api.get('/audios/my', {params}),
  getAudio: (id) => api.get(`/audios/${id}`),
  getByCreator: (creatorId, params) => api.get(`/audios/creator/${creatorId}`, {params}),
  getFeed: (params) => api.get('/audios/feed', {params}),

  updateAudio: (id, formData) =>
    api.patch(`/audios/${id}`, formData, {
      headers: {'Content-Type': 'multipart/form-data'},
    }),

  deleteAudio: (id) => api.delete(`/audios/${id}`),

  getStreamUrl: (id) => `${Config.API_BASE_URL}/api/audios/${id}/stream`,

  recordPlay: (id) => api.post(`/plays/${id}`),
  getAudioStats: (id) => api.get(`/plays/${id}/stats`),
  getCreatorStats: () => api.get('/plays/me/stats'),

  search: (params) => api.get('/search', {params}),
  getGenres: () => api.get('/search/genres'),
  getTrending: (limit = 10) => api.get('/search/trending', {params: {limit}}),

  getTopAudios: () => api.get('/admin/top-audios'),
};

export default audioService;
