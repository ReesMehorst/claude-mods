export type Snapshot = {
  contextPercent: number | null
  contextTokens: number | null
  contextWindow: number
  costUsd: number | null
  startedAt: number
  rateLimits: { kind: string; percentUsed: number; resetsAt?: string }[]
}

// lastCost: session cost at the last turn's end; ctxHistory: context tokens after the last few turns.
export type Trend = { lastCost: number | null; lastTurnUsd: number | null; ctxHistory: number[] }

export type Tokens = { in: number; out: number; cacheRead: number; cacheWrite: number }

// Prompt cache of the main conversation. at: when the last request that wrote or read it started
// (null before the first turn); active: a turn is running, so it is being refreshed; pings: keep-warm
// pings sent since the last real turn; alerted: alert keys already toasted this idle stretch;
// missed: a ping found the cache cold, so no more pings until the next real turn.
export type Cache = { at: number | null; ttlMs: number; active: boolean; pings: number; alerted: string[]; missed?: boolean }

// The mascot's poses, one per situation the band can be in.
export type Mood = 'warm' | 'live' | 'soon' | 'keep' | 'cold' | 'full' | 'budget' | 'pace' | 'nap'

// What the mascot's bubble says, and the one action it offers (hidden once dismissed by key).
export type Suggestion = { key: string; mood: Mood; text: string; action?: 'compact' | 'keep' }

// Weekly limit sampled per local day: date (YYYY-MM-DD) → percentUsed at that day's last sample.
// resetsAt ties the log to one weekly window; a new window starts a new log.
export type DayLog = { resetsAt: string; days: Record<string, number> }

// One tile of the weekly strip. level: -1 still to come, 0 no use, 1–4 light to heavy.
export type DayTile = { label: string; level: -1 | 0 | 1 | 2 | 3 | 4; isToday: boolean; percent: number | null }

// Spend of one calendar month (month: YYYY-MM), added up from finished turns while the mod runs, across
// sessions. api: billed on API credits; plan: value of plan usage at API prices (included in the plan).
// since: first day (YYYY-MM-DD) of the month with any spend tracked. ping: what the keep-warm proxy's
// pings used this month; they are billed but not in Claude Code's cost figure, so they are counted
// apart: counted, in tokens, and priced as an estimate at API prices for the models that have a price.
// usd: that estimate; unpriced: pings on a model with no price (not in usd).
export type PingUse = { n: number; read: number; written: number; usd?: number; unpriced?: number }
export type MonthLog = { month: string; since: string; api: number; plan: number; ping?: PingUse }

declare module 'claude-code' {
  interface PluginState {
    // Per chat (a family keyed by session id): snap, tokens, trend, warned, cache, keepWarm, dismissed.
    // keepWarm is null until loaded from the store. Shared by every chat: compact, pulse, menuOpen, weekLog.
    'usage-band': {
      snap: StateFamily<Snapshot | null>; tokens: StateFamily<Tokens>; trend: StateFamily<Trend>; warned: StateFamily<string[]>
      cache: StateFamily<Cache>; keepWarm: StateFamily<boolean | null>; dismissed: StateFamily<string>
      proxyPings: StateFamily<number | null> // pings the keep-warm proxy sent, while it covers the chat
      compact: boolean; pulse: number; menuOpen: boolean; weekLog: DayLog | null
    }
  }
}
