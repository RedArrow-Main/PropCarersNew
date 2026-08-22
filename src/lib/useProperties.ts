'use client';

import { useEffect, useState, useMemo } from 'react';
import { useAuth } from '@/components/AuthProvider';
import {
  allProperties as staticAll,
  rentalTransactions as staticRent,
  maintenanceTransactions as staticMaint,
  utilityBillTransactions as staticUtil,
} from './properties';

type Bundle = {
  allProperties: typeof staticAll;
  rentalTransactions: typeof staticRent;
  maintenanceTransactions: typeof staticMaint;
  utilityBillTransactions: typeof staticUtil;
  loading: boolean;
};

const fallback: Bundle = {
  allProperties: staticAll,
  rentalTransactions: staticRent,
  maintenanceTransactions: staticMaint,
  utilityBillTransactions: staticUtil,
  loading: true,
};

// Live subscribers so invalidateProperties() can trigger a refetch on any
// already-mounted page that uses this hook.
let listeners = new Set<() => void>();

export function invalidateProperties() {
  listeners.forEach((fn) => fn());
}

export function usePropertiesData(): Bundle {
  const { user } = useAuth();
  const [state, setState] = useState<Bundle>(fallback);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let cancelled = false;
    // Refetch on every mount (and whenever invalidateProperties bumps the
    // revision) so newly added/edited/deleted properties are always visible
    // without requiring a hard refresh.
    fetch('/api/properties', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled) return;
        if (d && Array.isArray(d.allProperties)) {
          setState({ ...d, loading: false });
        } else {
          setState({ ...fallback, loading: false });
        }
      })
      .catch(() => {
        if (!cancelled) setState({ ...fallback, loading: false });
      });
    return () => {
      cancelled = true;
    };
  }, [revision]);

  useEffect(() => {
    const listener = () => setRevision((v) => v + 1);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  // Poll the API so any mounted page (finance report, maintenance, utility
  // bills) reflects newly added/edited/deleted properties in near real time
  // without requiring a manual refresh.
  useEffect(() => {
    const id = setInterval(() => setRevision((v) => v + 1), 20000);
    return () => clearInterval(id);
  }, []);

  // Scope properties to the logged-in user (multi-tenant).
  // Admins see all properties. The static fallback has no ownerId,
  // so we only filter real API data for non-admin users.
  return useMemo(() => {
    if (!user?.id) return state;
    if (user.role === 'ADMIN') return state;
    const hasOwnerInfo = state.allProperties.some(
      (p: any) => 'ownerId' in p
    );
    if (!hasOwnerInfo) return state;
    return {
      ...state,
      allProperties: state.allProperties.filter(
        (p: any) => p.ownerId === user.id
      ),
    };
  }, [state, user?.id, user?.role]);
}
