const $ = id => document.getElementById(id);
let pts, agua, cont, t, x, idT, idS, idL, keys = {}, objs = [];

const ui = () => {
  $('pts').textContent = pts;
  $('agua').textContent = agua;
  $('cont').textContent = cont;
  $('tiempo').textContent = t;
};

const fin = msg => {
  [idT, idS, idL].forEach(clearInterval);
  objs.forEach(o => o.el.remove());
  objs = [];
  $('juego').hidden = 1;
  $('fin').hidden = 0;
  $('mensaje').textContent = msg;
  $('resumen').textContent = `Puntos: ${pts} | Agua: ${agua}% | Contaminación: ${cont}`;
};

const iniciar = () => {
  pts = agua = cont = 0;
  t = 60;
  x = 50;
  ui();
  $('jugador').style.left = '50%';
  $('menu').hidden = $('fin').hidden = 1;
  $('juego').hidden = 0;

  idT = setInterval(() => {
    if (--t <= 0) fin('¡Tiempo agotado!');
    ui();
  }, 1e3);

  idS = setInterval(() => {
    const ok = Math.random() > .35, el = document.createElement('div');
    el.className = 'obj';
    el.textContent = ok ? '💧' : '🗑️';
    el.style.left = Math.random() * 92 + 2 + '%';
    $('campo').append(el);
    objs.push({ el, y: -45, ok, v: 3 + Math.random() * 3 });
  }, 700);

  idL = setInterval(() => {
    if (keys.ArrowLeft || keys.a || keys.A) x = Math.max(5, x - 2.2);
    if (keys.ArrowRight || keys.d || keys.D) x = Math.min(95, x + 2.2);
    $('jugador').style.left = x + '%';

    const b = $('jugador').getBoundingClientRect();
    for (let i = objs.length; i--;) {
      const o = objs[i];
      o.y += o.v;
      o.el.style.top = o.y + 'px';
      const r = o.el.getBoundingClientRect();
      if (r.bottom > b.top && r.top < b.bottom && r.right > b.left && r.left < b.right) {
        o.ok ? (pts += 10, agua = Math.min(100, agua + 5)) : (cont += 10, pts = Math.max(0, pts - 5));
        o.el.remove();
        objs.splice(i, 1);
        ui();
        if (agua >= 100) return fin('¡Ganaste! Llenaste la cubeta 💧');
        if (cont >= 100) return fin('¡Perdiste! Demasiada contaminación 🗑️');
      } else if (o.y > $('campo').offsetHeight) {
        o.el.remove();
        objs.splice(i, 1);
      }
    }
  }, 20);
};

// Controles para computadora
onkeydown = e => keys[e.key] = 1;
onkeyup = e => keys[e.key] = 0;

// Controles táctiles para celular
const moverTactil = e => {
  const rect = $('campo').getBoundingClientRect();
  const toqueX = e.touches[0].clientX - rect.left;
  const porcentaje = (toqueX / rect.width) * 100;
  x = Math.max(5, Math.min(95, porcentaje)); // Mantiene los mismos límites (5% a 95%)
};

$('campo').addEventListener('touchstart', moverTactil, { passive: true });
$('campo').addEventListener('touchmove', moverTactil, { passive: true });

$('inicio').onclick = $('otra').onclick = iniciar;