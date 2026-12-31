import { useEffect, useLayoutEffect, useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { MotionConfig, motion } from 'framer-motion'
import Navbar from './Components/Navbar/Navbar'
import Footer from './Components/Footer/Footer'
import useHoverEffects from './Components/useHoverEffects'
import Home from './Pages/Home/Home'
import { Trips, Stories, Gallery, Contact, Notice, Missing } from './Pages/Explore'
import './Pages/Explore.css'

/* A sheet of lake blue lifts off each new page. Skipped on the first load. */
function RouteWipe() {
  const {pathname} = useLocation()
  const [first] = useState(pathname)
  const [moved,setMoved] = useState(false)
  if (!moved && pathname !== first) setMoved(true)
  return moved && <motion.div key={pathname} className="route-wipe" initial={{scaleY:1}} animate={{scaleY:0}}
    transition={{duration:.7,ease:[.76,0,.24,1]}}/>
}

export default function App() {
  const {pathname, search, hash, key} = useLocation()
  useHoverEffects()
  useLayoutEffect(() => {
    const target = document.getElementById(hash.slice(1))
    let frame
    if (target) {
      const jump = () => target.scrollIntoView({behavior:'instant'})
      jump()
      frame = requestAnimationFrame(jump) // again once the home slider has set its height
    } else window.scrollTo({top:0, behavior:'instant'})
    return () => cancelAnimationFrame(frame)
  }, [pathname, search, hash, key]) // key: clicking a link to the current page scrolls again
  useEffect(() => {
    const h1 = document.querySelector('h1')
    document.title = (h1?.textContent.trim() || 'Himalayan journeys') + ' | TravelWithAnnu'
  }, [pathname, search])

  return <MotionConfig reducedMotion="user">
    <Navbar/>
    <Routes>
      <Route path="/" element={<Home/>}/>
      <Route path="/trips" element={<Trips/>}/>
      <Route path="/stories/:slug?" element={<Stories/>}/>
      <Route path="/gallery" element={<Gallery/>}/>
      <Route path="/contact" element={<Contact key={search}/>}/>
      <Route path="/privacy" element={<Notice key="privacy" privacy/>}/>
      <Route path="/terms" element={<Notice key="terms"/>}/>
      <Route path="*" element={<Missing/>}/>
    </Routes>
    <Footer/>
    <RouteWipe/>
  </MotionConfig>
}
