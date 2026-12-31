import { useEffect } from 'react';

/* One listener for the whole site. It gives the hovered .btn or .tilt element the
   pointer position as CSS variables; the look itself lives in index.css. */
export default function useHoverEffects() {
    useEffect(() => {
        const ok = window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)');
        let current = null;
        const release = () => {
            if (!current) return;
            for (const v of ['--tx', '--ty', '--rx', '--ry']) current.style.removeProperty(v);
            current = null;
        };
        const move = (e) => {
            if (!ok.matches || e.pointerType === 'touch') return;
            const el = e.target.closest?.('.btn, .tilt') ?? null;
            if (el !== current) release();
            if (!el) return;
            current = el;
            const r = el.getBoundingClientRect();
            const x = e.clientX - r.left;
            const y = e.clientY - r.top;
            const nx = x / r.width - 0.5;
            const ny = y / r.height - 0.5;
            const set = (k, v) => el.style.setProperty(k, v);
            set('--mx', `${x}px`);
            set('--my', `${y}px`);
            if (el.classList.contains('btn')) {
                set('--tx', `${nx * 10}px`);
                set('--ty', `${ny * 8}px`);
            } else {
                set('--rx', `${-ny * 7}deg`);
                set('--ry', `${nx * 7}deg`);
            }
        };
        document.addEventListener('pointermove', move, { passive: true });
        document.documentElement.addEventListener('pointerleave', release);
        return () => {
            document.removeEventListener('pointermove', move);
            document.documentElement.removeEventListener('pointerleave', release);
        };
    }, []);
}
