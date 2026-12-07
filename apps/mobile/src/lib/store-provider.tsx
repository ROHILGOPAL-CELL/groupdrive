import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GroupDriveDemoStore, type StorageAdapter } from '@groupdrive/shared';
import { getMobileSupabaseClient } from './supabase';

const mobileStorageAdapter: StorageAdapter = {
  getItem: (key) => AsyncStorage.getItem(key),
  setItem: (key, value) => AsyncStorage.setItem(key, value),
};

interface MobileStoreContextValue {
  store: GroupDriveDemoStore;
  version: number;
  isAuthenticated: boolean;
  setAuthenticated: (value: boolean) => void;
  supabaseLive: boolean;
}

const MobileStoreContext = createContext<MobileStoreContextValue | null>(null);

export function MobileStoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(() => new GroupDriveDemoStore(mobileStorageAdapter));
  const [version, setVersion] = useState(0);
  const [isAuthenticated, setAuthenticated] = useState(true);

  useEffect(() => {
    void store.hydrate();
    return store.subscribe(() => setVersion((v) => v + 1));
  }, [store]);

  const value = useMemo(
    () => ({
      store,
      version,
      isAuthenticated,
      setAuthenticated,
      supabaseLive: Boolean(getMobileSupabaseClient()),
    }),
    [store, version, isAuthenticated]
  );

  return (
    <MobileStoreContext.Provider value={value}>
      {children}
    </MobileStoreContext.Provider>
  );
}

export function useMobileGroupDrive() {
  const ctx = useContext(MobileStoreContext);
  if (!ctx) {
    throw new Error('useMobileGroupDrive must be used within MobileStoreProvider');
  }
  return ctx;
}
