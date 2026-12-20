import { simpleHover, useHoverStore } from "../../hooks/useHoverStore"

interface Props {
  children: React.ReactNode
  hover: simpleHover
}

export default function SimpleHoverable(p: Props) {
  const { callSimpleI, callOff } = useHoverStore()

  return (
    <div
      onMouseEnter={() => callSimpleI(p.hover)}
      onMouseLeave={() => callOff()}
    >
      {p.children}
    </div>
  )
}