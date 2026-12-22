import { useEffect } from 'react';
import pFashion from '../assets/img/p-fashion.webp';
import pDeveloper from '../assets/img/p-developer.webp';
import pPhotographer from '../assets/img/p-photographer.webp';
import pDesigner from '../assets/img/p-designer.webp';
import pTutor from '../assets/img/p-tutor.webp';

const $ = (s: string, r: any = document): any => r.querySelector(s);
const $$ = (s: string, r: any = document): any[] => [...r.querySelectorAll(s)];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export default function People() {
  useEffect(() => {

    const panels = $('#panels'), lis = [...panels.children] as any[]; let pi = 0;
    const showP = (n: number) => { pi = (n + lis.length) % lis.length; lis.forEach((l, j) => { l.classList.toggle('on', j === pi); $('button', l).tabIndex = j === pi ? -1 : 0; });
      if (innerWidth <= 900) panels.scrollTo({ left: lis[pi].offsetLeft - parseFloat(getComputedStyle(panels).paddingLeft), behavior: still() ? 'auto' : 'smooth' }); };
    lis.forEach((l, j) => $('button', l).onclick = () => showP(j));
    $$('[data-p]').forEach((b) => b.onclick = () => showP(pi + +b.dataset.p));
    panels.addEventListener('scrollend', () => { if (innerWidth <= 900) { const x = panels.scrollLeft; pi = lis.reduce((a, l, j) => Math.abs(l.offsetLeft - x - 20) < Math.abs(lis[a].offsetLeft - x - 20) ? j : a, 0); } });
    $('button', lis[0]).tabIndex = -1;

  }, []);

  return (
<section  className="people"  id="people"><div  className="wrap">
<div  className="head"><h2>Made for people whose clients are far away.</h2><div  className="arrows"><button  className="round"  data-p="-1"  aria-label="Previous person"><svg  width="24"  height="24"><use  href="#prev" /></svg></button><button  className="round"  data-p="1"  aria-label="Next person"><svg  width="24"  height="24"><use  href="#next" /></svg></button></div></div>
<ul  className="panels"  id="panels">
<li  className="on"><img  src={pFashion}  alt="A fashion designer sewing ankara fabric in her workshop"  style={{'--p':'48% 82%'}} /><button  aria-label="Show fashion designers"></button><span  className="tag"  aria-hidden="true">Fashion designers</span><div  className="txt"><h3>Fashion designers</h3><p>Sew here, sell abroad. Your customer pays in USDC or USDT and you withdraw to the bank you already use.</p></div></li>
<li><img  src={pDeveloper}  alt="A software developer working at her desk by a window"  loading="lazy"  style={{'--p':'62% 50%'}} /><button  aria-label="Show developers"></button><span  className="tag"  aria-hidden="true">Developers</span><div  className="txt"><h3>Developers</h3><p>Lock the milestone before you write the code. The money releases when the work is approved.</p></div></li>
<li><img  src={pPhotographer}  alt="A photographer sitting on steps, smiling at his phone"  loading="lazy"  style={{'--p':'50% 45%'}} /><button  aria-label="Show photographers and editors"></button><span  className="tag"  aria-hidden="true">Photographers, editors</span><div  className="txt"><h3>Photographers and editors</h3><p>Shooting in Accra for a brand in Berlin? Sivan prepares the payment details in your chat, so there are no bank details to share.</p></div></li>
<li><img  src={pDesigner}  alt="A graphic designer holding a laptop"  loading="lazy"  style={{'--p':'74% 60%'}} /><button  aria-label="Show graphic designers"></button><span  className="tag"  aria-hidden="true">Graphic designers</span><div  className="txt"><h3>Graphic designers</h3><p>New client you have never met? The money is locked before you start, so nobody works on trust alone.</p></div></li>
<li><img  src={pTutor}  alt="An online tutor laughing at his desk"  loading="lazy"  style={{'--p':'50% 45%'}} /><button  aria-label="Show tutors and writers"></button><span  className="tag"  aria-hidden="true">Tutors and writers</span><div  className="txt"><h3>Tutors and writers</h3><p>One tag for every client, whichever supported chain they pay from.</p></div></li>
</ul></div></section>
  );
}
