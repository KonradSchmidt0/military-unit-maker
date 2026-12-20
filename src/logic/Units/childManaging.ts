import { UnitMap } from "../../hooks/useUnitStore";
import { ChildEntry, EquipmentType, GetChildEntry, GetChildren, OrgUnit, Unit } from "./logic";

export function setChildEntry(
  parent: OrgUnit,
  childId: string,
  func: (entry: ChildEntry | undefined) => ChildEntry
): OrgUnit { 
  return setChildEntry_verSplit(parent, childId, func, () => func(undefined))
}

export function setChildEntry_verSplit(
  parent: OrgUnit,
  childId: string,
  funcForFound: (entry: ChildEntry) => ChildEntry,
  funcForUndef: () => ChildEntry | undefined,
): OrgUnit {
  const curEntry = GetChildEntry(parent, 0, childId)

  if (curEntry) {
    return {
      ...parent,
      children: parent.children.map((e) =>
        e.id === childId ? funcForFound(e) : e
      ),
    }
  }

  const newEntry = funcForUndef()
  if (!newEntry) return parent

  return { ...parent, children: [...parent.children, newEntry] }
}

export function setChildCount(
  parent: OrgUnit,
  childId: string,
  newCount: number
): OrgUnit {
  return setChildEntry_verSplit(parent, childId, 
    (e) => ({...e, count: Math.max(newCount, 0)}),
    () => {
      console.warn(`Warning! Trying to setCount to entry that doesn't exist!`)
      console.log(childId)
      console.log(parent)
      return undefined
    }
  )
}

export function setChildEntryId(
  parent: OrgUnit,
  oldId: string,
  newId: string
): OrgUnit {
  return setChildEntry_verSplit(parent, oldId, 
    (e) => ({...e, id: newId}),
    () => {
      console.warn(`Warning! Trying to setId to entry that doesn't exist!`)
      console.log(oldId)
      console.log(parent)
      return undefined
    },
  )
}

export function addChild(
  parent: OrgUnit,
  childId: string,
  count: number = 1
): OrgUnit {
  return setChildEntry_verSplit(parent, childId, 
    (e) => (
      {...e, count: Math.max(e.count + count, 0)})
    ,
    () => (
      {id: childId, count: count, insideIndexs2ComplexNames: [], entryUuid: crypto.randomUUID()})
    ,
  )
}

export function subtractChild(
  parent: OrgUnit,
  childId: string,
  count: number = 1
): OrgUnit {
  return addChild(parent, childId, -count)
}

export function removeChildEntry(
  parent: OrgUnit,
  childId: string,
): OrgUnit {
  return {...parent, children: parent.children.filter((e) => e.id !== childId)}
}

export function moveChild(
  parent: OrgUnit,
  childId: string,
  destination: "top" | "bottom"
): OrgUnit {
  const childEntry = parent.children.find((e) => (e.id === childId))
  if (!childEntry) {
    return parent
  }

  const childrenMinusTheChild = parent.children.filter((e) => e.id !== childId)
  const newChildren = destination === "bottom" ?
    childrenMinusTheChild.concat(childEntry) :
    [childEntry].concat(childrenMinusTheChild)
    
  return {...parent, children: newChildren}
}

export function removeEquipmentTypeRecursively_returnUnitMapOverride(
  rootUnitFromWhichChildrenRemove: Unit,
  rootUnitFromWhichChildrenRemoveId: string,
  equipmentTypeToRemove: EquipmentType,
  unitMap: UnitMap,
  phase: number
): UnitMap {
  function recurFunc(recurUnit: Unit, id: string) {
    if (recurUnit.type === "raw") {
      const newEquipmentList = { ...recurUnit.equipment };
      delete newEquipmentList[equipmentTypeToRemove];
      return { [id]: {...recurUnit, equipment: newEquipmentList } };
    }
  
    // If it's an OrgUnit, recursively process its children
    let o: UnitMap = {};
    const childEntries = GetChildren(recurUnit, phase)
  
    for (const {id: childId} of childEntries) {
      const childUnit = unitMap[childId]
      const updatedChildEntry = recurFunc(childUnit, childId)
      o = {...o, ...updatedChildEntry}
    }
  
    return o
  }

  return recurFunc(rootUnitFromWhichChildrenRemove, rootUnitFromWhichChildrenRemoveId)
}
