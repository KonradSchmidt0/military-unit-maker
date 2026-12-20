import { useShortcutStore } from "../../hooks/shortcutStore";
import { usePhaseStore } from "../../hooks/usePhaseStore";
import { useTaskForceIndicatorEditorStore } from "../../hooks/useTaskForceIndicatorEditorStore";
import { processSignature } from "../../hooks/useUnitInteractionsStore";
import { useUnitStore } from "../../hooks/useUnitStore";

export function TaskForceIndicatorEditor() {
  const { unitSignature, Close } = useTaskForceIndicatorEditorStore()
  const { allPhases, currentPhase, setCurrentPhase } = usePhaseStore()
  const { shift } = useShortcutStore()
  const { unitMap, setUnitMap, trueRootId } = useUnitStore()
  
  if (!unitSignature)
    return null

  const unitId = processSignature(unitSignature, unitMap, trueRootId, currentPhase)
  if (!unitId)
    return null

  const unit = unitMap[unitId]
  if (!unit)
    return null

  const HandleClick = (phase: number) => {
    if (shift) {
      setCurrentPhase(phase)
      return
    }

    const newPhase2TFSymbol = unit.phase2TFSymbol
    
    newPhase2TFSymbol[phase] = newPhase2TFSymbol[phase] === undefined ? 
      true : 
      !newPhase2TFSymbol[phase]

    setUnitMap( {...unitMap, [unitId]: {...unit, phase2TFSymbol: newPhase2TFSymbol}} )
  }

  const Table = (
    <div className="dark:bg-bg bg-primary">
      <table>
        <tbody>
          {allPhases.map((phase, i) => 
            <td className="ace-tb px-1 py-1 text-center">
              <button 
                className="btn-emoji !px-2 !py-1"
                onClick={() => HandleClick(i)}
              >
                {currentPhase === i ? "👑" : ""}{phase.name} {unit.phase2TFSymbol[i] ? "✅" : "❌"}
              </button>
            </td>
          )}
        </tbody>
      </table>
    </div>
  )


  return (
    <div className="fixed inset-0 z-40 bg-black bg-opacity-50 flex items-center justify-center">
      <div className="dark:bg-bg bg-primary w-fit max-w-[60vw] max-h-[80vh] rounded-xl shadow-lg p-6 relative overflow-y-auto">
        <button
          className="absolute top-4 right-4 btn-emoji"
          onClick={() => Close()}
        >
          ❌
        </button>

        <div className="flex flex-col w-full gap-1">
          <h2 className="text-2xl font-bold mb-4">Task Force Indicator Editor</h2>
          <h1 className="text-sm">
            Select durring which phase this unit should have TF Indicator (the funny table above and around echelon symbol)<br/>
            👑 Indicates which phase is currently selected, ✅/❌ whether indicator will be displayed durring said phase
          </h1>
        <div/>
        </div>
        <div className="text-sm">
          {Table}
        </div>
          
      </div>
    </div>
  );
}