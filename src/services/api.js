/**
 * API Service Layer (Axios)
 * ---------------------------------------------------------------------------
 * Currently runs in local sample-data mode (persisted in localStorage) so the
 * frontend works standalone with zero backend dependency.
 *
 * When the Spring Boot + MySQL backend is ready:
 *   1. Set VITE_USE_MOCK=false in frontend/.env
 *   2. Set VITE_API_BASE_URL=http://localhost:8080/api
 *   3. No UI component changes required.
 */

import axios from 'axios';
import { calculateBmi, getBmiCategory, toIsoDate } from '../utils/bmiCalculator';

export const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK !== 'false';

const STORAGE_KEYS = {
  records: 'smart_bmi_records_v1',
  profile: 'smart_bmi_profile_v1',
};

/**
 * Pre-configured Axios instance ready for Spring Boot REST endpoints.
 */
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor (ready for future JWT/Bearer token auth)
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for unified error messaging
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      'Unable to reach the server. Please try again.';
    return Promise.reject(new Error(message));
  }
);

/**
 * Build realistic initial sample profile.
 */
export function getDefaultProfile() {
  return {
    fullName: 'Ananya Patel',
    email: 'ananya.patel@healthmail.com',
    age: 29,
    gender: 'Female',
    height: 168,
  };
}

/**
 * Build realistic sample BMI history records spanning the past ~75 days.
 * Relative dates ensure Last 7 / 30 / 90 day filters always show meaningful data.
 */
export function getDefaultRecords() {
  const today = new Date();
  const daysAgo = (days) => {
    const d = new Date(today);
    d.setDate(d.getDate() - days);
    return toIsoDate(d);
  };

  const rawEntries = [
    { id: 'rec-101', daysBack: 74, weight: 70.8, height: 168 },
    { id: 'rec-102', daysBack: 61, weight: 69.6, height: 168 },
    { id: 'rec-103', daysBack: 48, weight: 68.5, height: 168 },
    { id: 'rec-104', daysBack: 36, weight: 67.6, height: 168 },
    { id: 'rec-105', daysBack: 24, weight: 66.8, height: 168 },
    { id: 'rec-106', daysBack: 14, weight: 65.9, height: 168 },
    { id: 'rec-107', daysBack: 6, weight: 65.1, height: 168 },
    { id: 'rec-108', daysBack: 1, weight: 64.2, height: 168 },
  ];

  return rawEntries
    .map((entry) => {
      const bmi = calculateBmi(entry.weight, entry.height);
      const category = getBmiCategory(bmi).label;
      return {
        id: entry.id,
        date: daysAgo(entry.daysBack),
        weight: entry.weight,
        height: entry.height,
        bmi,
        category,
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}

// LocalStorage helpers for mock mode
function readLocalJson(key, fallbackFactory) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const seeded = fallbackFactory();
      localStorage.setItem(key, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw);
  } catch {
    return fallbackFactory();
  }
}

function writeLocalJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

const delay = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * BMI History Endpoints
 */
export async function fetchBmiRecords() {
  if (USE_MOCK_DATA) {
    await delay(120);
    const records = readLocalJson(STORAGE_KEYS.records, getDefaultRecords);
    return [...records].sort((a, b) => b.date.localeCompare(a.date));
  }

  const { data } = await apiClient.get('/bmi-records');
  return data;
}

export async function createBmiRecord({ weight, height, date }) {
  const bmi = calculateBmi(weight, height);
  const category = getBmiCategory(bmi).label;
  const payload = {
    weight: Number(Number(weight).toFixed(1)),
    height: Number(Number(height).toFixed(1)),
    bmi,
    category,
    date: date || toIsoDate(),
  };

  if (USE_MOCK_DATA) {
    await delay(80);
    const records = readLocalJson(STORAGE_KEYS.records, getDefaultRecords);
    const newRecord = {
      id: `rec-${Date.now()}`,
      ...payload,
    };
    const updated = [newRecord, ...records].sort((a, b) => b.date.localeCompare(a.date));
    writeLocalJson(STORAGE_KEYS.records, updated);
    return newRecord;
  }

  const { data } = await apiClient.post('/bmi-records', payload);
  return data;
}

export async function deleteBmiRecord(id) {
  if (USE_MOCK_DATA) {
    await delay(80);
    const records = readLocalJson(STORAGE_KEYS.records, getDefaultRecords);
    const updated = records.filter((item) => item.id !== id);
    writeLocalJson(STORAGE_KEYS.records, updated);
    return { deletedId: id };
  }

  await apiClient.delete(`/bmi-records/${id}`);
  return { deletedId: id };
}

export async function clearAllBmiRecords() {
  if (USE_MOCK_DATA) {
    await delay(80);
    writeLocalJson(STORAGE_KEYS.records, []);
    return [];
  }

  await apiClient.delete('/bmi-records');
  return [];
}

export async function restoreSampleRecords() {
  const sample = getDefaultRecords();
  if (USE_MOCK_DATA) {
    await delay(100);
    writeLocalJson(STORAGE_KEYS.records, sample);
    return sample;
  }
  return fetchBmiRecords();
}

/**
 * User Profile Endpoints
 */
export async function fetchUserProfile() {
  if (USE_MOCK_DATA) {
    await delay(100);
    return readLocalJson(STORAGE_KEYS.profile, getDefaultProfile);
  }

  const { data } = await apiClient.get('/profile');
  return data;
}

export async function updateUserProfile(profileData) {
  const sanitized = {
    fullName: profileData.fullName.trim(),
    email: profileData.email.trim(),
    age: Number(profileData.age),
    gender: profileData.gender || '',
    height: Number(Number(profileData.height).toFixed(1)),
  };

  if (USE_MOCK_DATA) {
    await delay(120);
    writeLocalJson(STORAGE_KEYS.profile, sanitized);
    return sanitized;
  }

  const { data } = await apiClient.put('/profile', sanitized);
  return data;
}
