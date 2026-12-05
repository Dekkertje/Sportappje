'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { Sync, clearCache, type State } from '@/lib/sync'

type Engine = { setSync: (s: string) => void; unmount: () => void }

export default function LouiMovesApp() {
  const root = useRef<HTMLDivElement>(null)
  const router = useRouter()
  const [phase, setPhase] = useState<'laden' | 'klaar' | 'fout'>('laden')
  const [error, setError] = useState('')

  useEffect(() => {
    let engine: Engine | null = null
    let sync: Sync | null = null
    let cancelled = false
    const sb = supabase()
    const cleanups: (() => void)[] = []

    async function start() {
      const { data } = await sb.auth.getSession()
      const user = data.session?.user
      if (!user) {
        router.replace('/login')
        return
      }
      sync = new Sync(sb, user.id, (s) => engine?.setSync(s))
      const boot = await sync.boot()
      const { mountLoui } = await import('@/lib/engine/louimoves.js')
      if (cancelled || !root.current) return
      setPhase('klaar')
      engine = mountLoui({
        root: root.current,
        initial: boot.state,
        user: { id: user.id, email: user.email },
        onSave: (S: State) => sync?.save(S),
        onSignOut: async () => {
          await sync?.push()
          clearCache(user.id)
          await sb.auth.signOut()
          router.replace('/login')
        },
      }) as Engine
      if (boot.offline) engine.setSync('offline')

      const onHide = () => {
        if (document.visibilityState === 'hidden') sync?.flush()
      }
      const onOnline = () => void sync?.push()
      document.addEventListener('visibilitychange', onHide)
      window.addEventListener('online', onOnline)
      window.addEventListener('pagehide', onHide)
      cleanups.push(() => {
        document.removeEventListener('visibilitychange', onHide)
        window.removeEventListener('online', onOnline)
        window.removeEventListener('pagehide', onHide)
      })

      const { data: sub } = sb.auth.onAuthStateChange((event) => {
        if (event === 'SIGNED_OUT') router.replace('/login')
      })
      cleanups.push(() => sub.subscription.unsubscribe())
    }

    start().catch((e) => {
      console.error(e)
      if (!cancelled) {
        setError(e instanceof Error ? e.message : String(e?.message ?? e))
        setPhase('fout')
      }
    })

    return () => {
      cancelled = true
      sync?.flush()
      sync?.stop()
      engine?.unmount()
      cleanups.forEach((f) => f())
    }
  }, [router])

  return (
    <>
      {phase !== 'klaar' && (
        <div className="boot">
          <div>
            <div className="logo">
              Loui<b>Moves</b>
            </div>
            {phase === 'laden' ? (
              <p style={{ textAlign: 'center' }}>Je trainingen ophalen…</p>
            ) : (
              <div style={{ display: 'grid', gap: 12, maxWidth: 360, textAlign: 'center' }}>
                <p className="login-err">Ophalen lukte niet. {error}</p>
                <button className="primary" onClick={() => location.reload()}>
                  Opnieuw proberen
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      <div id="app" ref={root} />
      <div className="toast" id="toast" role="status" hidden />
      <div className="restbar" id="restbar" role="timer" aria-live="off" hidden>
        <div className="rest-main">
          <span className="rest-k" id="restK">
            Rust
          </span>
          <b id="restT">1:30</b>
          <span className="rest-l" id="restL" />
        </div>
        <div className="rest-acts">
          <button data-a="restAdd">+15s</button>
          <button data-a="restStop" id="restStop">
            Overslaan
          </button>
        </div>
        <i className="rest-bar" id="restBar" />
      </div>
    </>
  )
}
