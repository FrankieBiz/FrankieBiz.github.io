export type GroupId = 'quant' | 'apps' | 'tools' | 'games' | 'competitions' | 'nonprofit'

export interface Group {
  id: GroupId
  label: string
}

export interface Link {
  label: string
  href: string
}

/** What sits in the plate's figure slot. Every kind is a real artifact. */
export type Artifact =
  | { kind: 'image'; src: string; widths: number[]; width: number; height: number; alt: string; caption: string; frame?: 'screen' | 'phone' }
  | { kind: 'phones'; images: { src: string; widths: number[]; width: number; height: number; alt: string }[]; caption: string }
  | { kind: 'chart'; chart: 'isonade-equity' | 'kalshi-fee' | 'whsdsc-power'; caption: string }
  | { kind: 'table'; head: string[]; rows: string[][]; caption: string }
  | { kind: 'flow'; steps: { actor: string; action: string; human?: boolean }[]; caption: string }

export interface Project {
  id: string
  title: string
  group: GroupId
  year: string
  /** One line for the index: the result, stated as the repo states it. */
  result: string
  stack: string[]
  /** Public repos get links; private repos must leave this empty. */
  repo?: string
  isPrivate: boolean
  extraLinks?: Link[]
  /** Where each claim on the plate can be checked. */
  sources: string[]
  problem: string
  built: string
  outcome: string
  learned: string
  artifact: Artifact
  /** A short note in the margin, in the author's hand. */
  margin?: string
  featured?: boolean
}

export interface ShelfItem {
  title: string
  year: string
  note: string
  repo?: string
  isPrivate: boolean
}
