import { useId } from 'react';

/* Kailash drawn as an A for Annu. The kora path circles it as the crossbar,
   and the dot is the traveller: on hover it walks the path. */
export default function Logo({ size = 40 }) {
    const id = useId();
    const kora = 'M3.500 33.500C6 40 42 34 44.500 24.500';
    return (
        <svg className="logo-mark" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
            <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="48" height="48">
                <rect width="48" height="48" fill="#fff" />
                <path d={`${kora}V48H3.500Z`} stroke="#000" strokeWidth="9" />
            </mask>
            <path
                mask={`url(#${id})`}
                fill="currentColor"
                d="M24 4c1.900 0 3.300 1 4.200 2.800L43 40H31.500L24 22.500 16.500 40H5L19.800 6.800C20.700 5 22.100 4 24 4Z"
            />
            <path className="logo-mark__kora" d={kora} pathLength="1" fill="none" stroke="var(--glow)" strokeWidth="3.600" strokeLinecap="round" />
            <circle className="logo-mark__dot" r="3.500" fill="var(--glow)" style={{ offsetPath: `path("${kora}")` }} />
        </svg>
    );
}
