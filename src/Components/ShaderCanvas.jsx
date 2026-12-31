import { useEffect, useRef } from 'react';

const VERT = `#version 300 es
in vec2 p; out vec2 uv;
void main(){ uv = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;

const HEAD = `#version 300 es
precision highp float;
in vec2 uv; out vec4 color;
uniform vec2 res; uniform float t; uniform vec2 mouse; uniform float leave;
uniform vec4 drops[12]; uniform sampler2D tex;
`;

/* Mansarovar: the photo's own shoreline splits still mountain from moving water.
   Pointer movement over the lake leaves ripples. */
const LAKE = `${HEAD}
const vec3 DEEP = vec3(.024,.188,.290);
void main(){
  const float imgA = 16./9., hi = .572;
  float a = res.x/res.y, s = max(1., a/imgA);
  float hs = .13 + .325*s;                       // shoreline on screen
  float half_ = .5*a/(imgA*s);
  float fx = clamp(mix(.40,.5,smoothstep(.6,1.5,a)), half_, 1.-half_);
  vec2 q = vec2(fx + (uv.x-.5)*a/(imgA*s), 0.);
  vec3 c;
  if(uv.y < hs){
    q.y = hi - (hs-uv.y)/s;
    q += (mouse-.5)*vec2(.006,.004)*smoothstep(hs,0.,uv.y);
    c = texture(tex, clamp(q,.001,.999)).rgb;
  } else {
    float n = (uv.y-hs)/(1.-hs);                 // 0 shore, 1 at your feet
    q.y = mix(hi,1.,n);
    float z = 1./(n+.05);
    float X = (uv.x-.5)*a*z*3.;
    vec2 o = vec2(sin(z*9.+t*1.3+X*.6)+sin(z*5.-t*.9-X*1.1), cos(z*7.+t*1.1+X*.8))*.0022*smoothstep(0.,.35,n);
    float light = 0.;
    for(int i=0;i<12;i++){
      vec4 d = drops[i]; float age = t-d.z;
      if(d.w<=0. || age<0. || age>4.5 || d.y<hs) continue;
      float persp = mix(.22,1.,(d.y-hs)/(1.-hs));
      vec2 v = vec2((uv.x-d.x)*a,(uv.y-d.y)*2.6)/persp;
      float r = length(v)+1e-4;
      float w = sin(r*52.-age*11.)*exp(-abs(r-age*.20)*8.)*exp(-age*.75)*d.w;
      o += v/r*w*.022; light += w;
    }
    q += o; q.y = max(q.y, hi+.004);
    c = texture(tex, clamp(q,.001,.999)).rgb + max(light,0.)*.30 + min(light,0.)*.16;
    c = mix(c, DEEP, smoothstep(.0,.62,n)*.80);
    c += max(light,0.)*vec3(.16,.26,.30)*smoothstep(.2,.8,n);
  }
  float lum = dot(c, vec3(.3,.59,.11));
  c = mix(c, DEEP*(.7+lum*1.1), leave);           // dusk falls as you scroll on
  color = vec4(c,1.);
}`;

/* Survey-map contours that rise around the pointer. */
const CONTOUR = `${HEAD}
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
void main(){
  float a = res.x/res.y; vec2 p = vec2(uv.x*a, uv.y);
  float h = ns(p*1.7+vec2(t*.02,3.))*.65 + ns(p*3.6-vec2(0.,t*.025))*.28;
  h += .34*exp(-dot(p-vec2(mouse.x*a,mouse.y),p-vec2(mouse.x*a,mouse.y))*7.);
  float k = h*15., f = abs(fract(k-.5)-.5)/fwidth(k);
  float major = 1.-step(.5, mod(floor(k+.5),5.));
  float line = (1.-smoothstep(.3,1.4,f))*mix(.20,.50,major);
  vec3 lake = vec3(.024,.188,.290);
  color = vec4(mix(lake*(.86+h*.28), vec3(.651,.867,.949), line*smoothstep(.0,.75,uv.x*.8+.2)), 1.);
}`;

const SHADERS = { lake: LAKE, contour: CONTOUR };

/* Full-bleed WebGL layer. If WebGL is missing it stays transparent and whatever
   sits behind it (a photo or flat colour) shows instead. Paused off screen. */
export default function ShaderCanvas({ shader, image, className = '', scroll }) {
    const ref = useRef(null);

    useEffect(() => {
        const canvas = ref.current;
        const host = canvas.closest('section, header'); // content sits above the canvas and would swallow its events
        const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'low-power' });
        if (!gl) return;

        const program = gl.createProgram();
        for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, SHADERS[shader]]]) {
            const s = gl.createShader(type);
            gl.shaderSource(s, src);
            gl.compileShader(s);
            gl.attachShader(program, s);
            gl.deleteShader(s);
        }
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            console.warn('Shader unavailable:', gl.getProgramInfoLog(program));
            return;
        }
        gl.useProgram(program);
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const attr = gl.getAttribLocation(program, 'p');
        gl.enableVertexAttribArray(attr);
        gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
        const U = (n) => gl.getUniformLocation(program, n);
        const u = { res: U('res'), t: U('t'), mouse: U('mouse'), leave: U('leave'), drops: U('drops') };

        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const drops = new Float32Array(48);
        const mouse = [0.7, 0.4];
        const aim = [0.7, 0.4];
        const start = performance.now();
        const now = () => (performance.now() - start) / 1000;
        let slot = 0, last = [0, 0], nextIdle = 0.6, frame = 0, ready = !image, visible = false, dead = false, texture;

        const drop = (x, y, power) => {
            drops.set([x, y, now(), power], slot * 4);
            slot = (slot + 1) % 12;
        };
        const draw = () => {
            frame = 0;
            if (dead || !ready) return;
            const t = still ? 0 : now();
            if (image && !still && t > nextIdle) { // the lake is never quite still
                drop(0.55 + Math.random() * 0.4, 0.55 + Math.random() * 0.35, 0.55);
                nextIdle = t + 1.8;
            }
            mouse[0] += (aim[0] - mouse[0]) * 0.06;
            mouse[1] += (aim[1] - mouse[1]) * 0.06;
            gl.uniform2f(u.res, canvas.width, canvas.height);
            gl.uniform1f(u.t, t);
            gl.uniform2f(u.mouse, mouse[0], mouse[1]);
            gl.uniform1f(u.leave, scroll ? scroll.get() : 0);
            gl.uniform4fv(u.drops, drops);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            canvas.style.opacity = 1;
            if (visible && !still) frame = requestAnimationFrame(draw);
        };
        const kick = () => { if (!frame) frame = requestAnimationFrame(draw); };

        const resize = new ResizeObserver(() => {
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
            canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
            gl.viewport(0, 0, canvas.width, canvas.height);
            kick();
        });
        resize.observe(canvas);
        const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); });
        seen.observe(canvas);

        const move = (e) => {
            const r = canvas.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width;
            const y = (e.clientY - r.top) / r.height;
            aim[0] = x;
            aim[1] = y;
            const down = e.type === 'pointerdown';
            if (down || Math.hypot(e.clientX - last[0], e.clientY - last[1]) > 46) {
                last = [e.clientX, e.clientY];
                drop(x, y, down ? 1.5 : 0.7);
            }
        };
        host.addEventListener('pointermove', move, { passive: true });
        host.addEventListener('pointerdown', move, { passive: true });

        if (image) {
            const img = new Image();
            img.onload = () => {
                if (dead) return;
                texture = gl.createTexture();
                gl.bindTexture(gl.TEXTURE_2D, texture);
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
                for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
                gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
                ready = true;
                kick();
            };
            img.src = image;
        }

        return () => {
            dead = true;
            cancelAnimationFrame(frame);
            resize.disconnect();
            seen.disconnect();
            host.removeEventListener('pointermove', move);
            host.removeEventListener('pointerdown', move);
            gl.deleteTexture(texture ?? null);
            gl.deleteBuffer(buffer);
            gl.deleteProgram(program);
        };
    }, [shader, image, scroll]);

    return <canvas ref={ref} className={`shader-canvas ${className}`} aria-hidden="true" />;
}
