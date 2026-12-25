{
const $ = s => document.querySelector(s);
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Para trocar um carro, mexa aqui. "neon" é a cor do botão quando ele está escolhido.
const CARROS = [
  { foto: 'm4', marca: 'BMW', nome: 'M4 Competition', curto: 'M4', motor: '6 em linha 3.0 biturbo', cv: 510, kg: 1725, tracao: 'traseira', neon: '#7a2be0' },
  { foto: 'supra', marca: 'Toyota', nome: 'Supra MK4', curto: 'Supra', motor: '6 em linha 3.0 biturbo', cv: 330, kg: 1570, tracao: 'traseira', neon: '#d6186f' },
  { foto: 'gt3rs', marca: 'Porsche', nome: '911 GT3 RS', curto: '911 GT3 RS', motor: 'Boxer 6 4.0', cv: 525, kg: 1450, tracao: 'traseira', neon: '#27d3e6', sobre: '#04191c' },
  { foto: 'gallardo', marca: 'Lamborghini', nome: 'Gallardo LP 560-4', curto: 'Gallardo', motor: 'V10 5.2', cv: 560, kg: 1500, tracao: 'integral', neon: '#e8791c', sobre: '#1d0d00' },
  { foto: 'mustang', marca: 'Ford', nome: 'Mustang GT', curto: 'Mustang', motor: 'V8 4.6', cv: 304, kg: 1580, tracao: 'traseira', neon: '#c8141d' },
  { foto: 'lfa', marca: 'Lexus', nome: 'LFA Nürburgring', curto: 'LFA', motor: 'V10 4.8', cv: 571, kg: 1480, tracao: 'traseira', extra: ['Como ganhar', 'na Doca 9'], neon: '#f0b020', sobre: '#1d1200' },
  { foto: 'rx7', marca: 'Carro secreto', nome: '???', curto: '???', trancado: true, neon: '#3a2f4a' },
];
const garagem = $('#garagem');
function mostrar(i) {
  const c = CARROS[i];
  $('#palco').classList.toggle('trancado', !!c.trancado);
  $('#carroFoto').src = `img/${c.foto}.jpg`;
  $('#carroFoto').alt = c.trancado ? 'Carro escondido no escuro' : `${c.marca} ${c.nome}`;
  $('#carroMarca').textContent = c.marca;
  $('#carroNome').textContent = c.nome;
  const linhas = c.trancado ? [['Como ganhar', 'na terceira noite']]
    : [['Motor', c.motor], ['Potência', `${c.cv} cv`], ['Peso', `${c.kg.toLocaleString('pt-BR')} kg`], ['Tração', c.tracao], ...(c.extra ? [c.extra] : [])];
  $('#carroFicha').replaceChildren(...linhas.map(([a, b]) => {
    const d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd');
    t.textContent = a; v.textContent = b; d.append(t, v); return d;
  }));
  [...garagem.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
}
CARROS.forEach((c, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = c.curto; if (c.trancado) b.setAttribute('aria-label', 'Carro secreto');
  b.style.setProperty('--neon', c.neon); if (c.sobre) b.style.setProperty('--sobre', c.sobre);
  b.onclick = () => mostrar(i);
  garagem.append(b);
});
mostrar(0);

// Spoilers: borrados até a pessoa clicar.
const CENAS = [
  { arq: 'spoiler_parada', foto: 'parada', tampa: 'Quem te chamou', aberta: 'Murasaki, na Parada Nijishi' },
  { arq: 'spoiler_r34', foto: 'r34', tampa: 'O que vem depois', aberta: 'Ele volta de Skyline R34' },
  { arq: 'spoiler_policia', foto: 'policia', tampa: 'Quando dá errado', aberta: 'A polícia corre atrás' },
  { arq: 'spoiler_mirante', foto: 'mirante', tampa: 'Depois da fuga', aberta: 'O Ren e a Aya, no mirante' },
];
for (const c of CENAS) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'cena';
  const im = new Image(); im.src = `img/${c.foto}.jpg`; im.alt = '';
  const s = document.createElement('span'), p = document.createElement('small');
  s.append(c.tampa, p); p.textContent = 'Clique para ver o spoiler';
  b.append(im, s);
  b.onclick = () => {
    const aberto = b.querySelector('video');
    if (aberto) { aberto.paused ? aberto.play() : aberto.pause(); return; }
    const v = document.createElement('video');
    Object.assign(v, { src: `video/${c.arq}.mp4`, muted: true, loop: true, playsInline: true });
    im.replaceWith(v); s.textContent = c.aberta; v.play().catch(() => {}); vigia.observe(v);
  };
  $('#cenas').append(b);
}

// Vídeo fora da tela fica parado, para não pesar.
const vigia = new IntersectionObserver(l => l.forEach(({ target: v, isIntersecting: dentro }) => {
  if (!dentro) v.pause(); else if (!calmo || v !== abertura) v.play().catch(() => {});
}));
const abertura = $('.filme');
if (calmo) { abertura.autoplay = false; abertura.pause(); }
vigia.observe(abertura);

// Trailer e fuga. Cada um fica guardado em três pedaços (o GitHub não aceita arquivo grande pela página); aqui eles são juntados.
const telas = [...document.querySelectorAll('.tela')];
async function tocar(tela) {
  const v = tela.querySelector('video'), aviso = tela.querySelector('small');
  telas.forEach(t => { if (t !== tela) t.querySelector('video').pause(); });
  if (tela.dataset.pronto) { v.play().catch(() => {}); return; }
  if (tela.dataset.baixando) return;
  tela.dataset.baixando = '1';
  const antes = aviso.textContent;
  aviso.textContent = 'Carregando…';
  try {
    const partes = await Promise.all([1, 2, 3].map(n => fetch(`video/${tela.dataset.filme}.${n}.bin`).then(r => { if (!r.ok) throw r.status; return r; })));
    const total = partes.reduce((s, r) => s + Number(r.headers.get('content-length')), 0);
    let veio = 0;
    const dados = await Promise.all(partes.map(async r => {
      const le = r.body.getReader(), p = [];
      for (;;) {
        const { done, value } = await le.read();
        if (done) return new Blob(p);
        p.push(value); veio += value.length;
        if (total) aviso.textContent = `Carregando ${Math.min(99, Math.round(veio / total * 100))}%`;
      }
    }));
    v.src = URL.createObjectURL(new Blob(dados, { type: 'video/mp4' }));
    tela.dataset.pronto = '1';
    tela.classList.add('tocando'); v.controls = true;
    v.play().catch(() => {});
  } catch { aviso.textContent = 'Não carregou. Clique para tentar de novo.'; }
  delete tela.dataset.baixando;
  if (tela.dataset.pronto) aviso.textContent = antes;
}
for (const t of telas) {
  t.querySelector('button').onclick = () => tocar(t);
  t.querySelector('video').addEventListener('play', () => telas.forEach(o => { if (o !== t) o.querySelector('video').pause(); }));
}
$('#verTrailer').addEventListener('click', () => tocar(telas[0]));
const topo = $('#topo');
const rolou = () => topo.classList.toggle('solido', scrollY > innerHeight * .6);
addEventListener('scroll', rolou, { passive: true }); rolou();
}
