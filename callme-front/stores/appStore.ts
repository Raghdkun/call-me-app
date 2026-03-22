import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  displayCurrency: string;
  isDarkMode: boolean;
  isMobileNavOpen: boolean;
  isSearchOpen: boolean;
  setDisplayCurrency: (code: string) => void;
  toggleDarkMode: () => void;
  setDarkMode: (dark: boolean) => void;
  toggleMobileNav: () => void;
  closeMobileNav: () => void;
  toggleSearch: () => void;
  closeSearch: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      displayCurrency: 'USD',
      isDarkMode: false,
      isMobileNavOpen: false,
      isSearchOpen: false,

      setDisplayCurrency: (code) => set({ displayCurrency: code }),
      toggleDarkMode: () => set((state) => ({ isDarkMode: !state.isDarkMode })),
      setDarkMode: (dark) => set({ isDarkMode: dark }),
      toggleMobileNav: () => set((state) => ({ isMobileNavOpen: !state.isMobileNavOpen })),
      closeMobileNav: () => set({ isMobileNavOpen: false }),
      toggleSearch: () => set((state) => ({ isSearchOpen: !state.isSearchOpen })),
      closeSearch: () => set({ isSearchOpen: false }),
    }),
    {
      name: 'app-store',
      partialize: (state) => ({
        displayCurrency: state.displayCurrency,
        isDarkMode: state.isDarkMode,
      }),
    }
  )
);
