import { useEchelonStore } from "../../../hooks/useEchelonStore";

interface props {

}

export function EchelonSettingChanger(p: props) {
  const {setMode, intToSymbol} = useEchelonStore()

  return (
    <select
      defaultValue={intToSymbol[11]}
      className="editor-element !w-24"
      onChange={(e) => { e.target.value === "ΔΔ" ? setMode("Delta") : setMode("NATO")}}
      >
      <option value="ΔΔ">ΔΔ</option>
      <option value="XXXXX">XXXXX</option>
    </select>
  );
}