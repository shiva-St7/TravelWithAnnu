import {createServer} from 'vite'
import {existsSync,realpathSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {journeys,comingSoon} from './src/data/journeys.js'

// Windows: a terminal opened at e:\ and Vite's E:\ would otherwise load two copies of React
const load = name => import(pathToFileURL(realpathSync.native(fileURLToPath(import.meta.resolve(name)))))
const {createElement:h} = await load('react')
const {renderToStaticMarkup} = await load('react-dom/server')
const {MemoryRouter} = await load('react-router-dom')

const vite = await createServer({server:{middlewareMode:true,hmr:false},appType:'custom', optimizeDeps:{noDiscovery:true}})
try {
  const {default:App} = await vite.ssrLoadModule('/src/App.jsx')
  const render = url => renderToStaticMarkup(h(MemoryRouter,{initialEntries:[url]},h(App)))
  const urls = new Set(['/'])
  for (const url of urls) {
    const html = render(url)
    assert.match(html, /<h1[ >]/, url)
    assert(!html.includes('>404<'),url)
    for(const [,href] of html.matchAll(/<a [^>]*href="([^"]+)"/g)) {
      if(href.startsWith('/')) urls.add(href)
      if(href.startsWith('#')) assert(html.includes('id="'+href.slice(1)+'"'),href)
    }
    for(const [,src] of html.matchAll(/src="(\/images\/[^"]+)"/g)) assert(existsSync('public'+src),src)
    if(url.includes('#')) assert(html.includes('id="'+url.split('#')[1]+'"'),url)
  }
  for(const j of [...journeys,...comingSoon]) {
    const key = j.days?'trip':'interest'
    const form = render('/contact?'+key+'='+j.slug)
    assert(form.includes('<option selected="">'+j.name+'</option>'),j.slug)
    if(j.days) assert.equal(render('/trips?trip='+j.slug).match(/<summary>Day /g).length,j.days)
  }
  for(const path of ['/missing','/stories/missing','/trips?trip=missing']) assert(render(path).includes('>404<'))
  console.log('Verified',urls.size,'linked URLs, form defaults, itinerary counts and fallback pages')
} finally {await vite.close()}
