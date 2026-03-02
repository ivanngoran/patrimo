/**
 * Zustand store — UI state (modals, sidebar)
 * CA-1.5.5
 *
 * ⚠️ Jamais de données API dans Zustand — UI state uniquement
 */
import { create } from 'zustand';

interface UiState {
    /* Sidebar */
    sidebarOpen: boolean;
    sidebarCollapsed: boolean;
    toggleSidebar: () => void;
    setSidebarOpen: (open: boolean) => void;
    setSidebarCollapsed: (collapsed: boolean) => void;

    /* Modals */
    activeModal: string | null;
    modalData: unknown;
    openModal: (id: string, data?: unknown) => void;
    closeModal: () => void;
}

export const useUiStore = create<UiState>((set) => ({
    /* Sidebar */
    sidebarOpen: true,
    sidebarCollapsed: false,
    toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
    setSidebarOpen: (open) => set({ sidebarOpen: open }),
    setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),

    /* Modals */
    activeModal: null,
    modalData: null,
    openModal: (id, data) => set({ activeModal: id, modalData: data ?? null }),
    closeModal: () => set({ activeModal: null, modalData: null }),
}));
