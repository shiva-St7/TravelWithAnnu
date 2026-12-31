import { useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ChevronLeft, ChevronRight, X, Expand, Printer, Check } from 'lucide-react'
import { journeys, comingSoon, faqs } from '../data/journeys'
import { stories, photos } from '../data/journal'
import { ParallaxFigure, Reveal } from '../Components/Motion'
import { AltitudeChart, RouteCompareChart } from '../Components/AltitudeChart'
import ShaderCanvas from '../Components/ShaderCanvas'

const ease = [0.22, 1, 0.36, 1]

/* Every inner page opens on a contour map that rises under the pointer */
function Page({label,title,lead,children}) {
  return <main className="explore">
    <header>
      <ShaderCanvas shader="contour"/>
      <div>
        <motion.div className="page-label" initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.6}}>{label}</motion.div>
        <h1 className="line"><motion.span initial={{y:'110%'}} animate={{y:'0%'}} transition={{duration:1,delay:.1,ease}}>{title}</motion.span></h1>
        {lead && <motion.p initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.7,delay:.3,ease}}>{lead}</motion.p>}
      </div>
    </header>
    <div className="page-body">{children}</div>
  </main>
}

function Action({to,children}) {
  return <Link className="btn" to={to}>{children}<ArrowRight size={18}/></Link>
}

function Tile({image,label,title,desc,to,action,index,big}) {
  return <Reveal className="travel-cell" delay={index*.08}><Link className={'travel-tile'+(big?' is-big':'')} to={to}>
    <div className="tilt"><img src={image} alt=""/></div>
    <small>{label}</small><h2>{title}</h2><p>{desc}</p>
    <strong>{action} <ArrowRight size={18}/></strong>
  </Link></Reveal>
}

const factOf = (j,label) => j.facts.find(f=>f.label===label).value

function Compare() {
  const rows = [...['Duration','Starts & ends','Highest point','Meals'].map(l=>[l,...journeys.map(j=>factOf(j,l))]),
    ['Departures',...journeys.map(j=>j.departures)]]
  return <section className="compare">
    <Reveal><h2>Compare the climb</h2></Reveal>
    <RouteCompareChart journeys={journeys}/>
    <div className="table-wrap"><table>
      <thead><tr><td/>{journeys.map(j=><th key={j.slug} scope="col">{j.short}</th>)}</tr></thead>
      <tbody>{rows.map(([l,...cells])=><tr key={l}><th scope="row">{l}</th>{cells.map((c,i)=><td key={i}>{c}</td>)}</tr>)}</tbody>
    </table></div>
  </section>
}

export function Trips() {
  const [params] = useSearchParams()
  const slug = params.get('trip')
  const journey = journeys.find(j => j.slug === slug)
  if (slug) return journey ? <Itinerary key={slug} trip={journey}/> : <Missing/>
  return <Page label="Our journeys" title="Two routes to Kailash" lead="Start in Lucknow for the helicopter journey or travel through Kathmandu and Lhasa. Both routes include Lake Mansarovar and the three-day Kora.">
    <div className="travel-grid">{journeys.map((j,i) => <Tile key={j.slug} index={i} image={j.image}
      label={j.days + ' days · ' + j.nights + ' nights · From ' + j.facts[1].value}
      big title={j.short} desc={j.tagline} to={'/trips?trip='+j.slug} action="View itinerary"/>)}</div>
    <Compare/>
    <section id="upcoming"><Reveal><h2>On the horizon</h2><p>Dates are still to come. Prepare an enquiry for a future departure.</p></Reveal>
      <div className="travel-grid three">{comingSoon.map((j,i) => <Tile key={j.slug} index={i} image={j.image} label={j.region}
        title={j.name} desc={j.line} to={'/contact?interest='+j.slug} action="Plan ahead"/>)}</div>
    </section>
  </Page>
}

function Itinerary({trip}) {
  const other = journeys.find(j => j !== trip)
  const [expanded,setExpanded] = useState(false)
  const [day,setDay] = useState(0)
  const openDay = i => {
    setDay(i)
    const el = document.getElementById('day-'+(i+1))
    el.open = true
    el.scrollIntoView({behavior:'smooth',block:'center'})
  }
  return <Page label={<Link to="/trips">← All journeys</Link>} title={trip.name} lead={trip.route}>
    <ParallaxFigure className="panorama" src={trip.image} alt={trip.name} strength={6} eager/>
    <div className="travel-split">
      <article>
        <h2>The route</h2><p>{trip.summary}</p>
        <dl>{trip.facts.map(f => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>
        <div className="day-heading"><h2>Day by day</h2>
          <button onClick={()=>setExpanded(!expanded)}>{expanded?'Close all':'Open all'}</button></div>
        <AltitudeChart journey={trip} active={day} onSelect={setDay}/>
        <button className="link jump" onClick={()=>openDay(day)}>Read day {day+1}: {trip.itinerary[day].title} <ArrowRight size={17}/></button>
        <p className="meal-key">B · Breakfast &nbsp; L · Lunch &nbsp; D · Dinner</p>
        <div className="timeline">
        {trip.itinerary.map(d => <details key={d.day+'-'+expanded} id={'day-'+d.day} open={expanded}>
          <summary>Day {d.day} · {d.title}</summary><p>{d.note}</p>
          <p>{d.place} · {d.alt.toLocaleString('en-IN')} m {d.sleep !== d.alt && " · Overnight "+d.sleep.toLocaleString("en-IN")+" m"} {d.meals && ' · '+d.meals}</p>
        </details>)}</div>
        <h2>What’s included</h2>
        <ul className="checks">{trip.includes.map(i=><li key={i.icon}><Check size={18}/>{i.text}</li>)}</ul>
        <h2>Before you book</h2>
        <p>{trip === journeys[1] ? faqs.at(-1).a : 'Request a full list of exclusions and costs for your departure, including any transport changes and extra nights.'}</p>
      </article>
      <Reveal delay={.1}><aside><small>Departure window</small><h2>{trip.days} days</h2><p>{trip.departures}</p>
        <Action to={'/contact?trip='+trip.slug}>Ask about pricing</Action>
        <button onClick={()=>window.print()}><Printer size={17}/> Print itinerary</button>
        <Link to={'/trips?trip='+other.slug}>Explore the {other.days}-day route →</Link>
      </aside></Reveal>
    </div>
  </Page>
}

export function Stories() {
  const {slug} = useParams()
  const story = stories.find(s=>s.slug===slug)
  if (slug && !story) return <Missing/>
  if (story) return <Page key={slug} label={<Link to="/stories">← All stories</Link>} title={story.title} lead={story.lead}>
    <ParallaxFigure className="panorama" alt="" src={'/images/'+story.image+'.jpg'} strength={6} eager/>
    <article className="reading">{story.paragraphs.map(p=><p key={p}>{p}</p>)}
      <Action to="/trips">Explore the routes</Action></article>
  </Page>
  return <Page key="all" label="Stories" title="Notes from the trail" lead="A closer look at the places, choices and quiet moments that shape a Kailash pilgrimage.">
    <div className="travel-grid three">{stories.map((s,i)=><Tile key={s.slug} index={i} image={'/images/'+s.image+'.jpg'}
      title={s.title} label={s.category} desc={s.lead} to={'/stories/'+s.slug} action="Read story"/>)}</div>
  </Page>
}

/* Column spans on the six-column wall, by photo count, so every row is full */
const SPANS = {3:[2,2,2],6:[4,2,2,4,3,3],9:[4,2,2,2,2,2,4,3,3]}

export function Gallery() {
  const [filter,setFilter] = useState('All')
  const [[index,dir],setView] = useState([0,1])
  const dialog = useRef(null)
  const shown = photos.filter(p=>filter==='All'||p[2]===filter)
  const step = delta => setView(([i])=>[(i+delta+shown.length)%shown.length,delta])
  const [file,caption] = shown[index]
  return <Page label="Gallery" title="Himalayan landscapes">
    <div className="photo-tabs">{['All','Pilgrimage','Upcoming'].map(f=><button key={f} aria-pressed={filter===f}
      onClick={()=>{setFilter(f);setView([0,1])}}>{f}</button>)}</div>
    <div className="photo-wall"><AnimatePresence mode="popLayout" initial={false}>{shown.map(([src,name],i)=>
      <motion.div key={src} layout className="photo-cell" style={{'--span':SPANS[shown.length]?.[i]??2}} initial={{opacity:0,scale:.9}} animate={{opacity:1,scale:1}}
        exit={{opacity:0,scale:.9}} transition={{duration:.5,ease}}>
        <button className="photo tilt" onClick={()=>{setView([i,1]);dialog.current.showModal()}}>
          <img loading="lazy" src={'/images/'+src+'.jpg'} alt=""/><span>{name}<Expand size={20}/></span>
        </button></motion.div>)}</AnimatePresence></div>
    <dialog ref={dialog} aria-label="Photo viewer" onClick={e=>{if(e.target===dialog.current) dialog.current.close()}}
      onKeyDown={e=>{if(e.key==='ArrowRight') step(1); if(e.key==='ArrowLeft') step(-1)}}>
      <motion.img key={file} src={'/images/'+file+'.jpg'} alt={caption} draggable={false}
        initial={{opacity:0,x:dir*80}} animate={{opacity:1,x:0}} transition={{duration:.4,ease}}
        drag="x" dragConstraints={{left:0,right:0}} dragElastic={.4} dragMomentum={false}
        onDragEnd={(_,{offset})=>{if(Math.abs(offset.x)>70) step(offset.x<0?1:-1)}}/>
      <div className="viewer-bar"><button aria-label="Previous photo" onClick={()=>step(-1)}><ChevronLeft/></button>
        <span aria-live="polite">{caption} · {index+1}/{shown.length}</span>
        <button aria-label="Next photo" onClick={()=>step(1)}><ChevronRight/></button>
        <button aria-label="Close" onClick={()=>dialog.current.close()}><X/></button></div>
    </dialog>
  </Page>
}

function letter(form) {
  const data = Object.fromEntries(new FormData(form))
  return ['Hello Annu,','I’m interested in '+data.journey+'.','Travellers: '+data.size,
    'Preferred dates: '+(data.dates.trim()||'Flexible'), data.message.trim(),data.name.trim(),data.email].filter(Boolean).join('\n')
}

export function Contact() {
  const [params] = useSearchParams()
  const initial = params.get('trip') || params.get('interest')
  const options = [...journeys,...comingSoon,{slug:'private',name:'Private group'}]
  const [draft,setDraft] = useState('')
  const [copied,setCopied] = useState('')
  const interest = options.find(o=>o.slug===initial)?.name
  const [live,setLive] = useState('Hello Annu,\nI’m interested in '+(interest??'a route recommendation')+'.\nTravellers: 1\nPreferred dates: Flexible')
  function review(event) {
    event.preventDefault()
    setDraft(letter(event.currentTarget))
    setCopied('')
    window.scrollTo({top:0,behavior:'instant'})
  }
  async function copy() {
    try { await navigator.clipboard.writeText(draft); setCopied('Copied') }
    catch { setCopied('Select the text above to copy it manually.') }
  }
  return <Page label="Contact" title={draft?'Your enquiry':'Plan your journey'}
    lead="Prepare a message for Annu. This preview keeps your details on this page. Nothing is sent or booked.">
    <div className="travel-split">
      <div>
        <form hidden={!!draft} onSubmit={review} onInput={e=>setLive(letter(e.currentTarget))}>
          <label>Your name<input name="name" autoComplete="name" required pattern=".*\S.*" maxLength={90}/></label>
          <label>Email address<input name="email" type="email" autoComplete="email" required/></label>
          <label>Journey<select name="journey" defaultValue={interest}>
            <option>a route recommendation</option>{options.map(o=><option key={o.slug}>{o.name}</option>)}</select></label>
          <div className="travel-grid">
            <label>Travellers<input type="number" name="size" min="1" max="100" required defaultValue={1}/></label>
            <label>Dates (optional)<input name="dates" placeholder="e.g. June 2027"/></label>
          </div>
          <label>Questions (optional)<textarea rows="4" name="message" placeholder="Ask about dates, costs or group arrangements"/></label>
          <button className="btn">Review enquiry <ArrowRight size={18}/></button>
        </form>
        {draft && <section aria-live="polite"><p className="draft">{draft}</p>
          <div className="photo-tabs"><button onClick={copy}>Copy message</button>
            <a download="journey-enquiry.txt" href={'data:text/plain;charset=utf-8,'+encodeURIComponent(draft)}>Download</a>
            <button onClick={()=>setDraft('')}>Edit</button></div><p role="status">{copied}</p></section>}
      </div>
      <Reveal delay={.1}>
        {!draft && <div className="live-letter" aria-hidden="true"><small>Your message so far</small><p>{live}</p></div>}
        <aside><small>Planning notes</small><h2>Common questions</h2>
        {faqs.map(f=><details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
        <Link to="/trips">Compare both routes →</Link></aside></Reveal>
    </div>
  </Page>
}

export function Notice({privacy}) {
  return <Page label="TravelWithAnnu · Site preview" title={privacy?'Privacy policy':'Terms & conditions'}>
    <article className="reading">{privacy ? <>
      <h2>Enquiry details</h2><p>Your form entries stay in the current page’s memory. Leaving or refreshing the page clears the draft. Your browser may remember autofill information.</p>
      <h2>Copies and downloads</h2><p>Copying places the message on your clipboard. Downloading creates a text file on your device. Avoid including passport numbers or sensitive information.</p>
      <h2>Site resources</h2><p>This site requests fonts from Google Fonts. Your browser shares connection information with that service when loading them.</p>
    </> : <>
      <h2>Journey information</h2><p>Routes, dates, images and inclusions are illustrative. Confirm current details, costs, entry requirements and cancellation terms with the organiser before making travel arrangements.</p>
      <h2>Enquiries and reservations</h2><p>This preview prepares a draft only. It cannot send messages, reserve places or collect payment. A saved itinerary or enquiry does not confirm a booking.</p>
    </>}<Action to="/trips">Our journeys</Action></article>
  </Page>
}

export function Missing() {
  return <Page label="404" title="We couldn’t find that page"><Action to="/">Back home</Action></Page>
}

