// O céu acompanha a rolagem: cada seção tem a sua hora (data-h), e as cores saem dela.
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, raiz = document.documentElement;
const tela = $('#ceu'), cx = tela.getContext('2d');
const TONS = [ // hora, alto, meio, baixo, morro de trás, morro da frente
    [3, '070a1c', '0d1230', '1a2048', '0a0e24', '05070f'], [5, '0e1233', '262552', '55356d', '171536', '0b0c1f'],
    [6, '191d49', '6d3870', 'bd5570', '2b1d45', '140f28'], [6.5, '292a63', 'b8487a', 'f58a52', '4a2450', '1d1430'],
    [7.2, '7fa3d6', 'f2bd9c', 'ffe0ae', 'b58d9a', '7d7392'], [8, '8fc4ea', 'c9e4f2', 'fdf0d8', 'a9c9b4', '8ab894'], [9, '8ccaf2', 'd2eaf6', 'fdf4e2', 'acd0b2', '8fc096'],
].map(([h, ...c]) => [h, c.map((x) => [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)))]);
let W, H, dpr, hora = 3.2, acordou = false, extra = 0, marcos = [];
const mola = (a, b, x) => a + (b - a) * x, prende = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
let semente = 7; const acaso = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
const estrelas = Array.from({ length: 170 }, () => ({ x: acaso(), y: acaso() ** 1.3 * 0.82, r: 0.5 + acaso() ** 4 * 1.7, f: acaso() * 6.28, v: 0.6 + acaso() * 1.6 }));
const nuvens = Array.from({ length: 6 }, () => ({ x: acaso(), y: 0.08 + acaso() * 0.36, t: 0.7 + acaso() * 0.9, v: 0.3 + acaso() * 0.5 }));

function tons(h) {
    let i = 1;
    while (i < TONS.length - 1 && TONS[i][0] < h) i++;
    const [a, A] = TONS[i - 1], [b, B] = TONS[i], x = prende((h - a) / (b - a));
    return A.map((c, k) => `rgb(${c.map((v, j) => Math.round(mola(v, B[k][j], x))).join(' ')})`);
}
function morro(base, alt, fase, cor, desloca) {
    cx.fillStyle = cor;
    cx.beginPath();
    cx.moveTo(0, H);
    for (let x = 0; x <= W + 12; x += 12) {
        const u = (x + desloca) / Math.max(700, W);
        cx.lineTo(x, H * base - alt * (Math.sin(u * 5.1 + fase) * 0.55 + Math.sin(u * 11.7 + fase * 2) * 0.28 + Math.sin(u * 27 + fase) * 0.07));
    }
    cx.lineTo(W, H);
    cx.fill();
}
function pintar(agora) {
    const [a, m, b, m1, m2] = tons(hora), g = cx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, a); g.addColorStop(0.55, m); g.addColorStop(0.92, b);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.fillStyle = g;
    cx.fillRect(0, 0, W, H);
    const noite = prende(1 - (hora - 4.6) / 1.7), dia = prende((hora - 6.9) / 0.7), gira = scrollY * 0.02;
    if (noite > 0) {
        cx.fillStyle = '#fff6e0';
        for (const e of estrelas) {
            cx.globalAlpha = noite * (calmo ? 0.7 : 0.5 + 0.4 * Math.sin(agora / 1000 * e.v + e.f));
            cx.beginPath();
            cx.arc((e.x * W + gira * e.v) % W, e.y * H, e.r, 0, 7);
            cx.fill();
        }
        // lua minguante, descendo com a madrugada
        const lx = W * 0.82, ly = H * (0.16 + (hora - 3.2) * 0.14), r = Math.min(W, H) * 0.035;
        cx.globalAlpha = noite * 0.95;
        cx.beginPath();
        cx.arc(lx, ly, r, -1.9, 1.25);
        cx.arc(lx - r * 0.45, ly + r * 0.18, r * 0.88, 1.0, -1.65, true);
        cx.fill();
    }
    if (dia > 0) {
        const sx = W * 0.84, sy = H * mola(0.86, 0.2, prende((hora - 6.9) / 1.5)), r = Math.min(W, H) * 0.07, s = cx.createRadialGradient(sx, sy, r * 0.6, sx, sy, r * 5);
        s.addColorStop(0, 'rgb(255 240 200/.9)'); s.addColorStop(1, 'rgb(255 240 200/0)');
        cx.globalAlpha = dia;
        cx.fillStyle = s; cx.fillRect(0, 0, W, H);
        cx.fillStyle = '#fff4d2'; cx.beginPath(); cx.arc(sx, sy, r, 0, 7); cx.fill();
        cx.fillStyle = '#fff';
        for (const n of nuvens) {
            const x = ((n.x * (W + 400) + (calmo ? 0 : agora / 1000 * 6 * n.v) + scrollY * 0.05 * n.v) % (W + 400)) - 200, y = n.y * H, t = 34 * n.t;
            cx.globalAlpha = dia * 0.5;
            cx.beginPath();
            cx.roundRect(x - t * 2, y, t * 4, t * 0.9, t * 0.45);
            cx.arc(x - t * 0.6, y, t * 0.75, 0, 7); cx.moveTo(x + t * 1.2, y); cx.arc(x + t * 0.5, y - t * 0.1, t, 0, 7);
            cx.fill('nonzero');
        }
    }
    cx.globalAlpha = 1;
    morro(0.86, H * 0.075, 1.1, m1, scrollY * 0.03);
    morro(0.93, H * 0.06, 3.4, m2, scrollY * 0.07);
}

const cara = $('#cara'), toque = $('#toque'), passos = $$('.passos>div'), telas = $$('.telas img'), fones = $$('.fone'), viajam = $$('.viajam rect'), troca = $('.troca');
const avanco = (s) => prende((scrollY - s.offsetTop) / (s.offsetHeight - H));
function acordar(sim) {
    if (acordou === sim) return;
    acordou = sim;
    raiz.classList.toggle('acordou', sim);
    if (!sim) sol.style.transform = '';
}
function rolar() {
    const y = scrollY;
    let i = 1;
    while (i < marcos.length - 1 && marcos[i][0] < y) i++;
    const [a, ha] = marcos[i - 1], [b, hb] = marcos[i];
    hora = mola(ha, hb, prende((y - a) / (b - a || 1)));
    if (y < toque.offsetTop - H * 0.5) { acordar(false); puxou = false; } else if (avanco(toque) > 0.62) acordar(true); else if (!puxou) acordar(false);
    raiz.classList.toggle('amanheceu', hora + extra > 6.85);
    const min = Math.round((y >= toque.offsetTop && avanco(toque) < 0.62 && !acordou ? 6.5 : Math.max(hora, acordou ? 6.5 : 0)) * 60);
    $('.hora').textContent = `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
    const n = Math.min(2, Math.floor(avanco(cara) * 3));
    passos.forEach((p, k) => { p.className = k < n ? 'foi' : k === n ? 'agora' : ''; });
    telas.forEach((t, k) => t.classList.toggle('aberta', k <= n));
    if (!calmo && W > 820) fones.forEach((f) => { const r = f.getBoundingClientRect(), v = prende((r.top + r.height / 2 - H / 2) / H, -1, 1); if (!f.classList.contains('telas')) f.style.transform = `translateY(${v * -50}px) rotate(${v * 4}deg)`; });
    const r = troca.getBoundingClientRect(), p = calmo ? 1 : prende((H * 0.95 - r.top) / (H * 0.62));
    viajam.forEach((q, k) => {
        const u = prende(p * 2 - k * 0.3), s = u * u * (3 - 2 * u), py = 36 + k * 36;
        q.setAttribute('transform', `translate(${mola(36, 416, s)} ${py - Math.sin(s * Math.PI) * 60})`);
    });
}

// o sol: arrastar para fora do círculo para o alarme, igual ao app
const sol = $('#sol'); let puxou = false, inicio = null;
sol.addEventListener('pointerdown', (e) => { inicio = [e.clientX, e.clientY]; sol.setPointerCapture(e.pointerId); sol.style.transition = 'none'; });
sol.addEventListener('pointermove', (e) => {
    if (!inicio || acordou) return;
    const dx = e.clientX - inicio[0], dy = e.clientY - inicio[1];
    sol.style.transform = `translate(${dx}px,${dy}px)`;
    if (Math.hypot(dx, dy) > $('.anel').offsetWidth * 0.43) { puxou = true; acordar(true); inicio = null; pedir(); }
});
const solta = () => { if (inicio && !acordou) { sol.style.transition = 'transform .45s cubic-bezier(.2,1.5,.4,1)'; sol.style.transform = ''; } inicio = null; };
sol.addEventListener('pointerup', solta); sol.addEventListener('pointercancel', solta);
sol.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); puxou = true; acordar(true); pedir(); } });

// grupo: desligar guarda quem estava ligado; religar devolve só esses
const mestre = $('.mestre .chave'), filhos = $$('.linha:not(.mestre) .chave'); let guardados = null;
const ligado = (b) => b.getAttribute('aria-checked') === 'true', por = (b, v) => { b.setAttribute('aria-checked', v); b.closest('.linha').classList.toggle('off', !v); };
const contar = () => { $('.conta').textContent = `${filhos.filter(ligado).length}/3`; };
mestre.addEventListener('click', () => {
    if (ligado(mestre)) { guardados = filhos.map(ligado); filhos.forEach((f) => por(f, false)); por(mestre, false); } else { filhos.forEach((f, i) => por(f, guardados?.some(Boolean) ? guardados[i] : true)); por(mestre, true); }
    contar();
});
filhos.forEach((f) => f.addEventListener('click', () => { por(f, !ligado(f)); por(mestre, filhos.some(ligado)); if (!filhos.some(ligado)) guardados = null; contar(); }));
filhos.forEach((f) => por(f, ligado(f)));

// sons do próprio app
const som = new Audio(); let tocando = null;
const parar = () => { som.pause(); tocando?.classList.remove('toca'); tocando = null; };
som.addEventListener('ended', parar);
$$('.sons button').forEach((b) => b.addEventListener('click', () => {
    const era = tocando === b; parar(); if (era) return;
    som.src = `sons/${b.dataset.som}.mp3`; tocando = b; b.classList.add('toca'); som.play().catch(parar);
}));

// widgets
$('.marcas').innerHTML = Array.from({ length: 12 }, (_, i) => `<path d="M100 ${i % 3 ? 18 : 16}v${i % 3 ? 5 : 12}" transform="rotate(${i * 30} 100 100)"/>`).join('');
const CIDADES = [['São Paulo', 'São Paulo', 'America/Sao_Paulo'], ['Nova York', 'New York', 'America/New_York'], ['Londres', 'London', 'Europe/London'], ['Calcutá', 'Kolkata', 'Asia/Kolkata'], ['Tóquio', 'Tokyo', 'Asia/Tokyo']];
function segundo() {
    const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60, h = d.getHours() + m / 60, loc = LOCAL();
    $('.agora.grande').textContent = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    $('.data').textContent = d.toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' });
    $('.ph').setAttribute('transform', `rotate(${h * 30} 100 100)`); $('.pm').setAttribute('transform', `rotate(${m * 6} 100 100)`); $('.ps').setAttribute('transform', `rotate(${s * 6} 100 100)`);
    const falta = Math.ceil((((6.5 - h) + 24) % 24) * 60), hh = Math.floor(falta / 60), mm = falta % 60;
    $('.falta').textContent = T('toca em {0} h {1} min', 'rings in {0} h {1} min').replace('{0}', hh).replace('{1}', mm);
    $('.mundo').innerHTML = CIDADES.map(([pt, en, z]) => `<div><span>${T(pt, en)}</span><time>${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: z })}</time></div>`).join('');
}
const BOM_DIA = ['Bom dia', 'Good morning', 'Buenos días', 'Bonjour', 'Guten Morgen', 'Buongiorno', 'おはよう', 'Доброе утро', 'صباح الخير', '早上好', '좋은 아침', 'Dzień dobry', 'God morgon', 'Καλημέρα', 'Günaydın', 'सुप्रभात', 'Selamat pagi', 'Dobré ráno', 'Goedemorgen', 'בוקר טוב', 'Chào buổi sáng', 'Bună dimineața', 'Добрий ранок', 'God morgen'];
let vez = 0;
const saudacao = $('.saudacao');
saudacao.textContent = BOM_DIA[0];
setInterval(() => { if (document.hidden) return; saudacao.classList.add('some'); setTimeout(() => { vez = (vez + 1) % BOM_DIA.length; saudacao.textContent = BOM_DIA[vez]; saudacao.classList.remove('some'); }, calmo ? 0 : 350); }, calmo ? 4000 : 1900);

let lg = new URLSearchParams(location.search).get('lang') || localStorage.getItem('idioma') || (navigator.language.startsWith('pt') ? 'pt' : 'en');
let dizer = (t) => t, lingua = lg === 'pt' ? 'pt' : 'en'; // o texto no idioma escolhido, a partir do inglês
const LOCAL = () => ({ pt: 'pt-BR', en: 'en-US', zh: 'zh-CN', ar: 'ar-u-nu-latn' }[lingua] || lingua);
const T = (pt, en) => (lg === 'pt' ? pt : dizer(en)), idioma = $('.idioma');
function traduzir() {
    raiz.lang = lg === 'pt' ? 'pt-BR' : 'en';
    $$('[data-en]').forEach((e) => { e.dataset.pt ??= e.textContent; e.textContent = lg === 'pt' ? e.dataset.pt : e.dataset.en; });
    sol.dataset.ptLabel ??= sol.getAttribute('aria-label'); sol.setAttribute('aria-label', lg === 'pt' ? sol.dataset.ptLabel : sol.dataset.enLabel);
    document.title = T('Wakedrim: o despertador que se adapta a você', 'Wakedrim: the alarm clock that adapts to you');
    idioma.textContent = lg === 'pt' ? 'EN' : 'PT'; idioma.setAttribute('aria-label', lg === 'pt' ? 'English' : 'Português');
    segundo();
}
idioma.addEventListener('click', () => { lg = lg === 'pt' ? 'en' : 'pt'; localStorage.setItem('idioma', lg); traduzir(); medir(); });

let pedido = 0, ultimo = 0;
const pedir = () => { pedido ||= requestAnimationFrame(quadro); };
function quadro(agora) {
    pedido = 0;
    const antes = ultimo; ultimo = agora;
    rolar();
    const alvo = acordou ? Math.max(0, 7.3 - hora) : 0, passo = calmo ? 1 : Math.min(1, Math.min(60, agora - antes) / 350);
    extra += (alvo - extra) * passo;
    const h = hora; hora += extra;
    raiz.classList.toggle('amanheceu', hora > 6.85);
    pintar(agora);
    const vivo = !calmo && !document.hidden && (hora < 6.3 || hora > 6.9 || Math.abs(alvo - extra) > 0.005);
    hora = h;
    if (vivo) setTimeout(pedir, 24);
}
function medir() {
    W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    tela.width = W * dpr; tela.height = H * dpr;
    marcos = [];
    $$('section[data-h]').forEach((s) => {
        marcos.push([s.offsetTop, +s.dataset.h]);
        if (s === toque) marcos.push([s.offsetTop + (s.offsetHeight - H) * 0.6, 6.5], [s.offsetTop + s.offsetHeight - H, 7.3]);
    });
    marcos.push([raiz.scrollHeight - H, 8.8]);
    pedir();
}
traduzir(); setInterval(segundo, 1000);
addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', medir); addEventListener('load', medir); document.addEventListener('visibilitychange', pedir);
document.fonts?.ready.then(medir);
medir();
// os outros idiomas, com as bandeiras, e o movimento; sem eles o botão acima continua valendo
import('/idiomas/vida.js?v=2').then((m) => m.page(idioma, new URL('textos.js?v=2', document.baseURI).href, (k, diz) => { lingua = k; lg = k === 'pt' ? 'pt' : 'en'; dizer = diz; traduzir(); medir(); }, { cards: '.dupla:not(#inicio, .fixo) > div:first-child, .w, .pulso, .gift', leads: '.centro > h2' })).catch(() => {});
