import { create } from "zustand";
import { SelectionSignature } from "./useUnitInteractionsStore";

export interface TaskForceIndicatorEditorStore {
  unitSignature: SelectionSignature | undefined
  Open: (unitSignature: SelectionSignature) => void,
  Close: () => void,
}

export const useTaskForceIndicatorEditorStore = create<TaskForceIndicatorEditorStore>((set) => ({
  unitSignature: undefined,
  Open(unitSignature) {
    set({unitSignature: unitSignature})
  },
  Close() {
    set({unitSignature: undefined})
  },
}))