// src/stores/uiStore.ts
// Zustand store for UI state (theme, filters, modals, etc.)

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UIStore {
  // Theme
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  
  // Filters
  categoryFilter: string;
  setCategoryFilter: (category: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  stockFilter: 'all' | 'low' | 'high';
  setStockFilter: (filter: 'all' | 'low' | 'high') => void;
  
  // Modals
  isCreateModalOpen: boolean;
  openCreateModal: () => void;
  closeCreateModal: () => void;
  
  isEditModalOpen: boolean;
  editingProductId: string | null;
  openEditModal: (productId: string) => void;
  closeEditModal: () => void;
  
  // View mode
  viewMode: 'grid' | 'list';
  setViewMode: (mode: 'grid' | 'list') => void;
  
  // Sidebar
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  
  // Clear all filters
  clearFilters: () => void;
}

// Create store with persistence (theme will be saved to localStorage)
export const useUIStore = create<UIStore>()(
  persist(
    (set) => ({
      // Theme
      theme: 'light',
      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
      
      // Filters
      categoryFilter: 'all',
      setCategoryFilter: (categoryFilter) => set({ categoryFilter }),
      searchQuery: '',
      setSearchQuery: (searchQuery) => set({ searchQuery }),
      stockFilter: 'all',
      setStockFilter: (stockFilter) => set({ stockFilter }),
      
      // Modals
      isCreateModalOpen: false,
      openCreateModal: () => set({ isCreateModalOpen: true }),
      closeCreateModal: () => set({ isCreateModalOpen: false }),
      
      isEditModalOpen: false,
      editingProductId: null,
      openEditModal: (productId) =>
        set({ isEditModalOpen: true, editingProductId: productId }),
      closeEditModal: () =>
        set({ isEditModalOpen: false, editingProductId: null }),
      
      // View mode
      viewMode: 'grid',
      setViewMode: (viewMode) => set({ viewMode }),
      
      // Sidebar
      isSidebarOpen: false,
      toggleSidebar: () =>
        set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
      
      // Clear filters
      clearFilters: () =>
        set({
          categoryFilter: 'all',
          searchQuery: '',
          stockFilter: 'all',
        }),
    }),
    {
      name: 'ui-storage', // localStorage key
      partialize: (state) => ({ theme: state.theme }), // Only persist theme
    }
  )
);