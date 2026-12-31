import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    AnimatePresence, motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion,
    useScroll, useSpring, useTransform, useVelocity,
} from 'framer-motion';
import {
    ArrowLeft, ArrowRight, BedDouble, Calendar, ChartLine, Clock, FileCheck2, Mountain, Move3d,
    Pause, Plane, Play, Plus, RotateCcw, Users, Utensils, Wind,
} from 'lucide-react';
import { journeys, comingSoon, heroFacts, keyFigures, places, faqs } from '../../data/journeys';
import { CountUp, ParallaxFigure, Photo, Reveal, RollingNumber, ScrollWords } from '../../Components/Motion';
import { AltitudeChart } from '../../Components/AltitudeChart';
import ShaderCanvas from '../../Components/ShaderCanvas';
import './Home.css';

const RouteTerrain = lazy(() => import('../../Components/RouteTerrain'));

/* Images live in public/images/. Swap a file or change a path here to replace a photo.
   The hero's water effect expects a 16:9 photo with the shoreline 57% of the way down. */
const IMG = {
    hero: '/images/dest-mansarovar.jpg',
    intro1: '/images/intro-trail.jpg',
    intro2: '/images/intro-prayer-flags.jpg',
    captain: '/images/captain.jpg',
    cta: '/images/cta-peaks.jpg',
};

const ease = [0.22, 1, 0.36, 1];

const ICONS = { oxygen: Wind, flight: Plane, stay: BedDouble, meals: Utensils, guide: Users, permit: FileCheck2 };

const fmt = (n) => n.toLocaleString('en-IN');
const MEALS = { B: 'Breakfast', L: 'Lunch', D: 'Dinner' };
const mealNames = (meals) => meals.split(' · ').map((m) => MEALS[m] ?? m).join(', ');

/* ==========================================================
   1. HERO – Lake Mansarovar, live water
   ========================================================== */
function Hero() {
    const ref = useRef(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
    const textY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-24%']);
    const lines = ['Walk the Himalayas', 'with someone who has', 'walked them before.'];

    return (
        <section ref={ref} className="hero">
            <div className="hero__scene">
                <Photo src={IMG.hero} alt="Mount Kailash across Lake Mansarovar" eager />
                <ShaderCanvas shader="lake" image={IMG.hero} scroll={scrollYProgress} />
                <div className="hero__shade" />
            </div>

            <motion.div className="hero__content" style={{ y: textY }}>
                <div className="hero__main">
                    <div>
                        <motion.p className="hero__eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.2 }}>
                            Kailash Mansarovar, thoughtfully led
                        </motion.p>
                        <h1>
                            {lines.map((line, i) => (
                                <span className="line" key={line}>
                                    <motion.span initial={{ y: '110%' }} animate={{ y: '0%' }} transition={{ duration: 1.1, delay: 0.25 + i * 0.12, ease }}>
                                        {line}{' '}
                                    </motion.span>
                                </span>
                            ))}
                        </h1>
                    </div>
                    <motion.div className="hero__aside" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.75, ease }}>
                        <p>
                            Small-group pilgrimages to Mount Kailash and Lake Mansarovar, by
                            helicopter or via Lhasa, led personally by Annu.
                        </p>
                        <div className="actions">
                            <a href="#routes" className="btn">Explore the routes <ArrowRight size={18} /></a>
                            <a href="#captain" className="btn btn--ghost-light">Meet your captain</a>
                        </div>
                    </motion.div>
                </div>
                <motion.ul className="hero__facts" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1 }}>
                    {heroFacts.map((f) => (
                        <li key={f.label}>
                            <strong>{f.value}</strong>
                            <span>{f.label}</span>
                        </li>
                    ))}
                </motion.ul>
            </motion.div>
        </section>
    );
}

/* ==========================================================
   2. PLACES – runs faster, and backwards, with your scroll
   ========================================================== */
function Marquee() {
    const reduce = useReducedMotion();
    const ref = useRef(null);
    const inView = useInView(ref);
    const { scrollY } = useScroll();
    const speed = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 300 });
    const pos = useMotionValue(0);
    const x = useTransform(pos, (v) => `${v}%`);
    useAnimationFrame((_, delta) => {
        if (reduce || !inView) return;
        const step = (1.1 + speed.get() * 0.006) * (Math.min(delta, 50) / 1000);
        pos.set((((pos.get() - step) % 50) - 50) % 50);
    });

    return (
        <div ref={ref} className="marquee" aria-hidden="true">
            <motion.div className="marquee__track" style={{ x }}>
                {[...places, ...places].map((p, i) => <span key={i}>{p}<i /></span>)}
            </motion.div>
        </div>
    );
}

/* ==========================================================
   3. INTRO
   ========================================================== */
function Intro() {
    const trust = [
        { Icon: Wind, text: 'Emergency oxygen on both routes' },
        { Icon: Utensils, text: 'Pure vegetarian meals daily' },
        { Icon: Users, text: 'Guided from start to finish' },
    ];

    return (
        <section className="section intro">
            <div className="intro__head">
                <p className="eyebrow">Our philosophy</p>
                <ScrollWords
                    className="display display--big"
                    text="The mountains change people. So we plan every journey slowly, carefully and in good company."
                />
            </div>
            <div className="intro__body">
                <ParallaxFigure src={IMG.intro1} alt="A trail winding into the mountains" className="intro__fig-a" />
                <div className="intro__text">
                    <Reveal>
                        <p className="lead">
                            Choose the swift helicopter route from Lucknow, or the longer
                            journey through Kathmandu and Lhasa. Either way you travel in a
                            small circle, with thoughtful stays and a captain who knows every
                            turn of the trail.
                        </p>
                    </Reveal>
                    <Reveal delay={0.1}>
                        <ul className="trust">
                            {trust.map(({ Icon, text }) => (
                                <li key={text}><Icon size={22} strokeWidth={1.8} /> {text}</li>
                            ))}
                        </ul>
                    </Reveal>
                </div>
                <ParallaxFigure src={IMG.intro2} alt="Prayer flags in the wind" className="intro__fig-b" strength={11} />
            </div>
        </section>
    );
}

/* ==========================================================
   4. JOURNEYS – vertical scroll slides panels sideways
   ========================================================== */
function RoutePanel({ item, progress, parallax }) {
    const x = useTransform(progress, [0, 1], ['5%', '-5%']);
    const { live } = item;

    return (
        <Link to={live ? `/trips?trip=${item.slug}` : `/contact?interest=${item.slug}`} className={`panel tilt ${live ? 'is-live' : ''}`}>
            <div className="panel__media">
                <Photo src={item.image} alt={item.name} style={parallax ? { x } : undefined} className="panel__img" />
            </div>
            <span className={`badge ${live ? 'badge--glow' : ''}`}>{live ? 'Available now' : 'Coming soon'}</span>
            <div className="panel__body">
                <h3>{item.name}</h3>
                <p className="panel__region">{live ? item.route : item.region}</p>
                <div className="panel__more"><p>{live ? item.tagline : item.line}</p></div>
                <div className="panel__foot">
                    <span><Clock size={17} /> {live ? `${item.days} days` : 'Dates to be announced'}</span>
                    <strong>{live ? 'View journey' : 'Plan ahead'} <ArrowRight size={17} /></strong>
                </div>
            </div>
        </Link>
    );
}

function JourneySlider() {
    const reduce = useReducedMotion();
    const sectionRef = useRef(null);
    const trackRef = useRef(null);
    const [dist, setDist] = useState(0);
    const [height, setHeight] = useState(0);
    const [desktop, setDesktop] = useState(true);

    // Layout effect: the section height must be final before App scrolls to a #hash
    useLayoutEffect(() => {
        const measure = () => {
            const isDesk = window.matchMedia('(min-width: 900px) and (min-height: 560px)').matches && !reduce;
            setDesktop(isDesk);
            if (isDesk && trackRef.current) {
                const d = Math.max(0, trackRef.current.scrollWidth - document.documentElement.clientWidth);
                setDist(d);
                setHeight(d + window.innerHeight);
            }
        };
        measure();
        window.addEventListener('resize', measure);
        return () => window.removeEventListener('resize', measure);
    }, [reduce]);

    const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] });
    const x = useTransform(scrollYProgress, [0, 1], [0, -dist]);
    const bar = useSpring(scrollYProgress, { stiffness: 110, damping: 26 });

    const items = [
        ...journeys.map((j) => ({ ...j, live: true })),
        ...comingSoon.map((c) => ({ ...c, live: false })),
    ];

    return (
        <section ref={sectionRef} className={`slider ${desktop ? 'is-sticky' : ''}`} style={desktop && height ? { height } : undefined}>
            <div className="slider__sticky">
                <motion.div ref={trackRef} className="slider__track" style={desktop ? { x } : undefined}>
                    <div className="slider__intro">
                        <p className="eyebrow">Our journeys</p>
                        <h2 className="display">Two ways to reach Kailash</h2>
                        <p className="lead">
                            Both are available now. More Himalayan routes are on the way,
                            so keep scrolling.
                        </p>
                    </div>

                    {items.map((item) => <RoutePanel key={item.slug} item={item} progress={scrollYProgress} parallax={desktop} />)}

                    <div className="slider__end">
                        <p>Looking for something else? Tell us where you dream of going.</p>
                        <Link to="/contact" className="btn">Start a conversation <ArrowRight size={18} /></Link>
                    </div>
                </motion.div>

                {desktop && (
                    <div className="slider__progress" aria-hidden="true"><motion.i style={{ scaleX: bar }} /></div>
                )}
            </div>
        </section>
    );
}

/* ==========================================================
   5. ROUTE EXPLORER – fly the itinerary in 3D, or read the profile
   ========================================================== */
function RouteExplorer() {
    const [slug, setSlug] = useState(journeys[0].slug);
    const [dayIdx, setDayIdx] = useState(0);
    const [view, setView] = useState('3d');
    const [playing, setPlaying] = useState(false);
    const stageRef = useRef(null);
    const near = useInView(stageRef, { once: true, margin: '600px' });
    const visible = useInView(stageRef);
    const journey = journeys.find((j) => j.slug === slug);
    const day = journey.itinerary[dayIdx];
    const last = journey.itinerary.length - 1;
    const flying = playing && visible && dayIdx < last;

    useEffect(() => {
        if (!flying) return;
        const id = setInterval(() => setDayIdx((i) => Math.min(last, i + 1)), 2800);
        return () => clearInterval(id);
    }, [flying, last]);

    const pick = useCallback((i) => {
        setPlaying(false);
        setDayIdx(i);
    }, []);
    const noWebGL = useCallback(() => setView('profile'), []);
    const pickJourney = (s) => {
        setSlug(s);
        setDayIdx(0);
        setPlaying(false);
    };
    const play = () => {
        if (!flying && dayIdx === last) setDayIdx(0);
        setPlaying(!flying);
    };
    const onKeys = (e) => {
        const next = dayIdx + ({ ArrowRight: 1, ArrowLeft: -1 }[e.key] ?? 0);
        if (next === dayIdx || next < 0 || next > last) return;
        e.currentTarget.children[next].focus();
        pick(next);
    };

    return (
        <section id="routes" className="section explorer">
            <div className="explorer__head">
                <Reveal>
                    <p className="eyebrow">Route explorer</p>
                    <h2 className="display">See every day before you go</h2>
                </Reveal>
                <div className="tabs" role="group" aria-label="Choose a journey">
                    {journeys.map((j) => (
                        <button key={j.slug} aria-pressed={slug === j.slug} onClick={() => pickJourney(j.slug)}>
                            {slug === j.slug && <motion.i layoutId="explorer-tab" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
                            <span>{j.short}</span>
                            <small>{j.days} days · ex {j.facts[1].value}</small>
                        </button>
                    ))}
                </div>
            </div>

            <div ref={stageRef} className="stage">
                <div className="stage__view">
                    {view === '3d' ? near && (
                        <Suspense fallback={<p className="stage__wait">Raising the mountains…</p>}>
                            <RouteTerrain key={slug} itinerary={journey.itinerary} active={dayIdx} onSelect={pick} onFail={noWebGL} />
                        </Suspense>
                    ) : (
                        <AltitudeChart journey={journey} active={dayIdx} onSelect={pick} onLake />
                    )}
                </div>

                <p className="stage__alt">
                    <strong><RollingNumber value={day.alt} /> m</strong>
                    <span>High point of day {day.day}</span>
                </p>

                <div className="stage__toggle" role="group" aria-label="View">
                    <button aria-pressed={view === '3d'} onClick={() => setView('3d')}><Move3d size={18} /> 3D route</button>
                    <button aria-pressed={view === 'profile'} onClick={() => setView('profile')}><ChartLine size={18} /> Altitude profile</button>
                </div>

                <div className="stage__card" aria-live={flying ? 'off' : 'polite'}>
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.article
                            key={`${slug}-${dayIdx}`}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -12 }}
                            transition={{ duration: 0.28, ease }}
                        >
                            <p className="stage__place">Day {day.day} · {day.place}</p>
                            <h3>{day.title}</h3>
                            <p>{day.note}</p>
                            <ul>
                                <li><Mountain size={17} /> High point {fmt(day.alt)} m</li>
                                {day.sleep !== day.alt && <li><BedDouble size={17} /> Overnight {fmt(day.sleep)} m</li>}
                                <li><Utensils size={17} /> {mealNames(day.meals)}</li>
                            </ul>
                        </motion.article>
                    </AnimatePresence>
                </div>

                <div className="stage__bar">
                    <button className="btn stage__play" onClick={play}>
                        {flying ? <><Pause size={18} /> Pause</> : <><Play size={18} /> Fly the route</>}
                    </button>
                    <div className="stage__days" role="group" aria-label="Choose a day" onKeyDown={onKeys}>
                        {journey.itinerary.map((d, i) => (
                            <button
                                key={d.day}
                                className={i <= dayIdx ? 'is-walked' : ''}
                                onClick={() => pick(i)}
                                aria-label={`Day ${d.day}: ${d.title}`}
                                aria-current={i === dayIdx ? 'step' : undefined}
                            >
                                {d.day}
                            </button>
                        ))}
                    </div>
                    <div className="stage__arrows">
                        <button onClick={() => pick(dayIdx - 1)} disabled={dayIdx === 0} aria-label="Previous day"><ArrowLeft size={20} /></button>
                        <button onClick={() => pick(dayIdx + 1)} disabled={dayIdx === last} aria-label="Next day"><ArrowRight size={20} /></button>
                    </div>
                </div>
            </div>
            <p className="stage__note">
                {view === '3d'
                    ? 'Drag to look around. Trail height follows the itinerary; the surrounding landscape is illustrative.'
                    : 'Select a day to read more.'}
            </p>

            <AnimatePresence mode="wait" initial={false}>
                <motion.div key={slug} className="explorer__detail" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease }}>
                    <div className="explorer__summary">
                        <h3>{journey.name}</h3>
                        <p>{journey.summary}</p>
                        <p className="explorer__dates"><Calendar size={20} /> {journey.departures}</p>
                        <div className="actions">
                            <Link to={`/contact?trip=${journey.slug}`} className="btn">Enquire about this journey <ArrowRight size={18} /></Link>
                            <Link to={`/trips?trip=${journey.slug}`} className="btn btn--ghost">Full itinerary</Link>
                        </div>
                        <dl className="facts">
                            {journey.facts.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
                        </dl>
                    </div>
                    <div className="includes">
                        <h3>What is included</h3>
                        <ul>
                            {journey.includes.map((inc) => {
                                const Icon = ICONS[inc.icon];
                                return <li key={inc.text}><span><Icon size={22} strokeWidth={1.8} /></span>{inc.text}</li>;
                            })}
                        </ul>
                    </div>
                </motion.div>
            </AnimatePresence>
        </section>
    );
}

/* ==========================================================
   6. KEY FIGURES
   ========================================================== */
function Figures() {
    return (
        <section className="figures">
            <Reveal>
                <p className="eyebrow">A mountain like no other</p>
                <h2 className="display display--big">Sacred to four faiths, walked by few.</h2>
            </Reveal>
            <div className="figures__grid">
                {keyFigures.map((s, i) => (
                    <Reveal key={s.label} delay={i * 0.08} className="stat">
                        <strong><CountUp to={s.to} suffix={s.suffix} /></strong>
                        <span>{s.label}</span>
                    </Reveal>
                ))}
            </div>
        </section>
    );
}

/* ==========================================================
   7. CAPTAIN
   ========================================================== */
function Captain() {
    return (
        <section id="captain" className="section captain">
            <ParallaxFigure src={IMG.captain} alt="Annu, your travel captain" className="captain__fig" strength={7} />
            <div>
                <Reveal>
                    <p className="eyebrow">Meet your captain</p>
                    <h2 className="display">Hello, I'm Anurupa.</h2>
                </Reveal>
                <Reveal delay={0.08}>
                    <blockquote>
                        “I started leading journeys because the mountains gave me
                        something I wanted every traveller to feel.”
                    </blockquote>
                </Reveal>
                <Reveal delay={0.16}>
                    <p className="lead">
                        I plan, walk and travel with every group myself. You will always
                        know who is looking after you, from the first call to the last
                        evening on the trail.
                    </p>
                    <div className="actions">
                        <Link to="/stories" className="btn btn--lake">Read the stories</Link>
                        <Link to="/contact" className="link">Prepare an enquiry <ArrowRight size={18} /></Link>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}

/* ==========================================================
   8. FAQ
   ========================================================== */
function Faq() {
    const [open, setOpen] = useState(0);

    return (
        <section className="section faq">
            <div className="faq__intro">
                <Reveal>
                    <p className="eyebrow">Good to know</p>
                    <h2 className="display">Questions before you go</h2>
                    <p className="lead">Can't find your answer? Include your question in a journey enquiry.</p>
                    <Link to="/contact" className="link">Ask a question <ArrowRight size={18} /></Link>
                </Reveal>
            </div>

            <div>
                {faqs.map((f, i) => {
                    const isOpen = open === i;
                    return (
                        <div key={f.q} className={`faq__item ${isOpen ? 'is-open' : ''}`}>
                            <h3>
                                <button onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen}>
                                    {f.q}
                                    <span><Plus size={20} /></span>
                                </button>
                            </h3>
                            <AnimatePresence initial={false}>
                                {isOpen && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.45, ease }}
                                        className="faq__answer"
                                    >
                                        <p>{f.a}</p>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}

/* ==========================================================
   9. CLOSING – three answers suggest a route.
   Each option points at a journey; the majority wins (three questions, no ties).
   ========================================================== */
const QUESTIONS = [
    { q: 'Where would you like to start?', options: ['Lucknow', 'Kathmandu'] },
    { q: 'How long can you travel?', options: ['10 days', '13 days'] },
    { q: 'What matters more to you?', options: ['More time at the lake and on the mountain', 'Lhasa’s palaces, and time to settle into the altitude'] },
];

function RouteFinder() {
    const [answers, setAnswers] = useState([]);
    const step = answers.length;
    const done = step === QUESTIONS.length;
    const lhasa = answers.filter(Boolean).length;
    const match = journeys[lhasa >= 2 ? 1 : 0];
    const votes = Math.max(lhasa, step - lhasa);

    return (
        <div className="finder" aria-live="polite">
            <div className="finder__steps" aria-hidden="true">
                {QUESTIONS.map((q, i) => <i key={q.q} className={i < step ? 'is-done' : ''} />)}
            </div>
            <AnimatePresence mode="wait" initial={false}>
                <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.3, ease }}>
                    {done ? (
                        <>
                            <p className="finder__count">{votes} of your 3 answers point to</p>
                            <h3>{match.name}</h3>
                            <p>{match.tagline}</p>
                            <div className="actions">
                                <Link to={`/trips?trip=${match.slug}`} className="btn">View itinerary <ArrowRight size={18} /></Link>
                                <button className="link" onClick={() => setAnswers([])}><RotateCcw size={17} /> Start again</button>
                            </div>
                        </>
                    ) : (
                        <>
                            <p className="finder__count">Question {step + 1} of {QUESTIONS.length}</p>
                            <h3>{QUESTIONS[step].q}</h3>
                            <div className="finder__options">
                                {QUESTIONS[step].options.map((o, i) => (
                                    <button key={o} onClick={() => setAnswers([...answers, i])}>{o}<ArrowRight size={20} /></button>
                                ))}
                            </div>
                            {step > 0 && <button className="link" onClick={() => setAnswers(answers.slice(0, -1))}><ArrowLeft size={17} /> Back</button>}
                        </>
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}

function Closing() {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
    const y = useTransform(scrollYProgress, [0, 1], ['-10%', '10%']);

    return (
        <section ref={ref} className="closing">
            <motion.div className="closing__bg" style={{ y }}><Photo src={IMG.cta} alt="" /></motion.div>
            <div className="closing__content">
                <Reveal>
                    <p className="eyebrow">Begin here</p>
                    <h2 className="display display--big">Every journey starts with a conversation.</h2>
                    <p className="lead">
                        Tell us who is travelling and how you like to move. We will suggest
                        the route that fits.
                    </p>
                    <Link to="/contact" className="btn">Plan your journey <ArrowRight size={18} /></Link>
                </Reveal>
                <Reveal delay={0.12}><RouteFinder /></Reveal>
            </div>
        </section>
    );
}

export default function Home() {
    return (
        <main className="home">
            <Hero />
            <Marquee />
            <Intro />
            <JourneySlider />
            <RouteExplorer />
            <Figures />
            <Captain />
            <Faq />
            <Closing />
        </main>
    );
}
