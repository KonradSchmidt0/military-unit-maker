import { useGlobalStore } from "../../../hooks/useGlobalStore";
import { useStaffTextStore } from "../../../hooks/useStaffTextStore";
import { useTreeLineStore } from "../../../hooks/useTreeLineStore";
import { useUnitStore } from "../../../hooks/useUnitStore";
import { getRootsDP } from "../../../logic/Designations/designationPack";
import TreeView from "./TreeView";

export function TreeRoot() {
  const { actingRootPath } = useUnitStore()
  const { foldingDepth } = useGlobalStore()
  const { rootRef } = useTreeLineStore();
  const { staffComments, staffNames } =useStaffTextStore()

  const rootDP = getRootsDP(staffNames, staffComments)

  return (
    <div className='pb-2 pt-8 px-40' ref={rootRef}>
      <TreeView path={actingRootPath} leftDisplayDepth={foldingDepth} dp={rootDP}/>
    </div>
  )
}