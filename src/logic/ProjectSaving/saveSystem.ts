import { ColorMap, defaultColorMap, useColorPalletStore } from "../../hooks/useColorPalletStore";
import { EquipGroup, useEquipGroupingStore } from "../../hooks/useEquipGroupingStore";
import { usePaletStore } from "../../hooks/usePaletStore";
import { Phase, usePhaseStore } from "../../hooks/usePhaseStore";
import { Path2StaffTextCoord, StaffText, useStaffTextStore } from "../../hooks/useStaffTextStore";
import { UnitMap, useUnitStore } from "../../hooks/useUnitStore";
import { getComplexChildListFromEntries } from "../Units/childGetting";
import { ChildEntry, Unit } from "../Units/logic";

// saveSystemVersion can help with future migrations
export const SAVE_SYSTEM_VERSION = 11;

interface SaveFile {
  version: number;
  unitMap: UnitMap;
  unitPalet: string[];
  rootUnitId: string;
  staffComments: StaffText[];
  staffNames: StaffText[];
  equipGroups: EquipGroup[];
  colorMap: ColorMap;
  allPhases: Phase[]
}

export function getSaveFileJson(): string {
  const unitMap = useUnitStore.getState().unitMap;
  const rootUnitId = useUnitStore.getState().trueRootId;
  const unitPalet = usePaletStore.getState().unitPalet;
  const staffComments = useStaffTextStore.getState().staffComments;
  const staffNames = useStaffTextStore.getState().staffNames;
  const equipGroups = useEquipGroupingStore.getState().groups;
  const colorMap = useColorPalletStore.getState().colorMap
  const allPhases = usePhaseStore.getState().allPhases

  const saveData: SaveFile = {
    version: SAVE_SYSTEM_VERSION,
    unitMap,
    unitPalet,
    rootUnitId,
    staffComments,
    staffNames,
    equipGroups,
    colorMap,
    allPhases
  };

  return JSON.stringify(saveData, null, 2);
}

export function saveToFile(filename: string = "MyUnit") {
  const jsonString = getSaveFileJson();
  const blob = new Blob([jsonString], { type: "application/json" });

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename + ".json";
  a.click();
  URL.revokeObjectURL(url);
}


export function loadSaveFile(
  jsonString: string,
) {
  try {
    const json = JSON.parse(jsonString);

    if (typeof json.version !== "number") {
      alert("Invalid save file: Missing version");
      return;
    }

    let unitMap = { ...json.unitMap };
    if (json.version <= 2) {
      unitMap = swapLayerSubstrings(
        unitMap,
        "/icons/",
        `${process.env.PUBLIC_URL}/icons/`
      );
    }

    if (json.version <= 9) {
      unitMap = UnitMapVersionMapping(
        unitMap,
        (oldEntry) => (Pre10UnitConversion(oldEntry))
      )

      unitMap = UnitMapMap(
        unitMap,
        (entry) => ({...entry, echelonLevel: entry.echelonLevel + 1})
      )
    }
    
    const st = HandleStaffTexts(json.staffNames, json.staffComments, json.version, unitMap, json.rootUnitId)

    usePaletStore.setState({unitPalet: json.unitPalet})
    useUnitStore.setState({unitMap: unitMap, trueRootId: json.rootUnitId})
    useStaffTextStore.setState({staffComments: st.staffComments, staffNames: st.staffNames})
    useEquipGroupingStore.setState({groups: json.equipGroups ?? []})
    useColorPalletStore.setState({colorMap: json.colorMap ?? defaultColorMap})
    usePhaseStore.setState({allPhases: json.allPhases ?? [{name: "Organic", uuid: crypto.randomUUID()}]})
  } catch (err) {
    alert("Failed to load file: " + (err as Error).message);
  }
}

export function loadUserSaveFile(
  event: React.ChangeEvent<HTMLInputElement>,
) {
  const file = event.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === "string") {
      loadSaveFile(reader.result);
    }
  };

  reader.readAsText(file);
}


function swapLayerSubstrings(unitMap: UnitMap, a: string, b: string): UnitMap {
  const updatedMap: UnitMap = {};

  for (const [unitId, unit] of Object.entries(unitMap)) {
    const newLayers = unit.layers.map(layer => layer.replaceAll(a, b));

    // Copy the rest of the unit data and overwrite layers
    updatedMap[unitId] = {
      ...unit,
      layers: newLayers,
    };
  }

  return updatedMap;
}

function UnitMapVersionMapping(unitMap: UnitMap, transform: (entry: any) => Unit) {
  const updatedMap: UnitMap = {};

  for (const [unitId, unit] of Object.entries(unitMap)) {
    updatedMap[unitId] = transform(unit)
  }

  return updatedMap;
}

function UnitMapMap(unitMap: UnitMap, transform: (entry: Unit) => Unit) {
  const updatedMap: UnitMap = {};

  for (const [unitId, unit] of Object.entries(unitMap)) {
    updatedMap[unitId] = transform(unit)
  }

  return updatedMap;
}

// TODO: Refactor
function Pre10UnitConversion(oldEntry: any) {
  if (oldEntry.type === "raw")
    return { ...oldEntry, phase2TFSymbol: {} }

  const childrenAsDic: Record<string, number> = oldEntry.children
  const childrenAsDicArray = Object.entries(childrenAsDic).map((value) => ({ id: value[0], count: value[1] }))

  let newChildEntries: ChildEntry[] = childrenAsDicArray.map(entry => {
    return { id: entry.id, count: entry.count, entryUuid: crypto.randomUUID(), insideIndexs2ComplexNames: [] }
  })

  const complexChildList = getComplexChildListFromEntries(newChildEntries, true)
  const stringConv = (s: any) => ( typeof s === "string" ? s : "" )
  function swap<T>(array: T[], search: (entry: T) => boolean, func: (entry: T) => T) {
    return array.map(entry => ( search(entry) ? func(entry) : entry ))
  }
  complexChildList.forEach((complexEntry) => {
    const i = complexEntry.flatIndex

    const cs = oldEntry.flatCallSigns[i]
    const desc = oldEntry.flatDescriptions[i]

    if (!cs && !desc)
      return

    newChildEntries = swap(
      newChildEntries, 
      (entry) => entry.id === complexEntry.childId,
      (entry) => ({ ...entry, 
        insideIndexs2ComplexNames: [
          ...entry.insideIndexs2ComplexNames, 
          { callSign: stringConv(cs), desc: stringConv(desc), index: i - complexEntry.flatIndexOfThisType }
        ]
      })
    )
  })

  return { ...oldEntry, phase2TFSymbol: {}, children: newChildEntries, childrenMods: [] }
}

/// !!! unitMap has to be alredy up to date !!!
function HandleStaffTexts(oldSN: any, oldSC: any, version: number, unitMap: UnitMap, trueRootId: string) {
  function HandleOne(oldTexts: any) {
    if (oldTexts === undefined)
      return []

    if (version > 9)
      return oldTexts as StaffText[]

    const oldPathTexts: {path: number[], comment: string}[] = oldTexts

    const conve = (entry: {path: number[], comment: string}) => ({
      comment: entry.comment,
      coord: Path2StaffTextCoord(entry.path, trueRootId, unitMap, 0)
    })

    return oldPathTexts.map(entry => conve(entry))
  }

  return {staffNames: HandleOne(oldSN), staffComments: HandleOne(oldSC)}
}