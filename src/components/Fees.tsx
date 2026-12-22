import { useEffect } from 'react';


const $ = (s: string, r: any = document): any => r.querySelector(s);
const $$ = (s: string, r: any = document): any[] => [...r.querySelectorAll(s)];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export default function Fees() {
  useEffect(() => {

    const slip = $('#slip'), z: string[] = []; for (let i = 0; i <= 24; i++) z.push(`${(i / 24 * 100).toFixed(2)}% ${i % 2 ? 0 : 20}px`); slip.style.clipPath = `polygon(${z.join()},100% 100%,0 100%)`;
    const amt = $('#amt'), f = (n: number, d = 0) => n.toLocaleString('en', { minimumFractionDigits: d, maximumFractionDigits: d });
    const fee = () => { const v = +amt.value; amt.style.setProperty('--v', (v - 25) / 4975 * 100 + '%'); $('#amtOut').innerHTML = f(v) + ' <small>USDC</small>'; $('#sA').textContent = f(v, 2) + ' USDC'; const s = $('#sF'); s.textContent = f(v * .02, 2) + ' USDC'; $$('#picks button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === v))); };
    amt.oninput = fee; $$('#picks button').forEach(b => b.onclick = () => { amt.value = b.dataset.v; fee(); const s = $('#sF'); s.style.display = 'inline-block'; s.classList.remove('bump'); void s.offsetWidth; s.classList.add('bump'); }); fee();

  }, []);

  return (
<section  className="fees"  id="fees"><div  className="wrap">
<div><h2>See the fee before you say yes.</h2><p  className="lead">2% on USDC Service Agreements. No monthly fee and no minimum balance. If a transfer fails, you pay nothing for it.</p>
<div  className="calc"><label  htmlFor="amt">Your USDC agreement</label><output  id="amtOut"  htmlFor="amt"></output><input  id="amt"  type="range"  min="25"  max="5000"  step="25"  defaultValue="600" /><div  className="picks"  id="picks"><button  data-v="100">100</button><button  data-v="600">600</button><button  data-v="1500">1,500</button><button  data-v="5000">5,000</button></div></div></div>
<div  className="slip"  id="slip"><h3>What Sivan charges</h3><div  className="kv"><span>Agreement</span><b  id="sA"></b></div><div  className="kv big"><span>Sivan fee, 2%</span><b  id="sF"></b></div><div  className="kv"><span>Monthly fee</span><b>None</b></div><div  className="kv"><span>Failed transfer</span><b>$0</b></div><div  className="kv"><span>Withdrawal</span><b>Live quote, shown first</b></div><p>Local-currency agreements use a tiered fee, also shown before you confirm.</p></div>
</div></section>
  );
}
