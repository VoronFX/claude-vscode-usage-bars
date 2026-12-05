export type Limit = { kind: string; percentUsed: number; resetsAt?: string }

export type Reading = { limits: Limit[]; at: number }

/**
 * The weekly percentage when the 5h window ending at `fiveHourResetsAt` began, so the week bar can set apart what
 * that window added. `weekResetsAt` is the week it was measured in: a week that resets mid-window starts again at 0.
 */
export type WindowStart = { fiveHourResetsAt: string; weekResetsAt: string; weekPercent: number }

/**
 * The 5h percentage when this session's last prompt started or ended, so the 5h bar can set apart what it used.
 * `fiveHourResetsAt` is the window it was measured in, absent when none was open: a later window starts again at 0.
 */
export type PromptMark = { fiveHourResetsAt?: string; percent: number }

/** Why a server the session tried to join isn't connected, as `$.mcp.connect` reports it: `auth` waits on sign-in. */
export type McpProblem = 'failed' | 'auth'

/**
 * One MCP server, `name` in the tools' spelling (`claude_ai_Gmail`): connected while it has tools; seen earlier and
 * gone now, or failed to join, is `isConnected: false`, with `problem` when the engine reports one.
 */
export type McpServer = { name: string; tools: number; isConnected: boolean; problem?: McpProblem }

/** One /context category row: `color` is its theme key; deferred rows are dropped since they sit outside the window. */
export type ContextSegment = { name: string; tokens: number; color: string; kind: 'used' | 'free' | 'buffer' }

/** Measured against the compaction window `max`, as /context does, so `percent` matches it. */
export type ContextReading = { segments: ContextSegment[]; used: number; max: number; percent: number }

/** What `/usage-bars layout` places. */
export type Section = '5h' | 'week' | 'fable' | 'context' | 'categories' | 'mcp' | 'caffeine'

/**
 * One word of a stored layout: a section, or `|` to start the next column (typed as `c` or `|`). A section repeated
 * down a column or across a row spans those cells.
 */
export type OrderToken = Section | '|'

/** Which palette the graphical bars use: the mod can't detect the editor theme, so `/usage-bars theme` sets it. */
export type Theme = 'dark' | 'light'

/**
 * One limit as a remote app draws it. `span` is the stretch drawn bright, in percent of the limit; the fill outside it
 * is faint. `resetsIn` is the countdown as of the render. `isMissing`: the layout places it, but no reading has it yet.
 */
export type RemoteLimit = {
  kind: string
  label: string
  percentUsed?: number
  resetsAt?: string
  resetsIn?: string
  span?: { from: number; to: number }
  isMissing?: true
}

/**
 * The panel's state for VSCRC, sent as JSON when it renders AbovePrompt with `props.vscrc` set. `sections` lists the
 * layout's sections in order, each once. Context segments keep their order: the panel colours them by position.
 */
export type RemoteView = {
  vscrc: 'usage-bars'
  v: number
  sections: Section[]
  limits: RemoteLimit[]
  context: { percent: number; used: number; max: number; segments: Omit<ContextSegment, 'color'>[] } | null
  mcp: { name: string; isConnected: boolean; problem?: McpProblem; text: string }[]
  caffeine: { status: string; text: string }
}

declare module 'claude-code' {
  interface PluginState {
    'usage-bars': {
      reading: Reading | null
      windowStart: WindowStart | null
      promptStart: PromptMark | null
      /** Null while the prompt runs. */
      promptEnd: PromptMark | null
      /** The main turn ended while subagents still worked: the end is set when the last of them finishes. */
      promptEndPending: boolean
      /** A background task's notification is starting a main turn: it resumes the last prompt rather than a new one. */
      notificationTurn: boolean
      mcp: McpServer[]
      /** Servers the session joined or tried to, as /mcp names them (`claude.ai Gmail`), to ask after their status. */
      mcpListed: string[]
      context: ContextReading | null
      /** The layout as typed; empty is the default layout. */
      order: OrderToken[]
      /** The palette for graphical surfaces; `dark` until set. */
      theme: Theme
    }
  }
}
