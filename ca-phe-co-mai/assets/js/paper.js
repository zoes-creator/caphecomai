import * as THREE from '../vendor/three.module.min.js';

(function () {
  'use strict';

  const host = document.getElementById('giay-review');
  const canvas = document.getElementById('paper-gl');
  const hint = document.querySelector('.paper-hint');
  if (!host || !canvas) return;

  const REDUCED = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TW = 1400, TH = 1932;
  const DISPLAY = '"Cormorant Garamond", Georgia, serif';
  const BODY = '"Be Vietnam Pro", "Inter", sans-serif';
  const MONO = '"IBM Plex Mono", monospace';
  const INK = '#f6ebd9';
  const GOLD = '#d7b77d';
  const DIM = 'rgba(246,235,217,.60)';
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapL(ctx, text, x, y, maxW, lh) {
    const words = text.split(' ');
    let line = '', yy = y;
    for (const word of words) {
      const test = line ? line + ' ' + word : word;
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, yy);
        line = word;
        yy += lh;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, yy);
    return yy + lh;
  }

  function signature(ctx, x, y, s, seed, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    let n = seed * 7919 + 13;
    const rand = () => {
      n = (n * 1103515245 + 12345) & 0x7fffffff;
      return (n >>> 8) / 8388608;
    };
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.bezierCurveTo(-4 + rand() * 5, -8, 10, -22 - rand() * 6, 16, -5);
    ctx.bezierCurveTo(19, 8, 8, 16, 10, 4);
    let px = 10, py = 4;
    const loops = 4 + Math.floor(rand() * 3);
    for (let i = 0; i < loops; i++) {
      const step = 10 + rand() * 11;
      const nx = px + step;
      const ny = 4 - (i % 2 ? -1 : 1) * (5 + rand() * 13);
      ctx.bezierCurveTo(px + step * 0.35, py - 10 - rand() * 9,
        nx - step * 0.35, ny + 8 + rand() * 8, nx, ny);
      px = nx; py = ny;
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.lineWidth = 1.4;
    ctx.moveTo(-6, 21);
    ctx.quadraticCurveTo(px * 0.55, 26 + rand() * 5, px + 26, 13 + rand() * 4);
    ctx.stroke();
    ctx.restore();
  }
  function drawPaper(ctx) {
    ctx.scale(TW / 1200, TH / 1656);

    ctx.fillStyle = 'rgba(255,248,235,.030)';
    ctx.fillRect(0, 0, 1200, 1656);

    const frost = ctx.createLinearGradient(0, 190, 0, 1520);
    frost.addColorStop(0, 'rgba(255,242,214,0)');
    frost.addColorStop(0.28, 'rgba(255,242,214,.060)');
    frost.addColorStop(0.72, 'rgba(255,242,214,.048)');
    frost.addColorStop(1, 'rgba(255,242,214,0)');
    ctx.fillStyle = frost;
    ctx.fillRect(40, 190, 1120, 1330);

    ctx.strokeStyle = 'rgba(215,183,125,.40)';
    ctx.lineWidth = 2;
    rr(ctx, 20, 20, 1160, 1616, 16);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(215,183,125,.13)';
    ctx.lineWidth = 1;
    rr(ctx, 36, 36, 1128, 1584, 10);
    ctx.stroke();

    const M = 78;
    ctx.save();
    ctx.translate(M + 38, 132);
    ctx.beginPath();
    ctx.arc(0, 0, 36, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(215,183,125,.7)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.font = '600 26px ' + DISPLAY;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CM', 0, 2);
    ctx.restore();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = GOLD;
    ctx.font = '500 22px ' + MONO;
    ctx.fillText('CÀ PHÊ CÔ MAI  /  REVIEW No.01', M + 98, 129);

    ctx.strokeStyle = 'rgba(215,183,125,.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(M, 176); ctx.lineTo(1200 - M, 176); ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.font = '500 24px ' + MONO;
    ctx.fillText('BẢN ĐÁNH GIÁ · 2026', M, 262);

    ctx.fillStyle = INK;
    ctx.font = '500 120px ' + DISPLAY;
    ctx.fillText('Tóm tắt', M - 5, 392);
    ctx.fillStyle = '#ecd09a';
    ctx.font = 'italic 500 120px ' + DISPLAY;
    ctx.fillText('hương vị.', M - 5, 512);

    ctx.fillStyle = DIM;
    ctx.font = '400 27px ' + BODY;
    wrapL(ctx,
      'Năm tầng nguyên liệu, một dòng cà phê rang mộc. Đọc như một bức thư gửi những người vẫn uống chậm.',
      M, 572, 1040, 42);

    ctx.strokeStyle = 'rgba(215,183,125,.26)';
    ctx.beginPath();
    ctx.moveTo(M, 668); ctx.lineTo(1200 - M, 668); ctx.stroke();

    const LX = M, RX = 642;
    ctx.fillStyle = GOLD;
    ctx.font = '500 23px ' + MONO;
    ctx.fillText('THÀNH PHẦN', LX, 728);
    ctx.fillText('GHI CHÚ NẾM', RX, 728);

    const items = [
      ['01', 'Robusta Buôn Ma Thuột', 'Nền đậm, ca cao và gỗ.'],
      ['02', 'Arabica Cầu Đất', 'Chua thanh, hương hoa nhẹ.'],
      ['03', 'Mật ong rừng', 'Hậu ngọt ấm và mượt.'],
      ['04', 'Muối biển', 'Đánh thức vị ngọt, cân bằng.'],
      ['05', 'Sữa đặc', 'Béo vừa, tròn và mềm.']
    ];
    items.forEach((row, i) => {
      const y = 800 + i * 100;
      ctx.fillStyle = 'rgba(215,183,125,.78)';
      ctx.font = '500 21px ' + MONO;
      ctx.fillText(row[0], LX, y);
      ctx.fillStyle = INK;
      ctx.font = '500 42px ' + DISPLAY;
      ctx.fillText(row[1], LX + 62, y + 4);
      ctx.fillStyle = DIM;
      ctx.font = '400 22px ' + BODY;
      ctx.fillText(row[2], LX + 62, y + 36);
      ctx.strokeStyle = 'rgba(215,183,125,.12)';
      ctx.beginPath();
      ctx.moveTo(LX, y + 58); ctx.lineTo(560, y + 58); ctx.stroke();
    });
    ctx.fillStyle = '#ecd09a';
    ctx.font = '500 138px ' + DISPLAY;
    ctx.fillText('9.2', RX - 4, 872);
    ctx.fillStyle = DIM;
    ctx.font = '500 34px ' + DISPLAY;
    ctx.fillText('/10', RX + 196, 872);
    ctx.fillStyle = GOLD;
    ctx.font = '500 21px ' + MONO;
    ctx.fillText('ĐẬM VỪA · HẬU NGỌT DÀI', RX, 922);

    const meters = [
      ['ĐẬM', 0.84],
      ['BÉO', 0.62],
      ['HẬU NGỌT', 0.76]
    ];
    meters.forEach((m, i) => {
      const y = 982 + i * 50;
      ctx.fillStyle = DIM;
      ctx.font = '500 19px ' + MONO;
      ctx.fillText(m[0], RX, y);
      ctx.strokeStyle = 'rgba(215,183,125,.20)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(RX + 142, y - 7); ctx.lineTo(RX + 456, y - 7); ctx.stroke();
      ctx.strokeStyle = GOLD;
      ctx.beginPath();
      ctx.moveTo(RX + 142, y - 7);
      ctx.lineTo(RX + 142 + 314 * m[1], y - 7);
      ctx.stroke();
    });

    ctx.fillStyle = DIM;
    ctx.font = '400 22px ' + BODY;
    wrapL(ctx,
      'Mở đầu bằng mùi rang ấm, đi qua vị chua thanh rồi khép lại bằng mật ong và một nhúm muối. Uống nóng, càng lâu càng rõ.',
      RX, 1176, 470, 34);
    ctx.strokeStyle = 'rgba(215,183,125,.30)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(M, 1338); ctx.lineTo(1200 - M, 1338); ctx.stroke();

    ctx.fillStyle = DIM;
    ctx.font = '400 23px ' + BODY;
    ctx.fillText('Rang mộc từng mẻ nhỏ · Giao trong ngày tại Sài Gòn', M, 1392);

    signature(ctx, M + 14, 1486, 1.05, 7, 'rgba(215,183,125,.72)');
    ctx.fillStyle = INK;
    ctx.font = 'italic 500 60px ' + DISPLAY;
    ctx.fillText('Cô Mai', M + 158, 1498);

    ctx.fillStyle = GOLD;
    ctx.font = '500 20px ' + MONO;
    ctx.textAlign = 'right';
    ctx.fillText('100% HẠT VIỆT', 1200 - M, 1452);
    ctx.fillStyle = DIM;
    ctx.fillText('RANG MỘC · 2026', 1200 - M, 1490);
    ctx.textAlign = 'left';
  }

  function makePaperTexture() {
    const c = document.createElement('canvas');
    c.width = TW; c.height = TH;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, TW, TH);
    ctx.save();
    rr(ctx, 0, 0, TW, TH, 32);
    ctx.clip();
    drawPaper(ctx);
    ctx.restore();
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    tex.anisotropy = 8;
    return tex;
  }
  const devCanvas = document.createElement('canvas');
  devCanvas.width = 1024;
  devCanvas.height = 160;
  const devCtx = devCanvas.getContext('2d');
  const devTex = new THREE.CanvasTexture(devCanvas);
  devTex.anisotropy = 8;

  function drawCredit(time) {
    const x = devCtx, w = devCanvas.width, h = devCanvas.height;
    const hue = (time * 34) % 360;
    x.clearRect(0, 0, w, h);

    const band = x.createLinearGradient(0, 0, w, 0);
    band.addColorStop(0, 'hsla(' + hue + ',95%,70%,0)');
    band.addColorStop(0.16, 'hsla(' + hue + ',95%,72%,.30)');
    band.addColorStop(0.5, 'hsla(' + ((hue + 72) % 360) + ',95%,80%,.62)');
    band.addColorStop(0.84, 'hsla(' + ((hue + 152) % 360) + ',95%,70%,.30)');
    band.addColorStop(1, 'hsla(' + ((hue + 220) % 360) + ',95%,70%,0)');
    x.fillStyle = band;
    x.fillRect(0, h * 0.16, w, h * 0.68);
    for (let i = 0; i < 22; i++) {
      const sx = ((i * 137.51 + time * (7 + i % 5) * 3) % w);
      const sy = h * 0.22 + ((i * 53.7) % (h * 0.56));
      const r = 0.7 + (i % 4) * 0.5;
      x.fillStyle = 'hsla(' + ((hue + i * 19) % 360) + ',100%,' + (74 + i % 4 * 5) + '%,' + (0.22 + (i % 5) * 0.1) + ')';
      x.beginPath(); x.arc(sx, sy, r, 0, Math.PI * 2); x.fill();
    }

    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.font = '600 50px ' + BODY;
    x.shadowColor = 'hsla(' + hue + ',100%,72%,.95)';
    x.shadowBlur = 26;
    x.fillStyle = '#fffaf0';
    x.fillText('Developer: Hưng Quốc', w / 2, h / 2 + 2);
    x.shadowBlur = 0;

    const sheen = x.createLinearGradient(240, 0, 800, 0);
    sheen.addColorStop(0, 'hsla(' + hue + ',100%,75%,0)');
    sheen.addColorStop(0.5, 'hsla(' + ((hue + 40) % 360) + ',100%,90%,.9)');
    sheen.addColorStop(1, 'hsla(' + ((hue + 110) % 360) + ',100%,75%,0)');
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = sheen;
    x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'source-over';

    devTex.needsUpdate = true;
  }
  drawCredit(0);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas, antialias: true, alpha: true, powerPreference: 'high-performance'
    });
  } catch (error) {
    host.classList.add('no-paper');
    return;
  }
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100);
  camera.position.set(0, 0, 8.2);

  const SW = 2.30, SH = 2.72;
  const geo = new THREE.PlaneGeometry(SW, SH, 72, 96);

  function addBendUv(g) {
    const uv = g.attributes.uv;
    const arr = new Float32Array(uv.count * 2);
    for (let i = 0; i < uv.count; i++) {
      arr[i * 2] = uv.getX(i);
      arr[i * 2 + 1] = uv.getY(i);
    }
    g.setAttribute('bendUv', new THREE.BufferAttribute(arr, 2));
  }
  addBendUv(geo);
  const devGeo = geo.clone();
  {
    const uv = devGeo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, 0.10 + uv.getX(i) * 0.80, 0.014 + uv.getY(i) * 0.070);
    }
    uv.needsUpdate = true;
  }
  const WAVE = `
uniform float uTime, uAmp, uFlutter, uPhase, uFreq, uTwist, uLift;
uniform vec2  uSize;
attribute vec2 bendUv;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vView;

float sAmp(float u, float v){ return uAmp*(0.10 + pow(u,1.35))*(0.50 + 0.64*v); }
float sAmpV(float u){ return uAmp*(0.10 + pow(u,1.35))*0.64; }

float sTheta(float u, float v){
  float a  = sAmp(u,v);
  float ph = uFreq*u + uTwist*v + uTime*0.40 + uPhase;
  return a*sin(ph) + uFlutter*a*0.60*sin(ph*2.35 + uTime*2.0);
}
float sThetaV(float u, float v){
  float a  = sAmp(u,v), da = sAmpV(u);
  float ph = uFreq*u + uTwist*v + uTime*0.40 + uPhase;
  float f  = ph*2.35 + uTime*2.0;
  return da*sin(ph) + a*cos(ph)*uTwist
       + uFlutter*0.60*(da*sin(f) + a*cos(f)*uTwist*2.35);
}
float sYoff(float u, float v){
  float w = 1.0 - 0.55*v;
  return 0.021*uSize.y*sin(2.05*u + uTime*0.47 + uPhase)
       + 0.013*uSize.y*sin(3.35*u - 1.55*v + uTime*0.63 + uPhase)*w;
}
float sYdU(float u, float v){
  float w = 1.0 - 0.55*v;
  return 0.0431*uSize.y*cos(2.05*u + uTime*0.47 + uPhase)
       + 0.0436*uSize.y*cos(3.35*u - 1.55*v + uTime*0.63 + uPhase)*w;
}
float sYdV(float u, float v){
  float ph = 3.35*u - 1.55*v + uTime*0.63 + uPhase;
  return 0.013*uSize.y*(-1.55*cos(ph)*(1.0-0.55*v) - 0.55*sin(ph));
}

void sheetPoint(vec2 q, out vec3 P, out vec3 NN){
  float u = q.x, v = q.y;
  float x=0.0, z=0.0, xe=0.0, ze=0.0, dxv=0.0, dzv=0.0, dxe=0.0, dze=0.0;
  const int NS = 20;
  float h = 1.0/float(NS);
  for(int i=0;i<NS;i++){
    float uu = (float(i)+0.5)*h;
    float w  = clamp((u-(uu-0.5*h))/h, 0.0, 1.0);
    float th = sTheta(uu,v);
    float dt = sThetaV(uu,v);
    float c = cos(th), sn = sin(th);
    xe += c*h;          ze += sn*h;
    dxe += -sn*dt*h;    dze +=  c*dt*h;
    x   += c*h*w;       z   += sn*h*w;
    dxv += -sn*dt*h*w;  dzv +=  c*dt*h*w;
  }
  float W = uSize.x, H = uSize.y;
  float th0 = sTheta(u,v);
  P = vec3((x - xe*0.5)*W, (v-0.5)*H + sYoff(u,v), (z - ze*0.5)*W + uLift);
  vec3 Tu = vec3(W*cos(th0), sYdU(u,v), W*sin(th0));
  vec3 Tv = vec3((dxv - dxe*0.5)*W, H + sYdV(u,v), (dzv - dze*0.5)*W);
  NN = normalize(cross(Tu, Tv));
}

void main(){
  vUv = uv;
  vec3 P, N;
  sheetPoint(bendUv, P, N);
  vec4 mv = modelViewMatrix * vec4(P, 1.0);
  vN = normalize(normalMatrix * N);
  vView = -mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;

  const FRAG = `
uniform sampler2D uMap;
uniform float uOpacity, uRim, uHover;
uniform vec2 uMouseUv;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vView;

void main(){
  vec4 t = texture2D(uMap, vUv);
  vec3 n = normalize(vN);
  vec3 v = normalize(vView);
  float diff = 0.80 + 0.32*max(dot(n, normalize(vec3(-0.35,0.45,0.85))), 0.0);
  float fres = pow(1.0 - clamp(abs(dot(n, v)), 0.0, 1.0), 3.0);
  float d = distance(vUv, uMouseUv);
  float glow = exp(-d*d*15.0) * uHover;
  vec3 col = t.rgb*diff + vec3(0.94,0.86,0.68)*fres*uRim
           + vec3(1.0,0.90,0.74)*glow*0.30;
  float a = clamp(t.a + fres*0.30 + glow*0.12, 0.0, 1.0) * uOpacity;
  if(a < 0.004) discard;
  gl_FragColor = vec4(col, a);
}`;

  const paperTex = makePaperTexture();
  const shared = {
    uTime: { value: 0 },
    uAmp: { value: REDUCED ? 0.34 : 1.10 },
    uFreq: { value: 4.70 },
    uTwist: { value: 1.30 },
    uFlutter: { value: 0 },
    uPhase: { value: 0 },
    uSize: { value: new THREE.Vector2(SW, SH) },
    uHover: { value: 0 },
    uMouseUv: { value: new THREE.Vector2(0.5, 0.5) }
  };

  function material(uniforms) {
    return new THREE.ShaderMaterial({
      uniforms,
      vertexShader: WAVE,
      fragmentShader: FRAG,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      depthTest: true
    });
  }

  const mainUniforms = Object.assign({}, shared, {
    uMap: { value: paperTex },
    uRim: { value: 0.58 },
    uOpacity: { value: 1 },
    uLift: { value: 0 }
  });
  const devUniforms = Object.assign({}, shared, {
    uMap: { value: devTex },
    uRim: { value: 0.18 },
    uOpacity: { value: 1 },
    uLift: { value: 0.016 }
  });

  const group = new THREE.Group();
  const mesh = new THREE.Mesh(geo, material(mainUniforms));
  const devMesh = new THREE.Mesh(devGeo, material(devUniforms));
  mesh.renderOrder = 2;
  devMesh.renderOrder = 3;
  group.add(mesh, devMesh);
  scene.add(group);
  const haloTex = (() => {
    const s = 256, c = document.createElement('canvas');
    c.width = c.height = s;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, 'rgba(0,0,0,.55)');
    g.addColorStop(0.45, 'rgba(0,0,0,.26)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, s, s);
    return new THREE.CanvasTexture(c);
  })();
  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(3.9, 4.9),
    new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, depthWrite: false, opacity: 0.28 })
  );
  halo.position.z = -0.62;
  halo.renderOrder = 1;
  group.add(halo);
  let dragging = false, dragYaw = 0, dragPitch = 0, release = 0;
  let velYaw = 0, velPitch = 0, prevYaw = 0, prevPitch = 0;
  let lastPX = 0, lastPY = 0, moved = 0;
  let overSheet = false, hover = 0, hoverTarget = 0;
  let quad = null, hintUsed = false;
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const v3 = new THREE.Vector3();

  function cornerPoint(qx, qy) {
    const t = shared.uTime.value, ph = shared.uPhase.value;
    const A = shared.uAmp.value, F = shared.uFreq.value, TWist = shared.uTwist.value;
    const u = qx, v = qy;
    const theta = uu => A * (0.10 + Math.pow(uu, 1.35)) * (0.50 + 0.64 * v) *
      Math.sin(F * uu + TWist * v + t * 0.40 + ph);
    let x = 0, z = 0, xe = 0, ze = 0;
    const N = 20, h = 1 / N;
    for (let i = 0; i < N; i++) {
      const uu = (i + 0.5) * h;
      const w = clamp((u - (uu - 0.5 * h)) / h, 0, 1);
      const th = theta(uu), c = Math.cos(th), s = Math.sin(th);
      xe += c * h; ze += s * h;
      x += c * h * w; z += s * h * w;
    }
    const yo = 0.021 * SH * Math.sin(2.05 * u + t * 0.47 + ph) +
      0.013 * SH * Math.sin(3.35 * u - 1.55 * v + t * 0.63 + ph) * (1 - 0.55 * v);
    return v3.set((x - xe * 0.5) * SW, (v - 0.5) * SH + yo, (z - ze * 0.5) * SW);
  }

  function buildQuad(vw, vh) {
    const pts = [];
    for (const uv of [[0, 1], [1, 1], [1, 0], [0, 0]]) {
      cornerPoint(uv[0], uv[1])
        .applyMatrix4(group.matrixWorld)
        .project(camera);
      pts.push([(v3.x * 0.5 + 0.5) * vw, (-v3.y * 0.5 + 0.5) * vh]);
    }
    const cx = (pts[0][0] + pts[1][0] + pts[2][0] + pts[3][0]) / 4;
    const cy = (pts[0][1] + pts[1][1] + pts[2][1] + pts[3][1]) / 4;
    quad = pts.map(([x, y]) => [cx + (x - cx) * 1.07, cy + (y - cy) * 1.07]);
  }

  function inQuad(px, py) {
    if (!quad) return false;
    let sign = 0;
    for (let i = 0; i < 4; i++) {
      const a = quad[i], b = quad[(i + 1) % 4];
      const c = (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]);
      if (c !== 0) {
        const s = c > 0 ? 1 : -1;
        if (sign === 0) sign = s;
        else if (s !== sign) return false;
      }
    }
    return true;
  }

  function useHint() {
    hintUsed = true;
    if (hint) hint.classList.remove('is-visible');
  }

  function localPoint(e) {
    const r = host.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top, r.width, r.height];
  }

  canvas.addEventListener('pointermove', e => {
    const [px, py, w, h] = localPoint(e);
    mouse.tx = (px / w - 0.5) * 2;
    mouse.ty = (py / h - 0.5) * 2;
    shared.uMouseUv.value.set(px / w, 1 - py / h);
    if (dragging) {
      const dx = e.clientX - lastPX, dy = e.clientY - lastPY;
      lastPX = e.clientX; lastPY = e.clientY;
      moved += Math.abs(dx) + Math.abs(dy);
      dragYaw += dx * 0.0060;
      dragPitch = clamp(dragPitch - dy * 0.0045, -0.60, 0.60);
      if (moved > 40) useHint();
      return;
    }
    overSheet = inQuad(e.clientX, e.clientY);
    hoverTarget = overSheet ? 1 : 0;
  }, { passive: true });

  canvas.addEventListener('pointerdown', e => {
    if (inQuad(e.clientX, e.clientY)) {
      dragging = true;
      moved = 0;
      lastPX = e.clientX; lastPY = e.clientY;
      velYaw = velPitch = 0;
      prevYaw = dragYaw; prevPitch = dragPitch;
      useHint();
      try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    }
  });

  canvas.addEventListener('pointerup', e => {
    if (dragging) {
      dragging = false;
      release = 0.6;
      try { canvas.releasePointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    }
  });

  canvas.addEventListener('pointercancel', () => {
    if (dragging) {
      dragging = false;
      release = 0.6;
    }
    hoverTarget = 0;
  });

  canvas.addEventListener('pointerleave', () => { hoverTarget = 0; });
  let vw = 0, vh = 0;
  function resize() {
    const r = host.getBoundingClientRect();
    vw = Math.max(1, Math.round(r.width));
    vh = Math.max(1, Math.round(r.height));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh;
    camera.updateProjectionMatrix();
    const visH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    const visW = visH * camera.aspect;
    const wCap = Math.min(0.90, 0.62 + Math.max(0, 1.45 - camera.aspect) * 0.42);
    group.scale.setScalar(Math.min(visH * 0.74 / SH, visW * wCap / SW));
  }
  window.addEventListener('resize', resize, { passive: true });
  let visible = true;
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
    }, { threshold: 0.01 });
    io.observe(host);
  }

  const clock = new THREE.Clock();
  let intro = 0, creditTimer = 0;

  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    shared.uTime.value = REDUCED ? 2.4 : t;

    intro += (1 - intro) * Math.min(1, dt * 1.9);
    mainUniforms.uOpacity.value = intro;
    devUniforms.uOpacity.value = intro;
    halo.material.opacity = intro * 0.28;
    if (intro > 0.65 && !hintUsed && hint) hint.classList.add('is-visible');

    creditTimer += dt;
    if (creditTimer > 0.07) {
      drawCredit(t);
      creditTimer = 0;
    }

    if (dragging) {
      const k = Math.min(1, dt * 14);
      velYaw += ((dragYaw - prevYaw) / Math.max(dt, 1e-3) - velYaw) * k;
      velPitch += ((dragPitch - prevPitch) / Math.max(dt, 1e-3) - velPitch) * k;
      velYaw = clamp(velYaw, -7, 7);
      velPitch = clamp(velPitch, -4, 4);
    } else {
      dragYaw += velYaw * dt;
      dragPitch = clamp(dragPitch + velPitch * dt, -0.60, 0.60);
      const decay = Math.pow(0.018, dt);
      velYaw *= decay;
      velPitch *= decay;
      release = Math.max(0, release - dt);
      if (release <= 0) {
        const home = Math.round(dragYaw / (Math.PI * 2)) * Math.PI * 2;
        const k = Math.min(1, dt * 0.55);
        dragYaw += (home - dragYaw) * k;
        dragPitch -= dragPitch * k;
      }
    }
    prevYaw = dragYaw;
    prevPitch = dragPitch;

    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 3.0);
    mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 3.0);
    const idle = REDUCED ? 0 : 1;
    const rise = 1 - intro;
    group.rotation.y = dragYaw + mouse.x * 0.16 + Math.sin(t * 0.23) * 0.045 * idle;
    group.rotation.x = dragPitch - mouse.y * 0.11 + Math.sin(t * 0.19) * 0.026 * idle + rise * 0.28;
    group.rotation.z = Math.sin(t * 0.27) * 0.018 * idle;
    group.position.y = Math.sin(t * 0.36) * 0.06 * idle - rise * 0.7;
    group.position.x = Math.sin(t * 0.21) * 0.05 * idle + mouse.x * 0.10;
    group.updateMatrixWorld();

    hover += (hoverTarget - hover) * Math.min(1, dt * 4.5);
    shared.uHover.value = hover;

    buildQuad(vw, vh);
    renderer.render(scene, camera);
  }

  function boot() {
    const next = makePaperTexture();
    paperTex.image = next.image;
    paperTex.needsUpdate = true;
    resize();
    renderer.render(scene, camera);
    frame();
  }

  if (document.fonts && document.fonts.ready) {
    Promise.race([
      Promise.all([
        document.fonts.load('500 120px "Cormorant Garamond"'),
        document.fonts.load('italic 500 120px "Cormorant Garamond"'),
        document.fonts.load('400 27px "Be Vietnam Pro"'),
        document.fonts.load('500 23px "IBM Plex Mono"')
      ]).then(() => document.fonts.ready),
      new Promise(resolve => setTimeout(resolve, 2500))
    ]).then(boot);
  } else {
    boot();
  }
})();
