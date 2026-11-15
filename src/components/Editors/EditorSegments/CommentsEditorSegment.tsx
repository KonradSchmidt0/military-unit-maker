import { IsStaffTextCoordEqual, Path2StaffTextCoord, StaffTextCoord, useStaffTextStore } from "../../../hooks/useStaffTextStore";
import { processSelect, useUnitInteractionStore } from "../../../hooks/useUnitInteractionsStore";
import { useUnitStore } from "../../../hooks/useUnitStore";
import { CommentsFromParentEditorSegment } from "./CommentsFromParentEditorSegment";
import { LabledInput } from "../EditorElements/TextInputs/LabledInput";
import { LargeTextInput } from "../EditorElements/TextInputs/LargeTextInput";
import { usePhaseStore } from "../../../hooks/usePhaseStore";

interface CommentsEditorSegmentProps {
  
}

export function CommentsEditorSegment(p: CommentsEditorSegmentProps) {
  const { staffComments, setStaffComment, removeStaffComment } = useStaffTextStore(s => s)
  const { staffNames, setStaffName, removeStaffName } = useStaffTextStore(s => s)
  const { unitMap, trueRootId, setInnerTexts } = useUnitStore(s => s)
  const selectSignature = useUnitInteractionStore(s => s.selectSignature)
  const { currentPhase: phase } = usePhaseStore()

  const unitId = processSelect(selectSignature, unitMap, trueRootId, phase) as string
  const unit = unitMap[unitId]

  const stCoord = Array.isArray(selectSignature) ? Path2StaffTextCoord(selectSignature, trueRootId, unitMap, phase) : undefined
  
  function handleStaffComment(coord: StaffTextCoord, comment: string) {
    if (comment === "") {
      removeStaffComment(coord)
      return
    }
    setStaffComment(coord, comment)
  }

  function handleStaffName(coord: StaffTextCoord, name: string) {
    if (name === "") {
      removeStaffName(coord)
      return
    }
    setStaffName(coord, name)
  }

  function handleInnerTexts(unitId: string, shortName: string | undefined, desc: string | undefined) {
    setInnerTexts(unitId, shortName, desc)
  }

  const StaffTextsSegment = () => {
    if (!stCoord) 
      return null

    return (<>
      <LabledInput
        label="SN:"
        id="StaffNameInputId"
        value={staffNames.find(e => IsStaffTextCoordEqual(e.coord, stCoord))?.comment ?? ""}
        onChange={(e) => handleStaffName(stCoord, e.target.value)}
        hover="Staff Name, meaning the name given to this instance of the unit"
      />
      <LargeTextInput
        label="SC:"
        id="StaffCommentInputId"
        value={staffComments.find(e => IsStaffTextCoordEqual(e.coord, stCoord))?.comment ?? ""}
        onChange={(e) => handleStaffComment(stCoord, e.target.value)}
        hover="Staff Comment, meaning the description given to this instance of the unit"
      />
  </>)
  }
  

  return <div className="editor-segment-flex">
    <div className="editor-segment-row">
      <h2 className="font-bold text-lg">Comments</h2>
    </div>
    <LabledInput
      label="Name:"
      id="LowerNameInputId"
      value={unit.name}
      onChange={(e) => handleInnerTexts(unitId, e.target.value, undefined)}
      hover="Name given to this type of unit"
    />
    <LargeTextInput
      label="Desc.:"
      id={"descInputId"}
      value={unit.desc ?? ""}
      onChange={(e) => handleInnerTexts(unitId, undefined, e.target.value)}
      hover="Description given to this type of unit"
    />
    <CommentsFromParentEditorSegment></CommentsFromParentEditorSegment>
    {StaffTextsSegment()}
  </div>
}