import { memo, useEffect, useRef } from 'react'
import { landscape, portal, cottage } from './art'
import { width, height, type Look } from './data'

export const Terrain = memo(function Terrain({ world }: { world: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => landscape(ref.current!, world), [world])
  return <canvas className="terrain" ref={ref} aria-hidden width={width} height={height} />
})
export const Gate = memo(function Gate({ world }: { world: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => portal(ref.current!, world), [world])
  return <canvas ref={ref} aria-hidden width={72} height={72} />
})
export const Cottage = memo(function Cottage({ house, tint, yard }: Look) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => cottage(ref.current!, { house, tint, yard }), [house, tint, yard])
  return <canvas ref={ref} aria-hidden width={120} height={100} />
})
