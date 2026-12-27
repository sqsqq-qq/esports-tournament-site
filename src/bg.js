// 3D-объекты за текстом, свой на каждой странице:
//   Главная — ромб-шапка с орбитами, Турниры — кубок,
//   Регистрация — 5 игроков выстраиваются в команду, Регламент — весы.
import { gsap } from 'gsap';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const mobile = () => !fine || innerWidth < 820;
const page = document.body.dataset.page;
const LIME = 0xc8f53b;

const mouse = { x: 0, y: 0 };
addEventListener('pointermove', (e) => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; });
const scrollP = () => Math.min(scrollY / innerHeight, 4); // сколько экранов прокручено

// Каркас в фирменном стиле: лаймовые рёбра + еле заметная заливка
function wire(THREE, geo, { edges = true, opacity = 0.7, fill = 0.05 } = {}) {
  const g = new THREE.Group();
  const lines = edges ? new THREE.EdgesGeometry(geo, 20) : new THREE.WireframeGeometry(geo);
  g.add(new THREE.LineSegments(lines, new THREE.LineBasicMaterial({ color: LIME, transparent: true, opacity })));
  if (fill) g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: LIME, transparent: true, opacity: fill, depthWrite: false, side: THREE.DoubleSide })));
  return g;
}

// Фигура человека из простых граней: голова, шея, торс, таз, руки, ноги
function person(THREE, { opacity = 0.32, fill = 0.025 } = {}) {
  const w = (geo, o = opacity) => wire(THREE, geo, { opacity: o, fill });
  const p = new THREE.Group();
  // верх тела отдельно: наклоняется вперёд от пояса
  const upper = new THREE.Group();
  upper.position.y = -0.06;
  p.add(upper);
  const head = new THREE.Group();
  head.add(w(new THREE.IcosahedronGeometry(0.2, 1), opacity * 1.2));
  head.position.y = 1.08;
  const neck = w(new THREE.CylinderGeometry(0.07, 0.08, 0.12, 6));
  neck.position.y = 0.86;
  const torso = w(new THREE.CylinderGeometry(0.31, 0.22, 0.72, 6));
  torso.position.y = 0.44;
  torso.scale.z = 0.62; // плоская грудная клетка, а не бочка
  upper.add(head, neck, torso);
  const hips = w(new THREE.BoxGeometry(0.44, 0.2, 0.24));
  hips.position.y = -0.06;
  p.add(hips);

  const limb = (parent, r, len, x, y) => {
    const pivot = new THREE.Group(); // точка вращения — плечо или бедро
    pivot.position.set(x, y, 0);
    const part = w(new THREE.CapsuleGeometry(r, len, 2, 6));
    part.position.y = -(len / 2 + r);
    pivot.add(part);
    parent.add(pivot);
    return pivot;
  };
  const armL = limb(upper, 0.075, 0.6, -0.4, 0.72);
  const armR = limb(upper, 0.075, 0.6, 0.4, 0.72);
  const legL = limb(p, 0.1, 0.78, -0.13, -0.14);
  const legR = limb(p, 0.1, 0.78, 0.13, -0.14);
  armL.rotation.z = -0.12;
  armR.rotation.z = 0.12;
  p.userData = { upper, armL, armR, legL, legR, head };
  return p;
}

async function objects() {
  // 3D только на внутренних страницах; на главной его нет
  if (!['turniry', 'registraciya', 'reglament'].includes(page)) return;
  const THREE = await import('three');
  const canvas = document.createElement('canvas');
  canvas.className = 'bg-3d';
  document.body.append(canvas);
  // плавное появление и «тусклее на телефоне» — в style.css (.bg-3d)

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile(), alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile() ? 1.25 : 1.75));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
  camera.position.set(0, 0, 14);
  const resize = () => {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  };
  resize();
  addEventListener('resize', resize);

  const holder = new THREE.Group();
  scene.add(holder);
  let anim = () => {};

  if (page === 'turniry') {
    // Кубок: профиль, вращённый вокруг оси, + ручки
    const prof = [[0, -2.6], [1.5, -2.6], [1.5, -2.35], [0.9, -2.2], [0.35, -1.9], [0.25, -1.1], [0.35, -0.6], [1.0, -0.2], [1.55, 0.6], [1.75, 1.6], [1.8, 2.3], [1.72, 2.35]].map(([x, y]) => new THREE.Vector2(x, y));
    holder.add(wire(THREE, new THREE.LatheGeometry(prof, mobile() ? 10 : 14), { edges: false, opacity: 0.5, fill: 0.05 }));
    [-1, 1].forEach((side) => {
      const h = wire(THREE, new THREE.TorusGeometry(0.75, 0.09, 6, 16, Math.PI), { edges: false, opacity: 0.55, fill: 0 });
      h.position.set(side * 1.7, 1.2, 0);
      h.rotation.z = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      holder.add(h);
    });
    anim = (t) => { holder.rotation.y = t * 0.35; };
  } else if (page === 'registraciya') {
    // Команда в кругу: 5 игроков лицом к центру, чуть наклонились — обсуждают план
    const circle = new THREE.Group();
    circle.rotation.x = 0.5; // смотрим немного сверху, чтобы круг читался
    circle.position.y = 0.2;
    holder.add(circle);
    const R = 1.4;
    const players = [0, 1, 2, 3, 4].map((i) => {
      const a = (i / 5) * Math.PI * 2;
      const p = person(THREE);
      p.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);
      p.rotation.y = a + Math.PI; // лицом к центру круга
      p.userData.upper.rotation.x = 0.26; // наклон вперёд
      // руки лежат на плечах соседей
      p.userData.armL.rotation.set(-0.3, 0, -0.62);
      p.userData.armR.rotation.set(-0.3, 0, 0.62);
      circle.add(p);
      return p;
    });
    // еле заметное кольцо на полу вокруг команды
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R + 0.75, 0.012, 4, 96), new THREE.MeshBasicMaterial({ color: LIME, transparent: true, opacity: 0.3 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -1.1;
    circle.add(ring);
    circle.scale.setScalar(1.35);

    anim = (t) => {
      circle.rotation.y = t * 0.12 + scrollP() * 0.6; // медленно поворачиваемся вокруг команды
      players.forEach((p, i) => {
        const u = p.userData;
        u.upper.rotation.x = 0.26 + Math.sin(t * 0.9 + i * 1.3) * 0.03; // «дышат»
        u.head.rotation.x = 0.18 + Math.sin(t * 1.1 + i * 2.1) * 0.08; // кивают
        u.head.rotation.y = Math.sin(t * 0.5 + i) * 0.15;
      });
    };
  } else if (page === 'reglament') {
    // Весы: стойка, коромысло, две чаши на подвесах
    const scales = new THREE.Group();
    holder.add(scales);
    const post = wire(THREE, new THREE.CylinderGeometry(0.1, 0.16, 4.2, 6), { opacity: 0.6, fill: 0.05 });
    post.position.y = -0.4;
    const base = wire(THREE, new THREE.CylinderGeometry(1.3, 1.5, 0.3, 6), { opacity: 0.6, fill: 0.05 });
    base.position.y = -2.6;
    scales.add(post, base);
    const beam = new THREE.Group();
    beam.position.y = 1.6;
    beam.add(wire(THREE, new THREE.BoxGeometry(5.4, 0.12, 0.16), { opacity: 0.7, fill: 0.06 }));
    scales.add(beam);
    const pans = [-2.6, 2.6].map((x) => {
      const hang = new THREE.Group();
      hang.position.x = x;
      const strings = [];
      for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; strings.push(0, 0, 0, Math.cos(a) * 0.9, -2, Math.sin(a) * 0.9); }
      hang.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(strings, 3)), new THREE.LineBasicMaterial({ color: LIME, transparent: true, opacity: 0.45 })));
      const pan = wire(THREE, new THREE.CylinderGeometry(1.0, 0.7, 0.25, 8, 1, true), { opacity: 0.6, fill: 0.06 });
      pan.position.y = -2.1;
      hang.add(pan);
      beam.add(hang);
      return hang;
    });
    anim = (t) => {
      const tilt = Math.sin(t * 0.7) * 0.12 + mouse.x * 0.15;
      beam.rotation.z = tilt;
      pans.forEach((h) => (h.rotation.z = -tilt)); // чаши всегда висят вертикально
      scales.rotation.y = Math.sin(t * 0.25) * 0.5;
    };
  }

  // цикл: пауза, когда вкладка свёрнута
  let last = performance.now(), t = 0;
  const loop = (now) => {
    requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (document.hidden) return;
    t += reduce ? 0 : dt;
    anim(t);
    // объект справа от текста на ПК, по центру и тусклее на телефоне
    const m = mobile();
    const halfW = 14 * Math.tan((20 * Math.PI) / 180) * camera.aspect;
    const x = m ? 0 : halfW * (page === 'registraciya' ? 0.55 : 0.7);
    holder.position.x += (x + mouse.x * 0.6 - holder.position.x) * 0.05;
    holder.position.y += ((m ? 1.5 : 0.3) + scrollP() * 1.8 - mouse.y * 0.4 - holder.position.y) * 0.05;
    holder.rotation.x += (mouse.y * 0.3 - holder.rotation.x) * 0.05;
    holder.scale.setScalar(m ? 0.6 : 0.85);
    renderer.render(scene, camera);
  };
  requestAnimationFrame(loop);
}

objects().catch((err) => console.error('3D не запустилось:', err));
