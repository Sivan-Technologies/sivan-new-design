import { useEffect } from 'react';


const $ = (s: string, r: any = document): any => r.querySelector(s);
const $$ = (s: string, r: any = document): any[] => [...r.querySelectorAll(s)];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export default function Hero() {
  useEffect(() => {

    const route = $('#route'), ticket = $('#ticket'), rib = $('.rib');
    const LEN = route.getTotalLength();
    $$('circle', rib).forEach((c) => c.remove());
    const stops: any[] = [
      { at: [170, 150], i: 'chat', h: 'Agreed in chat', s: 'Logo design, 600 USDC' },
      { at: [125, 385], i: 'coin', h: 'Client pays', s: '600 USDC, from abroad' },
      { at: [350, 490], i: 'lock', h: 'Locked for you', s: 'Until the work is approved' },
      { at: [505, 690], i: 'bank', h: 'In your bank', s: 'Withdrawn locally', done: 1 }];
    stops.forEach((p) => { let bd = 1e9; for (let i = 0; i <= 2000; i++) { const z = route.getPointAtLength(LEN * i / 2000), D = Math.hypot(z.x - p.at[0], z.y - p.at[1]); if (D < bd) { bd = D; p.t = i / 2000; } } const q = route.getPointAtLength(LEN * p.t), c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.setAttribute('cx', String(q.x)); c.setAttribute('cy', String(q.y)); c.setAttribute('r', '13'); rib.append(c); p.c = c; });
    const place = (t: number, o = 1) => { const q = route.getPointAtLength(LEN * t); const W = ticket.parentNode.clientWidth, half = ticket.offsetWidth / 2 - 14; ticket.style.left = Math.max(half, Math.min(W - half, q.x / 620 * W)) + 'px'; ticket.style.top = q.y / 8.2 + '%'; ticket.style.opacity = o; };
    const say = (k: number) => { const p = stops[k]; $('use', ticket).setAttribute('href', '#' + p.i); $('b', ticket).textContent = p.h; $('span', ticket).textContent = p.s; ticket.classList.toggle('done', !!p.done); stops.forEach((s, j) => s.c.classList.toggle('hit', j <= k)); };
    const MOVE = 1000, STAY = 1900, CYC = MOVE + STAY, ease = (x: number) => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
    let clock = MOVE, last = 0, seen = true, cur = -1, raf = 0;
    const draw = () => {
      const k = Math.floor(clock / CYC) % 4, u = clock % CYC, from = k ? stops[k - 1].t : stops[0].t - 330 / LEN, x = Math.min(1, u / MOVE);
      if (k !== cur && x > .55) { cur = k; say(k); }
      place(from + (stops[k].t - from) * ease(x), k === 0 ? Math.min(1, x * 2.4) : (k === 3 && u > CYC - 300 ? (CYC - u) / 300 : 1));
    };
    let io: IntersectionObserver | null = null;
    if (still()) { say(3); place(stops[3].t); } else {
      say(0); cur = 0; draw();
      raf = requestAnimationFrame(function tick(n) { const dt = Math.min(60, n - last); last = n; if (seen) { clock += dt; draw(); } raf = requestAnimationFrame(tick); });
      io = new IntersectionObserver((e) => seen = e[0].isIntersecting); io.observe($('#road'));
    }
    return () => { cancelAnimationFrame(raf); io?.disconnect(); };

  }, []);

  return (
<section  className="hero"  id="top"><div  className="wrap">
<div  className="hcopy">
<h1>Get paid from anywhere. Withdraw where you live.</h1>
<p  className="lead">Agree the job on WhatsApp or Telegram. Your client pays in USDC or USDT. You withdraw to your bank account, wallet or mobile money.</p>
<div  className="cta"><a  className="btn"  href="https://wa.me/message/GGKZ6SJCZT67K1"  target="_blank"  rel="noopener"><svg  width="22"  height="22"><use  href="#chat" /></svg>Start on WhatsApp</a><a  className="btn line"  href="https://t.me/SivanAi_bot"  target="_blank"  rel="noopener">Start on Telegram</a></div>
<small>No app to download. No seed phrase. Live in Nigeria and Ghana. <a  href="https://app.sivantech.online"  target="_blank"  rel="noopener"  style={{textDecoration:'underline',textUnderlineOffset:'3px',marginLeft:'6px'}}>Open Web App →</a></small>
</div>
<div  className="road"  id="road"  role="img"  aria-label="A sample payment moving along the Sivan route: agreed in chat, client pays, funds locked, sent to your bank.">
<svg  className="rib"  viewBox="0 0 620 820"  aria-hidden="true"><path  className="r"  d="M2400 -171L980 -70C560 -40 100 40 100 290C100 490 520 420 520 620C520 770 330 830 120 980L-580 1480" /><path  className="d"  id="route"  d="M2400 -171L980 -70C560 -40 100 40 100 290C100 490 520 420 520 620C520 770 330 830 120 980L-580 1480" /></svg>
<div  className="ticket"  id="ticket"  aria-hidden="true"><i><svg  width="26"  height="26"><use  href="#chat" /></svg></i><div><b>Agreed in chat</b><span>Logo design, 600 USDC</span></div></div>
</div>
</div></section>
  );
}
