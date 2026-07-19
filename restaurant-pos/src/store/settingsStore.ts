import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsState {
  notifications: boolean;
  sound: boolean;
  compactView: boolean;
  setNotifications: (v: boolean) => void;
  setSound: (v: boolean) => void;
  setCompactView: (v: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      notifications: true,
      sound: true,
      compactView: false,
      setNotifications: (notifications) => set({ notifications }),
      setSound: (sound) => set({ sound }),
      setCompactView: (compactView) => set({ compactView }),
    }),
    { name: 'savory-settings' }
  )
);
