import { create } from "zustand";
import { UnitMap } from "./useUnitStore";
import { FlatIndex2InsideEntry } from "../logic/Units/childGetting";

export interface StaffTextCoordMinusRoot {
  parentPath: number[], childId: string, childInnerIndex: number
}

export type StaffTextCoord = StaffTextCoordMinusRoot | "Root"

export function IsStaffTextCoordEqual(a: StaffTextCoord, b: StaffTextCoord) {
  if (a === "Root" || b === "Root") {
    return a === b
  }

  return (
    a.parentPath.toString() === b.parentPath.toString() &&
    a.childId === b.childId &&
    a.childInnerIndex === b.childInnerIndex
  )
}

export function Path2StaffTextCoord(path: number[], rootId: string, unitMap: UnitMap, phase: number): StaffTextCoord {
  if (path.length === 0)
    return "Root"

  const parentPath = path.slice(0, -1)
  const childInsideEntry = FlatIndex2InsideEntry(path, rootId, unitMap, phase)
  if (!childInsideEntry) return "Root"

  return { parentPath: parentPath, childId: childInsideEntry.childId, childInnerIndex: childInsideEntry.insideIndex }
}

export interface StaffText {
  coord: StaffTextCoord, comment: string
}

interface StaffTextStore {
  staffComments: StaffText[];
  setStaffComments: (n: StaffText[]) => void
  setStaffComment: (coord: StaffTextCoord, comment: string) => void;
  removeStaffComment: (coord: StaffTextCoord) => void;

  staffNames: StaffText[];
  setStaffNames: (n: StaffText[]) => void;
  setStaffName: (coord: StaffTextCoord, name: string) => void;
  removeStaffName: (coord: StaffTextCoord) => void;
}

export const useStaffTextStore = create<StaffTextStore>((set, get) => ({

  staffComments: [],

  setStaffComments: (n) =>
    set({staffComments: n}),

  setStaffComment: (coord, comment) =>{
    set((state) => ({
      staffComments: [
        ...state.staffComments.filter((entry) => !IsStaffTextCoordEqual(entry.coord, coord)),
        { coord, comment },
      ],
    }))},

  removeStaffComment: (coord) =>
    set((state) => ({
      staffComments: state.staffComments.filter((entry) => !IsStaffTextCoordEqual(entry.coord, coord)),
    })),
    

  staffNames: [],

  setStaffNames: (n) =>
    set({staffNames: n}),

  setStaffName: (coord, comment) =>{
    set((state) => ({
      staffNames: [
        ...state.staffNames.filter((entry) => !IsStaffTextCoordEqual(entry.coord, coord)),
        { coord, comment },
      ],
    }))},

  removeStaffName: (coord) =>
    set((state) => ({
      staffNames: state.staffNames.filter((entry) => !IsStaffTextCoordEqual(entry.coord, coord)),
    })),
}))