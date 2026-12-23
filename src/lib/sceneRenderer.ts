/**
 * Small WebGL renderer for the hero: turns a flat picture + mask into a living scene —
 * the car and products stay perfectly still while smoke drifts behind them, snow falls, the floor shimmers,
 * lights glow, and scenes change with a sweep of light. No libraries (≈ 4 KB).
 */
import { SCENES, sceneSrc, type Scene } from '@/config/scenes'

const VERT = `attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`

const FRAG = `precision mediump float;
varying vec2 v;
uniform sampler2D uA,uAd,uB,uBd;
uniform float uMix,uTime,uScroll,uPower,uAspect;
uniform vec4 uLA[4],uLB[4];
uniform vec2 uFA,uFB; // snow, haze
const float R=1.6;

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+7.1;a*=.5;}return s;}

float snow(vec2 uv){
  float s=0.;
  for(int i=0;i<3;i++){
    float k=float(i),sc=14.+k*11.;
    vec2 q=uv*vec2(R,1.)*sc;
    q.y-=uTime*(2.6+k*.9);q.x+=sin(uTime*.5+k*2.+floor(q.y)*.7)*.3+uTime*.35;
    vec2 c=floor(q),f=fract(q)-.5;
    float h=hash(c+k*17.);
    vec2 o=(vec2(h,fract(h*37.))-.5)*.6;
    s+=step(.72,h)*smoothstep(.13,.0,length(f-o))*(.75-k*.18);
  }
  return s;
}

vec3 scene(sampler2D img,sampler2D dep,vec2 uv,vec4 l0,vec4 l1,vec4 l2,vec4 l3,vec2 fx){
  // Slow push-in on scroll (the whole picture together, so nothing bends)
  uv=(uv-vec2(.45,.55))*(1.-.10*uScroll)/1.045+vec2(.45,.55);
  vec2 q=uv;
  vec2 mask=texture2D(dep,uv).rg;
  float car=clamp(mask.g/.62,0.,1.);
  // Car + products next to it: smoke must not flicker over them
  float solid=max(car,smoothstep(.45,.85,mask.r)*(1.-smoothstep(.69,.73,uv.y)));
  // Wet floor shimmer
  float floorK=smoothstep(.72,.95,uv.y)*(1.-car);
  q.x+=sin(uv.y*90.-uTime*1.5+noise(uv*14.)*5.)*.0016*floorK;
  vec3 c=texture2D(img,q).rgb;
  float lum=dot(c,vec3(.3,.6,.1));
  // Drifting smoke: re-lights the haze that is already in the picture
  float n=fbm(vec2(uv.x*3.6-uTime*.07,uv.y*4.2+uTime*.035)+fbm(uv*3.+uTime*.05));
  c*=1.+(n-.47)*2.1*fx.y*(1.-solid)*(1.-floorK*.7);
  // Reflection travelling over the bodywork
  float sw=fract(uTime*.085)*2.4-.7;
  float band=exp(-pow((uv.x+uv.y*.35-sw)*9.,2.));
  c+=band*car*lum*vec3(.55,.62,.6);
  // Lights off → only a dim silhouette
  float body=mix(.16,1.,uPower);
  c=mix(vec3(lum)*vec3(.75,.85,1.),c,.35+.65*uPower)*body;
  // Lamps: a soft halo + a thin horizontal flare. The emblem breathes and never fully goes out.
  for(int i=0;i<4;i++){
    vec4 L=i==0?l0:i==1?l1:i==2?l2:l3;
    vec2 e=(uv-L.xy)*vec2(R,1.);
    float r=length(e);
    float glow=exp(-r*r/(L.z*L.z*.35))*.42+.0022/(r*r*18.+.012)*.32;
    glow+=exp(-abs(e.y)*260.)*exp(-abs(e.x)*9.)*.30;
    float on=i==0?max(uPower,.75)*(.82+.18*sin(uTime*1.7)):uPower;
    c+=glow*L.w*on*vec3(.86,.95,1.);
  }
  if(fx.x>.5)c+=snow(uv)*(.25+.55*(1.-car))*vec3(1.,.93,.88)*body;
  return c;
}

void main(){
  // object-fit: cover
  vec2 uv=v;
  if(uAspect>R)uv.y=(uv.y-.55)*R/uAspect+.55;else uv.x=(uv.x-.5)*uAspect/R+.5;
  vec3 c;
  if(uMix<=0.)c=scene(uA,uAd,uv,uLA[0],uLA[1],uLA[2],uLA[3],uFA);
  else{
    float e=(uv.x*.8+uv.y*.2)+(noise(uv*5.+uTime*.2)-.5)*.16;
    float x=mix(-.2,1.2,uMix);
    if(e<x)c=scene(uB,uBd,uv,uLB[0],uLB[1],uLB[2],uLB[3],uFB);
    else c=scene(uA,uAd,uv,uLA[0],uLA[1],uLA[2],uLA[3],uFA);
    float g=abs(e-x);
    c+=(exp(-g*70.)*.9+exp(-g*14.)*.28)*vec3(.44,.86,.24);
  }
  c+=(hash(gl_FragCoord.xy+fract(uTime))-.5)*.022;
  gl_FragColor=vec4(c,1.);
}`

interface Loaded { img: WebGLTexture; depth: WebGLTexture }

export interface SceneRenderer {
  show: (i: number) => void
  setLights: (on: boolean) => void
  setScroll: (v: number) => void
  destroy: () => void
}

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((ok, fail) => {
    const im = new Image()
    im.onload = () => ok(im)
    im.onerror = fail
    im.src = src
  })

/** Returns null when WebGL isn't available — the plain <img> stays visible */
export function createSceneRenderer(canvas: HTMLCanvasElement, opts: { still: boolean; onReady: () => void }): SceneRenderer | null {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' })
  if (!gl) return null

  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (import.meta.env.DEV && !gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
    return s
  }
  const prog = gl.createProgram()!
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.bindAttribLocation(prog, 0, 'p')
  const loc = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

  const u = (n: string) => gl.getUniformLocation(prog, n)
  const U = {
    mix: u('uMix'), time: u('uTime'), scroll: u('uScroll'), power: u('uPower'), aspect: u('uAspect'),
    la: u('uLA'), lb: u('uLB'), fa: u('uFA'), fb: u('uFB'),
  }
  ;['uA', 'uAd', 'uB', 'uBd'].forEach((n, i) => gl.uniform1i(u(n), i))

  const texture = (im: HTMLImageElement) => {
    const t = gl.createTexture()!
    gl.activeTexture(gl.TEXTURE7)
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im)
    for (const [k, val] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) {
      gl.texParameteri(gl.TEXTURE_2D, k, val)
    }
    return t
  }

  const small = window.innerWidth < 768
  const cache = new Map<number, Promise<Loaded>>()
  const load = (i: number) => {
    let p = cache.get(i)
    if (!p) {
      const id = SCENES[i].id
      p = Promise.all([loadImage(sceneSrc(id, small ? 960 : 1600)), loadImage(`/images/scenes/${id}-depth.webp`)]).then(([a, b]) => ({ img: texture(a), depth: texture(b) }))
      p.catch(() => cache.delete(i))
      cache.set(i, p)
    }
    return p
  }

  let dead = false
  let current = 0
  let wanted = 0
  let incoming: number | null = null
  let mixStart = 0
  let power = 1
  let powerTo = 1
  let scroll = 0
  let raf = 0
  let visible = true
  let ready = false
  let last = 0
  let time = 0
  // Starts sharp; drops resolution once if the device can't keep up
  let quality = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.4)
  let slow = 0

  const bind = (unit: number, t: WebGLTexture) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, t)
  }
  const use = (slot: 'a' | 'b', i: number, t: Loaded) => {
    const s: Scene = SCENES[i]
    bind(slot === 'a' ? 0 : 2, t.img)
    bind(slot === 'a' ? 1 : 3, t.depth)
    gl.uniform4fv(slot === 'a' ? U.la : U.lb, s.lights.flat())
    gl.uniform2f(slot === 'a' ? U.fa : U.fb, s.snow, s.haze)
  }

  const resize = () => {
    const w = Math.max(1, Math.round(canvas.clientWidth * quality))
    const h = Math.max(1, Math.round(canvas.clientHeight * quality))
    if (canvas.width === w && canvas.height === h) return
    canvas.width = w
    canvas.height = h
    gl.viewport(0, 0, w, h)
  }

  const draw = (now: number) => {
    raf = 0
    if (dead || !ready) return
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
    if (last && now - last > 34 && now - last < 200) slow++
    else slow = Math.max(0, slow - 0.5)
    if (slow > 25 && quality > 0.8) {
      quality *= 0.7
      slow = 0
    }
    last = now
    time += dt
    resize()
    power += (powerTo - power) * Math.min(1, dt * 5)
    let k = 0
    if (incoming !== null) {
      k = opts.still ? 1 : Math.min(1, (now - mixStart) / 1500)
      if (k >= 1) {
        const done = incoming
        incoming = null
        current = done
        void load(done).then((t) => {
          if (dead) return
          use('a', done, t)
          if (wanted !== current) begin(wanted)
        })
      }
      k = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2
    }
    // Keeps showing slot B on the very last frame, slot A takes over in the next one
    gl.uniform1f(U.mix, k)
    gl.uniform1f(U.time, time)
    gl.uniform1f(U.scroll, scroll)
    gl.uniform1f(U.power, power)
    gl.uniform1f(U.aspect, canvas.width / canvas.height)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (visible && (!opts.still || Math.abs(power - powerTo) > 0.01 || incoming !== null)) tick()
  }
  const tick = () => {
    if (!raf && !dead) raf = requestAnimationFrame(draw)
  }

  const begin = (i: number) => {
    void load(i)
      .then((t) => {
        if (dead || incoming !== null || wanted !== i || i === current) return
        use('b', i, t)
        incoming = i
        mixStart = performance.now()
        tick()
      })
      .catch(() => {})
  }

  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    last = 0
    if (visible) tick()
  })
  io.observe(canvas)
  const onLost = (e: Event) => {
    e.preventDefault()
    canvas.style.opacity = '0'
    api.destroy()
  }
  canvas.addEventListener('webglcontextlost', onLost)

  const api: SceneRenderer = {
    show(i) {
      wanted = i
      if (ready && incoming === null && i !== current) begin(i)
    },
    setLights(on) {
      powerTo = on ? 1 : 0
      tick()
    },
    setScroll(v) {
      scroll = opts.still ? 0 : v
    },
    destroy() {
      dead = true
      cancelAnimationFrame(raf)
      io.disconnect()
      canvas.removeEventListener('webglcontextlost', onLost)
    },
  }

  void load(0)
    .then((t) => {
      if (dead) return
      use('a', 0, t)
      use('b', 0, t)
      ready = true
      opts.onReady()
      tick()
      if (wanted !== 0) begin(wanted)
    })
    .catch(() => {})
  return api
}
