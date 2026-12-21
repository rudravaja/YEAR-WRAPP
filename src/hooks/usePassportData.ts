import { useState, useCallback, useEffect } from 'react';
import { DEMO_PASSPORT_DATA } from '../data/demoData';
import { PassportData, validatePassportData } from '../data/passportSchema';

const STORAGE_KEY = 'builder_passport_data_v1';

function loadInitialData(): PassportData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEMO_PASSPORT_DATA;
    const parsed = JSON.parse(raw);
    const result = validatePassportData(parsed);
    if (result.valid) {
      const normalizedName = result.data.profile.name.trim().toLowerCase();
      if (normalizedName === 'elena vance' || normalizedName === 'novaforge labs') {
        return {
          ...result.data,
          profile: {
            ...result.data.profile,
            name: DEMO_PASSPORT_DATA.profile.name,
          },
        };
      }
      return result.data;
    }
    return DEMO_PASSPORT_DATA;
  } catch {
    return DEMO_PASSPORT_DATA;
  }
}

export function usePassportData() {
  const [data, setData] = useState<PassportData>(loadInitialData);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }, [data]);

  const updateData = useCallback((updater: PassportData | ((prev: PassportData) => PassportData)) => {
    setData((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next;
    });
  }, []);

  const resetToDemo = useCallback(() => {
    setData(DEMO_PASSPORT_DATA);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const importJson = useCallback((jsonString: string): { ok: true } | { ok: false; errors: string[] } => {
    try {
      const parsed = JSON.parse(jsonString);
      const result = validatePassportData(parsed);
      if (!result.valid) {
        return { ok: false, errors: result.errors };
      }
      setData({ ...result.data, isDemo: false });
      return { ok: true };
    } catch (err) {
      return {
        ok: false,
        errors: [err instanceof Error ? err.message : 'Invalid JSON syntax.'],
      };
    }
  }, []);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `builder-passport-${data.year}-${data.profile.name.toLowerCase().replace(/\s+/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [data]);

  return {
    data,
    updateData,
    resetToDemo,
    importJson,
    exportJson,
  };
}
