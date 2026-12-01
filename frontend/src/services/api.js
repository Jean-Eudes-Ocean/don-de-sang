const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

function getAuthHeader() {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
}

async function request(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...getAuthHeader(),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401 && !endpoint.startsWith('/auth/')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.dispatchEvent(new Event('auth-expired'));
    }
    const errorData = await response.json().catch(() => ({}));
    const message = errorData.message || errorData.error || `Erreur HTTP: ${response.status}`;
    throw new Error(message);
  }

  // Handle 204 No Content
  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const api = {
  // Auth
  login: (email, password) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  }),
  register: (userData) => request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),

  // Donors
  getAllDonors: () => request('/donors'),
  getDonorDashboard: (donorId) => request(`/donors/${donorId}/dashboard`),
  getDonorProfile: (donorId) => request(`/donors/${donorId}`),
  updateBloodGroup: (donorId, bloodGroup) => request(`/donors/${donorId}/blood-group?bloodGroup=${encodeURIComponent(bloodGroup)}`, {
    method: 'PATCH',
  }),

  // Blood Drives & Centers
  getUpcomingDrives: (city) => request(`/drives/upcoming${city ? `?city=${encodeURIComponent(city)}` : ''}`),
  getDriveById: (id) => request(`/drives/${id}`),
  getAllCenters: () => request('/drives/centers'),
  createDrive: (driveData, centerId) => request(`/drives?centerId=${centerId}`, {
    method: 'POST',
    body: JSON.stringify(driveData),
  }),

  // Appointments
  bookAppointment: (donorId, driveId, slotTime) => request(`/appointments/book/${donorId}`, {
    method: 'POST',
    body: JSON.stringify({ driveId, slotTime }),
  }),
  cancelAppointment: (appointmentId) => request(`/appointments/${appointmentId}/cancel`, {
    method: 'PATCH',
  }),
  getDonorAppointments: (donorId) => request(`/appointments/donor/${donorId}`),
  getDriveAppointments: (driveId) => request(`/appointments/drive/${driveId}`),
  checkIn: (data) => request('/appointments/check-in', {
    method: 'POST',
    body: JSON.stringify(data),
  }),

  // Health Records
  createHealthRecord: (recordData) => request('/health-records', {
    method: 'POST',
    body: JSON.stringify(recordData),
  }),
  getDonorHealthRecords: (donorId, years) => request(`/health-records/donor/${donorId}${years ? `?years=${years}` : ''}`),
  getLatestHealthRecord: (donorId) => request(`/health-records/donor/${donorId}/latest`),

  // Stats & Stocks
  getDashboardStats: () => request('/stats/dashboard'),
  getBloodStocks: () => request('/stocks'),
  updateStock: (stockId, unitsAvailable, safetyThreshold) => {
    const params = new URLSearchParams();
    if (unitsAvailable !== undefined && unitsAvailable !== null) params.append('unitsAvailable', unitsAvailable);
    if (safetyThreshold !== undefined && safetyThreshold !== null) params.append('safetyThreshold', safetyThreshold);
    return request(`/stocks/${stockId}?${params.toString()}`, { method: 'PATCH' });
  },
};
