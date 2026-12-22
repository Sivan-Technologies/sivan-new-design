import { useEffect } from 'react';


const $ = (s: string, r: any = document): any => r.querySelector(s);
const $$ = (s: string, r: any = document): any[] => [...r.querySelectorAll(s)];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export default function Partners() {
  useEffect(() => {

    const belt = $('#belt');
    if (!belt.dataset.doubled) {
      belt.dataset.doubled = '1';
      [...belt.children].forEach((li: any) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); belt.append(c); });
    }
    return () => { $$('[aria-hidden="true"]', belt).forEach((c) => c.remove()); delete belt.dataset.doubled; };

  }, []);

  return (
<section  className="partners"  aria-label="Rails and infrastructure"><p>Rails &amp; infrastructure powering Sivan</p><div  className="belt"><ul  id="belt">
<li><b>Arc</b><span>USDC clearing hub</span></li><li><b>Circle CCTP V2</b><span>Cross-chain USDC</span></li><li><b>Privy</b><span>Wallet infrastructure</span></li><li><b>Nomba</b><span>Local payments</span></li><li><b>9PSB</b><span>Banking rail</span></li><li><b>Centiiv</b><span>Settlement liquidity</span></li><li><b>Textile FX</b><span>On-chain FX</span></li><li><b>IdentifyOrg</b><span>Identity checks</span></li>
</ul></div></section>
  );
}
