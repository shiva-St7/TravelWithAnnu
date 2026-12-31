import { useState } from 'react';
import { motion } from 'framer-motion';
import './Charts.css';

const ease = [0.22, 1, 0.36, 1];
const fmt = (n) => n.toLocaleString('en-IN');

/* One route's high point per day. Hover or drag to scrub, click or press Enter to pick. */
export function AltitudeChart({ journey, active, onSelect, onLake = false }) {
    const days = journey.itinerary;
    const W = 880, H = 340, L = 64, R = 28, T = 48, B = 46;
    const X = (i) => L + (i / (days.length - 1)) * (W - L - R);
    const Y = (v) => T + (1 - v / 6000) * (H - T - B);
    const pts = days.map((d, i) => [X(i), Y(d.alt)]);
    const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
    const area = `${line} L${X(days.length - 1)} ${Y(0)} L${X(0)} ${Y(0)} Z`;
    const peak = days.reduce((a, d, i) => (d.alt > days[a].alt ? i : a), 0);
    const [ax, ay] = pts[active] ?? [];

    const scrub = (e) => {
        if (e.type === 'pointermove' && !e.buttons) return;
        const r = e.currentTarget.getBoundingClientRect();
        const i = Math.round((((e.clientX - r.left) / r.width) * W - L) / ((W - L - R) / (days.length - 1)));
        const next = Math.min(days.length - 1, Math.max(0, i));
        if (next !== active) onSelect(next);
    };

    return (
        <div className={`chart ${onLake ? 'chart--lake' : ''}`}>
            <svg
                key={journey.slug}
                viewBox={`0 0 ${W} ${H}`}
                role="group"
                aria-label={`Altitude profile for ${journey.name}`}
                onPointerDown={scrub}
                onPointerMove={scrub}
            >
                {[0, 2000, 4000, 6000].map((v) => (
                    <g key={v} className="chart__grid">
                        <line x1={L} x2={W - R} y1={Y(v)} y2={Y(v)} />
                        <text x={L - 10} y={Y(v) + 4} textAnchor="end">{fmt(v)} m</text>
                    </g>
                ))}
                <motion.path d={area} className="chart__area" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, delay: 0.5 }} />
                <motion.path d={line} className="chart__line" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, ease }} />
                {ax != null && (
                    <motion.line className="chart__guide" y1={T - 6} y2={Y(0)} initial={false} animate={{ x1: ax, x2: ax }} transition={{ duration: 0.4, ease }} />
                )}
                <text className="chart__peak" x={pts[peak][0]} y={pts[peak][1] - 18} textAnchor="middle">{journey.peakLabel}</text>
                {pts.map(([x, y], i) => (
                    <g
                        key={i}
                        className={`chart__dot ${i === active ? 'is-active' : ''}`}
                        role="button"
                        tabIndex={0}
                        aria-label={`Day ${i + 1}: ${days[i].title}, ${fmt(days[i].alt)} metres`}
                        onKeyDown={(e) => {
                            if (e.key !== 'Enter' && e.key !== ' ') return;
                            e.preventDefault(); // Space would scroll the page
                            onSelect(i);
                        }}
                    >
                        <circle cx={x} cy={y} r={5} />
                        <text x={x} y={H - 18} textAnchor="middle">{i + 1}</text>
                    </g>
                ))}
                {ax != null && (
                    <motion.circle className="chart__halo" r={11} initial={false} animate={{ cx: ax, cy: ay }} transition={{ duration: 0.4, ease }} />
                )}
                <text className="chart__axis" x={L - 10} y={H - 18} textAnchor="end">Day</text>
            </svg>
        </div>
    );
}

/* Both routes on one scale, with a crosshair that reads out the same day on each. */
export function RouteCompareChart({ journeys }) {
    const [day, setDay] = useState(7);
    const W = 960, H = 380, L = 64, R = 30, T = 44, B = 44;
    const most = Math.max(...journeys.map((j) => j.days));
    const X = (d) => L + ((d - 1) / (most - 1)) * (W - L - R);
    const Y = (v) => T + (1 - v / 6000) * (H - T - B);
    const track = (e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const d = Math.round((((e.clientX - r.left) / r.width) * W - L) / ((W - L - R) / (most - 1))) + 1;
        setDay(Math.min(most, Math.max(1, d)));
    };

    return (
        <div className="compare-chart">
            <div className="compare-chart__read">
                <label htmlFor="compare-day">Day {day}</label>
                <input id="compare-day" type="range" min="1" max={most} value={day} onChange={(e) => setDay(+e.target.value)} />
                {journeys.map((j, s) => {
                    const d = j.itinerary[day - 1];
                    return (
                        <div key={j.slug} className={`compare-chart__series s${s + 1}`}>
                            <span>{j.short}</span>
                            <strong>{d ? `${fmt(d.alt)} m` : 'Home'}</strong>
                            <p>{d ? d.title : `This route ends on day ${j.days}`}</p>
                        </div>
                    );
                })}
            </div>
            <div className="chart">
                <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="High point of each day on both routes" onPointerMove={track} onPointerDown={track}>
                    {[0, 2000, 4000, 6000].map((v) => (
                        <g key={v} className="chart__grid">
                            <line x1={L} x2={W - R} y1={Y(v)} y2={Y(v)} />
                            <text x={L - 10} y={Y(v) + 4} textAnchor="end">{fmt(v)} m</text>
                        </g>
                    ))}
                    {Array.from({ length: most }, (_, i) => (
                        <text key={i} className="chart__axis" x={X(i + 1)} y={H - 14} textAnchor="middle">{i + 1}</text>
                    ))}
                    <text className="chart__axis" x={L - 22} y={H - 14} textAnchor="end">Day</text>
                    <line className="chart__guide" x1={X(day)} x2={X(day)} y1={T - 10} y2={Y(0)} />
                    {journeys.map((j, s) => (
                        <motion.polyline
                            key={j.slug}
                            className={`compare-line s${s + 1}`}
                            points={j.itinerary.map((d) => `${X(d.day)},${Y(d.alt)}`).join(' ')}
                            initial={{ pathLength: 0 }}
                            whileInView={{ pathLength: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 1.6, delay: s * 0.25, ease }}
                        />
                    ))}
                    {journeys.map((j, s) => j.itinerary[day - 1] && (
                        <circle key={j.slug} className={`compare-dot s${s + 1}`} cx={X(day)} cy={Y(j.itinerary[day - 1].alt)} r="7" />
                    ))}
                </svg>
            </div>
        </div>
    );
}
