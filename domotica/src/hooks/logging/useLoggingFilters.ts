import { create } from 'zustand';

export type LoggingFilters = {
    search?: string;
    controlId?: number | null;
    controlType?: string | null;
    from?: string | null;
    to?: string | null;
    set: (updater: Partial<LoggingFilters>) => void;
    reset: () => void;
};

export const useLoggingFilters = create<LoggingFilters>((set) => ({
    search: undefined,
    controlId: null,
    controlType: null,
    from: null,
    to: null,
    set: (updater) => set((state) => ({ ...state, ...updater })),
    reset: () => set({ search: undefined, controlId: null, controlType: null, from: null, to: null }),
}));
