import { useShortcutStore } from "../../../hooks/shortcutStore";
import { usePhaseStore } from "../../../hooks/usePhaseStore";
import { useTaskForceIndicatorEditorStore } from "../../../hooks/useTaskForceIndicatorEditorStore";
import { processSignature, SelectionSignature } from "../../../hooks/useUnitInteractionsStore";
import { useUnitStore } from "../../../hooks/useUnitStore";
import { Unit } from "../../../logic/Units/logic";
import SimpleHoverable from "../../BehaviouralElements/SimpleHoverable";

interface props {
  unitSignature: SelectionSignature
  unit: Unit
}

export function TaskForceEditorButton(p : props) {
  const { Open } = useTaskForceIndicatorEditorStore()
  const { shift, ctrl } = useShortcutStore()
  const { unitMap, setUnitMap, trueRootId } = useUnitStore()
  const { allPhases, currentPhase } = usePhaseStore()

  const handleClick = () => {
    if (shift || ctrl) {
      const unitId = processSignature(p.unitSignature, unitMap, trueRootId, currentPhase)
      if (!unitId)
        return
      
      const aaa: Record<number, boolean> = {}
      allPhases.forEach((_, i) => aaa[i] = shift)

      setUnitMap({...unitMap, [unitId]: {...p.unit, phase2TFSymbol: aaa}})

      return
    }
    Open(p.unitSignature)
  }

  return (
    <SimpleHoverable
      hover={{
        header: "Opens menu that allows to enable/disable Task Force symbol depending on phase.",
        desc: "Shift+Click to enable TF symbol always, Ctrl+Click to disable TF symbol always"
      }}
    >
      <button
        className="btn-emoji"
        onClick={handleClick}
      >
        TF
      </button>
    </SimpleHoverable>
  )
}