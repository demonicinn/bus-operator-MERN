// API Configuration
const API_BASE_URL = 'http://localhost:5001/api';

// Helper function to get auth token
const getAuthToken = () => {
  return localStorage.getItem('userToken');
};

// Helper function to create headers
const createHeaders = (includeAuth = true) => {
  const headers = {
    'Content-Type': 'application/json',
  };
  
  if (includeAuth) {
    const token = getAuthToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }
  
  return headers;
};

// Helper function for API calls
const apiCall = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    ...options,
    headers: {
      ...createHeaders(options.includeAuth !== false),
      ...options.headers,
    },
  };

  console.log('🌐 API Call:', { url, method: config.method || 'GET', data: config.body });

  try {
    const response = await fetch(url, config);
    const data = await response.json();
    
    console.log('📡 API Response:', { status: response.status, data });
    
    if (!response.ok) {
      throw new Error(data.error || data.message || 'API request failed');
    }
    
    return data;
  } catch (error) {
    console.error('🚨 API Error:', error);
    throw error;
  }
};

// Auth API
export const authAPI = {
  // Register user
  register: async (userData) => {
    return apiCall('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
      includeAuth: false,
    });
  },

  // Login user
  login: async (credentials) => {
    return apiCall('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
      includeAuth: false,
    });
  },

  // Verify user
  verify: async (userData) => {
    return apiCall('/auth/verify', {
      method: 'POST',
      body: JSON.stringify(userData),
      includeAuth: false,
    });
  },

  updateProfile: async (userData) => {
    return apiCall('/user/update', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },
};

// Bus API
export const busAPI = {
  // Search buses by route and date
  searchBuses: async (from, to, date) => {
    const params = new URLSearchParams({ from, to, date });
    return apiCall(`/bus/search?${params}`, {
      includeAuth: false,
    });
  },

  // Get recent approved buses
  getRecentBuses: async () => {
    return apiCall('/bus/recent', {
      includeAuth: false,
    });
  },

  // Get all approved buses
  getApprovedBuses: async (page = 1, limit = 10, search = '') => {
    const params = new URLSearchParams({ page, limit });
    if (search) params.append('search', search);
    return apiCall(`/bus?${params}`, {
      includeAuth: false,
    });
  },

  // Get operator's buses
  getMyBuses: async (status = '', page = 1, limit = 10) => {
    const params = new URLSearchParams({ page, limit });
    if (status) params.append('status', status);
    return apiCall(`/bus/my-buses?${params}`);
  },

  // Get operator's buses
  getMyAllBuses: async () => {
    return apiCall(`/bus/my-all-buses`);
  },

  // Create new bus (Operator/Admin)
  createBus: async (busData) => {
    return apiCall('/bus', {
      method: 'POST',
      body: JSON.stringify(busData),
    });
  },

  // Update bus status (Admin)
  updateBusStatus: async (busId, status) => {
    return apiCall(`/bus/${busId}/approve`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  // Delete bus
  deleteBus: async (busId) => {
    return apiCall(`/bus/${busId}`, {
      method: 'DELETE',
    });
  },
};

// Schedule API
export const scheduleAPI = {
  // Get approved schedules
  getApprovedSchedules: async (from = '', to = '', date = '') => {
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    if (date) params.append('date', date);
    return apiCall(`/schedule/approved?${params}`, {
      includeAuth: false,
    });
  },

  // Get approved schedules
  getMyApprovedTrip: async (bus = '', driver = '', date = '') => {
    const params = new URLSearchParams();
    if (bus) params.append('bus', bus);
    if (driver) params.append('driver', driver);
    if (date) params.append('date', date);
    return apiCall(`/schedule/my-approved?${params}`);
  },

  // Update bus Trip (Operator)
  updateTrip: async (tripId, tripData) => {

    return apiCall(`/schedule/${tripId}/update`, {
      method: 'PATCH',
      body: JSON.stringify({ remarks: tripData.remarks }),
    });
  },

  // Create schedule request (Operator)
  createScheduleRequest: async (scheduleData) => {
    return apiCall('/schedule', {
      method: 'POST',
      body: JSON.stringify(scheduleData),
    });
  },

  // Get operator's schedule requests
  getMyScheduleRequests: async (status = '', page = 1, limit = 10) => {
    const params = new URLSearchParams({ page, limit });
    if (status) params.append('status', status);
    return apiCall(`/schedule/my-requests?${params}`);
  },

  // Get all schedule requests (Admin)
  getAllScheduleRequests: async (page = 1, limit = 10) => {
    const params = new URLSearchParams({ page, limit });
    return apiCall(`/schedule/requests?${params}`);
  },

  // Approve schedule request (Admin)
  approveScheduleRequest: async (scheduleId, price) => {
    return apiCall(`/schedule/${scheduleId}/approve`, {
      method: 'PATCH',
      body: JSON.stringify({ price }),
    });
  },

  // Reject schedule request (Admin)
  rejectScheduleRequest: async (scheduleId, reason) => {
    return apiCall(`/schedule/${scheduleId}/reject`, {
      method: 'PATCH',
      body: JSON.stringify({ reason }),
    });
  },

  // Update schedule (Admin)
  updateSchedule: async (scheduleId, scheduleData) => {
    return apiCall(`/schedule/${scheduleId}`, {
      method: 'PUT',
      body: JSON.stringify(scheduleData),
    });
  },

  // Delete schedule (Admin)
  deleteSchedule: async (scheduleId) => {
    return apiCall(`/schedule/${scheduleId}`, {
      method: 'DELETE',
    });
  },
};

// Booking API
export const bookingAPI = {
  // Create booking
  createBooking: async (bookingData) => {
    return apiCall('/booking', {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });
  },

  // Get user's bookings
  getMyBookings: async (page = 1, limit = 10) => {
    const params = new URLSearchParams({ page, limit });
    return apiCall(`/booking/my?${params}`);
  },

  // Get upcoming bookings
  getUpcomingBookings: async () => {
    return apiCall('/booking/upcoming');
  },

  // Get booking history
  getBookingHistory: async () => {
    return apiCall('/booking/history');
  },

  // Get booking by ID
  getBookingById: async (bookingId) => {
    return apiCall(`/booking/${bookingId}`);
  },

  // Cancel booking
  cancelBooking: async (bookingId) => {
    return apiCall(`/booking/${bookingId}/cancel`, {
      method: 'PATCH',
    });
  },

  // Get all bookings (Admin)
  getAllBookings: async (page = 1, limit = 10) => {
    const params = new URLSearchParams({ page, limit });
    return apiCall(`/booking/all?${params}`);
  },
};

// Payment API
export const paymentAPI = {
  // Process payment
  processPayment: async (paymentData) => {
    return apiCall('/payment', {
      method: 'POST',
      body: JSON.stringify(paymentData),
    });
  },

  // Get payment history
  getPaymentHistory: async (page = 1, limit = 10) => {
    const params = new URLSearchParams({ page, limit });
    return apiCall(`/payment/history?${params}`);
  },
};

// Admin API
export const adminAPI = {
  // Get admin's buses
  getAdminBuses: async (status = '', page = 1, limit = 10) => {
    const params = new URLSearchParams({ page, limit });
    if (status) params.append('status', status);
    return apiCall(`/admin/buses?${params}`);
  },

  // Create bus (Admin - auto-approved)
  createBus: async (busData) => {
    return apiCall('/admin/bus', {
      method: 'POST',
      body: JSON.stringify(busData),
    });
  },

  // Create schedule directly (Admin)
  createSchedule: async (scheduleData) => {
    return apiCall('/admin/schedule', {
      method: 'POST',
      body: JSON.stringify(scheduleData),
    });
  },

  // Update schedule (Admin)
  updateSchedule: async (scheduleId, scheduleData) => {
    return apiCall(`/schedule/${scheduleId}`, {
      method: 'PUT',
      body: JSON.stringify(scheduleData),
    });
  },

  // Get all schedule requests
  getScheduleRequests: async (status = '', page = 1, limit = 10) => {
    const params = new URLSearchParams({ page, limit });
    if (status) params.append('status', status);
    return apiCall(`/admin/schedule-requests?${params}`);
  },

  // Update schedule request status
  updateScheduleStatus: async (scheduleId, status, price = null) => {
    const body = { status };
    if (price) body.price = price;
    return apiCall(`/admin/schedule/${scheduleId}/status`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  },

  // Update bus status (Admin)
  updateBusStatus: async (busId, status) => {
    return apiCall(`/admin/bus/${busId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  // Get all pending buses for approval
  getPendingBuses: async (page = 1, limit = 10) => {
    const params = new URLSearchParams({ page, limit, status: 'pending' });
    return apiCall(`/admin/buses?${params}`);
  },

  // Get dashboard stats
  getDashboardStats: async () => {
    return apiCall('/admin/stats');
  },

  // Get all users
  getAllUsers: async (page = 1, limit = 10, role = '') => {
    const params = new URLSearchParams({ page, limit });
    if (role) params.append('role', role);
    return apiCall(`/admin/users?${params}`);
  },
};




// Driver API
export const driverAPI = {

  // Get operator's Driver
  getMyDrivers: async (page = 1, limit = 10) => {
    const params = new URLSearchParams({ page, limit });
    return apiCall(`/driver?${params}`);
  },

// Get operator's drivers
  getMyAllDrivers: async () => {
    return apiCall(`/driver/my-all-drivers`);
  },

  // Create new Driver (Operator)
  createDriver: async (driverData) => {
    return apiCall('/driver', {
      method: 'POST',
      body: JSON.stringify(driverData),
    });
  },

  // Update bus Driver (Operator)
  updateDriver: async (driverId, driverData) => {
    return apiCall(`/driver/${driverId}`, {
      method: 'PATCH',
      body: JSON.stringify(driverData),
    });
  },

  // Delete driver
  deleteDriver: async (driverId) => {
    return apiCall(`/driver/${driverId}`, {
      method: 'DELETE',
    });
  },
};


// Trip API
export const tripAPI = {

  // Get operator's Trip
  getMyTrip: async (page = 1, limit = 10) => {
    const params = new URLSearchParams({ page, limit });
    return apiCall(`/trip?${params}`);
  },

  // Create new Trip (Operator)
  createTrip: async (tripData) => {
    return apiCall('/trip', {
      method: 'POST',
      body: JSON.stringify(tripData),
    });
  },

  // Update bus Trip (Operator)
  updateTrip: async (tripId, tripData) => {
    return apiCall(`/trip/${tripId}`, {
      method: 'PATCH',
      body: JSON.stringify(tripData),
    });
  },

  // Delete Trip
  deleteTrip: async (tripId) => {
    return apiCall(`/trip/${tripId}`, {
      method: 'DELETE',
    });
  },
};



// Utility function to check server health
export const healthCheck = async () => {
  try {
    return await apiCall('/health', { includeAuth: false });
  } catch (error) {
    console.error('Server health check failed:', error);
    return { success: false, error: error.message };
  }
};

// Export default API object
const api = {
  auth: authAPI,
  bus: busAPI,
  schedule: scheduleAPI,
  booking: bookingAPI,
  payment: paymentAPI,
  driver: driverAPI,
  trip: tripAPI,
  admin: adminAPI,
  healthCheck,
};

export default api;