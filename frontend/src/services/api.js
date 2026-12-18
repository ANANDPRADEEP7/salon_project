import axios from 'axios';

const rawApiUrl =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'http://127.0.0.1:8001/api';
const normalizedUrl = rawApiUrl.replace(/\/+$/, '');
const API_BASE_URL = normalizedUrl.endsWith('/api') ? normalizedUrl : `${normalizedUrl}/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const isAdminRoute =
    config.url?.startsWith('/admin') || config.url?.startsWith('/broadcasting');
  const token = isAdminRoute
    ? localStorage.getItem('refinery_admin_token')
    : localStorage.getItem('maraas_customer_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && window.location.pathname.startsWith('/admin')) {
      localStorage.removeItem('refinery_admin_token');
      localStorage.removeItem('refinery_admin_user');
      if (!window.location.pathname.includes('/admin/login')) {
        window.location.assign('/admin/login?expired=1');
      }
    }
    return Promise.reject(error);
  }
);

export const publicApi = {
  getHealth: () => api.get('/health'),
  getServices: () => api.get('/services'),
  getBarbers: () => api.get('/barbers'),
  getGallery: () => api.get('/gallery'),
  getTestimonials: () => api.get('/testimonials'),
  getAvailability: (barberId, date) =>
    api.get('/appointments/availability', { params: { barber_id: barberId, date } }),
  createAppointment: (payload) => api.post('/appointments', payload),
  sendContactMessage: (payload) => api.post('/contact', payload),
};

export const customerApi = {
  register: (payload) => api.post('/customer/register', payload),
  login: (payload) => api.post('/customer/login', payload),
  me: () => api.get('/customer/me'),
  logout: () => api.post('/customer/logout'),
  getBookings: () => api.get('/customer/bookings'),
};

export const adminApi = {
  login: (payload) => api.post('/admin/login', payload),
  me: () => api.get('/admin/me'),
  logout: () => api.post('/admin/logout'),
  getOverview: () => api.get('/admin/overview'),
  updateSettings: (payload) => api.patch('/admin/settings', payload),
  approvePendingAppointments: () => api.post('/admin/appointments/approve-pending'),

  getServices: () => api.get('/admin/services'),
  createService: (payload) => api.post('/admin/services', payload),
  updateService: (id, payload) => {
    if (payload instanceof FormData) {
      if (!payload.has('_method')) {
        payload.append('_method', 'PUT');
      }
      return api.post(`/admin/services/${id}`, payload);
    }
    return api.put(`/admin/services/${id}`, payload);
  },
  deleteService: (id) => api.delete(`/admin/services/${id}`),

  getBarbers: () => api.get('/admin/barbers'),
  createBarber: (payload) => api.post('/admin/barbers', payload),
  updateBarber: (id, payload) => api.put(`/admin/barbers/${id}`, payload),
  deleteBarber: (id) => api.delete(`/admin/barbers/${id}`),

  getAppointments: (status) =>
    api.get('/admin/appointments', { params: status ? { status } : {} }),
  getAppointmentReports: (params) => api.get('/admin/reports/appointments', { params }),
  downloadAppointmentReportPdf: (params) =>
    api.get('/admin/reports/appointments/pdf', { params, responseType: 'blob' }),
  updateAppointmentStatus: (id, status) =>
    api.patch(`/admin/appointments/${id}/status`, { status }),
  deleteAppointment: (id) => api.delete(`/admin/appointments/${id}`),

  getGallery: () => api.get('/admin/gallery'),
  createGalleryImage: (payload) => api.post('/admin/gallery', payload),
  updateGalleryImage: (id, payload) => api.put(`/admin/gallery/${id}`, payload),
  deleteGalleryImage: (id) => api.delete(`/admin/gallery/${id}`),

  getMessages: () => api.get('/admin/messages'),
  updateMessageStatus: (id, status) =>
    api.patch(`/admin/messages/${id}/status`, { status }),
  deleteMessage: (id) => api.delete(`/admin/messages/${id}`),

  getNotifications: (unreadOnly = false) =>
    api.get('/admin/notifications', { params: unreadOnly ? { unread: 1 } : {} }),
  markNotificationRead: (id) => api.patch(`/admin/notifications/${id}/read`),
  markAllNotificationsRead: () => api.post('/admin/notifications/mark-all-read'),
  getDeliveryLogs: () => api.get('/admin/notifications/delivery-logs'),
  retryDeliveryLog: (id) => api.post(`/admin/notifications/delivery-logs/${id}/retry`),
  getNotificationSettings: () => api.get('/admin/notification-settings'),
  updateNotificationSettings: (payload) => api.patch('/admin/notification-settings', payload),
};

export default api;
