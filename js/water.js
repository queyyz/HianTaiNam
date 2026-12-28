// The flood: one mirror-like plane. Shows ripples from feet, rain and from whatever swims below.
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { U, tex, TIERS } from './gfx.js';

const shader = {
  name: 'Flood', uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, nm: { value: null }, uMirror: { value: 1 }, uRain: { value: 1 } },
  vertexShader: `uniform mat4 textureMatrix; varying vec4 vUv4; varying vec3 vWP; void main(){ vUv4=textureMatrix*vec4(position,1.); vWP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vWP,1.); }`,
  fragmentShader: /* glsl */`uniform sampler2D tDiffuse,nm; uniform float uMirror,uTime,uTI,uRain,uFlash; uniform vec3 uTP,uTD,uSky; uniform vec4 uRip[12],uRoof[6]; varying vec4 vUv4; varying vec3 vWP;
    float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    vec2 drops(vec2 p){ vec2 n=vec2(0.); for(int k=0;k<2;k++){ vec2 q=p*(3.1+float(k)*1.7)+float(k)*7.3; vec2 i=floor(q),f=fract(q)-.5; float r=h(i); float t=fract(uTime*(.8+r*.5)+r*9.); vec2 o=(vec2(h(i+3.1),h(i+9.7))-.5)*.5; vec2 d=f-o; float l=length(d);
        float w=sin((l-t*.45)*58.)*exp(-abs(l-t*.45)*22.)*(1.-t); n+=d/(l+.001)*w; } return n; }
    void main(){
      vec2 p=vWP.xz; vec3 V=cameraPosition-vWP; float dist=length(V); V/=dist;
      vec2 a=texture2D(nm,p*.11+uTime*vec2(.011,.006)).xy+texture2D(nm,p*.27-uTime*vec2(.009,.015)).xy-1.;
      bool roof=false; for(int i=0;i<6;i++){ vec4 r=uRoof[i]; if(p.x>r.x&&p.x<r.y&&p.y>r.z&&p.y<r.w) roof=true; } vec2 n=a*(roof?.17:.26);
      if(!roof) n+=drops(p)*.20*uRain*exp(-dist*.10);
      for(int i=0;i<12;i++){ vec4 r=uRip[i]; float t=uTime-r.z; if(t<0.||t>4.) continue; vec2 d=p-r.xy; float l=length(d); float R=t*.85; float w=sin((l-R)*26.)*exp(-abs(l-R)*5.5)*exp(-t*1.1)*r.w; n+=d/(l+.02)*w; }
      if(cameraPosition.y<vWP.y){ vec3 q=normalize(vec3(n.x*2.,-1.,n.y*2.)); float g=pow(max(dot(q,V),0.),3.); gl_FragColor=vec4(vec3(.006,.013,.011)*(.6+g)+vec3(.05,.07,.05)*uTI*exp(-dist*.5)*g+vec3(.05,.07,.08)*uFlash*g,.86); return; } // the surface seen from below
      vec3 N=normalize(vec3(n.x,1.,n.y));
      float F=.05+.95*pow(1.-max(dot(N,V),0.),3.6); F=clamp(F*1.2,0.,.95);
      vec3 sky=uSky+vec3(.10,.13,.17)*uFlash;
      vec3 refl=sky;
      if(uMirror>.5){ vec2 uv=vUv4.xy/vUv4.w+N.xz*(.10/(1.+dist*.12)); refl=min(texture2D(tDiffuse,clamp(uv,.002,.998)).rgb,vec3(4.)); }
      vec3 L=uTP-vWP; float ld=length(L); L/=ld; float cone=smoothstep(.80,.97,dot(-L,uTD));
      float hs=max(dot(N,normalize(L+V)),0.); float s=(pow(hs,420.)+.10*pow(hs,40.))*cone*uTI/(1.+ld*ld*.08);
      float silt=texture2D(nm,p*.045+uTime*.003).x*texture2D(nm,p*.13-uTime*.004).y*4.; float film=.20*silt*cone*uTI/(1.+ld*ld*.35);                      // silt on the surface catches the torch
      vec3 c=refl*F+vec3(1.,.95,.8)*s*2.4+vec3(.040,.042,.026)*film;
      gl_FragColor=vec4(c,clamp(F+film*.35,0.,1.));
      float fog=1.-exp(-dist*dist*.0016); gl_FragColor=mix(gl_FragColor,vec4(uSky+vec3(.06,.08,.10)*uFlash,1.),fog);
    }`,
};
export class Water {
  constructor(scene, tier) { this.scene = scene; this.k = 0; this.level = this.target = -0.22; this.rate = 0; this.build(tier); }
  build(tier) {
    if (this.mesh) { this.scene.remove(this.mesh); this.mesh.dispose(); this.mesh.geometry.dispose(); }
    const px = TIERS[tier].mirror, m = this.mesh = new Reflector(new THREE.PlaneGeometry(120, 120), { shader, textureWidth: px || 4, textureHeight: px ? px * 0.6 | 0 : 4, multisample: 0, clipBias: 0.003 });
    Object.assign(m.material.uniforms, { uTime: U.uTime, uTP: U.uTP, uTD: U.uTD, uTI: U.uTI, uRip: U.uRip, uFlash: U.uFlash, uSky: U.uSky, uRoof: U.uRoof });
    m.material.uniforms.nm.value = tex('water_n'); m.material.uniforms.uMirror.value = px ? 1 : 0;
    if (!px) m.onBeforeRender = () => { };
    Object.assign(m.material, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide });
    m.rotation.x = -Math.PI / 2; m.position.y = this.level; m.renderOrder = 5; this.scene.add(m);
  }
  ripple(x, z, amp = 0.5) { const v = U.uRip.value[this.k = (this.k + 1) % 12]; v.set(x, z, U.uTime.value, amp); }
  /** move to a level over some seconds */
  to(level, secs) { this.target = level; this.rate = Math.abs(level - this.level) / Math.max(secs, 0.01); }
  set(level) { this.level = this.target = level; }
  get moving() { return Math.abs(this.target - this.level) > 0.002; }
  update(dt) {
    const d = this.target - this.level; this.level += Math.sign(d) * Math.min(Math.abs(d), this.rate * dt);
    const y = this.level + Math.sin(U.uTime.value * 0.7) * 0.006; U.uWater.value = y; this.mesh.position.y = y;
  }
}
