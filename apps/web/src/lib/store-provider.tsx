'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { GroupDriveDemoStore, type StorageAdapter } from '@groupdrive/shared';
import { isSupabaseConfigured } from './supabase';

const webStorageAdapter: StorageAdapter = {
  getItem: (key) => {
    if (typeof window === 'undefined') return null;
    return window.localStorage.getItem(key);
  },
  setItem: (key, value) => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(key, value);
  },
};

interface StoreContextValue {
  store: GroupDriveDemoStore;
  version: number;
  supabaseLive: boolean;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(() => new GroupDriveDemoStore(webStorageAdapter));
  const [version, setVersion] = useState(0);

  useEffect(() => {
    void store.hydrate();
    return store.subscribe(() => {
      setVersion((v) => v + 1);
    });
  }, [store]);

  const value = useMemo(
    () => ({
      store,
      version,
      supabaseLive: isSupabaseConfigured(),
    }),
    [store, version]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useGroupDrive() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useGroupDrive must be used inside StoreProvider');
  }
  return ctx;
}
