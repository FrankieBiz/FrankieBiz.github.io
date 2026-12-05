import { defineConfig, type Plugin } from 'vitest/config'
import { site } from './src/content/site.ts'

/**
 * Renders the whole catalogue to static HTML at build time (and on every dev
 * request), so the page works without JavaScript and crawlers see real content.
 */
function prerender(): Plugin {
  return {
    name: 'prerender-catalogue',
    async transformIndexHtml(html, ctx) {
      const mod = ctx.server
        ? ((await ctx.server.ssrLoadModule('/src/render/page.ts')) as typeof import('./src/render/page.ts'))
        : await import('./src/render/page.ts')
      return html.replace('<!--app-->', mod.renderBody()).replaceAll('%DESCRIPTION%', site.description.replace(/"/g, '&quot;'))
    },
  }
}

export default defineConfig({
  // Relative base so dist/ works at a root domain or a GitHub Pages project sub-path.
  base: './',
  plugins: [prerender()],
  build: { target: 'es2022' },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
})
