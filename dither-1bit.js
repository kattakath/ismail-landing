// 1-bit dither field — pure #000/#fff, no greys. Tone is carried entirely by an
// 8x8 Bayer threshold (the Duochrome hatch device), never by alpha or grey fills.
//
// <dither-field> — a static domain-warped "plate-mark" for the contact band.
//
// The dither math (hash/value-noise/fbm/Bayer) lives once in LIB and is prepended to
// the fragment shader. The Bayer recursion is after basement.studio's shader-lab
// dither-textures (Apache-2.0) — function only, no framework: raw WebGL 1.
//
// Nothing moves: the plate is drawn once, and again only on resize or when it scrolls
// into view. A null context, a failed shader link or a lost context all fall back to
// the container's own (ink) background.
(function () {
  if (customElements.get('dither-field')) return;

  // Shared GLSL prelude — the 1-bit dither kernel, defined once (DRY).
  const LIB = `precision highp float;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vnoise(p);p*=2.03;a*=.5;}return s;}
float bayer2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}
float dither8(vec2 b){return ((bayer2(b*.25)*.25+bayer2(b*.5))*.25+bayer2(b))*1.523;}`;

  const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

  // ── Base harness ───────────────────────────────────────────────────────────
  // One-time GL setup (_setup) is split from attach/detach, so an element that is
  // removed and re-inserted re-arms its observers. A subclass supplies FRAG + UNIFORMS
  // and may override the knobs and hooks below.
  class Field1Bit extends HTMLElement {
    // knobs — subclasses override
    get maxDPR() { return 2; }
    get staticTime() { return 0; }

    connectedCallback() {
      if (!this._setupDone) this._setup();
      if (this.gl) this._attach();
    }

    disconnectedCallback() { this._detach(); }

    _setup() {
      this._setupDone = true;
      this.style.display = 'block';
      this.style.position = this.style.position || 'absolute';
      this.style.inset = this.style.inset || '0';

      const c = document.createElement('canvas');
      c.style.cssText = 'display:block;width:100%;height:100%';
      this.appendChild(c);
      this.canvas = c;

      const gl = c.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: true });
      if (!gl) return this._fallback();

      const sh = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.warn(gl.getShaderInfoLog(s));
        return s;
      };
      const prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, LIB + '\n' + this.constructor.FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        if (!gl.isContextLost()) console.warn(gl.getProgramInfoLog(prog));
        return this._fallback();
      }
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'a');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      this.u = {};
      for (const name of this.constructor.UNIFORMS) this.u[name] = gl.getUniformLocation(prog, name);
      this.gl = gl;

      // A lost context gets the same fallback as no context at all.
      c.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this._detach(); this._fallback(); });

      if (this.onInit) this.onInit(gl);
    }

    // Hide the canvas: the container's own background (ink) shows through.
    _fallback() {
      this.gl = null;
      if (this.canvas) this.canvas.style.display = 'none';
    }

    _attach() {
      if (this._attached) return;
      this._attached = true;
      this._ro = new ResizeObserver(() => this.resize());
      this._ro.observe(this);
      this._io = new IntersectionObserver((es) => {
        if (es[es.length - 1].isIntersecting) this.draw();
      }, { threshold: 0 });
      this._io.observe(this);

      this.resize();
      this.draw();
    }

    _detach() {
      if (!this._attached) return;
      this._attached = false;
      this._ro.disconnect();
      this._io.disconnect();
    }

    resize() {
      if (!this.gl) return;
      const dpr = Math.min(devicePixelRatio || 1, this.maxDPR);
      const w = Math.max(1, Math.round(this.clientWidth * dpr));
      const h = Math.max(1, Math.round(this.clientHeight * dpr));
      if (w === this._w && h === this._h) return;
      this._w = w; this._h = h;
      this.canvas.width = w; this.canvas.height = h;
      this.gl.viewport(0, 0, w, h);
      this._dpr = dpr;
      this.draw();
    }

    draw() {
      const gl = this.gl, u = this.u;
      if (!gl || !this._w) return;
      if (u.u_res) gl.uniform2f(u.u_res, this._w, this._h);
      if (u.u_t) gl.uniform1f(u.u_t, this.time());
      if (u.u_inv) gl.uniform1f(u.u_inv, this.hasAttribute('invert') ? 1 : 0);
      if (u.u_px) gl.uniform1f(u.u_px, (parseFloat(this.getAttribute('dot')) || 2) * (this._dpr || 1));
      if (this.extraUniforms) this.extraUniforms(gl, u);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    time() { return this.staticTime; }
  }

  // ── <dither-field> — static plate-mark for the contact band ─────────────────
  // A marbled fbm, edge-weighted so coverage hugs the band's frame and stays sparse
  // through the centre. Content sits on solid-ink knockouts (styles.css), so text
  // never rides the dither — mandatory since opacity/scrim is banned.
  class DitherField extends Field1Bit {
    static UNIFORMS = ['u_res', 'u_t', 'u_inv', 'u_px'];
    static FRAG = `
uniform vec2 u_res;uniform float u_t;uniform float u_inv;uniform float u_px;
void main(){
  vec2 frag=gl_FragCoord.xy;
  vec2 uv=frag/u_res;
  vec2 p=vec2(uv.x*(u_res.x/u_res.y),uv.y);
  float t=u_t*.03;
  vec2 q=vec2(fbm(p*1.3+vec2(t,1.3)),fbm(p*1.3+vec2(-t,5.2)));
  float f=fbm(p*1.7+q*1.0+vec2(0.,t*.5));            // marbled scalar field
  // Plate-mark framing: dither hugs the top/bottom frame (and far L/R corners),
  // fading to open black through the centre band where the copy sits.
  float edge=smoothstep(0.30,1.0,abs(uv.y-.5)*2.0);
  edge=max(edge,smoothstep(0.86,1.0,abs(uv.x-.5)*2.0));
  float v=clamp((f-0.42)*1.55*edge,0.,1.);          // subtract -> sparse speckle
  float th=dither8(frag/u_px);
  float m=step(th,v)*step(.02,v);                   // m=1 -> white mark
  m=mix(m,1.-m,u_inv);
  gl_FragColor=vec4(vec3(m),1.);
}`;

    // A 1-bit plate needs no device pixels: render at CSS resolution and scale by
    // nearest-neighbour, so each dot stays a crisp square at a quarter of the fill cost.
    get maxDPR() { return 1; }
    get staticTime() { return 5.0; } // the fixed frame this plate holds
    onInit() { this.canvas.style.imageRendering = 'pixelated'; }
  }

  customElements.define('dither-field', DitherField);
})();
