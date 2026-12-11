import { request } from './api.js';

export const trainingSignupService = {
  signUp: (values) => request('/training-signups', { method: 'POST', body: values }),
  getAdminDashboard: () => request('/training-signups/admin'),
};
