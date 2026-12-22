import { useEffect } from 'react';
import coinSheet from '../assets/img/coin-sheet.webp';
import kolo from '../assets/img/kolo.webp';

const $ = (s: string, r: any = document): any => r.querySelector(s);
const $$ = (s: string, r: any = document): any[] => [...r.querySelectorAll(s)];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export default function Safety() {
  useEffect(() => {

    const cv = $('#coins'), g = cv.getContext('2d'), sheet = new Image(), D = 82, F = 10;
    const pts = [[1420,302],[1300,313],[1200,325],[1100,340],[1000,361],[925,386],[855,421],[796,466],[770,512],[788,558],[840,594],[915,624],[985,660],[1040,703],[1060,750],[1040,797],[985,832],[905,857],[815,870],[720,883],[640,904],[575,940],[525,987],[492,1036],[470,1064]];
    const walls = [[[1440,308],[1300,320],[1250,326],[1200,333],[1150,342],[1100,352],[1050,362],[1000,374],[950,391],[915,409],[885,431],[866,450],[857,470],[854,490],[870,520],[950,478],[1100,442],[1300,412],[1440,398]],
      [[688,495],[700,530],[715,555],[745,582],[780,600],[830,617],[870,631],[910,650],[940,670],[963,693],[977,718],[982,742],[950,758],[850,708],[750,658],[700,614],[668,560],[660,505]],
      [[1160,750],[1146,790],[1120,815],[1080,838],[1030,861],[980,876],[900,892],[800,903],[740,911],[690,922],[640,940],[590,963],[553,989],[546,1005],[543,1030],[534,1056],[548,1090],[650,1028],[800,998],[1000,954],[1150,852],[1192,740]]];
    const shade = document.createElement('canvas'); shade.width = 104; shade.height = 68; { const q: any = shade.getContext('2d'); q.scale(1, 68 / 104); const r = q.createRadialGradient(52, 52, 16, 52, 52, 50); r.addColorStop(0, 'rgba(70,84,84,.34)'); r.addColorStop(1, 'rgba(70,84,84,0)'); q.fillStyle = r; q.fillRect(0, 0, 104, 104); }
    const line: number[][] = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)];
      for (let t = 0; t < 1; t += .05) line.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); }
    line.push(pts.at(-1)!); const sum = [0]; for (let i = 1; i < line.length; i++) sum.push(sum[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
    const len = sum.at(-1)!, at = (d: number) => { let i = sum.findIndex(x => x >= d); if (i < 1) i = 1; const k = (d - sum[i - 1]) / (sum[i] - sum[i - 1]); return [0, 1].map(j => line[i - 1][j] + (line[i][j] - line[i - 1][j]) * k); };
    const ride = 4700, fall = 520, sink = 300, gap = 640, life = ride + fall + sink, v0 = .62, end = pts.at(-1)!;
    const behind = new Path2D(); behind.rect(0, 0, 1300, 1625); walls.forEach(w => { w.forEach((p, i) => i ? behind.lineTo(p[0], p[1]) : behind.moveTo(p[0], p[1])); behind.closePath(); });
    const above = new Path2D('M0 0H1300V955L0 1329Z');
    const coin = (x: number, y: number, f: number, rot: number, skew = 0, sz = D) => { f = ((Math.round(f) % F) + F) % F; g.save(); g.translate(x, y); if (skew) g.transform(1 - .1 * skew, -.27 * skew, 0, 1, 0, 0); g.rotate(rot); g.drawImage(sheet, f * 120, 0, 120, 120, -sz / 2 * 1.12, -sz / 2 * 1.12, sz * 1.12, sz * 1.12); g.restore(); };
    const paint = (t: number) => {
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 975, 1219); g.scale(.75, .75);
      const list: number[][] = []; for (let n = Math.max(0, Math.ceil((t - life) / gap)); n * gap <= t; n++) list.push([n, t - n * gap]);
      list.reverse().forEach(([n, a]) => {
        const r = Math.sin(n * 12.9) * .5 + .5, side = (r - .5) * 26, w = n * 1.7 + a / 330, face = n % F;
        g.save();
        if (a < ride) { const u = a / ride, d = len * (v0 * u + (1 - v0) * u * u), [x, y] = at(d), [x2, y2] = at(Math.min(len, d + 6)), l = Math.hypot(x2 - x, y2 - y) || 1, m = 1 - Math.max(0, u - .85) / .15;
          const px = x - (y2 - y) / l * side * m, py = y + (x2 - x) / l * side * m * .5, hop = Math.max(0, Math.sin(w * 1.3)) * 7 * m;
          g.clip(behind, 'evenodd');
          g.drawImage(shade, px - 47, py - 19);
          coin(px, py - hop, face, Math.sin(w * .8 + r * 6) * .22 * m);
        } else if (a < ride + fall) { const u = (a - ride) / fall, k = Math.min(1, u * 1.15), e = u * u * (3 - 2 * u);
          const x = end[0] + (402 - end[0]) * k, y = end[1] - 150 * u + 262 * u * u;
          coin(x, y, face, .5 * Math.sin(Math.PI * u), Math.max(0, u * 2 - 1));
        } else { const u = (a - ride - fall) / sink; g.clip(above); coin(402, end[1] + 112 + 92 * u * u + 6 * u, face, 0, 1); }
        g.restore();
      });
    };
    let t = life + gap * 3, prev = 0, vis = false, raf = 0;
    let io: IntersectionObserver | null = null;
    sheet.onload = () => { paint(t); if (still()) return;
      io = new IntersectionObserver(e => vis = e[0].isIntersecting, { rootMargin: '80px' }); io.observe(cv);
      raf = requestAnimationFrame(function step(n) { const dt = Math.min(50, n - prev); prev = n; if (vis) { t += dt; paint(t); } raf = requestAnimationFrame(step); }); };
    sheet.src = coinSheet;
    return () => { cancelAnimationFrame(raf); io?.disconnect(); };

  }, []);

  return (
<section  className="safe"  id="safety"><div  className="wrap">

<div><h2>Where your money actually sits.</h2><p  className="lead">Stablecoins stay in a wallet that is only yours. Local currency is held with licensed banking and payment partners.</p>
<div  className="facts">
<details  open><summary>A wallet for every user<svg  width="24"  height="24"><use  href="#plus" /></svg></summary><p>Your funds are never pooled with anyone else’s. Sending needs your PIN and an extra check.</p></details>
<details><summary>Every movement is recorded<svg  width="24"  height="24"><use  href="#plus" /></svg></summary><p>Each credit, payout and reversal in local currency has its own reference, so any payment can be traced.</p></details>
<details><summary>Money moves when the work is approved<svg  width="24"  height="24"><use  href="#plus" /></svg></summary><p>Milestones release after the other side approves, or after a documented dispute review of the delivery evidence.</p></details>
<details><summary>Failed payouts come back<svg  width="24"  height="24"><use  href="#plus" /></svg></summary><p>When a payout or bill payment is confirmed failed or reversed by the provider, funds return automatically to your balance.</p></details>
</div></div>
<div  className="kolo"><img  src={kolo}  alt="Supported coins: USDC, USDT, Ethereum, Stellar, Celo, Base, Arbitrum, Solana, Starknet and Arc, sliding down a chute into a savings box" /><canvas  id="coins"  width="975"  height="1219"  aria-hidden="true"></canvas></div></div></section>
  );
}
