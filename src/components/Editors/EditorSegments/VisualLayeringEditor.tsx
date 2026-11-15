import { useColorPalletStore } from "../../../hooks/useColorPalletStore";
import { useHoverStore } from "../../../hooks/useHoverStore";
import { useIconsStore } from "../../../hooks/useIcons";
import { usePhaseStore } from "../../../hooks/usePhaseStore";
import { processSelect, useUnitInteractionStore } from "../../../hooks/useUnitInteractionsStore";
import { useUnitStore } from "../../../hooks/useUnitStore";
import { GetTrueColor } from "../../../logic/Units/unitColorManaging";
import { UnitDisplay } from "../../UnitDisplaying/UnitDisplay";

export function VisualLayeringEditor() {
  const unitMap = useUnitStore(s => s.unitMap)
  const trueRootId = useUnitStore(s => s.trueRootId)
  const unitSignature = useUnitInteractionStore(s => s.selectSignature)
  const updateUnit = useUnitStore((s) => s.updateUnit);
  const { callSimpleI, callOff } = useHoverStore(s => s)
  const { colorMap } = useColorPalletStore()
  const { currentPhase: phase } = usePhaseStore()
  
  const unitId = processSelect(unitSignature, unitMap, trueRootId, phase) as string
  const unit = unitMap[unitId];
  
  const setDropdown_onChosen = useIconsStore(s => s.callDropDown)

  if (!unitSignature) {
    return null
  }

  const updateLayers = (newLayers: string[]) => {
    updateUnit(unitId, { ...unit, layers: newLayers });
  };

  const updateLayer = (index: number, newFilename: string) => {
    const newLayers = [...unit.layers];
    newLayers[index] = `${process.env.PUBLIC_URL}/icons/${newFilename}`;
    updateLayers(newLayers);
  };

  const addLayer = (newIconFile: string) => {
    const newLayers = [...unit.layers, `${process.env.PUBLIC_URL}/icons/${newIconFile}`];
    updateLayers(newLayers);
  };

  const removeLayer = (index: number) => {
    const newLayers = unit.layers.filter((_, i) => i !== index);
    updateLayers(newLayers);
  };


  const handleClickOnDisp = (e: any) => {
    if (unit.layers.length === 0)
      setDropdown_onChosen((n:string) => addLayer(n), {top: e.clientY + 10, left: e.clientX})
    else  
      setDropdown_onChosen((n:string) => updateLayer(0, n), {top: e.clientY + 10, left: e.clientX})
  }


  return (<>
    <div className="editor-segment-flex min-h-40 ">
      <div className="editor-segment-row">
        <h2 className="font-bold text-lg">Visual Layers</h2>
        <button onClick={(e) => setDropdown_onChosen((n:string) => addLayer(n), {top: e.clientY + 10, left: e.clientX})} className="btn-emoji !pr-2.5" onMouseEnter={() => { callSimpleI("Adds new visual layer") }} onMouseLeave={callOff}>➕🗃️</button>
      </div>
      <div className="flex flex-row gap-2 mb-2 mt-3 relative">
        <UnitDisplay 
          unitId={unitId} 
          color={GetTrueColor(unitSignature, trueRootId, unitMap, colorMap, phase)}
          className="!w-28 translate-y-4"
          onClick={handleClickOnDisp}
          showLeftText={false} showRightText={false}
        />
        <div className="flex flex-col items-center gap-2 mb-2 pt-4">
          {unit.layers.map((layerSrc, index) => (
            <div key={index} className="editor-segment-row">
              <img src={layerSrc} className="editor-element !p-0 !bg-defaultUnitIcon w-14 aspect-[243/166]"
                  onClick={(e) => setDropdown_onChosen((n: string) => updateLayer(index, n), {top: e.clientY + 10, left: e.clientX})}
                  alt={"Visual layer with file name of: " + layerSrc}
                  onMouseEnter={() => {callSimpleI("Changes this layer to other icon")}}
                  onMouseLeave={callOff}
              ></img>
              <button onClick={() => removeLayer(index)} onMouseEnter={() => callSimpleI("Removes this layer")} onMouseLeave={callOff} className="btn-emoji !p-0">❌</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  </>);
}

