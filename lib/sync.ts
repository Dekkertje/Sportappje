import type { SupabaseClient } from '@supabase/supabase-js'

/* De weergave werkt met één state-object. Deze laag vertaalt dat naar tabelrijen,
 * houdt bij wat al in Supabase staat en stuurt alleen verschillen.
 * Lokaal staat een kopie (localStorage), zodat de app offline blijft werken. */

type Obj = Record<string, unknown>
export type State = {
  lib: Obj[]
  workouts: Obj[]
  goal: number
  body: Obj[]
  paused: string[]
  tpl: Obj[]
  settings: Obj
}
export type SyncStatus = 'ok' | 'saving' | 'offline'

const TABLES = ['profiles', 'library_items', 'workouts', 'templates', 'body_measurements'] as const
type Table = (typeof TABLES)[number]
type Rows = Record<Table, Record<string, Obj>>

const PK: Record<Table, string> = {
  profiles: 'user_id',
  library_items: 'user_id,id',
  workouts: 'user_id,id',
  templates: 'user_id,id',
  body_measurements: 'user_id,date',
}
const KEYCOL: Record<Table, string> = {
  profiles: 'user_id',
  library_items: 'id',
  workouts: 'id',
  templates: 'id',
  body_measurements: 'date',
}

const num = (v: unknown) => (v === null || v === undefined || v === '' ? null : Number(v))

export function toRows(S: State, uid: string): Rows {
  const r: Rows = { profiles: {}, library_items: {}, workouts: {}, templates: {}, body_measurements: {} }
  r.profiles[uid] = { user_id: uid, goal: S.goal, paused: [...S.paused].sort(), settings: S.settings }
  S.lib.forEach((l, i) => {
    r.library_items[l.id as string] = {
      user_id: uid, id: l.id, position: i, name: l.name, kind: l.kind, groups: l.groups ?? [],
      mode: l.mode ?? 'reps', note: l.note ?? '', hidden: !!l.hidden, rest: l.rest ?? null, top: l.top ?? 10,
    }
  })
  for (const w of S.workouts) {
    r.workouts[w.id as string] = {
      user_id: uid, id: w.id, date: w.date, tpl: w.tpl ?? null, note: w.note ?? '',
      start_time: w.start ?? null, end_time: w.end ?? null, garmin: w.garmin ?? null, items: w.items ?? [],
    }
  }
  S.tpl.forEach((t, i) => {
    r.templates[t.id as string] = { user_id: uid, id: t.id, position: i, name: t.name, days: t.days ?? [], items: t.items ?? [] }
  })
  for (const b of S.body) {
    const row: Obj = { user_id: uid, date: b.date, kg: num(b.kg), waist: num(b.waist) }
    // Alleen meesturen als ingevuld: zo blijft opslaan werken zolang de kolom nog niet bestaat
    if (num(b.thigh) !== null) row.thigh = num(b.thigh)
    r.body_measurements[b.date as string] = row
  }
  // Los van de state: de weergave wijzigt arrays en objecten ter plekke
  return structuredClone(r)
}

type Remote = Record<Table, Obj[]>

export function fromRemote(d: Remote): State | null {
  const p = d.profiles[0]
  if (!p || !d.library_items.length) return null
  const byPos = (a: Obj, b: Obj) => (a.position as number) - (b.position as number)
  return {
    goal: (p.goal as number) ?? 3,
    paused: ((p.paused as string[]) ?? []).map(String),
    settings: (p.settings as Obj) ?? {},
    lib: [...d.library_items].sort(byPos).map((l) => ({
      id: l.id, name: l.name, kind: l.kind, groups: l.groups ?? [], mode: l.mode, note: l.note ?? '',
      hidden: !!l.hidden, rest: l.rest ?? null, top: l.top ?? 10,
    })),
    workouts: d.workouts.map((w) => ({
      id: w.id, date: w.date, tpl: w.tpl ?? null, note: w.note ?? '', start: w.start_time ?? null,
      end: w.end_time ?? null, garmin: w.garmin ?? null, items: w.items ?? [],
    })),
    tpl: [...d.templates].sort(byPos).map((t) => ({ id: t.id, name: t.name, days: t.days ?? [], items: t.items ?? [] })),
    body: d.body_measurements
      .map((b) => {
        const o: Obj = { date: b.date, kg: num(b.kg), waist: num(b.waist) }
        if (num(b.thigh) !== null) o.thigh = num(b.thigh)
        return o
      })
      .sort((a, b) => ((a.date as string) < (b.date as string) ? -1 : 1)),
  }
}

type Cache = { state: State; snap: Rows; dirty: boolean }
const cacheKey = (uid: string) => `louimoves:v1:${uid}`
function readCache(uid: string): Cache | null {
  try {
    const raw = localStorage.getItem(cacheKey(uid))
    return raw ? (JSON.parse(raw) as Cache) : null
  } catch {
    return null
  }
}
function writeCache(uid: string, c: Cache) {
  try {
    localStorage.setItem(cacheKey(uid), JSON.stringify(c))
  } catch {
    /* vol of geblokkeerd: dan alleen online */
  }
}
export function clearCache(uid: string) {
  try {
    localStorage.removeItem(cacheKey(uid))
  } catch {}
}

async function fetchAll(sb: SupabaseClient): Promise<Remote> {
  const res = await Promise.all(TABLES.map((t) => sb.from(t).select('*').limit(10000)))
  const out = {} as Remote
  res.forEach((r, i) => {
    if (r.error) throw r.error
    out[TABLES[i]] = (r.data ?? []) as Obj[]
  })
  return out
}

const emptyRows = (): Rows => ({ profiles: {}, library_items: {}, workouts: {}, templates: {}, body_measurements: {} })

/** Voegt rijen toe die op een ander apparaat zijn gemaakt terwijl dit apparaat offline wijzigingen had. */
function mergeNew(local: State, remote: State, known: Rows, uid: string): State {
  const rr = toRows(remote, uid)
  const lr = toRows(local, uid)
  const add = <T extends Obj>(list: T[], table: Table, from: T[], key: string) => {
    for (const x of from) {
      const k = x[key] as string
      if (!lr[table][k] && !known[table][k] && rr[table][k]) list.push(x)
    }
  }
  const s = structuredClone(local)
  add(s.workouts, 'workouts', remote.workouts, 'id')
  add(s.lib, 'library_items', remote.lib, 'id')
  add(s.tpl, 'templates', remote.tpl, 'id')
  add(s.body, 'body_measurements', remote.body, 'date')
  return s
}

export type Boot = { state: State | null; offline: boolean }

export class Sync {
  private snap: Rows = emptyRows()
  private state: State | null = null
  private timer: ReturnType<typeof setTimeout> | null = null
  private retry: ReturnType<typeof setTimeout> | null = null
  private busy = false
  private again = false
  private sb: SupabaseClient
  private uid: string
  private onStatus: (s: SyncStatus) => void
  constructor(sb: SupabaseClient, uid: string, onStatus: (s: SyncStatus) => void) {
    this.sb = sb
    this.uid = uid
    this.onStatus = onStatus
  }

  /** Haalt alles op. Bij geen netwerk: de lokale kopie. Bij een nieuwe gebruiker: state null. */
  async boot(): Promise<Boot> {
    const cache = readCache(this.uid)
    let remote: Remote
    try {
      remote = await fetchAll(this.sb)
    } catch (e) {
      if (cache) {
        this.snap = cache.snap
        this.state = cache.state
        this.onStatus('offline')
        return { state: cache.state, offline: true }
      }
      throw e
    }
    const rs = fromRemote(remote)
    this.snap = rs ? toRows(rs, this.uid) : emptyRows()
    if (cache?.dirty && cache.state) {
      const merged = rs ? mergeNew(cache.state, rs, cache.snap, this.uid) : cache.state
      this.state = merged
      this.schedule(0)
      return { state: merged, offline: false }
    }
    this.state = rs
    if (rs) writeCache(this.uid, { state: rs, snap: this.snap, dirty: false })
    return { state: rs, offline: false }
  }

  /** Wordt bij elke wijziging aangeroepen. */
  save(S: State) {
    this.state = S
    writeCache(this.uid, { state: S, snap: this.snap, dirty: true })
    this.onStatus('saving')
    this.schedule(700)
  }

  flush() {
    if (this.timer) {
      clearTimeout(this.timer)
      this.timer = null
      void this.push()
    }
  }

  stop() {
    if (this.timer) clearTimeout(this.timer)
    if (this.retry) clearTimeout(this.retry)
  }

  private schedule(ms: number) {
    if (this.timer) clearTimeout(this.timer)
    this.timer = setTimeout(() => {
      this.timer = null
      void this.push()
    }, ms)
  }

  async push() {
    if (!this.state) return
    if (this.busy) {
      this.again = true
      return
    }
    this.busy = true
    if (this.retry) clearTimeout(this.retry)
    const cur = toRows(this.state, this.uid)
    try {
      for (const t of TABLES) {
        const ups: Obj[] = []
        for (const [k, row] of Object.entries(cur[t])) {
          const old = this.snap[t][k]
          if (!old || JSON.stringify(old) !== JSON.stringify(row)) ups.push(row)
        }
        const dels = Object.keys(this.snap[t]).filter((k) => !cur[t][k])
        for (let i = 0; i < ups.length; i += 200) {
          const { error } = await this.sb.from(t).upsert(ups.slice(i, i + 200), { onConflict: PK[t] })
          if (error) throw error
        }
        if (dels.length) {
          const { error } = await this.sb.from(t).delete().eq('user_id', this.uid).in(KEYCOL[t], dels)
          if (error) throw error
        }
        this.snap[t] = cur[t]
      }
      const dirty = this.again || !!this.timer
      writeCache(this.uid, { state: this.state, snap: this.snap, dirty })
      if (!dirty) this.onStatus('ok')
    } catch (e) {
      console.warn('Opslaan mislukt, probeert het zo opnieuw', e)
      this.onStatus('offline')
      this.retry = setTimeout(() => void this.push(), 15000)
    } finally {
      this.busy = false
      if (this.again) {
        this.again = false
        void this.push()
      }
    }
  }
}
