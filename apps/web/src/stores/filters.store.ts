/**
 * Zustand store — Filters state (search, status, pagination)
 * CA-1.5.5
 *
 * ⚠️ Jamais de données API dans Zustand — UI state uniquement
 */
import { create } from 'zustand';

interface FiltersState {
    /* Search */
    search: string;
    setSearch: (search: string) => void;

    /* Status filter */
    status: string | null;
    setStatus: (status: string | null) => void;

    /* Pagination */
    page: number;
    pageSize: number;
    setPage: (page: number) => void;
    setPageSize: (pageSize: number) => void;

    /* Sort */
    sortBy: string | null;
    sortOrder: 'asc' | 'desc';
    setSort: (by: string | null, order?: 'asc' | 'desc') => void;

    /* Reset */
    resetFilters: () => void;
}

const DEFAULT_PAGE_SIZE = 20;

export const useFiltersStore = create<FiltersState>((set) => ({
    /* Search */
    search: '',
    setSearch: (search) => set({ search, page: 1 }),

    /* Status */
    status: null,
    setStatus: (status) => set({ status, page: 1 }),

    /* Pagination */
    page: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    setPage: (page) => set({ page }),
    setPageSize: (pageSize) => set({ pageSize, page: 1 }),

    /* Sort */
    sortBy: null,
    sortOrder: 'asc',
    setSort: (by, order = 'asc') => set({ sortBy: by, sortOrder: order }),

    /* Reset */
    resetFilters: () =>
        set({
            search: '',
            status: null,
            page: 1,
            pageSize: DEFAULT_PAGE_SIZE,
            sortBy: null,
            sortOrder: 'asc',
        }),
}));
