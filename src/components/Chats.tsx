import { useEffect } from 'react';


const $ = (s: string, r: any = document): any => r.querySelector(s);
const $$ = (s: string, r: any = document): any[] => [...r.querySelectorAll(s)];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export default function Chats() {
  useEffect(() => {

    const me = (t: string) => ['me', t], bot = (t: string) => ['bot', t],
      card = (t: string, tag: string, rows: string[][]) => ['bot card', `<b class="t">${t}<em>${tag}</em></b>` + rows.map(r => `<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join('')];
    const chats = [
      { t: 'Create a Service Agreement', d: 'Agree the work, review the proof, then release the money.', m: [me('Service Agreement with <b>@amara-studios</b>. Brand identity, <b>600 USDC</b>.'), card('Agreement drafted', 'Pending', [['Work', 'Brand identity'], ['Value', '600.00 USDC'], ['With', '@amara-studios']]), bot('Reply <b>1</b> to confirm or <b>2</b> to cancel.'), me('1'), bot('Confirmed. You will see it here when the money is locked.')] },
      { t: 'Send money to a local bank', d: 'The account name is checked before anything moves.', m: [me('send 5000 to 0123456789 GTBank'), card('Check the name', 'Review', [['Bank', 'GTBank'], ['Account', '0123456789'], ['Name', 'Ada O. (sample)']]), bot('Is this the right person?'), me('Confirm'), bot('Sent. Your receipt is ready.')] },
      { t: 'Get your own account number', d: 'Clients can pay you by ordinary bank transfer.', m: [me('I want clients to pay me by bank transfer.'), bot('Done. This account number is yours.'), card('Virtual account', 'Active', [['Number', '9900 0012 34'], ['Currency', 'Local currency']]), me('What about clients paying in <b>USD</b>?'), bot('<b>USD, GBP and EUR</b> accounts are rolling out now.')] },
      { t: 'Cash out your balance', d: 'To a bank account, or as cash in 167 countries.', m: [me('Cash out <b>250 USDC</b>.'), bot('Where should it go?'), card('Cash out', 'Choose', [['1', 'Bank account'], ['2', 'Cash pickup']]), me('1'), bot('Here is your live rate and fee. Nothing moves until you confirm.')] },
      { t: 'Send stablecoin in chat', d: 'To a Sivan tag, a phone number or a wallet address.', m: [me('Send <b>10 USDC</b> to <b>@soliame</b>'), card('Review transfer', 'Review', [['Amount', '10.00 USDC'], ['To', '@soliame'], ['Network', 'Solana']]), me('Confirm'), card('Transfer sent', 'Settled', [['Amount', '10.00 USDC'], ['To', '@soliame']])] }];
    const flow = $('#flow'); flow.innerHTML = '';
    const phones = chats.map((c, j) => { const p = document.createElement('div'); p.className = 'phone'; p.innerHTML = `<div class="bar"><img src="${$('.brand img').src}" alt=""><div>Sivan Ai<span>online</span></div></div><div class="msgs">${c.m.map(m => `<div class="m ${m[0]}">${m[1]}</div>`).join('')}</div>`; p.onclick = () => { if (j !== ci) go(j); }; flow.append(p); return p; });
    let ci = 0, timers: any[] = [], auto = !still(), inView = false;
    const gap = () => innerWidth < 900 ? phones[0].offsetWidth * .97 : Math.min(innerWidth * .27, 370);
    const wait = (f: () => void, ms: number) => timers.push(setTimeout(f, ms));
    const play = () => {
      timers.forEach(clearTimeout); timers = []; $$('.typing').forEach(t => t.remove());
      const box = $('.msgs', phones[ci]), ms = $$('.m', box);
      if (still()) return $$('.m', flow).forEach(m => m.classList.add('in'));
      phones.forEach((p, j) => $$('.m', p).forEach(m => m.classList.toggle('in', j !== ci)));
      if (!inView) return;
      let t = 500;
      ms.forEach(m => { if (m.classList.contains('bot')) { wait(() => { const d = document.createElement('div'); d.className = 'typing'; d.innerHTML = '<i></i><i></i><i></i>'; m.before(d); }, t); t += 900; wait(() => { $('.typing', box)?.remove(); m.classList.add('in'); }, t); } else wait(() => m.classList.add('in'), t); t += 950; });
      if (auto) wait(() => go(ci + 1), t + 2600);
    };
    const go = (n: number) => {
      const L = chats.length; ci = (n + L) % L;
      phones.forEach((p: any, j) => { let d = j - ci; if (d > L / 2) d -= L; if (d < -L / 2) d += L; const a = Math.abs(d), w = gap();
        p.style.transform = `translateX(${d * w}px) scale(${1 - a * .14})`; p.style.opacity = a > (innerWidth < 900 ? 1 : 2) ? 0 : 1 - a * .36; p.style.zIndex = 9 - a; p.classList.toggle('off', !!d); p.setAttribute('aria-hidden', String(!!d)); });
      $('#ct').textContent = chats[ci].t; $('#cd').textContent = chats[ci].d; play(); };
    $('#cprev').onclick = () => go(ci - 1); $('#cnext').onclick = () => go(ci + 1);
    let sx: number | null = null;
    const onDown = (e: PointerEvent) => sx = e.clientX; flow.addEventListener('pointerdown', onDown);
    const onUp = (e: PointerEvent) => { if (sx !== null && Math.abs(e.clientX - sx) > 50) go(ci + (e.clientX < sx ? 1 : -1)); sx = null; };
    const onCancel = () => sx = null;
    addEventListener('pointerup', onUp); addEventListener('pointercancel', onCancel);
    const io = new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v !== inView) { inView = v; if (v) play(); else timers.forEach(clearTimeout); } }, { threshold: .35 }); io.observe(flow);
    const onResize = () => { phones.forEach((p: any, j) => { let d = j - ci; if (d > 2.5) d -= 5; if (d < -2.5) d += 5; p.style.transform = `translateX(${d * gap()}px) scale(${1 - Math.abs(d) * .14})`; }); };
    addEventListener('resize', onResize);
    go(0);
    return () => { timers.forEach(clearTimeout); io.disconnect(); removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onCancel); removeEventListener('resize', onResize); };

  }, []);

  return (
<section  className="chats"  id="chats"  aria-roledescription="carousel"  aria-label="Sample chats with Sivan"><div  className="wrap"><h2>Watch money move in a chat.</h2></div>
<div  className="flow"  id="flow"></div>
<div  className="ctrl"><button  className="round"  id="cprev"  aria-label="Previous chat"><svg  width="24"  height="24"><use  href="#prev" /></svg></button><div  className="cap"  aria-live="polite"><b  id="ct"></b><span  id="cd"></span></div><button  className="round"  id="cnext"  aria-label="Next chat"><svg  width="24"  height="24"><use  href="#next" /></svg></button></div>
</section>
  );
}
