// Three.js: шейдерний градієнтний фон + парящий об'єкт зі скляною сферою (заломлення), слідує за курсором, проліт камери від скролу
import * as THREE from 'three';
import { RoomEnvironment } from './RoomEnvironment.js';

export function initScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  // шейдерний фон
  const bgMat = new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 }, m: { value: new THREE.Vector2(.5, .5) } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.9999,1.);}',
    fragmentShader: `varying vec2 v;uniform float t;uniform vec2 m;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){vec2 p=v*3.;float a=n(p+t*.06)+.5*n(p*2.-t*.05);
        vec3 c1=vec3(.05,.04,.035),c2=vec3(.22,.15,.10),c3=vec3(.62,.42,.26);
        vec3 c=mix(c1,c2,smoothstep(.3,1.2,a));c=mix(c,c3,.55*smoothstep(.6,0.,distance(v,vec2(.82,.18))));c=mix(c,c3,.15*smoothstep(.5,0.,distance(v,m)));
        c*=1.-.6*distance(v,vec2(.5));gl_FragColor=vec4(c,1.);}`,
    depthWrite: false, depthTest: false
  });
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat);
  bg.frustumCulled = false; bg.renderOrder = -1; scene.add(bg);

  // "продукт": мармуровий постамент + бронзове кільце + скляна сфера
  const prod = new THREE.Group(); scene.add(prod);
  const bronze = new THREE.MeshPhysicalMaterial({ color: 0xe8c49e, metalness: 1, roughness: .2, envMapIntensity: 1.6, clearcoat: .25, clearcoatRoughness: .35 });
  const stone = new THREE.MeshStandardMaterial({ color: 0xe8e0d4, roughness: .45 });
  // мармур: процедурна текстура з прожилками
  const mc = document.createElement('canvas'); mc.width = 1024; mc.height = 1024; const mx = mc.getContext('2d');
  mx.fillStyle = '#f1efec'; mx.fillRect(0, 0, 1024, 1024);
  const vein = (w, a, blur) => { mx.filter = `blur(${blur}px)`; mx.beginPath(); let x = Math.random() * 1024, y = Math.random() * 1024, ang = .7 + (Math.random() - .5) * .9; mx.moveTo(x, y);
    for (let k = 0; k < 40; k++) { ang += (Math.random() - .5) * .5; const nx = x + Math.cos(ang) * 30, ny = y + Math.sin(ang) * 30; mx.quadraticCurveTo(x + (Math.random() - .5) * 20, y + (Math.random() - .5) * 20, nx, ny); x = nx; y = ny; }
    mx.strokeStyle = `rgba(52,54,60,${a})`; mx.lineWidth = w; mx.stroke(); };
  for (let i = 0; i < 10; i++) vein(18 + Math.random() * 26, .09, 12);   // м'які хмари
  for (let i = 0; i < 12; i++) vein(2.5 + Math.random() * 4, .8, 1.6);   // основні прожилки
  for (let i = 0; i < 24; i++) vein(.9, .5, .5);                       // тонкі
  mx.filter = 'none';
  const marbleTex = new THREE.CanvasTexture(mc); marbleTex.colorSpace = THREE.SRGBColorSpace; marbleTex.wrapS = THREE.RepeatWrapping;
  stone.map = marbleTex; stone.roughness = .18; stone.needsUpdate = true;
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.4, 1.45), stone); base.position.y = -1.7; prod.add(base);
  const STEM_TOP = -.62; const stem = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, STEM_TOP + 1.02, 16), bronze); stem.position.y = (STEM_TOP - 1.0) / 2; prod.add(stem);
  // логотип DESARTYOU: контур знака, видавлений у бронзу з фаскою
  const logo = new THREE.Group(); prod.add(logo);
  fetch('assets/logo_mark.json').then(r => r.json()).then(polys => {
    const shapes = polys.map(pg => { const sh = new THREE.Shape(pg.o.map(([x, y]) => new THREE.Vector2(x, y)));
      sh.holes = pg.h.map(h => new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y)))); return sh; });
    const g = new THREE.ExtrudeGeometry(shapes, { depth: 3.2, bevelEnabled: true, bevelThickness: .6, bevelSize: .35, bevelSegments: 4, curveSegments: 8 });
    g.center(); g.scale(.021, .021, .021); g.computeBoundingBox(); logo.position.y = STEM_TOP - g.boundingBox.min.y - .01;
    const m = new THREE.Mesh(g, bronze); logo.add(m);
  });
  const key = new THREE.DirectionalLight(0xfff0dc, .9); key.position.set(-2, 3, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffc48a, 3.2); rim.position.set(3, 1, -4); scene.add(rim);   // контровий теплий
  const top = new THREE.SpotLight(0xfff2e0, 40, 14, .45, .7, 1.5); top.position.set(.3, 6, .8); top.target = prod; scene.add(top);
  scene.add(new THREE.AmbientLight(0x4a3a2c, .5));

  const mouse = new THREE.Vector2(), sm = new THREE.Vector2();
  addEventListener('pointermove', e => { mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); });
  let prog = 0; // 0..1 прогрес скролу сторінки
  const resize = () => { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    prod.position.x = w > 820 ? 1.75 : 0; prod.position.z = w > 820 ? 0 : -2; prod.scale.setScalar(w > 820 ? .85 : .6); };
  resize(); addEventListener('resize', resize);
  const clock = new THREE.Clock();
  let visible = true;
  function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    const t = clock.getElapsedTime();
    sm.lerp(mouse, .06);
    bgMat.uniforms.t.value = t; bgMat.uniforms.m.value.set(sm.x * .5 + .5, sm.y * .5 + .5);
    prod.rotation.y = sm.x * .5; prod.rotation.x = -sm.y * .25;
    prod.position.y = .15 + Math.sin(t * 1.1) * .06 + sm.y * .12;
    logo.rotation.y = t * .6;
    // проліт камери: облітає об'єкт і "пролітає крізь" сцену
    const a = prog * Math.PI * 1.2;
    camera.position.set(Math.sin(a) * 6.5 * (1 - prog * .5), .4 + prog * 2.5, Math.cos(a) * 6.5 * (1 - prog * .6));
    camera.lookAt(prod.position.x * prog * .8, 0, 0);
    renderer.render(scene, camera);
  }
  frame();
  return { setProgress(p) { prog = p; }, setVisible(v) { visible = v; } };
}
