import { request } from './api.js';

export const contentService = {
  getPosts: () => request('/posts'),
  getPost: (id) => request(`/posts/${id}`),
  createPost: (values) => request('/posts', { method: 'POST', body: values }),
  updatePost: (id, values) => request(`/posts/${id}`, { method: 'PUT', body: values }),
  deletePost: (id) => request(`/posts/${id}`, { method: 'DELETE' }),
  sendContact: (values) => request('/contact', { method: 'POST', body: values }),
};
