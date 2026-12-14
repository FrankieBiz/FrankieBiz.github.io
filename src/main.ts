import '@fontsource-variable/besley/wght.css'
import '@fontsource-variable/besley/wght-italic.css'
import '@fontsource-variable/libre-franklin/wght.css'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
import './styles.css'

// Everything below is enhancement: the page is complete, static HTML without it.

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const usd = (n: number) => {
  const abs = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return n < 0 ? `−$${abs}` : `${n > 0 ? '+' : ''}$${abs}`
}
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']

function initPreviews() {
  const inspect = document.querySelector<HTMLButtonElement>('.inspect')!
  inspect.hidden = false
  inspect.addEventListener('click', () => {
    const detail = document.getElementById('opera')!.classList.toggle('detail')
    inspect.textContent = detail ? 'Show full board' : 'Inspect 6…Nf6'
  })

  const start = document.querySelector<HTMLElement>('.start')!
  start.querySelector('p')!.hidden = false
  for (const group of [start, document.querySelector('.replay')!]) {
    const buttons = group.querySelectorAll('button')
    for (const button of buttons) {
      button.hidden = false
      button.addEventListener('click', () => {
        for (const choice of buttons) {
          choice.setAttribute('aria-pressed', String(choice === button))
          document.getElementById(choice.getAttribute('aria-controls')!)!.hidden = choice !== button
        }
      })
    }
  }
}

/* Filter for the "More work" entries -------------------------------- */

function initFilter() {
  const bar = document.querySelector<HTMLElement>('.filters')
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('.filter')]
  const entries = [...document.querySelectorAll<HTMLElement>('.entry')]
  const status = document.querySelector<HTMLElement>('.filter-status')
  if (!bar || !buttons.length) return
  bar.hidden = false // inert without JavaScript, so it only appears once it works
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const group = button.dataset.filter
      for (const b of buttons) b.setAttribute('aria-pressed', String(b === button))
      let shown = 0
      for (const entry of entries) {
        const match = group === 'all' || entry.dataset.group === group
        entry.hidden = !match
        if (match) shown++
      }
      if (status) {
        const label = group === 'all' ? 'all areas' : button.textContent?.trim()
        status.textContent = `Showing ${shown} of ${entries.length} entries: ${label}.`
      }
    })
  }
}

/* Open an entry when a link or the address points at it -------------- */

function initEntryLinks() {
  const open = () => {
    const id = decodeURIComponent(location.hash.slice(1))
    const el = id ? document.getElementById(id) : null
    if (el instanceof HTMLDetailsElement) el.open = true
  }
  window.addEventListener('hashchange', open)
  open()
}

/* Plate turning ----------------------------------------------------- */

function initFolio() {
  const plates = [...document.querySelectorAll<HTMLElement>('[data-plate]')]
  const folio = document.querySelector<HTMLElement>('.folio')
  if (!plates.length || !folio) return
  const cur = folio.querySelector<HTMLElement>('.folio-cur')!
  const [prev, next] = [...folio.querySelectorAll<HTMLButtonElement>('.folio-btn')]
  folio.hidden = false
  const links = document.querySelectorAll('.plate-index a[href]:not([href="#top"])')
  let current = -1

  /** The plate covering the reading line, or -1 when no plate is on screen. */
  const compute = () => {
    const line = window.innerHeight * 0.45
    let idx = -1
    plates.forEach((p, i) => {
      if (p.hidden) return
      const r = p.getBoundingClientRect()
      if (r.top <= line && r.bottom > line) idx = i
    })
    if (current !== idx) {
      links.forEach((link, i) => {
        if (i === idx) link.setAttribute('aria-current', 'location')
        else link.removeAttribute('aria-current')
      })
    }
    const visible = idx >= links.length
    folio.classList.toggle('on', visible)
    folio.setAttribute('aria-hidden', String(!visible))
    folio.querySelectorAll('button').forEach((b) => (b.tabIndex = visible ? 0 : -1))
    current = idx
    if (idx >= 0) cur.textContent = ROMAN[idx + 1] ?? String(idx + 1)
    prev!.disabled = idx <= 0
    next!.disabled = idx < 0 || idx >= plates.length - 1
  }

  let queued = false
  const onScroll = () => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => {
      queued = false
      compute()
    })
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
  document.addEventListener('toggle', onScroll, true)
  compute()

  const go = (dir: number) => {
    compute()
    if (current < 0) return
    let k = current + dir
    while (plates[k]?.hidden) k += dir
    const target = plates[k]
    if (!target) return
    target.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' })
    history.replaceState(null, '', `#${target.id}`)
    const heading = target.querySelector<HTMLElement>(target.tagName === 'DETAILS' ? 'summary' : '.plate-title')
    if (heading) {
      if (target.tagName !== 'DETAILS') heading.tabIndex = -1
      heading.focus({ preventScroll: true })
    }
  }

  prev!.addEventListener('click', () => go(-1))
  next!.addEventListener('click', () => go(1))

  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const t = e.target as HTMLElement
    if (t.closest('.showcase, input, textarea, select, [contenteditable], .chart-isonade, dialog')) return
    compute()
    if (current < 0) return // only while a plate is actually on screen
    e.preventDefault()
    go(e.key === 'ArrowRight' ? 1 : -1)
  })
}

/* Isonade chart: wipe in once, then scrub by pointer or keyboard ----- */

interface ChartData {
  hours: number
  series: { key: string; label: string; points: number[] }[]
}

function initChart() {
  const chart = document.querySelector<HTMLElement>('.chart-isonade')
  const json = chart?.querySelector('.chart-data')?.textContent
  if (!chart || !json) return
  const data = JSON.parse(json) as ChartData
  const svgs = [...chart.querySelectorAll<SVGSVGElement>('svg')]
  const readout = chart.querySelector<HTMLElement>('.scrub-readout')!
  const n = data.series[0]!.points.length
  const geom = (svg: SVGSVGElement) => ({ l: Number(svg.dataset.l), pw: Number(svg.dataset.pw), vw: Number(svg.dataset.vw) })
  const visibleSvg = () => svgs.find((s) => s.getBoundingClientRect().width > 0) ?? svgs[0]!
  let hour = -1

  chart.tabIndex = 0
  chart.setAttribute('role', 'group')
  chart.setAttribute('aria-label', 'Profit and loss chart. Use the left and right arrow keys to read every strategy’s simulated result by hour.')

  const show = (h: number) => {
    hour = Math.max(0, Math.min(data.hours, h))
    const i = Math.round((hour / data.hours) * (n - 1))
    for (const svg of svgs) {
      const g = geom(svg)
      const scrub = svg.querySelector<SVGGElement>('.scrub')!
      scrub.removeAttribute('hidden')
      scrub.setAttribute('transform', `translate(${(g.l + (hour / data.hours) * g.pw).toFixed(1)} 0)`)
    }
    readout.hidden = false
    const parts: (string | HTMLElement)[] = [`Hour ${Math.round(hour)}. `]
    data.series.forEach((s, k) => {
      const span = document.createElement('span')
      if (s.key === 'hawkes_hybrid_ml') span.className = 'm'
      span.textContent = `${s.label} ${usd(s.points[i]!)}`
      parts.push(span, k === data.series.length - 1 ? '.' : '. ')
    })
    readout.replaceChildren(...parts)
  }

  chart.addEventListener('pointermove', (e) => {
    const svg = visibleSvg()
    const g = geom(svg)
    const r = svg.getBoundingClientRect()
    const vx = ((e.clientX - r.left) / r.width) * g.vw
    show(((vx - g.l) / g.pw) * data.hours)
  })
  chart.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return
    e.preventDefault()
    e.stopPropagation()
    const step = e.shiftKey ? 6 : 1
    if (e.key === 'Home') return show(0)
    if (e.key === 'End') return show(data.hours)
    show((hour < 0 ? 0 : Math.round(hour)) + (e.key === 'ArrowRight' ? step : -step))
  })

  // One orchestrated moment: a paper wipe uncovers the chart left to right.
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return
  chart.classList.add('wipe-armed')
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      io.disconnect()
      requestAnimationFrame(() => requestAnimationFrame(() => chart.classList.add('drawn')))
    },
    { threshold: 0.4 },
  )
  io.observe(chart)
}

/* Click to enlarge -------------------------------------------------- */

function initZoom() {
  const dialog = document.querySelector<HTMLDialogElement>('.zoom-dialog')
  const img = dialog?.querySelector<HTMLImageElement>('.zoom-img')
  if (!dialog || !img || typeof dialog.showModal !== 'function') return
  let opener: HTMLElement | null = null
  document.addEventListener('click', (e) => {
    const link = (e.target as HTMLElement).closest<HTMLAnchorElement>('a.zoom')
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    opener = link
    const source = link.querySelector('img')
    img.src = link.href
    img.alt = source?.alt ?? link.getAttribute('aria-label')?.replace(/^Enlarge: /, '') ?? ''
    dialog.showModal()
  })
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close()
  })
  dialog.addEventListener('close', () => {
    img.removeAttribute('src')
    opener?.focus()
  })
}

initPreviews()
initFilter()
initEntryLinks()
initFolio()
initChart()
initZoom()
