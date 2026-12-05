export type GroupId = 'quant' | 'apps' | 'tools' | 'games' | 'competitions' | 'nonprofit'

export interface Group {
  id: GroupId
  label: string
}

export interface Link {
  label: string
  href: string
}

/** A file that backs a claim. Public files link at a pinned commit; private ones are labelled. */
export interface Evidence {
  repo: string
  path: string
  /** Private repository: checked against a local copy, not linkable. */
  private?: boolean
  note?: string
}

export interface ImageSpec {
  src: string
  widths: number[]
  width: number
  height: number
  alt: string
}

/** What sits in a figure slot. Every kind is a real artifact from a repository. */
export type Artifact =
  | ({ kind: 'image'; caption: string; size?: 'wide' | 'small' } & ImageSpec)
  | { kind: 'phones'; images: ImageSpec[]; caption: string }
  | { kind: 'chart'; chart: 'isonade-equity' | 'kalshi-fee' | 'whsdsc-power'; caption: string }
  | { kind: 'table'; head: string[]; rows: string[][]; caption: string; title?: string }
  | { kind: 'flow'; steps: { actor: string; action: string; human?: boolean }[]; caption: string }
  | { kind: 'diff'; file: string; lines: string[]; record: [string, string][]; caption: string }

/** A project-specific block of the write-up: a heading with paragraphs or numbered steps. */
export interface Section {
  head: string
  paras?: string[]
  steps?: string[]
}

export interface Project {
  id: string
  title: string
  /** Plain-language description: what this is, before any name or number. */
  descriptor: string
  group: GroupId
  year: string
  /** One line: what someone can do or what was found, a measured result, a limit. */
  result: string
  stack: string[]
  /** Public repos get links; private repos must leave this empty. */
  repo?: string
  isPrivate: boolean
  extraLinks?: Link[]
  evidence: Evidence[]
  sections: Section[]
  artifacts: Artifact[]
  /** A factual observation from the repository, set in the margin. */
  note?: string
  /** Full case study near the top of the page; the rest are concise, expandable entries. */
  featured?: boolean
}

export interface ShelfItem {
  title: string
  year: string
  note: string
  repo?: string
  isPrivate: boolean
}
