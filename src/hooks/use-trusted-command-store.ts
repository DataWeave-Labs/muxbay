import { create } from 'zustand';
import type { IPendingCommandApproval } from '@/lib/trusted-commands-store';

interface ITrustedCommandState {
  pending: IPendingCommandApproval[];
  setPending: (items: IPendingCommandApproval[]) => void;
  addPending: (item: IPendingCommandApproval) => void;
  removePending: (key: string) => void;
}

const useTrustedCommandStore = create<ITrustedCommandState>((set) => ({
  pending: [],

  setPending: (items) => {
    set({ pending: items });
  },

  addPending: (item) => {
    set((state) => {
      const idx = state.pending.findIndex((p) => p.key === item.key);
      if (idx === -1) {
        return { pending: [...state.pending, item] };
      }
      const next = [...state.pending];
      next[idx] = item;
      return { pending: next };
    });
  },

  removePending: (key) => {
    set((state) => {
      const next = state.pending.filter((p) => p.key !== key);
      if (next.length === state.pending.length) return state;
      return { pending: next };
    });
  },
}));

export default useTrustedCommandStore;
