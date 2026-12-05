'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

const MSG: Record<string, string> = {
  'Invalid login credentials': 'E-mailadres of wachtwoord klopt niet.',
  'Email not confirmed': 'Bevestig eerst je e-mailadres via de link in je mail.',
  'Signups not allowed for this instance': 'Nieuwe accounts zijn uitgeschakeld. Vraag om een uitnodiging.',
  'User already registered': 'Er bestaat al een account met dit e-mailadres.',
}
const nl = (m: string) => MSG[m] ?? m

export default function LoginForm() {
  const router = useRouter()
  const [mode, setMode] = useState<'in' | 'nieuw'>('in')
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [ok, setOk] = useState('')

  useEffect(() => {
    supabase()
      .auth.getSession()
      .then(({ data }) => {
        if (data.session) router.replace('/')
      })
  }, [router])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setErr('')
    setOk('')
    setBusy(true)
    const sb = supabase()
    try {
      if (mode === 'in') {
        const { error } = await sb.auth.signInWithPassword({ email, password: pass })
        if (error) throw error
        router.replace('/')
      } else {
        const { data, error } = await sb.auth.signUp({
          email,
          password: pass,
          options: { emailRedirectTo: location.origin },
        })
        if (error) throw error
        if (data.session) router.replace('/')
        else setOk('Gelukt. Bevestig je e-mailadres via de link in je mail, daarna kun je inloggen.')
      }
    } catch (e) {
      setErr(nl(e instanceof Error ? e.message : String(e)))
    } finally {
      setBusy(false)
    }
  }

  async function google() {
    setErr('')
    const { error } = await supabase().auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: location.origin },
    })
    if (error) setErr(nl(error.message))
  }

  return (
    <div className="login">
      <form className="login-card" onSubmit={submit}>
        <div className="logo">
          Loui<b>Moves</b>
        </div>
        <p>Log je trainingen in een paar tikken en zie of je sterker wordt.</p>
        <button type="button" className="gbtn" onClick={google}>
          <i>G</i>Doorgaan met Google
        </button>
        <div className="or">of met e-mail</div>
        <label className="field">
          E-mailadres
          <input type="email" required autoComplete="email" placeholder="jij@voorbeeld.nl" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="field">
          Wachtwoord
          <input
            type="password"
            required
            minLength={8}
            autoComplete={mode === 'in' ? 'current-password' : 'new-password'}
            placeholder={mode === 'in' ? '••••••••' : 'Minstens 8 tekens'}
            value={pass}
            onChange={(e) => setPass(e.target.value)}
          />
        </label>
        {err && <p className="login-err" role="alert">{err}</p>}
        {ok && <p className="login-ok" role="status">{ok}</p>}
        <button type="submit" className="primary" disabled={busy}>
          {busy ? 'Even geduld…' : mode === 'in' ? 'Inloggen' : 'Account maken'}
        </button>
        <button type="button" className="linkbtn" onClick={() => { setMode(mode === 'in' ? 'nieuw' : 'in'); setErr(''); setOk('') }}>
          {mode === 'in' ? 'Nog geen account? Account maken' : 'Al een account? Inloggen'}
        </button>
        <p className="fine" style={{ textAlign: 'center' }}>Je trainingen zijn alleen voor jou zichtbaar.</p>
      </form>
    </div>
  )
}
