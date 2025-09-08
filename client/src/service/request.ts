import { api } from './api';

export const StoryRequest = {
  createStory: (data: {}) =>
      api.post('/stories', data),

  getAll : () => api.get('/stories'),

  getStoryById : (storyId: string) => api.get(`/stories/${storyId}`),

  updateStory : (storyId: string, data: {}) => api.put(`/stories/${storyId}`, data),

  deleteStory : (storyId: string) => api.delete(`/stories/${storyId}`),

  getChapters: (storyId: string) => api.get(`/stories/${storyId}/chapters`),
}

export const ChapterRequest = {
  createChapter: (storyId: string, data: {}) => 
    api.post(`/stories/${storyId}/chapters`, data),

  getChapters: (storyId: string) => api.get(`/stories/${storyId}/chapters`),

  updateChapter : (storyId: string, chapterId: string, data: {}) => api.put(`/stories/${storyId}/chapters/${chapterId}`, data),

  deleteChapter : (storyId: string, chapterId: string) => api.delete(`/stories/${storyId}/chapters/${chapterId}`),
};

export const LoveInterestRequest = {
  createLoveInterest: (storyId: string, data: {}) =>
      api.post(`/stories/${storyId}/love-interests`, data),

  getAll : (storyId: string) => api.get(`/stories/${storyId}/love-interests`),

  getLoveInterestById : (storyId: string, loveInterestId: string) => api.get(`/stories/${storyId}/love-interests/${loveInterestId}`),

  updateLoveInterest : (storyId: string, loveInterestId: string, data: {}) => api.put(`/stories/${storyId}/love-interests/${loveInterestId}`, data),

  deleteLoveInterest : (storyId: string, loveInterestId: string) => api.delete(`/stories/${storyId}/love-interests/${loveInterestId}`),
}

export const TimelineRequest = {
  getTimeline: (timelineId: string) =>
    api.get(`/timeline/${timelineId}`),
  
  updateTimeline: (timelineId: string, data: {}) =>
    api.put(`/timeline/${timelineId}`, data),
};

export const NodeRequest = {
  createNode: (timelineId: string, data: {}) =>
    api.post(`/timeline/${timelineId}/nodes`, data),

  getNodes: (timelineId: string) =>
    api.get(`/timeline/${timelineId}`),

  updateNode: (timelineId: string, nodeId: string, data: {}) =>
    api.put(`/timeline/${timelineId}/nodes/${nodeId}`, data),

  deleteNode: (timelineId: string, nodeId: string) =>
    api.delete(`/timeline/${timelineId}/nodes/${nodeId}`),
};
