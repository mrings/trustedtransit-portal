const API_BASE_URL = import.meta.env.VITE_API_URL + "/api";

// Auth0's getAccessTokenSilently is a hook value, so a component registers it here
// (see App.jsx) and every request pulls a fresh token from it.
let tokenProvider = null;
export function setTokenProvider(fn) {
  tokenProvider = fn;
}

async function authHeaders(extra = {}) {
  const headers = { ...extra };
  if (tokenProvider) {
    try {
      const token = await tokenProvider();
      if (token) headers.Authorization = `Bearer ${token}`;
    } catch {
      // not logged in / token unavailable — send the request unauthenticated
    }
  }
  return headers;
}

async function parseError(res) {
  const text = await res.text();
  return new Error(`API error: ${res.status} - ${text}`);
}

export const api = {
  // Facilities
  getFacilities: async () => {
    const res = await fetch(`${API_BASE_URL}/facilities`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },

  getFacility: async (id) => {
    const res = await fetch(`${API_BASE_URL}/facilities/${id}`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },

  createFacility: async (data) => {
    const res = await fetch(`${API_BASE_URL}/facilities`, {
      method: "POST",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },

  updateFacility: async (id, data) => {
    const res = await fetch(`${API_BASE_URL}/facilities/${id}`, {
      method: "PATCH",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw await parseError(res);
  },

  getFacilityDomains: async (facilityId) => {
    const res = await fetch(`${API_BASE_URL}/facilities/${facilityId}/domains`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },
  addFacilityDomain: async (facilityId, domain) => {
    const res = await fetch(`${API_BASE_URL}/facilities/${facilityId}/domains`, {
      method: "POST",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ domain }),
    });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },
  removeFacilityDomain: async (facilityId, domainId) => {
    const res = await fetch(`${API_BASE_URL}/facilities/${facilityId}/domains/${domainId}`, {
      method: "DELETE",
      headers: await authHeaders(),
    });
    if (!res.ok) throw await parseError(res);
  },

  // Transport companies (NEMT)
  getCompany: async (id) => {
    const res = await fetch(`${API_BASE_URL}/companies/${id}`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },
  createCompany: async (data) => {
    const res = await fetch(`${API_BASE_URL}/companies`, {
      method: "POST",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },
  updateCompany: async (id, data) => {
    const res = await fetch(`${API_BASE_URL}/companies/${id}`, {
      method: "PATCH",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw await parseError(res);
  },
  getCompanyDomains: async (id) => {
    const res = await fetch(`${API_BASE_URL}/companies/${id}/domains`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },
  addCompanyDomain: async (id, domain) => {
    const res = await fetch(`${API_BASE_URL}/companies/${id}/domains`, {
      method: "POST",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ domain }),
    });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },
  removeCompanyDomain: async (id, domainId) => {
    const res = await fetch(`${API_BASE_URL}/companies/${id}/domains/${domainId}`, {
      method: "DELETE",
      headers: await authHeaders(),
    });
    if (!res.ok) throw await parseError(res);
  },
  getCompanyDrivers: async (id) => {
    const res = await fetch(`${API_BASE_URL}/companies/${id}/drivers`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },
  createCompanyDriver: async (id, data) => {
    const res = await fetch(`${API_BASE_URL}/companies/${id}/drivers`, {
      method: "POST",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },
  getCompanyRides: async (id) => {
    const res = await fetch(`${API_BASE_URL}/companies/${id}/rides`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },

  getDashboard: async () => {
    const res = await fetch(`${API_BASE_URL}/dashboard`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },

  getNotificationSettings: async () => {
    const res = await fetch(`${API_BASE_URL}/notifications/settings`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },
  updateNotificationSettings: async (enabled) => {
    const res = await fetch(`${API_BASE_URL}/notifications/settings`, {
      method: "PUT",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ enabled }),
    });
    if (!res.ok) throw await parseError(res);
  },
  getRideNotifications: async (rideId) => {
    const res = await fetch(`${API_BASE_URL}/notifications/ride/${rideId}`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },
  getRideTrackingLink: async (rideId) => {
    const res = await fetch(`${API_BASE_URL}/rides/${rideId}/tracking-link`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },

  // Public (no login) family tracking page.
  getPublicRideTracking: async (token) => {
    const res = await fetch(`${API_BASE_URL}/public/rides/${token}`);
    if (!res.ok) throw await parseError(res);
    return res.json();
  },

  getSubscription: async () => {
    const res = await fetch(`${API_BASE_URL}/subscription`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },
  changePlan: async (tier) => {
    const res = await fetch(`${API_BASE_URL}/subscription`, {
      method: "PUT",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ tier }),
    });
    if (!res.ok) throw await parseError(res);
  },
  subscribeCheckout: async (tier) => {
    const res = await fetch(`${API_BASE_URL}/subscription/checkout`, {
      method: "POST",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ tier }),
    });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },
  billingPortal: async () => {
    const res = await fetch(`${API_BASE_URL}/subscription/portal`, {
      method: "POST",
      headers: await authHeaders(),
    });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },
  cancelSubscription: async () => {
    const res = await fetch(`${API_BASE_URL}/subscription/cancel`, {
      method: "POST",
      headers: await authHeaders(),
    });
    if (!res.ok) throw await parseError(res);
  },
  resumeSubscription: async () => {
    const res = await fetch(`${API_BASE_URL}/subscription/resume`, {
      method: "POST",
      headers: await authHeaders(),
    });
    if (!res.ok) throw await parseError(res);
  },

  // Current user
  getMe: async () => {
    const res = await fetch(`${API_BASE_URL}/users/me`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },

  linkMyFacility: async (facilityId) => {
    const res = await fetch(`${API_BASE_URL}/users/me/facility`, {
      method: "POST",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ facilityId }),
    });
    if (!res.ok) throw await parseError(res);
  },

  becomeDriver: async () => {
    const res = await fetch(`${API_BASE_URL}/users/me/driver`, {
      method: "POST",
      headers: await authHeaders(),
    });
    if (!res.ok) throw await parseError(res);
  },

  // Platform support (super admin only)
  getSupportFacilities: async () => {
    const res = await fetch(`${API_BASE_URL}/support/facilities`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },
  impersonateFacility: async (id) => {
    const res = await fetch(`${API_BASE_URL}/support/facilities/${id}/impersonate`, {
      method: "POST",
      headers: await authHeaders(),
    });
    if (!res.ok) throw await parseError(res);
  },
  exitSupportImpersonation: async () => {
    const res = await fetch(`${API_BASE_URL}/support/exit`, {
      method: "POST",
      headers: await authHeaders(),
    });
    if (!res.ok) throw await parseError(res);
  },
  getSupportDrivers: async () => {
    const res = await fetch(`${API_BASE_URL}/support/drivers`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },
  vetDriver: async (id, status) => {
    const res = await fetch(`${API_BASE_URL}/support/drivers/${id}/vet`, {
      method: "POST",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw await parseError(res);
  },
  getSupportCompanies: async () => {
    const res = await fetch(`${API_BASE_URL}/support/companies`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },
  vetCompany: async (id, status) => {
    const res = await fetch(`${API_BASE_URL}/support/companies/${id}/vet`, {
      method: "POST",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ status }),
    });
    if (!res.ok) throw await parseError(res);
  },
  impersonateCompany: async (id) => {
    const res = await fetch(`${API_BASE_URL}/support/companies/${id}/impersonate`, {
      method: "POST",
      headers: await authHeaders(),
    });
    if (!res.ok) throw await parseError(res);
  },
  deleteSupportCompany: async (id) => {
    const res = await fetch(`${API_BASE_URL}/support/companies/${id}`, {
      method: "DELETE",
      headers: await authHeaders(),
    });
    if (!res.ok) throw await parseError(res);
  },
  getAuditLog: async () => {
    const res = await fetch(`${API_BASE_URL}/support/audit-log`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },

  // Staff (admin)
  getUsers: async () => {
    const res = await fetch(`${API_BASE_URL}/users`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },

  updateUser: async (id, data) => {
    const res = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: "PATCH",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw await parseError(res);
  },

  getUnlinkedUsers: async () => {
    const res = await fetch(`${API_BASE_URL}/users/unlinked`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },
  addUserToFacility: async (id) => {
    const res = await fetch(`${API_BASE_URL}/users/${id}/facility`, {
      method: "POST",
      headers: await authHeaders(),
    });
    if (!res.ok) throw await parseError(res);
  },

  removeUser: async (id) => {
    const res = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: "DELETE",
      headers: await authHeaders(),
    });
    if (!res.ok) throw await parseError(res);
  },

  // Residents
  getResidents: async () => {
    const res = await fetch(`${API_BASE_URL}/residents`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },

  getResident: async (id) => {
    const res = await fetch(`${API_BASE_URL}/residents/${id}`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },

  createResident: async (data) => {
    const res = await fetch(`${API_BASE_URL}/residents`, {
      method: "POST",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw await parseError(res);
    try {
      return await res.json();
    } catch {
      return { success: true };
    }
  },

  updateResident: async (id, data) => {
    const res = await fetch(`${API_BASE_URL}/residents/${id}`, {
      method: "PATCH",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw await parseError(res);
  },

  deleteResident: async (id) => {
    const res = await fetch(`${API_BASE_URL}/residents/${id}`, {
      method: "DELETE",
      headers: await authHeaders(),
    });
    if (!res.ok) throw await parseError(res);
  },

  // Rides
  getRides: async () => {
    const res = await fetch(`${API_BASE_URL}/rides`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },

  createRide: async (data) => {
    const res = await fetch(`${API_BASE_URL}/rides`, {
      method: "POST",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw await parseError(res);
    try {
      return await res.json();
    } catch {
      return { success: true };
    }
  },

  updateRide: async (id, data) => {
    const res = await fetch(`${API_BASE_URL}/rides/${id}`, {
      method: "PATCH",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw await parseError(res);
  },

  deleteRide: async (id) => {
    const res = await fetch(`${API_BASE_URL}/rides/${id}`, {
      method: "DELETE",
      headers: await authHeaders(),
    });
    if (!res.ok) throw await parseError(res);
  },

  // Recurring ride patterns
  getRideSeries: async () => {
    const res = await fetch(`${API_BASE_URL}/rideseries`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },

  createRideSeries: async (data) => {
    const res = await fetch(`${API_BASE_URL}/rideseries`, {
      method: "POST",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw await parseError(res);
  },

  updateRideSeries: async (id, data) => {
    const res = await fetch(`${API_BASE_URL}/rideseries/${id}`, {
      method: "PATCH",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw await parseError(res);
  },

  deleteRideSeries: async (id) => {
    const res = await fetch(`${API_BASE_URL}/rideseries/${id}`, {
      method: "DELETE",
      headers: await authHeaders(),
    });
    if (!res.ok) throw await parseError(res);
  },

  // Drivers
  getDrivers: async () => {
    const res = await fetch(`${API_BASE_URL}/drivers`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },

  updateDriver: async (id, data) => {
    const res = await fetch(`${API_BASE_URL}/drivers/${id}`, {
      method: "PATCH",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw await parseError(res);
  },

  deleteDriver: async (id) => {
    const res = await fetch(`${API_BASE_URL}/drivers/${id}`, {
      method: "DELETE",
      headers: await authHeaders(),
    });
    if (!res.ok) throw await parseError(res);
  },

  // Driver self-service
  getMyDriver: async () => {
    const res = await fetch(`${API_BASE_URL}/drivers/me`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },
  updateMyDriver: async (data) => {
    const res = await fetch(`${API_BASE_URL}/drivers/me`, {
      method: "PATCH",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw await parseError(res);
  },
  postMyLocation: async (latitude, longitude) => {
    const res = await fetch(`${API_BASE_URL}/drivers/me/location`, {
      method: "POST",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ latitude, longitude }),
    });
    if (!res.ok) throw await parseError(res);
  },

  // A facility's own picks from the shared, vetted driver/company pool.
  getFacilityProviders: async (facilityId) => {
    const res = await fetch(`${API_BASE_URL}/facilities/${facilityId}/providers`, { headers: await authHeaders() });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },
  getNearbyProviders: async (facilityId, radiusMiles) => {
    const res = await fetch(`${API_BASE_URL}/facilities/${facilityId}/providers/nearby?radiusMiles=${radiusMiles}`, {
      headers: await authHeaders(),
    });
    if (!res.ok) throw await parseError(res);
    return res.json();
  },
  addFacilityProvider: async (facilityId, data) => {
    const res = await fetch(`${API_BASE_URL}/facilities/${facilityId}/providers`, {
      method: "POST",
      headers: await authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(data),
    });
    if (!res.ok) throw await parseError(res);
  },
  removeFacilityProvider: async (facilityId, providerLinkId) => {
    const res = await fetch(`${API_BASE_URL}/facilities/${facilityId}/providers/${providerLinkId}`, {
      method: "DELETE",
      headers: await authHeaders(),
    });
    if (!res.ok) throw await parseError(res);
  },
};
