import { useRef, useEffect, type ReactNode } from 'react'
import { X, ChevronLeft, Coins } from 'lucide-react'
import { change, close, go, current, useTown } from './store'
import { remaining, mmss } from './domain'
import Pixel from './Pixel'
import { t } from './words'
export function Panel({
  title,
  children,
  wide = false,
  icon,
  back,
  extra,
  onExit,
}: {
  title: string
  children: ReactNode
  wide?: boolean
  icon?: string
  back?: string
  extra?: ReactNode
  onExit?: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null),
    { d, message, screen } = useTown()
  useEffect(() => {
    const box = ref.current!
    box.showModal()
    box.focus()
    return () => box.close()
  }, [])
  const exit = onExit || (() => (screen === 'finished' ? dismiss() : go('world')))
  function dismiss() {
    change((v) => {
      v.notice = null
    })
    go('world')
  }
  return (
    <dialog
      className={'paper panel ' + (wide ? 'wide' : '')}
      ref={ref}
      aria-label={t(title)}
      onCancel={(e) => {
        e.preventDefault()
        exit()
      }}
      onClick={(e) => {
        if (e.target === ref.current) exit()
      }}
    >
      <div className="inside">
        <header className="row">
          <div className="row grow">
            {back && (
              <button aria-label={t('Back')} className="minibtn" onClick={() => go(back)}>
                <ChevronLeft />
              </button>
            )}
            {icon && <Pixel name={icon} size={34} />}
            <h2>{t(title)}</h2>
          </div>
          {extra}
          <button aria-label={t('Close')} className="minibtn close" onClick={exit}>
            <X size={22} strokeWidth={3} />
          </button>
        </header>
        {d.timer && screen !== 'focus' && (
          <button className="ticker row" onClick={() => go('focus')}>
            <Pixel name={d.timer.kind === 'break' ? 'plant' : 'timer'} size={20} />
            {t(d.timer.kind === 'break' ? 'Break' : 'Focus')} ·{' '}
            {mmss(Math.ceil(remaining(d.timer) / 1000))} {!d.timer.end && t('Paused')}
          </button>
        )}
        <div className="content">{children}</div>
        {message && (
          <div role="status" className="toast">
            {message}
          </div>
        )}
      </div>
    </dialog>
  )
}
export const Cash = () => {
  const { d } = useTown()
  return (
    <span className="cash row">
      <Pixel name="coin" size={24} />
      {d.coins}
    </span>
  )
}
export function Bar({
  v,
  max = 100,
  color = 'var(--grass)',
}: {
  v: number
  max?: number
  color?: string
}) {
  return (
    <span
      className="bar"
      role="progressbar"
      aria-label={t('Progress')}
      aria-valuenow={v}
      aria-valuemax={max}
    >
      <i style={{ width: Math.max(0, Math.min(100, (v * 100) / max)) + '%', backgroundColor: color }} />
    </span>
  )
}
export function Tabs({
  options,
  active,
  set,
}: {
  options: string[]
  active: string
  set: (v: any) => void
}) {
  return (
    <div className="tabs">
      {options.map((s) => (
        <button
          key={s}
          className={s === active ? 'selected' : ''}
          aria-pressed={s === active}
          onClick={() => set(s)}
        >
          {t(s)}
        </button>
      ))}
    </div>
  )
}
export function Int({
  value,
  set,
  max = 180,
  min = 1,
  label,
}: {
  value: number
  set: (v: number) => void
  max?: number
  min?: number
  label: string
}) {
  return (
    <label>
      {t(label)}
      <input
        type="number"
        min={min}
        max={max}
        value={value || ''}
        onChange={(e) => set(Math.min(max, Math.max(0, Math.floor(+e.target.value))))}
        onBlur={() => set(Math.min(max, Math.max(min, value)))}
      />
    </label>
  )
}
