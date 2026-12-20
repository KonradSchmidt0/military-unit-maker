import Color from "color";
import { RecoloredImage } from "../RecoloredPicture";
import { useEchelonStore } from "../../hooks/useEchelonStore";
import { DesignationPack } from "../../logic/Designations/designationPack";
import { UnitStackShadow } from "./UnitStackShadow";
import { UnitDisplayTexts } from "./UnitDisplayTexts";
import { useUnitStore } from "../../hooks/useUnitStore";
import { usePhaseStore } from "../../hooks/usePhaseStore";

interface UnitDisplayProps {
  unitId: string;
  color: `#${string}`
  style?: {}
  className?: string
  onClick?: (e: any) => void
  designationPack?: DesignationPack
  stack?: number
  showLeftText?: boolean
  showRightText?: boolean
  overrideDisplayTextSetting?: boolean
}

export function UnitDisplay({ unitId, color, style, className, onClick, showLeftText = true, showRightText = true, designationPack: dp, stack, overrideDisplayTextSetting = false }: UnitDisplayProps) {
  const unitMap = useUnitStore(s => s.unitMap)
  const { currentPhase } = usePhaseStore()
  const unit = unitMap[unitId]

  const { intToIconPathEndings: echelonPathEnd, intToTaskForceIconPathEndings: tfPathEnd } = useEchelonStore()
  
  if (!unit) {
    console.error(`No unit with id = ` + unitId)
    return <>{`No unit with id = ` + unitId}</>
  }
  
  const echelonIcon = echelonPathEnd[unit.echelonLevel]
  const tfIcon = unit.phase2TFSymbol[currentPhase] ? tfPathEnd[unit.echelonLevel] : undefined

  const echelonElements = <> 
    {echelonIcon ? 
      <img src={process.env.PUBLIC_URL + "/icons/" + echelonIcon} className="absolute bottom-0 dark:invert"
      alt="" key="Echelon"
      /> : 
    null}
    {tfIcon ? 
      <img src={process.env.PUBLIC_URL + "/icons/" + tfIcon} className="absolute bottom-0 dark:invert"
      alt="" key="Task-Force symbol"
      /> : 
    null}
  </>

  return (
    <div className="relative text-unit">
      {/* Unit block */}
      <div
        className={"relative w-14 aspect-[243/166] cursor-pointer transition-shadow " + className}
        onClick={onClick}
        style={{...style}}
      >
        {/* Problem: Since we use svgs as border the bg 'clips' on the edges */}
        {/* Solution: Seperate it and make it very slightly inset */}
        <div className="absolute inset-[1px]" style={{backgroundColor: color}}/>
        {unit.layers.map((src, index) => (
          makeLayer(index, src, color as `#${string}`)
        ))}
        {echelonElements}

        <UnitDisplayTexts name={unit.name} desc={unit.desc} designationPack={dp} rightOffset={(stack ?? 1) - 1 } 
        showLeft={showLeftText} showRight={showRightText} overrideDisplayTextSetting={overrideDisplayTextSetting}/>

        <img src={process.env.PUBLIC_URL + "/icons/b-frame.svg"} className="absolute bottom-0 z-[5]" alt="unit icon frame"/>
        {stack && stack > 1 && <UnitStackShadow stack={stack - 1} color={color} style={style ?? {}}/>}
      </div>
    </div>
  );
}

const makeLayer = (index: number, src: string, c: string) => { 
  const cn ="absolute bottom-0 w-full h-full"

  const ext = src.toLowerCase()
  if (!ext.endsWith(".gif") && !ext.endsWith(".svg")) {
    return <RecoloredImage src={src} color={c as `#${string}`} key={index + "treenode-layer-recolored-image"} className={cn}/>
  }

  const hsv = Color(c).hsv()

  const [hr, s, b] = [hsv.hue(), hsv.saturationv(), hsv.l() * 2]

  // For now good enough
  const style = {
    filter: `hue-rotate(${hr}deg) saturate(${s}%) brightness(${b}%)`
  }

  return <img
    key={index + "layer"}
    src={src}
    alt=""
    className={cn}
    style={style}
  />
}