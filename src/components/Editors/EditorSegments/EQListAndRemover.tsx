import { processSelect, useUnitInteractionStore } from "../../../hooks/useUnitInteractionsStore";
import { useUnitStore } from "../../../hooks/useUnitStore";
import { removeEquipmentTypeRecursively_returnUnitMapOverride } from "../../../logic/Units/childManaging";
import { EquipGroup, toggleGroup, useEquipGroupingStore } from "../../../hooks/useEquipGroupingStore";
import { useHoverStore } from "../../../hooks/useHoverStore";
import { getGroupedEquipmentTable } from "../../../logic/Items/itemListing";
import { usePhaseStore } from "../../../hooks/usePhaseStore";

export function EQListAndRemover() {
  const { unitMap, trueRootId, setUnitMap } = useUnitStore(s => s)
  const { groups, setGroups } = useEquipGroupingStore(s => s)
  const { callSimpleI, callOff } = useHoverStore(s => s)
  const { currentPhase: phase } = usePhaseStore()
  const { selectSignature } = useUnitInteractionStore()
  
  const selectedId = processSelect(selectSignature, unitMap, trueRootId, phase)
  if (!selectedId) 
    return null
  
  const unit = unitMap[selectedId]
  if (!unit) 
    return null
  
  const equipmentEntries = getGroupedEquipmentTable(selectedId, unitMap, groups, phase)

  const deleteEquipmentTypeFromAllChildren = (eqType: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove all "${eqType}" equipment from this unit and its children?`
    );
    if (!confirmed) return;

    const override = removeEquipmentTypeRecursively_returnUnitMapOverride(
      unit, selectedId, eqType, unitMap, phase);
    setUnitMap({
      ...unitMap,
      ...override,
    });
  };

  const toggleTheGroup = (groupName: string) => setGroups(toggleGroup(groups, groupName))

  const onDoubleClick = (myGroup: EquipGroup | undefined) => {
    if (!myGroup) {
      return
    }
    toggleTheGroup(myGroup.name)
  }

  const onMouseEnter = (itemName: string, myGroup: EquipGroup | undefined, type: "individual" | "group") => {
    if (!myGroup) {
      callSimpleI({header: `Item does not belong to any group!`, desc: "Consider opening the item editor (🗡️)"})
      return
    }
    if (type === "group") {
      callSimpleI({header: `Group: ${myGroup.name}`, desc: "Double click me to unfold me and see my items!"})
      return
    }
    callSimpleI({header: `${myGroup.name}/${itemName}`, desc: "Double click me to fold my item group and simplify the chart!"})
  }

  return (
  <div className="editor-segment-flex">
    <div className="flex justify-between gap-2 text-lg font-bold h-8">Equipment</div>

    {equipmentEntries.map(({name, count, type, group}) => { 
      const style = group ? {color: group.color} : undefined;
      return (
        <div key={name} className="flex items-center gap-2" style={style}>
          <b 
            onDoubleClick={() => onDoubleClick(group)} 
            onMouseEnter={() => onMouseEnter(name, group, type)} onMouseLeave={callOff} 
            className="w-24"
          >
            {name}
          </b>
          <b className="w-24 p-1 h-8">{count}</b>
          {type === "individual" && <button onClick={() => deleteEquipmentTypeFromAllChildren(name)} className="btn-emoji !p-0">❌</button>}
          {type === "group" && <button onClick={() => toggleTheGroup(name)} className="btn-emoji !p-0">↔️</button>}
        </div>
      )
    })}
  </div>
  )
}