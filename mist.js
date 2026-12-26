// One continuous room. Six photographs with depth: mist drifts behind her and in front of her, and parts where you touch it.
(() => {
const cv = document.getElementById('mist'), gl = cv.getContext('webgl', { antialias: false });
const M = window.MIST = { s: 0, full: 0, pale: 0, local: [0, 0, 0, 0, 0, 0] };
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const arrived = () => document.documentElement.classList.add('in');       // she is here, so her name can surface
const fail = () => { document.documentElement.classList.add('no-gl'); arrived(); };
setTimeout(arrived, 5000);
if (!gl) return fail();
/* at: the part of the photo to keep in view, wide then phone
   move: slide her aside on wide screens. side: thick mist for the words, -left +right
   foot: shade at the bottom, wide then phone. low: pale mist at the bottom on phones */
const shots = [
  { f: 'gaze',    w: 1161, h: 941, at: [[.50, .10], [.56, .3]], move: 0,    side: 0,    foot: [.74, .9], low: 0 },
  { f: 'reach',   w: 1167, h: 953, at: [[.50, .42], [.70, .4]], move: .03,  side: -.72, foot: [0, .92],  low: 0 },
  { f: 'profile', w: 1167, h: 939, at: [[.50, .10], [.52, .3]], move: -.27, side: 1,    foot: [0, 0],    low: 0 },
  { f: 'turned',  w: 1161, h: 936, at: [[.50, .10], [.63, .3]], move: -.25, side: 1,    foot: [0, 0],    low: 1 },
  { f: 'lowered', w: 1164, h: 945, glass: true, side: 0,        foot: [.55, .85], low: 0 },     // the glass room: her eyes in the sky, still water below
  { f: 'corner',  w: 1161, h: 950, at: [[.50, .02], [.60, .3]], move: .12,  side: -1,   foot: [0, .97],  low: 0 }];
const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
const pr = gl.createProgram();
gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'));
gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 v;
uniform sampler2D A,B,Am,Bm,trail,E;uniform vec4 eye;uniform vec4 fa,fb,sa,sb;uniform vec2 res,lean;uniform float t,mixer,arrive,full,brow,za,zb,drift;
const vec3 PALE=vec3(.875,.922,.908),DARK=vec3(.035,.07,.06);
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fog(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.;a*=.5;}return s;}
// clear sky with her eyes held in it like a reflection in a window
vec3 sky(vec2 p,float fr){
  vec3 c=mix(vec3(.50,.63,.73),vec3(.79,.84,.89),smoothstep(0.,.40,p.y)); c=mix(c,vec3(.95,.83,.84),smoothstep(.30,.58,p.y));
  c=mix(c,vec3(.93,.96,.97),smoothstep(.45,.85,fr)*.45);
  vec2 e=(p-eye.xy)/eye.zw+.5+lean*vec2(.010,.008); vec2 s=smoothstep(vec2(0.),vec2(.16,.34),e)*smoothstep(vec2(0.),vec2(.16,.30),1.-e);
  vec3 k=texture2D(E,e).rgb; k=pow(k,vec3(.72)); float l=dot(k,vec3(.3,.6,.1)); k=mix(vec3(l),k,.55)*vec3(1.02,1.03,1.08);
  return mix(c,mix(c*(.42+k*.95),k,.35),s.x*s.y*.78);
}
const float hy=.575;
vec3 view(vec2 p,float fr,float hand){                              // sky that melts into still water. no hard horizon
  float d=max(0.,p.y-hy)/(1.-hy), far=1./(d+.30); vec2 g=vec2((p.x-.5)*res.x/res.y*far*1.3,far*3.);
  float r=(n(g+vec2(t*.05,t*.16))-.5)*smoothstep(0.,.35,d); r+=hand*.10*sin(length(v)*60.-t*3.)*smoothstep(0.,.3,d);
  vec3 c=p.y<hy?sky(p,fr):sky(vec2(p.x+r*.05,hy-(p.y-hy)*.95+r*.09),fr);
  c*=mix(vec3(1.),vec3(.62,.74,.80),smoothstep(0.,.9,d));
  float band=(p.y-hy)/.13; return mix(c,vec3(.93,.90,.92),exp(-band*band)*(.50+.25*fr));   // mist lying on the water
}
vec4 glassroom(sampler2D I,sampler2D K,vec4 f,vec4 s,float z,vec2 w,float fr,float hand){
  vec2 u=v+w*.6; vec3 c=view(vec2(u.x,v.y),fr,hand);
  vec2 o=u+lean*.014-(v-vec2(.5,.6))*.04*z, q=o*f.xy+f.zw; float raw=texture2D(K,q).r, m=smoothstep(.42,.92,raw);
  // her jacket is clear glass: the sea and sky show through it, bent. face and hair stay as photographed
  vec2 g2=vec2(0.); for(int i=0;i<8;i++){ float a=float(i)*.7854; vec2 k=vec2(cos(a),sin(a)); g2+=k*texture2D(K,q+k*vec2(1.,1.22)*.022).r; } g2*=.25;
  vec3 her=texture2D(I,q).rgb; float l=dot(her,vec3(.3,.6,.1)), solid=1.-smoothstep(.90,2.05,length((q-vec2(.582,.205))/vec2(.118,.160))+(n(q*vec2(26.,14.))-.5)*.35);   // everything above the collar is simply her
  vec2 bent=u-g2*vec2(.05,.06); vec3 thru=view(bent,fr,hand);
  float up=smoothstep(.95,.30,q.y);                                // more of the real jacket near her shoulders, clearer lower down
  vec3 glass=mix(thru*vec3(.84,.90,.95),min(her,vec3(.26))+vec3(.05,.07,.09),.34+.30*up);
  float rimg=clamp(length(g2)*1.3,0.,1.); glass+=smoothstep(.05,.30,l)*vec3(.17,.19,.22)*(1.-rimg); glass+=vec3(.84,.90,1.)*rimg*rimg*.26;
  her=pow(her,vec3(.80))*vec3(1.03,1.02,1.08); her=mix(thru,her,.95);
  c=mix(c,mix(glass,her,solid),m);
  c=mix(c,DARK,s.y*smoothstep(.55,1.,v.y));
  return vec4(c,clamp(raw*(1.-raw)*3.,0.,1.)*.8*(1.-s.y*smoothstep(.6,1.,v.y)));
}
// s: side, foot, low, glass
vec4 room(sampler2D I,sampler2D K,vec4 f,vec4 s,float z,vec2 w,float back,float fr,float hand){
  if(s.w>.5) return glassroom(I,K,f,s,z,w,fr,hand);
  vec2 u=v+w; float m=texture2D(K,u*f.xy+f.zw).r;
  vec2 near=lean*.020+(v-vec2(.5,.45))*-.05*z;                    // she moves more than the wall behind her
  u+=near*m-lean*.006*(1.-m); vec2 q=u*f.xy+f.zw; m=texture2D(K,q).r;
  vec3 c=texture2D(I,q).rgb; c*=mix(vec3(1.),vec3(.95,1.01,1.05),smoothstep(.1,.7,c.g));
  c=mix(c,PALE*.97,back*(1.-m)*(1.-hand*.7));
  float x=s.x>0.?smoothstep(.32,.69,v.x):smoothstep(.52,.13,v.x);
  float veil=clamp(abs(s.x)*x*(.92+.22*fr),0.,1.); veil=pow(veil,1.+m*1.5);
  c=mix(c,PALE,veil);
  c=mix(c,DARK,s.y*smoothstep(.42,1.,v.y));
  float around=0.; for(int i=0;i<8;i++){ float a=float(i)*.7854; around+=texture2D(K,q+vec2(cos(a),sin(a)*1.22)*.016).r; }
  float low=s.z*.97*smoothstep(.30,.60,v.y+(fr-.5)*.16), edge=clamp(around*.125*(1.-m)*2.2+m*(1.-around*.125)*1.2,0.,1.);
  return vec4(mix(c,PALE,low),edge*(1.-veil)*(1.-low)*(1.-s.y*smoothstep(.5,1.,v.y)));
}
void main(){
  float asp=res.x/res.y; vec2 q=vec2(v.x*asp,v.y);
  float f=fog(q*1.4+vec2(t*.030,-t*.014+drift*.5)), g=fog(q*2.4-vec2(t*.026,t*.012-drift*.9)+f*1.2);
  float hand=texture2D(trail,v).r, e=.02;
  vec2 push=vec2(hand-texture2D(trail,v+vec2(e,0.)).r,hand-texture2D(trail,v+vec2(0.,e)).r);
  float turn=sin(mixer*3.14159);
  vec2 w=(vec2(f,g)-.47)*(.005+.08*turn+.05*(1.-arrive))+push*.03;
  float back=smoothstep(.36,.80,g)*.62;
  vec4 a=room(A,Am,fa,sa,za,w,back,f,hand);
  vec4 r=a;
  if(mixer>.001){ vec4 b=room(B,Bm,fb,sb,zb,w*.8,back,f,hand);
    r=mix(a,b,smoothstep(0.,1.,clamp(mixer*1.9-.45+(g-.47)*1.9*turn,0.,1.))); }
  vec3 c=r.rgb; float rim=r.a;
  float veil=smoothstep(.46,.88,f)*.26+turn*(.16+.55*smoothstep(.3,.75,g));
  veil*=1.-hand*.95;
  veil=max(veil,(1.-arrive)*(.55+.45*smoothstep(.2,.7,g+(1.-arrive)*.4)));
  c=mix(c,PALE*.94,clamp(veil,0.,1.));
  c=mix(c,DARK,sa.y*(1.-mixer)*.45*smoothstep(.55,1.,v.y));
  c=mix(c,PALE,full*.95);
  c=mix(c,brow<0.?DARK:PALE,abs(brow)*smoothstep(.20,0.,v.y));
  // pearl shimmer: slow bands of lilac, aqua and blush that travel through the mist, gather on her outline and follow your hand
  float path=q.x*.9+q.y*.6+g*1.3+f*.6+dot(lean,vec2(.10,.07));
  vec3 pearl=mix(vec3(.78,.74,.99),vec3(.68,.93,.97),.5+.5*sin(path*5.2-t*.21)); pearl=mix(pearl,vec3(.99,.79,.90),.6*(.5+.5*sin(path*3.3+t*.16+2.)));
  float band=pow(.5+.5*sin(path*4.6-t*.34),5.), glow=clamp(band*(.12+.88*smoothstep(.03,.28,c.g))*(.10+.34*smoothstep(.40,.75,g))+rim*(.22+.75*band)+hand*.16,0.,1.);
  glow*=arrive*(1.-full*.6);
  float lit=smoothstep(.45,.85,c.g);
  c=mix(1.-(1.-c)*(1.-pearl*glow*.75),c*mix(vec3(1.),pearl/max(max(pearl.r,pearl.g),pearl.b),min(1.,glow*1.1)),lit);   // glows in the dark, tints in the light
  c+=(h(v*res+fract(t)*60.)-.5)*.03;
  gl_FragColor=vec4(c,1.);}`));
gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const U = {}; 'A B Am Bm trail E eye fa fb sa sb res lean t mixer arrive full brow za zb drift'.split(' ').forEach(k => U[k] = gl.getUniformLocation(pr, k));
['A', 'B', 'Am', 'Bm', 'trail', 'E'].forEach((k, i) => gl.uniform1i(U[k], i));
gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
const clampTex = () => { for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
let first = false;
const tex = (src, rgb, done) => { const x = gl.createTexture(), im = new Image(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, x);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(rgb));
  im.onload = () => { gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); clampTex(); done?.(); draw(0); };
  im.src = `img/${src}.jpg`; return x; };
shots.forEach((o, i) => { o.img = tex(o.f, [190, 208, 202], i ? null : () => { first = true; arrived(); }); o.msk = tex(o.f + '-depth', [0, 0, 0]); });

const eyes = tex('eyes', [190, 208, 202]);

/* where your hand has been. it heals slowly */
const tc = document.createElement('canvas'); tc.width = 160; tc.height = 100; const tx = tc.getContext('2d'); tx.fillRect(0, 0, 160, 100);
const tt = gl.createTexture(); let last = null;
const touch = (cx, cy) => { const x = cx / innerWidth * 160, y = cy / innerHeight * 100, a = last || [x, y], k = Math.ceil(Math.hypot(x - a[0], y - a[1]) / 4) + 1, rx = Math.max(9, 150 / innerWidth * 160 * .8), ry = Math.max(12, 150 / innerHeight * 100 * .8);
  for (let i = 1; i <= k; i++) { tx.save(); tx.translate(a[0] + (x - a[0]) * i / k, a[1] + (y - a[1]) * i / k); tx.scale(rx, ry); const g = tx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); tx.fillStyle = g; tx.fillRect(-1, -1, 2, 2); tx.restore(); }
  last = [x, y]; M.x = cx / innerWidth * 2 - 1; M.y = cy / innerHeight * 2 - 1; };
addEventListener('pointermove', e => touch(e.clientX, e.clientY), { passive: true });
addEventListener('touchmove', e => touch(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
for (const n of ['touchend', 'pointerleave']) document.addEventListener(n, () => last = null);

const S = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
let W = 1, H = 1, time = 20, seen = still ? 9 : 0, s = 0, lx = 0, ly = 0, brow = -.3, drift = 0;
const fit = (o, z) => { if (o.glass) { const tallScreen = W / H < .9, sy = 1 / ((tallScreen ? .78 : 1.2) * z), sx = sy * W / (o.w / o.h * H); return [sx, sy, .575 - .5 * sx, .07 - (tallScreen ? .33 : .06) * sy]; }   // she stands free of the photo's edges
  const wide = W / H >= .9, [x, y] = o.at[wide ? 0 : 1], r = (W / H) / (o.w / o.h), sx = (r > 1 ? 1 : r) / z, sy = (r > 1 ? 1 / r : 1) / z;
  return [sx, sy, wide ? (1 - sx) * .5 - o.move : Math.min(1 - sx, Math.max(0, x - sx / 2)), (1 - sy) * y]; };
function draw(dt) {
  time += dt; if (first) seen += dt; const k = still || !dt ? 1 : 1 - Math.exp(-dt * 5);
  s += (M.s - s) * k; drift += ((scrollY / innerHeight) * .5 - drift) * k; lx += ((M.x || 0) - lx) * k * .35; ly += ((M.y || 0) - ly) * k * .35; brow += (M.pale ? .5 : -.45) * k - brow * k;
  const i = Math.min(4, Math.floor(s)), m = Math.min(1, s - i), a = shots[i], b = shots[i + 1], wide = W > 760, j = wide ? 0 : 1;
  const za = M.local[i], zb = M.local[i + 1], br = 1.05 + .012 * Math.sin(time * .15);
  [a.img, b.img, a.msk, b.msk, tt, eyes].forEach((x, u) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, x); });
  if (dt) { tx.fillStyle = `rgba(0,0,0,${Math.min(.05, dt * .9)})`; tx.fillRect(0, 0, 160, 100); }
  gl.activeTexture(gl.TEXTURE4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, tc); clampTex();
  gl.uniform4fv(U.fa, fit(a, br + za * .09)); gl.uniform4fv(U.fb, fit(b, br + zb * .09));
  const set = o => [wide ? o.side : 0, o.foot[j], wide ? 0 : o.low, o.glass ? 1 : 0]; gl.uniform4fv(U.sa, set(a)); gl.uniform4fv(U.sb, set(b));
  { const ew = W / H >= .9 ? 1.2 : 1.75, eh = ew * W / H * (784 / 1552); gl.uniform4f(U.eye, .5, wide ? .24 : .2, ew, eh); }
  gl.uniform2f(U.res, cv.width, cv.height); gl.uniform2f(U.lean, lx, ly); gl.uniform1f(U.t, time); gl.uniform1f(U.mixer, S(0, 1, m)); gl.uniform1f(U.drift, drift);
  gl.uniform1f(U.arrive, S(.1, 3.6, seen)); gl.uniform1f(U.full, wide ? 0 : M.full); gl.uniform1f(U.brow, brow); gl.uniform1f(U.za, za); gl.uniform1f(U.zb, zb);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
M.draw = draw; M.settle = () => { seen = 9; draw(0); };
let quality = 1.5, slow = 0, frames = 0;
const size = () => { const d = Math.min(devicePixelRatio || 1, quality); W = cv.clientWidth || 1; H = cv.clientHeight || 1; cv.width = W * d; cv.height = H * d; gl.viewport(0, 0, cv.width, cv.height); draw(0); };
new ResizeObserver(size).observe(cv);
cv.addEventListener('webglcontextlost', fail);
let t0 = 0; const loop = t => { requestAnimationFrame(loop); const ms = t - t0, dt = Math.min(.05, ms / 1000); t0 = t;
  if (ms < 400 && ++frames) { slow += ms > 24; if (frames === 60) { if (slow > 30 && quality > .5) { quality = Math.max(.5, Math.min(devicePixelRatio || 1, quality) * .75); size(); } frames = slow = 0; } }   // lighter on slower devices
  if (!document.hidden && !M.hold) draw(dt); };
if (still) M.kick = () => draw(0); else requestAnimationFrame(loop);
})();
