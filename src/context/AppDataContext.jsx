import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  clearAllBmiRecords,
  createBmiRecord,
  deleteBmiRecord,
  fetchBmiRecords,
  fetchUserProfile,
  restoreSampleRecords,
  updateUserProfile,
} from '../services/api';

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const [records, setRecords] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3400);
  }, []);

  const loadInitialData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [fetchedRecords, fetchedProfile] = await Promise.all([
        fetchBmiRecords(),
        fetchUserProfile(),
      ]);
      setRecords(fetchedRecords);
      setProfile(fetchedProfile);
    } catch (err) {
      setError(err.message || 'Failed to load application data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const addRecord = useCallback(
    async ({ weight, height, date }) => {
      const created = await createBmiRecord({ weight, height, date });
      setRecords((prev) =>
        [created, ...prev].sort((a, b) => b.date.localeCompare(a.date))
      );
      showToast(`BMI ${created.bmi} (${created.category}) saved to history.`, 'success');
      return created;
    },
    [showToast]
  );

  const removeRecord = useCallback(
    async (id) => {
      await deleteBmiRecord(id);
      setRecords((prev) => prev.filter((item) => item.id !== id));
      showToast('BMI record deleted.', 'info');
    },
    [showToast]
  );

  const clearRecords = useCallback(async () => {
    await clearAllBmiRecords();
    setRecords([]);
    showToast('All BMI history records cleared.', 'info');
  }, [showToast]);

  const resetSampleRecords = useCallback(async () => {
    const restored = await restoreSampleRecords();
    setRecords(restored);
    showToast('Sample BMI records restored.', 'success');
  }, [showToast]);

  const saveProfile = useCallback(
    async (updatedData) => {
      const saved = await updateUserProfile(updatedData);
      setProfile(saved);
      showToast('Profile updated successfully.', 'success');
      return saved;
    },
    [showToast]
  );

  const latestRecord = records.length > 0 ? records[0] : null;
  const previousRecord = records.length > 1 ? records[1] : null;

  const value = useMemo(
    () => ({
      records,
      profile,
      latestRecord,
      previousRecord,
      loading,
      error,
      toasts,
      showToast,
      addRecord,
      removeRecord,
      clearRecords,
      resetSampleRecords,
      saveProfile,
      reloadData: loadInitialData,
    }),
    [
      records,
      profile,
      latestRecord,
      previousRecord,
      loading,
      error,
      toasts,
      showToast,
      addRecord,
      removeRecord,
      clearRecords,
      resetSampleRecords,
      saveProfile,
      loadInitialData,
    ]
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error('useAppData must be used within an AppDataProvider');
  }
  return ctx;
}
