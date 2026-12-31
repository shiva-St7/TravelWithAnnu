import { useEffect, useRef } from 'react';
import { animate, motion, useInView, useMotionValue, useReducedMotion, useScroll, useTransform } from 'framer-motion';

/* Shared by Home and the inner pages so the whole site moves the same way. */

const ease = [0.22, 1, 0.36, 1];

export function Photo({ src, alt = '', eager = false, style, className = '' }) {
    return (
        <motion.img
            src={src}
            alt={alt}
            loading={eager ? 'eager' : 'lazy'}
            fetchPriority={eager ? 'high' : undefined}
            style={style}
            className={`photo-fill ${className}`}
            onError={(e) => {
                e.currentTarget.style.opacity = 0;
            }}
        />
    );
}

export function Reveal({ children, delay = 0, y = 36, className = '' }) {
    return (
        <motion.div
            className={className}
            initial={{ opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.9, delay, ease }}
        >
            {children}
        </motion.div>
    );
}

/* Image that opens from a rounded slot, then drifts inside its frame as you scroll.
   The outer figure is what we observe: a fully clipped element is never
   reported as "in view", so the wipe has to happen on a child. */
export function ParallaxFigure({ src, alt, className = '', strength = 8, eager = false }) {
    const ref = useRef(null);
    const reduce = useReducedMotion();
    const inView = useInView(ref, { once: true, margin: '-8%' });
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
    const drift = reduce ? 0 : strength;
    const y = useTransform(scrollYProgress, [0, 1], [`-${drift}%`, `${drift}%`]);
    const shut = 'inset(45% 12% 45% 12% round 20px)';
    const open = 'inset(0% 0% 0% 0% round 20px)';

    return (
        <figure ref={ref} className={`figure ${className}`}>
            <motion.div
                className="figure__mask"
                initial={{ clipPath: shut }}
                animate={{ clipPath: inView ? open : shut }}
                transition={{ duration: reduce ? 0 : 1.3, ease }}
            >
                <Photo src={src} alt={alt} eager={eager} style={{ y }} className="figure__img" />
            </motion.div>
        </figure>
    );
}

function Word({ progress, range, children }) {
    const opacity = useTransform(progress, range, [0.2, 1]);
    return <motion.span style={{ opacity }}>{children} </motion.span>;
}

/* Heading that comes into focus word by word with the scroll. */
export function ScrollWords({ text, className = '' }) {
    const ref = useRef(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'end 0.5'] });
    const words = text.split(' ');
    return (
        <h2 ref={ref} className={className}>
            {reduce ? text : words.map((w, i) => (
                <Word key={i} progress={scrollYProgress} range={[i / words.length, Math.min(1, (i + 2) / words.length)]}>{w}</Word>
            ))}
        </h2>
    );
}

/* Number that rolls to each new value. */
export function RollingNumber({ value, from = value }) {
    const reduce = useReducedMotion();
    const current = useMotionValue(from);
    const text = useTransform(current, (v) => Math.round(v).toLocaleString('en-IN'));
    useEffect(() => {
        const controls = animate(current, value, { duration: reduce ? 0 : 1.6, ease });
        return () => controls.stop();
    }, [current, value, reduce]);
    return <motion.span>{text}</motion.span>;
}

export function CountUp({ to, suffix = '' }) {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: '-15% 0px' });
    return (
        <span ref={ref}>
            <RollingNumber value={inView ? to : 0} from={0} />
            {suffix}
        </span>
    );
}
