/* FEILI · Estudio de forma de un codo. Geometría ilustrativa en unidades relativas. */
(() => {
  'use strict';

  const rad = Math.PI / 180;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  function ramp(low, high, value) {
    const t = clamp((value - low) / (high - low), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function buildElbow(sides = 64, segments = 52) {
    const bend = .72, inlet = .58, outlet = .53, turn = Math.PI * bend / 2;
    const length = inlet + turn + outlet;
    const vertices = [], triangles = [], silhouette = [];
    function section(s) {
      const angle = clamp((s - inlet) / bend, 0, Math.PI / 2);
      const sin = Math.sin(angle), cos = Math.cos(angle);
      const x = -.32 + bend * sin + Math.min(0, s - inlet);
      const y = .32 - bend * cos + Math.max(0, s - inlet - turn);
      return {x, y, sin, cos};
    }
    function radius(s, inside) {
      const end = Math.min(s, length - s);
      if (inside) return .319 + .078 * (1 - ramp(.31, .34, end)) + .018 * (1 - ramp(0, .024, end));
      return .497 + .048 * (1 - ramp(.425, .515, end)) - .014 * (1 - ramp(0, .02, end));
    }
    function join(a, b, reversed) {
      for (let j = 0; j < sides; j++) {
        const k = (j + 1) % sides;
        if (reversed) triangles.push(a + j, b + j, a + k, a + k, b + j, b + k);
        else triangles.push(a + j, a + k, b + j, a + k, b + k, b + j);
      }
    }
    function ring(s, inside, capNormal = 0) {
      const start = vertices.length / 7;
      const {x, y, sin, cos} = section(s);
      const r = radius(s, inside);
      const lo = Math.max(0, s - .001), hi = Math.min(length, s + .001);
      const slope = (radius(hi, inside) - radius(lo, inside)) / (hi - lo);
      const curvature = s > inlet && s < inlet + turn ? 1 / bend : 0;
      const occlusion = inside ? .33 + .53 * (1 - ramp(.015, .44, Math.min(s, length - s))) : 1;
      for (let j = 0; j < sides; j++) {
        const phi = Math.PI * 2 * j / sides, c = Math.cos(phi), z = Math.sin(phi);
        const ex = -sin * c, ey = cos * c;
        const px = x + r * ex, py = y + r * ey, pz = r * z;
        let nx, ny, nz;
        if (capNormal) {
          nx = capNormal * cos; ny = capNormal * sin; nz = 0;
        } else {
          const arc = 1 - curvature * r * c;
          nx = arc * ex - slope * cos;
          ny = arc * ey - slope * sin;
          nz = arc * z;
          const scale = (inside ? -1 : 1) / Math.hypot(nx, ny, nz);
          nx *= scale; ny *= scale; nz *= scale;
        }
        vertices.push(px, py, pz, nx, ny, nz, capNormal ? .99 : occlusion);
        if (!inside && !capNormal && j % 8 === 0) silhouette.push([px, py, pz]);
      }
      return start;
    }
    const positions = new Set([0, inlet, inlet + turn, length]);
    for (let i = 1; i < segments; i++) positions.add(length * i / segments);
    for (const edge of [.006, .013, .02, .024, .31, .318, .328, .34, .425, .45, .49, .515]) {
      positions.add(edge); positions.add(length - edge);
    }
    const stations = [...positions].sort((a, b) => a - b);
    for (const inside of [false, true]) {
      let previous = ring(stations[0], inside);
      for (const s of stations.slice(1)) {
        const next = ring(s, inside);
        join(previous, next, inside);
        previous = next;
      }
    }
    for (const [s, outward] of [[0, -1], [length, 1]]) {
      const outer = ring(s, false, outward), inner = ring(s, true, outward);
      join(outer, inner, outward < 0);
    }
    return {vertices:new Float32Array(vertices), indices:new Uint16Array(triangles), silhouette};
  }

  const vertexSource = `
    attribute vec3 a_position;
    attribute vec3 a_normal;
    attribute float a_occlusion;
    uniform vec4 u_turn;
    uniform vec2 u_scale;
    uniform bool u_backdrop;
    varying vec3 v_normal;
    varying float v_occ;
    varying vec2 v_world;
    vec3 rotateObject(vec3 p) {
      vec3 v = vec3(u_turn.x*p.x + u_turn.y*p.z, p.y, -u_turn.y*p.x + u_turn.x*p.z);
      return vec3(v.x, u_turn.z*v.y - u_turn.w*v.z, u_turn.w*v.y + u_turn.z*v.z);
    }
    void main() {
      v_normal = rotateObject(a_normal);
      v_occ = a_occlusion;
      v_world = a_position.xy / u_scale;
      if (u_backdrop) gl_Position = vec4(a_position.xy, 0.95, 1.0);
      else {
        vec3 v = rotateObject(a_position);
        gl_Position = vec4(v.xy * u_scale, -v.z * 0.24, 1.0);
      }
    }`;
  const fragmentSource = `
    precision mediump float;
    uniform bool u_backdrop;
    uniform vec2 u_shadow;
    varying vec2 v_world;
    varying vec3 v_normal;
    varying float v_occ;
    void main() {
      if (u_backdrop) {
        vec2 p = (v_world - u_shadow) / vec2(0.76, 0.095);
        vec2 q = (v_world - u_shadow - vec2(0.23,0.055)) / vec2(1.0,0.16);
        float shade = 0.12 * exp(-dot(p,p)) + 0.08 * exp(-dot(q,q));
        vec3 paper = vec3(0.938, 0.933, 0.914) + clamp(v_world.y, -1.0, 1.0) * 0.012;
        gl_FragColor = vec4(paper - shade, 1.0);
      } else {
        vec3 n = normalize(v_normal);
        vec3 key = normalize(vec3(-0.52,0.84,0.68));
        vec3 fill = normalize(vec3(0.78,0.14,0.57));
        float light = 0.55 + 0.50 * max(dot(n,key),0.0) + 0.09 * max(dot(n,fill),0.0);
        float highlight = pow(max(dot(n,normalize(key + vec3(0.,0.,1.))),0.),24.);
        vec3 green = vec3(0.355,0.55,0.278) * light;
        gl_FragColor = vec4((green + vec3(0.085,0.083,0.07)*highlight) * v_occ, 1.0);
      }
    }`;

  // Proyección ortográfica y profundidad por píxel para dispositivos sin WebGL.
  // Las dos caras del tubo y los casquillos conservan su geometría al rotar.
  function canvasPainter(canvas, mesh) {
    const ctx = canvas.getContext('2d', {alpha:false});
    if (!ctx) throw new Error('El navegador no permite abrir el visor.');
    const {vertices, indices} = mesh;
    const projected = new Float32Array(vertices.length / 7 * 5);
    const unit = (x,y,z) => {
      const length = Math.hypot(x,y,z);
      return [x/length, y/length, z/length];
    };
    const key = unit(-.52,.84,.68), fill = unit(.78,.14,.57);
    const half = unit(key[0],key[1],key[2]+1);
    let image, background, depths, contact, cast;
    function prepareFrame(w,h) {
      if (image && image.width === w && image.height === h) return;
      image = ctx.createImageData(w,h);
      background = new Uint8ClampedArray(image.data.length);
      depths = new Float32Array(w*h);
      contact = new Float32Array(w); cast = new Float32Array(w);
      for (let y = 0; y < h; y++) {
        const tint = 3 * (1 - 2*y/h);
        for (let p = y*w*4, end = p + w*4; p < end; p+=4) {
          background[p] = 239+tint; background[p+1] = 238+tint;
          background[p+2] = 233+tint; background[p+3] = 255;
        }
      }
    }
    function shadow(w,h,k,cx,cy) {
      const pix = image.data;
      for (let x = 0; x < w; x++) {
        const dx = (x-w*.5)/k - cx;
        contact[x] = Math.exp(-((dx/.76)**2)) * 30.6;
        cast[x] = Math.exp(-(((dx-.23)/1.0)**2)) * 20.4;
      }
      for (let y = 0; y < h; y++) {
        const dy = (h*.5-y)/k - cy;
        if (dy < -.35 || dy > .44) continue;
        const foot = Math.exp(-((dy/.095)**2)), spread = Math.exp(-(((dy-.055)/.16)**2));
        for (let x = 0, p = y*w*4; x < w; x++, p+=4) {
          const shade = foot*contact[x] + spread*cast[x];
          pix[p] -= shade; pix[p+1] -= shade; pix[p+2] -= shade;
        }
      }
    }
    return function paint(w,h,scale,cy,sy,cp,sp,shadowX,shadowY) {
      prepareFrame(w,h);
      const pix = image.data, k = scale * .5, v = projected;
      pix.set(background); depths.fill(-Infinity);
      shadow(w,h,k,shadowX,shadowY);
      for (let i = 0, j = 0; i < vertices.length; i+=7, j+=5) {
        const x=vertices[i], y=vertices[i+1], z=vertices[i+2], rz=-sy*x+cy*z;
        v[j] = w*.5 + k*(cy*x+sy*z);
        v[j+1] = h*.5 - k*(cp*y-sp*rz);
        v[j+2] = sp*y + cp*rz;
        const a=vertices[i+3], b=vertices[i+4], c=vertices[i+5], nz0=-sy*a+cy*c;
        const nx=cy*a+sy*c, ny=cp*b-sp*nz0, nz=sp*b+cp*nz0;
        const diffuse = Math.max(0,nx*key[0]+ny*key[1]+nz*key[2]);
        const bounce = Math.max(0,nx*fill[0]+ny*fill[1]+nz*fill[2]);
        const spec = Math.max(0,nx*half[0]+ny*half[1]+nz*half[2])**24;
        v[j+3] = (.55+.5*diffuse+.09*bounce)*vertices[i+6];
        v[j+4] = spec*vertices[i+6];
      }
      for (let i=0; i<indices.length; i+=3) {
        const a=5*indices[i], b=5*indices[i+1], c=5*indices[i+2];
        const ax=v[a], ay=v[a+1], bx=v[b], by=v[b+1], cx=v[c], cy2=v[c+1];
        const area=(bx-ax)*(cy2-ay)-(cx-ax)*(by-ay);
        if (area >= -1e-6) continue;
        const x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5));
        const x1=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)-.5));
        const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy2)-.5));
        const y1=Math.min(h-1,Math.floor(Math.max(ay,by,cy2)-.5));
        const dux=(cy2-ay)/area, duy=(ax-cx)/area, dvx=(ay-by)/area, dvy=(bx-ax)/area;
        const za=v[a+2], zb=v[b+2]-za, zc=v[c+2]-za;
        const la=v[a+3], lb=v[b+3]-la, lc=v[c+3]-la;
        const sa=v[a+4], sb=v[b+4]-sa, sc=v[c+4]-sa;
        for (let y=y0; y<=y1; y++) {
          let u=(x0+.5-ax)*dux+(y+.5-ay)*duy, t=(x0+.5-ax)*dvx+(y+.5-ay)*dvy;
          for (let x=x0, p=y*w+x0; x<=x1; x++, p++, u+=dux, t+=dvx) {
            if (u < -1e-6 || t < -1e-6 || u+t > 1.000001) continue;
            const z=za+u*zb+t*zc;
            if (z <= depths[p]) continue;
            depths[p]=z;
            const light=la+u*lb+t*lc, gloss=sa+u*sb+t*sc, pixel=p*4;
            pix[pixel]=90.5*light+21.7*gloss;
            pix[pixel+1]=140.25*light+21.2*gloss;
            pix[pixel+2]=70.9*light+17.9*gloss;
          }
        }
      }
      ctx.putImageData(image,0,0);
    };
  }

  window.prepararEstudioFEILI = function prepararEstudioFEILI(canvas) {
    let gl;
    try { gl = canvas.getContext('webgl', {alpha:false, antialias:true, depth:true, powerPreference:'low-power'}); }
    catch { /* Algunos navegadores bloquean este contexto en sus preferencias. */ }
    const mesh = gl ? buildElbow() : buildElbow(36,24);
    const paintCanvas = gl ? null : canvasPainter(canvas,mesh);
    let gpu, yaw = 25, pitch = 19, zoom = 0, frame = 0, closed = false, drag;
    const resources = [];
    const previousTouch = canvas.style.touchAction;
    function compile(type, source) {
      const shader = gl.createShader(type);
      if (!shader) throw new Error('No se pudo iniciar el visor.');
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        throw new Error('La tarjeta gráfica no admite el sombreado del visor.');
      }
      return shader;
    }
    function release() {
      for (const [kind, resource] of resources.splice(0)) {
        if (kind === 'buffer') gl.deleteBuffer(resource);
        else gl.deleteProgram(resource);
      }
      gpu = null;
    }
    function initialize() {
      const program = gl.createProgram();
      if (!program) throw new Error('No se pudo iniciar el visor.');
      resources.push(['program',program]);
      const shaders = [];
      try {
        shaders.push(compile(gl.VERTEX_SHADER, vertexSource));
        shaders.push(compile(gl.FRAGMENT_SHADER, fragmentSource));
        shaders.forEach(s => gl.attachShader(program,s));
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('El visor no está disponible.');
      } finally { shaders.forEach(s => gl.deleteShader(s)); }
      function buffer(target, data) {
        const id = gl.createBuffer();
        if (!id) throw new Error('No hay memoria gráfica suficiente.');
        resources.push(['buffer',id]);
        gl.bindBuffer(target,id);
        gl.bufferData(target,data,gl.STATIC_DRAW);
        return id;
      }
      const u = name => gl.getUniformLocation(program,'u_' + name);
      const a = name => gl.getAttribLocation(program,'a_' + name);
      gpu = {
        program, scale:u('scale'), turn:u('turn'), backdrop:u('backdrop'), shadow:u('shadow'),
        pos:a('position'), normal:a('normal'), occ:a('occlusion'),
        body:buffer(gl.ARRAY_BUFFER, mesh.vertices),
        indices:buffer(gl.ELEMENT_ARRAY_BUFFER,mesh.indices),
        paper:buffer(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]))
      };
    }
    function draw() {
      frame = 0;
      if (closed || (gl && (!gpu || gl.isContextLost()))) return;
      const cssW = canvas.clientWidth, cssH = canvas.clientHeight;
      if (!cssW || !cssH) return;
      const dpr = Math.min(window.devicePixelRatio || 1, gl ? 2 : 1.4, (gl ? 1800 : 720) / Math.max(cssW,cssH));
      const w = Math.max(1, Math.round(cssW*dpr)), h = Math.max(1, Math.round(cssH*dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w; canvas.height = h;
      }
      const cy = Math.cos(yaw*rad), sy = Math.sin(yaw*rad);
      const cp = Math.cos(pitch*rad), sp = Math.sin(pitch*rad);
      const scale = (1.17 ** zoom) * Math.min(w,h) / 1.27;
      let lowY = Infinity, lowX = 0;
      for (const [x,y,z] of mesh.silhouette) {
        const screenY = cp*y - sp*(-sy*x + cy*z);
        if (screenY < lowY) { lowY = screenY; lowX = cy*x + sy*z; }
      }
      const shadowX=.25*lowX+.1, shadowY=lowY+.035;
      if (paintCanvas) { paintCanvas(w,h,scale,cy,sy,cp,sp,shadowX,shadowY); return; }
      gl.viewport(0,0,w,h);
      gl.useProgram(gpu.program);
      gl.uniform2f(gpu.scale,scale/w,scale/h);
      gl.uniform4f(gpu.turn,cy,sy,cp,sp);
      gl.uniform2f(gpu.shadow, shadowX, shadowY);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.DEPTH_TEST);
      gl.uniform1i(gpu.backdrop,1);
      gl.bindBuffer(gl.ARRAY_BUFFER,gpu.paper);
      gl.enableVertexAttribArray(gpu.pos);
      gl.vertexAttribPointer(gpu.pos,2,gl.FLOAT,false,0,0);
      gl.disableVertexAttribArray(gpu.normal); gl.vertexAttrib3f(gpu.normal,0,0,1);
      gl.disableVertexAttribArray(gpu.occ); gl.vertexAttrib1f(gpu.occ,1);
      gl.drawArrays(gl.TRIANGLES,0,3);
      gl.enable(gl.DEPTH_TEST);
      gl.uniform1i(gpu.backdrop,0);
      gl.bindBuffer(gl.ARRAY_BUFFER,gpu.body);
      gl.vertexAttribPointer(gpu.pos,3,gl.FLOAT,false,28,0);
      gl.enableVertexAttribArray(gpu.normal); gl.vertexAttribPointer(gpu.normal,3,gl.FLOAT,false,28,12);
      gl.enableVertexAttribArray(gpu.occ); gl.vertexAttribPointer(gpu.occ,1,gl.FLOAT,false,28,24);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gpu.indices);
      gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_SHORT,0);
    }
    function requestDraw() {
      if (!frame && !closed && !(gl && gl.isContextLost())) frame = requestAnimationFrame(draw);
    }
    function rotate(delta) {
      if (!Number.isFinite(delta)) return;
      yaw = (yaw + delta) % 360; requestDraw();
    }
    function pointerDown(e) {
      if (!e.isPrimary || e.button !== 0) return;
      drag = {id:e.pointerId,x:e.clientX,y:e.clientY,start:yaw,horizontal:false};
    }
    function pointerMove(e) {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.horizontal) {
        if (Math.abs(dx) + Math.abs(dy) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
        drag.horizontal = true;
        canvas.setPointerCapture(e.pointerId);
      }
      yaw = (drag.start + 180 * dx / Math.max(170,canvas.clientWidth)) % 360;
      requestDraw();
    }
    function pointerEnd(e) { if (drag?.id === e.pointerId) drag = null; }
    function lost(e) {
      e.preventDefault();
      cancelAnimationFrame(frame); frame = 0; drag = null;
      gpu = null; resources.length = 0;
    }
    function restored() {
      if (closed) return;
      try { initialize(); draw(); }
      catch { release(); canvas.dispatchEvent(new Event('feili-modelo-error')); }
    }
    if (gl) {
      try { initialize(); }
      catch (error) { release(); throw error; }
    }
    canvas.style.touchAction = 'pan-y pinch-zoom';
    const listeners = [['pointerdown',pointerDown],['pointermove',pointerMove],['pointerup',pointerEnd],
      ['pointercancel',pointerEnd],['lostpointercapture',pointerEnd]];
    if (gl) listeners.push(['webglcontextlost',lost],['webglcontextrestored',restored]);
    listeners.forEach(([event,handler]) => canvas.addEventListener(event,handler));
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(requestDraw) : null;
    if (observer) observer.observe(canvas);
    else window.addEventListener('resize',requestDraw);
    draw();
    return {
      girar:rotate,
      inclinar(grados) {
        if (!Number.isFinite(grados)) return;
        pitch = clamp(pitch + grados,-72,72); requestDraw();
      },
      acercar(delta) {
        if (!Number.isFinite(delta)) return;
        zoom = clamp(zoom + delta,-2,3); requestDraw();
      },
      restablecer() { yaw = 25; pitch = 19; zoom = 0; requestDraw(); },
      destruir() {
        closed = true; cancelAnimationFrame(frame); observer?.disconnect();
        window.removeEventListener('resize',requestDraw);
        listeners.forEach(([event,handler]) => canvas.removeEventListener(event,handler));
        canvas.style.touchAction = previousTouch;
        release();
      }
    };
  };
})();
