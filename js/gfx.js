// Rendering base: quality tiers, shared materials (flood stain, wet band, murky water), film-look composite.
import * as THREE from 'three';

export const coarse = matchMedia('(pointer: coarse)').matches;
export const TIERS = {
  low:  { px: 0.75, shadow: 512,  mirror: 0,    samples: 0, aniso: 1,  rain: 380 },
  mid:  { px: 1.0,  shadow: 1024, mirror: 448,  samples: 2, aniso: 4,  rain: 950 },
  high: { px: 2.0,  shadow: 4096, mirror: 1024, samples: 4, aniso: 16, rain: 2400, over: 1.5, ao: 1 },
};
/** uniforms every material shares by reference */
export const U = {
  uTime: { value: 0 }, uWater: { value: -0.22 }, uMurk: { value: 1.35 },
  uTP: { value: new THREE.Vector3() }, uTD: { value: new THREE.Vector3(0, 0, -1) }, uTI: { value: 1 },
  uSky: { value: new THREE.Color().setRGB(.0055, .0085, .0115) }, uFlash: { value: 0 }, uRoof: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }, // x0,x1,z0,z1 of every roof: kept dry from rain
  uRip: { value: Array.from({ length: 12 }, () => new THREE.Vector4(0, 0, -99, 0)) },
};
export const roofs = list => U.uRoof.value.forEach((v, i) => list[i] ? v.set(...list[i]) : v.set(0, 0, 0, 0));
let sharp = 4;
/** how crisp floors and walls stay at a slant */
export function sharpen(n) { if (n === sharp) return; sharp = n; for (const t of Object.values(texCache)) { t.anisotropy = n; if (t.image) t.needsUpdate = true; } }
const loader = new THREE.TextureLoader();
const texCache = {};
export function tex(name, srgb) {
  if (texCache[name]) return texCache[name];
  const t = loader.load(`assets/tex/${name}.webp`);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = sharp;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return texCache[name] = t;
}
const MURK = /* glsl */`
  uniform float uTime,uWater,uMurk,uTI,uFlash; uniform vec3 uTP,uTD; varying vec3 vWP;
  vec3 murkGlow(vec3 p){ vec3 d=p-uTP; float l=length(d); float c=smoothstep(.78,.98,dot(d/l,uTD));
    float s=.5+.5*sin(p.x*1.9+sin(p.z*1.3+uTime*.11)*2.)*sin(p.z*2.3-uTime*.07+sin(p.x*1.1)*1.7); return vec3(.0022,.0032,.0027)+vec3(.030,.034,.017)*(.35+.65*s)*uTI*c/(1.+.16*l*l)+vec3(.010,.013,.016)*uFlash; }
  float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
`;
/** patch a built-in material with the flood look. opts.vert: extra vertex code, opts.stain: tide line on walls */
export function flood(m, { vert = '', vertHead = '', stain = 1, uniforms = {} } = {}) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vWP; uniform float uTime; ${vertHead}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${vert}`)
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${MURK}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        float fw=vn(vec2(vWP.x+vWP.z,vWP.z-vWP.x)*1.7)*.12+vn(vec2(vWP.x+vWP.z,vWP.y)*9.)*.03;
        ${stain ? `{ float line=.62+fw; float below=1.-smoothstep(line-.02,line+.01,vWP.y);
          diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.57,.46),below); diffuseColor.rgb*=1.-.45*smoothstep(.035,0.,abs(vWP.y-line)); }` : ''}
        float wet=1.-smoothstep(.02,.15+fw,vWP.y-uWater);
        diffuseColor.rgb*=1.-.55*wet; roughnessFactor=mix(roughnessFactor,.16,wet*.8);`)
      .replace('#include <fog_fragment>', `#include <fog_fragment>
        if(vWP.y<uWater){ vec3 v=normalize(cameraPosition-vWP); float path=min((uWater-vWP.y)/max(v.y,.16),length(cameraPosition-vWP));
          gl_FragColor.rgb=mix(murkGlow(vWP),gl_FragColor.rgb*vec3(.80,.92,.72),exp(-path*uMurk)); }`);
  };
  m.customProgramCacheKey = () => vert + vertHead + stain;
  return m;
}
export function std(name, o = {}, f = {}) {
  const p = name ? { map: tex(name + '_c', true), normalMap: tex(name + '_n'), roughnessMap: tex(name + '_r') } : {};
  return flood(new THREE.MeshStandardMaterial({ ...p, metalness: 0, ...o }), f);
}

/** scene -> half-float target -> quarter-res bloom -> one composite pass */
export class Film {
  constructor(renderer, tier) {
    this.r = renderer; this.scale = 1; this.tier = tier;
    const rt = (o) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, ...o });
    this.rt = rt({ samples: TIERS[tier].samples, depthBuffer: true });
    this.b = [rt({ depthBuffer: false }), rt({ depthBuffer: false })];
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.q = new THREE.Mesh(g); this.q.frustumCulled = false;
    const vs = 'varying vec2 u; void main(){ u=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
    const sm = (fs, un) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: un, depthTest: false, depthWrite: false });
    this.down = sm(`varying vec2 u; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=vec3(0.); for(int i=-3;i<=3;i++) for(int j=0;j<2;j++){ vec3 s=texture2D(t,u+d*(vec2(float(i)*1.6,float(j)*2.-1.))).rgb; c+=min(s,vec3(6.)); }
      c/=14.; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.32,1.3,l),1.); }`, { t: { value: null }, d: { value: new THREE.Vector2() } });
    this.blur = sm(`varying vec2 u; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,u).rgb*.2; float w=.2; for(int i=1;i<7;i++){ float k=exp(-float(i*i)/14.)*.2; c+=(texture2D(t,u+d*float(i)*1.5).rgb+texture2D(t,u-d*float(i)*1.5).rgb)*k; w+=2.*k; } gl_FragColor=vec4(c/w,1.); }`, { t: { value: null }, d: { value: new THREE.Vector2() } });
    this.f = { t: { value: null }, b: { value: null }, time: { value: 0 }, fade: { value: 1 }, bright: { value: 1 }, under: { value: 0 }, fear: { value: 0 }, asp: { value: 1 }, red: { value: 0 }, ao: { value: 0 }, dt: { value: null }, tn: { value: new THREE.Vector2(1, 1) }, nf: { value: new THREE.Vector2(.06, 70) }, cw: { value: new THREE.Matrix4() }, uWater: U.uWater };
    this.comp = sm(/* glsl */`varying vec2 u; uniform sampler2D t,b; uniform float time,fade,bright,under,fear,asp,red,ao,uWater; uniform sampler2D dt; uniform vec2 tn,nf; uniform mat4 cw;
      vec3 vp(vec2 q){ float z=textureLod(dt,q,0.).x, w=nf.x*nf.y/(nf.y-(nf.y-nf.x)*z); return vec3((q*2.-1.)*tn*w,-w); }
      float shade(vec2 q,float rnd){ vec3 P=vp(q), N=normalize(cross(dFdx(P),dFdy(P))+1e-9); if(-P.z>16.||(cw*vec4(P,1.)).y<uWater+.004) return 1.; float R=.42, s=min(R/(-P.z*tn.y)*.5,.14), o=0.; // corners, and the line where a thing meets the floor
        for(int i=0;i<14;i++){ float f=(float(i)+.5)/14., a=rnd*6.283+float(i)*2.4; vec3 v=vp(q+vec2(cos(a)/asp,sin(a))*s*sqrt(f))-P; float d=length(v); o+=max(0.,dot(N,v)/(d+.001)-.14)*(1.-smoothstep(R*.5,R*1.6,d)); }
        return 1.-min(.82,o/14.*2.1)*(1.-smoothstep(9.,16.,-P.z)); }
      float h(vec2 p){ p=fract(p*vec2(443.897,441.423)); p+=dot(p,p.yx+19.19); return fract((p.x+p.y)*p.x); }
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
      void main(){ vec2 c=u-.5; float r2=dot(c*vec2(asp,1.),c*vec2(asp,1.))/(asp*asp*.25+.25);
        vec2 p=u+c*r2*(-.022); p+=under*vec2(sin(u.y*17.+time*2.3),cos(u.x*13.+time*1.9))*.008; p+=fear*r2*vec2(sin(time*31.+u.y*40.),0.)*.0022;
        vec2 ca=c*(r2*.0042+fear*.0035);
        vec3 k=vec3(texture2D(t,p+ca).r,texture2D(t,p).g,texture2D(t,p-ca).b); if(ao>.5) k*=mix(1.,shade(p,h(gl_FragCoord.xy*.013)),1.-under); k+=texture2D(b,p).rgb*(.55+under*.6);
        k=mix(k,k*vec3(.45,.85,.62)+vec3(.004,.010,.006),under);
        k*=bright*1.28; k=aces(k);
        float l=dot(k,vec3(.3,.59,.11)); k=mix(vec3(l),k,.86); k=mix(k*vec3(.90,1.03,1.0),k*vec3(1.05,1.0,.87),smoothstep(.02,.45,l));   // cold green shadows, tired yellow lights
        k=pow(k,vec3(1./2.2)); k*=1.-smoothstep(.18,1.05,r2)*(.72+.25*fear); 
        float g=h(u*vec2(917.,613.)+fract(time*7.13))-.5; k+=g*(.060-.030*l); k=mix(k,vec3(l*.6,0.,0.),red); gl_FragColor=vec4(k*fade,1.); }`, this.f);
    this.deep(); this.resize();
  }
  /** the best level also keeps the depth, for the soft dark in the corners */
  deep() { const on = !!TIERS[this.tier].ao; this.rt.depthTexture?.dispose(); this.rt.depthTexture = on ? new THREE.DepthTexture(4, 4) : null; this.f.ao.value = on ? 1 : 0; this.f.dt.value = this.rt.depthTexture; }
  setTier(t) { this.tier = t; this.rt.samples = TIERS[t].samples; this.rt.dispose(); this.deep(); this.resize(); }
  resize() {
    const w = innerWidth, h = innerHeight, p = Math.max(TIERS[this.tier].over || 0, Math.min(devicePixelRatio, TIERS[this.tier].px)) * this.scale;
    this.r.setPixelRatio(p); this.r.setSize(w, h, false);
    const W = Math.max(2, Math.floor(w * p)), H = Math.max(2, Math.floor(h * p));
    this.rt.setSize(W, H); for (const b of this.b) b.setSize(Math.max(1, W >> 2), Math.max(1, H >> 2)); this.f.asp.value = w / h;
  }
  pass(m, target) { this.q.material = m; this.r.setRenderTarget(target); this.r.render(this.q, this.cam); }
  render(scene, cam) {
    const r = this.r, [a, b] = this.b;
    r.setRenderTarget(this.rt); r.clear(); r.render(scene, cam); this.calls = r.info.render.calls; this.tris = r.info.render.triangles;
    const au = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    this.down.uniforms.t.value = this.rt.texture; this.down.uniforms.d.value.set(1 / this.rt.width, 1 / this.rt.height); this.pass(this.down, a);
    this.blur.uniforms.t.value = a.texture; this.blur.uniforms.d.value.set(1 / a.width, 0); this.pass(this.blur, b);
    this.blur.uniforms.t.value = b.texture; this.blur.uniforms.d.value.set(0, 1 / a.height); this.pass(this.blur, a);
    const T = Math.tan(cam.fov * Math.PI / 360); this.f.tn.value.set(T * cam.aspect, T); this.f.nf.value.set(cam.near, cam.far); this.f.cw.value.copy(cam.matrixWorld); this.f.t.value = this.rt.texture; this.f.b.value = a.texture; this.f.time.value = U.uTime.value % 100; this.pass(this.comp, null);
    r.shadowMap.autoUpdate = au;
  }
}
