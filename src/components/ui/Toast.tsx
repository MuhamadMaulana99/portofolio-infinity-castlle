import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CircleAlert, CircleCheck, X } from 'lucide-react'
import { EASE_SHOJI } from '../../utils/motion'

export interface ToastMessage {
  id: number
  type: 'success' | 'error'
  title: string
  message: string
}

interface ToastProps {
  toast: ToastMessage | null
  onDismiss: () => void
}

export function Toast({ toast, onDismiss }: ToastProps) {
  const reduceMotion = useReducedMotion()

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-24 z-[90] flex justify-center px-4"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence>
        {toast ? (
          <motion.div
            key={toast.id}
            role="status"
            initial={reduceMotion ? false : { opacity: 0, y: -16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: reduceMotion ? 0 : 0.42, ease: EASE_SHOJI }}
            className={`pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl border p-4 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.85)] backdrop-blur-xl ${
              toast.type === 'success'
                ? 'border-mint-soft/25 bg-[#101512]/95'
                : 'border-crimson-deep/50 bg-[#190e12]/95'
            }`}
          >
            <span
              className={`mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl ${
                toast.type === 'success'
                  ? 'bg-mint-soft/10 text-mint-soft'
                  : 'bg-crimson-deep/15 text-[#e7918e]'
              }`}
            >
              {toast.type === 'success' ? (
                <CircleCheck size={19} aria-hidden="true" />
              ) : (
                <CircleAlert size={19} aria-hidden="true" />
              )}
            </span>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-cream">{toast.title}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-cream-dim">{toast.message}</p>
            </div>

            <button
              type="button"
              onClick={onDismiss}
              aria-label="Tutup notifikasi"
              className="-mt-1 -mr-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full text-cream/50 transition-colors hover:bg-cream/5 hover:text-cream"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
