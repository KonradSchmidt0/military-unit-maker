import { create } from "zustand";
import { persist } from "zustand/middleware"

interface EchelonStore {
  intToSymbol: string[];
  intToIconPathEndings: (string | undefined)[];
  intToTaskForceIconPathEndings: (string | undefined)[];
  mode: "NATO" | "Delta";

  setMode: (mode: "NATO" | "Delta") => void;
}

  
const natoSymbols: (string)[] = [
  "", // For when user wants to have something lower then team
  "ø",            
  "o",            // Squad
  "oo",           // Section
  "ooo",          // Platoon
  "I",            // Company
  "II",            // Battalion
  "III",         
  "X",         
  "XX",       
  "XXX",
  "XXXX", // Army
  "XXXXX", // Army Group / Front
  "XXXXXX", // Combatant Command / Front Group
  "++",
  "oooo",
  "", // For when user wants to have unspecify
];

const natoIcons: (string | undefined)[] = [
  undefined,
  "e-e.svg",
  "e-o.svg",
  "e-oo.svg",
  "e-ooo.svg",
  "e-I.svg",
  "e-II.svg",
  "e-III.svg",
  "e-X.svg",
  "e-XX.svg",
  "e-XXX.svg",
  "e-XXXX.svg",
  "e-XXXXX.svg",
  "e-XXXXXX.svg",
  "e-++.svg",
  "e-oooo.svg",
  undefined
]

const natoTF: (string | undefined)[] = [
  undefined,
  "f-tf-size-0.svg",
  "f-tf-size-0.svg",
  "f-tf-size-1.svg",
  "f-tf-size-2.svg",
  "f-tf-size-0.svg",
  "f-tf-size-0.svg",
  "f-tf-size-0.svg",
  "f-tf-size-0.svg",
  "f-tf-size-1.svg",
  "f-tf-size-2.svg",
  "f-tf-size-3.svg",
  undefined,            // Army group
  undefined,
  "f-tf-size-2.svg",
  "f-tf-size-3.svg",
  undefined
]

const deltaSymbols: (string)[] = [
  "", // For when user wants to have something lower then team
  "ø",            
  "o",            // Squad
  "oo",           // Section
  "ooo",          // Platoon
  "I",            // Company
  "II",            // Battalion
  "III",         
  "X",         
  "XX",       
  "XXX",
  "Δ", // Army
  "ΔΔ", // Army Group / Front
  "ΔΔΔ", // Combatant Command / Front Group
  "++",
  "oooo",
  "", // For when user wants to have unspecify
];

const deltaIcons: (string | undefined)[] = [
  undefined,
  "e-e.svg",
  "e-o.svg",
  "e-oo.svg",
  "e-ooo.svg",
  "e-I.svg",
  "e-II.svg",
  "e-III.svg",
  "e-X.svg",
  "e-XX.svg",
  "e-XXX.svg",
  "e-D.svg",
  "e-DD.svg",
  "e-DDD.svg",
  "e-++.svg",
  "e-oooo.svg",
  undefined
]

const deltaTF: (string | undefined)[] = [
  undefined,
  "f-tf-size-0.svg",
  "f-tf-size-0.svg",
  "f-tf-size-1.svg",
  "f-tf-size-2.svg",
  "f-tf-size-0.svg",
  "f-tf-size-0.svg",
  "f-tf-size-0.svg",
  "f-tf-size-0.svg",
  "f-tf-size-1.svg",
  "f-tf-size-2.svg",
  "f-tf-size-0.svg",
  "f-tf-size-1.svg",
  "f-tf-size-3.svg",
  "f-tf-size-2.svg",
  "f-tf-size-3.svg",
  undefined
]

export const useEchelonStore = create<EchelonStore>()( 
  persist( 
    (set) => ({
      intToSymbol: natoSymbols,
      intToIconPathEndings: natoIcons,
      intToTaskForceIconPathEndings: natoTF,
      mode: "NATO",

      setMode(mode) {
        if (mode === "Delta") {
          set({
            intToSymbol: deltaSymbols,
            intToIconPathEndings: deltaIcons,
            intToTaskForceIconPathEndings: deltaTF,
            mode: "Delta",
          })
        } else {
          set({
            intToSymbol: natoSymbols,
            intToIconPathEndings: natoIcons,
            intToTaskForceIconPathEndings: natoTF,
            mode: "NATO",
          })
        }
      },
    }),
    { name: "echelon-option-store" }
  ) 
);