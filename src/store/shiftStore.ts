import { create } from 'zustand';
import { Shift } from '../types';
import { posApi } from '../api/pos';

interface ShiftState {
  currentShift: Shift | null;
  isLoading: boolean;
  checkShift: () => Promise<void>;
  openShift: (openingFloat: number) => Promise<boolean>;
  closeShift: (countedCash: number) => Promise<boolean>;
}

export const useShiftStore = create<ShiftState>((set) => ({
  currentShift: null,
  isLoading: false,

  checkShift: async () => {
    set({ isLoading: true });
    try {
      const shift = await posApi.getCurrentShift();
      set({ currentShift: shift, isLoading: false });
    } catch {
      set({ currentShift: null, isLoading: false });
    }
  },

  openShift: async (openingFloat: number) => {
    set({ isLoading: true });
    try {
      await posApi.openShift(openingFloat);
      set({
        currentShift: { openingFloat, status: 'OPEN', openedAt: new Date().toISOString() },
        isLoading: false,
      });
      return true;
    } catch {
      set({ isLoading: false });
      return false;
    }
  },

  closeShift: async (countedCash: number) => {
    set({ isLoading: true });
    try {
      await posApi.closeShift(countedCash);
      set({ currentShift: null, isLoading: false });
      return true;
    } catch {
      set({ isLoading: false });
      return false;
    }
  },
}));
