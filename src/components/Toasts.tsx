import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { Icon } from './Icons'

interface Toast { id: number; text: string; action?: { label: string; onClick: () => void } }
const Ctx = createContext<(t: Omit<Toast, 'id'>) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const push = useCallback((t: Omit<Toast, 'id'>) => {
    const id = Date.now() + Math.random()
    setToasts((all) => [...all.slice(-1), { ...t, id }])
    setTimeout(() => setToasts((all) => all.filter((x) => x.id !== id)), 3500)
  }, [])
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            <Icon.checkOutline />
            <span>{t.text}</span>
            {t.action && <button className="toast-action" onClick={t.action.onClick}>{t.action.label}</button>}
            <button className="toast-x" aria-label="Dismiss" onClick={() => setToasts((all) => all.filter((x) => x.id !== t.id))}><Icon.close /></button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}

export const useToast = () => useContext(Ctx)
