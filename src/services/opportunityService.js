import { request } from './api.js';

export const opportunityService = {
  getOpportunities: () => request('/opportunities'),
  getOpportunity: (id) => request(`/opportunities/${id}`),
  submitApplication: (id, values) => request(`/opportunities/${id}/applications`, {
    method: 'POST',
    body: values,
  }),
  getAdminOpportunities: () => request('/opportunities/admin'),
  createOpportunity: (values) => request('/opportunities/admin', { method: 'POST', body: values }),
  updateOpportunity: (id, values) => request(`/opportunities/admin/${id}`, { method: 'PUT', body: values }),
  deleteOpportunity: (id) => request(`/opportunities/admin/${id}`, { method: 'DELETE' }),
  getApplications: () => request('/opportunities/admin/applications'),
  updateApplicationStatus: (id, status) => request(`/opportunities/admin/applications/${id}`, {
    method: 'PATCH',
    body: { status },
  }),
};
