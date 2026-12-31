import { useEffect, useRef } from 'react';
import {
    CatmullRomCurve3, Color, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry,
    Scene, ShaderMaterial, SphereGeometry, TubeGeometry, Vector3, WebGLRenderer,
} from 'three';

/* The itinerary as a landscape. Height along the trail is the day's real high point;
   the mountains around it are illustrative. Loaded only when the section is near. */

const LEN = 26;      // trail length in scene units
const TOP = 5.2;     // scene height of 5,650 m
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j);
    return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
};
const ridge = (x, y) => {
    let a = 0, amp = 0.6, f = 1;
    for (let k = 0; k < 4; k++) { a += amp * (1 - Math.abs(noise(x * f, y * f) * 2 - 1)); amp *= 0.45; f *= 2.1; }
    return a;
};

const trailZ = (x) => Math.sin(x * 0.55) * 1.1;

function landscape(itinerary) {
    const last = itinerary.length - 1;
    const X = (i) => (i / last - 0.5) * LEN;
    const altitude = (x) => {
        const p = Math.min(last - 1e-4, Math.max(0, (x / LEN + 0.5) * last));
        const i = Math.floor(p), t = smooth(0, 1, p - i);
        return ((itinerary[i].alt * (1 - t) + itinerary[i + 1].alt * t) / 5650) * TOP;
    };
    const height = (x, z) => {
        const base = altitude(x), dz = z - trailZ(x), away = Math.abs(dz);
        const behind = dz < 0;
        const slope = base * (1 - smooth(0.5, behind ? 13 : 5, away) * (behind ? 0.5 : 0.85));
        const peaks = ridge(x * 0.33 + 4, z * 0.33) * smooth(0.5, 4.5, away) * (0.35 + base * 0.62);
        return slope + peaks * (behind ? 1 : 0.32);
    };
    return { X, altitude, height };
}

const VERT = `varying float h; varying vec3 n; varying vec3 w;
void main(){ h=position.y; n=normal; w=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const FRAG = `varying float h; varying vec3 n; varying vec3 w;
uniform vec3 lake, glacier, glow, focus;
void main(){
  vec3 N=normalize(n);
  float sun=max(dot(N,normalize(vec3(-.55,.62,.45))),0.);
  vec3 low=mix(lake*1.25, mix(lake,glacier,.42), smoothstep(0.,3.4,h));
  vec3 c=mix(low, vec3(1.), smoothstep(4.1,6.2,h+N.y*1.1-.6)*.92);
  c*=mix(lake*1.1+.12, vec3(1.), .12+sun*.86);
  c=mix(c, c*mix(vec3(1.),glow+.25,.45), smoothstep(5.,7.5,h)*sun);
  float k=h*4.; float f=abs(fract(k-.5)-.5)/fwidth(k);
  c=mix(c, glacier, (1.-smoothstep(.2,1.3,f))*.34);
  float d=distance(w.xz,focus.xz);
  c=mix(c, glow, (1.-smoothstep(.02,.09,abs(d-.62)))*.9);
  float edge=smoothstep(8.,14.,length(w.xz-focus.xz));
  gl_FragColor=vec4(mix(c,lake,edge),1.);
}`;

export default function RouteTerrain({ itinerary, active, onSelect, onFail }) {
    const host = useRef(null);
    const labels = useRef(null);
    const state = useRef({ active });

    useEffect(() => {
        state.current.active = active;
        state.current.kick?.();
    }, [active]);

    useEffect(() => {
        const box = host.current;
        const tags = [...labels.current.children];
        const shared = state.current;
        let renderer;
        try {
            renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        } catch {
            onFail();
            return;
        }
        const css = (v) => new Color(getComputedStyle(document.documentElement).getPropertyValue(v).trim()).convertLinearToSRGB();
        const lake = css('--lake'), glacier = css('--glacier'), glow = css('--glow');
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
        renderer.outputColorSpace = 'srgb-linear'; // colours are already display values
        renderer.setClearColor(lake);
        renderer.domElement.setAttribute('aria-hidden', 'true');
        box.prepend(renderer.domElement);

        const { X, height } = landscape(itinerary);
        const last = itinerary.length - 1;
        const scene = new Scene();
        const camera = new PerspectiveCamera(38, 1, 0.1, 80);

        const ground = new PlaneGeometry(LEN + 16, 26, 300, 170);
        ground.rotateX(-Math.PI / 2);
        const pos = ground.attributes.position;
        for (let i = 0; i < pos.count; i++) pos.setY(i, height(pos.getX(i), pos.getZ(i)));
        ground.computeVertexNormals();
        const uniforms = { lake: { value: lake }, glacier: { value: glacier }, glow: { value: glow }, focus: { value: new Vector3() } };
        const land = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms });
        scene.add(new Mesh(ground, land));

        const at = (p) => { const x = X(p), z = trailZ(x); return new Vector3(x, height(x, z), z); };
        const samples = Array.from({ length: 241 }, (_, i) => at((i / 240) * last).add(new Vector3(0, 0.07, 0)));
        const curve = new CatmullRomCurve3(samples);
        const SEG = 480, SIDES = 6;
        // default (not arc-length) sampling keeps tube position proportional to the day
        curve.getPointAt = curve.getPoint;
        curve.getTangentAt = curve.getTangent;
        const rail = new TubeGeometry(curve, SEG, 0.022, SIDES);
        const walked = new TubeGeometry(curve, SEG, 0.055, SIDES);
        const pale = new MeshBasicMaterial({ color: 0xffffff });
        const warm = new MeshBasicMaterial({ color: glow });
        scene.add(new Mesh(rail, pale), new Mesh(walked, warm));
        const ball = new SphereGeometry(1, 20, 14);
        const stops = itinerary.map((_, i) => {
            const m = new Mesh(ball, pale);
            m.position.copy(at(i)).y += 0.09;
            scene.add(m);
            return m;
        });
        const walker = new Mesh(ball, warm);
        walker.scale.setScalar(0.17);
        scene.add(walker);

        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let p = shared.active, yaw = -0.25, yawAim = -0.25, frame = 0, visible = true, dragging = false, px = 0, before = 0;
        const v = new Vector3();

        const draw = (time) => {
            frame = 0;
            const dt = Math.min(0.12, (time - before) / 1000 || 0.016);
            before = time;
            const k = still ? 1 : 1 - Math.exp(-dt * 3.2);
            const target = shared.active;
            p += (target - p) * k;
            yaw += (yawAim - yaw) * (still ? 1 : 1 - Math.exp(-dt * 7));
            const spot = at(p);
            uniforms.focus.value.copy(spot);
            walker.position.copy(spot).y += 0.14;
            walked.setDrawRange(0, Math.round((p / last) * SEG) * SIDES * 6);
            stops.forEach((m, i) => { m.scale.setScalar(i === target ? 0.001 : 0.085); m.material = i < p ? warm : pale; });

            const w = box.clientWidth, h = box.clientHeight;
            const far = w < 700 ? 10.5 : 9;
            const lift = 3.6 + (TOP - spot.y) * 0.35;
            camera.position.set(spot.x + Math.sin(yaw) * far, spot.y + lift, spot.z + Math.cos(yaw) * far);
            camera.lookAt(spot.x, spot.y + (w < 700 ? 0.2 : 0.1), spot.z);
            renderer.render(scene, camera);

            tags.forEach((tag, i) => {
                v.copy(stops[i].position).y += 0.3;
                v.project(camera);
                const show = v.z < 1 && Math.abs(v.x) < 0.97 && Math.abs(v.y) < 0.94;
                tag.style.visibility = show ? 'visible' : 'hidden';
                tag.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px) translate(-50%, -100%)`;
            });
            const moving = Math.abs(target - p) > 0.002 || Math.abs(yawAim - yaw) > 0.001;
            if (visible && moving) frame = requestAnimationFrame(draw);
        };
        const kick = () => { if (!frame) { before = performance.now(); frame = requestAnimationFrame(draw); } };
        shared.kick = kick;

        const resize = new ResizeObserver(() => {
            renderer.setSize(box.clientWidth, box.clientHeight);
            camera.aspect = box.clientWidth / box.clientHeight;
            camera.updateProjectionMatrix();
            kick();
        });
        resize.observe(box);
        const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); });
        seen.observe(box);

        const down = (e) => { if (e.target.closest('button')) return; dragging = true; px = e.clientX; box.setPointerCapture(e.pointerId); };
        const move = (e) => {
            if (!dragging) return;
            yawAim = Math.max(-1.15, Math.min(1.15, yawAim - (e.clientX - px) * 0.006));
            px = e.clientX;
            kick();
        };
        const up = () => { dragging = false; };
        const lost = (e) => { e.preventDefault(); onFail(); };
        box.addEventListener('pointerdown', down);
        box.addEventListener('pointermove', move);
        box.addEventListener('pointerup', up);
        box.addEventListener('pointercancel', up);
        renderer.domElement.addEventListener('webglcontextlost', lost);

        return () => {
            cancelAnimationFrame(frame);
            shared.kick = undefined;
            resize.disconnect();
            seen.disconnect();
            box.removeEventListener('pointerdown', down);
            box.removeEventListener('pointermove', move);
            box.removeEventListener('pointerup', up);
            box.removeEventListener('pointercancel', up);
            renderer.domElement.removeEventListener('webglcontextlost', lost);
            for (const d of [ground, land, rail, walked, ball, pale, warm]) d.dispose();
            renderer.dispose();
            renderer.forceContextLoss();
            renderer.domElement.remove();
        };
    }, [itinerary, onFail]);

    return (
        <div ref={host} className="terrain">
            {/* Pointer shortcuts only: the day buttons below the scene do the same for keyboards */}
            <div ref={labels} aria-hidden="true">
                {itinerary.map((d, i) => (
                    <button key={d.day} tabIndex={-1} className={`terrain__tag ${i === active ? 'is-active' : ''}`} onClick={() => onSelect(i)}>
                        {i === active ? `Day ${d.day}` : d.day}
                    </button>
                ))}
            </div>
        </div>
    );
}
