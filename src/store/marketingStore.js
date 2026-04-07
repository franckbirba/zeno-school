import { create } from 'zustand';
import { apiUrl } from '../config/api';

export const useMarketingStore = create((set, get) => ({
  // State
  partnerEngagement: null,
  dashboardStats: null,
  funnelData: null,
  emailStats: null,
  ga4Overview: null,
  ga4Traffic: null,
  ga4Pages: null,
  ga4Events: null,
  ga4Journey: null,
  loading: {},
  errors: {},

  // Generic loader helper
  _fetch: async (key, path, options = {}) => {
    set(s => ({ loading: { ...s.loading, [key]: true }, errors: { ...s.errors, [key]: null } }));
    try {
      const res = await fetch(apiUrl(path), {
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        ...options,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      set(s => ({ [key]: data, loading: { ...s.loading, [key]: false } }));
      return data;
    } catch (err) {
      set(s => ({ errors: { ...s.errors, [key]: err.message }, loading: { ...s.loading, [key]: false } }));
      return null;
    }
  },

  // Tracking endpoints
  fetchDashboardStats: (period = '30d') =>
    get()._fetch('dashboardStats', `tracking/dashboard?period=${period}`),

  fetchFunnelData: (campaignId) =>
    get()._fetch('funnelData', campaignId
      ? `tracking/campaigns/${campaignId}/funnel`
      : 'tracking/funnel'),

  fetchEmailStats: () =>
    get()._fetch('emailStats', 'tracking/email-stats'),

  // GA4 endpoints
  fetchGA4Overview: (startDate, endDate) =>
    get()._fetch('ga4Overview', `analytics/ga4/overview?start=${startDate}&end=${endDate}`),

  fetchGA4Traffic: (startDate, endDate) =>
    get()._fetch('ga4Traffic', `analytics/ga4/traffic?start=${startDate}&end=${endDate}`),

  fetchGA4Pages: (startDate, endDate) =>
    get()._fetch('ga4Pages', `analytics/ga4/pages?start=${startDate}&end=${endDate}`),

  fetchGA4Events: (startDate, endDate) =>
    get()._fetch('ga4Events', `analytics/ga4/events?start=${startDate}&end=${endDate}`),

  fetchGA4Journey: (startDate, endDate) =>
    get()._fetch('ga4Journey', `analytics/ga4/journey?start=${startDate}&end=${endDate}`),

  // Partner engagement
  fetchPartnerEngagement: () =>
    get()._fetch('partnerEngagement', 'tracking/partner-engagement'),

  // Sarbacane email campaigns
  fetchEmailCampaigns: () =>
    get()._fetch('emailCampaigns', 'sarbacane/campaigns'),

  // Computed helpers
  isLoading: (key) => get().loading[key] || false,
  getError: (key) => get().errors[key] || null,
}));
