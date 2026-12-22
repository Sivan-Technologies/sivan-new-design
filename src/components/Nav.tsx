import { useEffect } from 'react';
import logoUrl from '../assets/img/logo.svg';

const $ = (s: string, r: any = document): any => r.querySelector(s);
const $$ = (s: string, r: any = document): any[] => [...r.querySelectorAll(s)];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export default function Nav() {
  useEffect(() => {

    const nav = $('#nav'), burger = $('.burger', nav);
    const onScroll = () => nav.classList.toggle('on', scrollY > 30);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const menu = (o: boolean) => { nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', String(o)); };
    const onBurger = () => menu(!nav.classList.contains('open'));
    burger.addEventListener('click', onBurger);
    const pairs = $$('#links a').map((a) => { const f = () => menu(false); a.addEventListener('click', f); return [a, f]; });
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') menu(false); };
    addEventListener('keydown', onKey);
    return () => { removeEventListener('scroll', onScroll); removeEventListener('keydown', onKey); burger.removeEventListener('click', onBurger); pairs.forEach(([a, f]) => a.removeEventListener('click', f)); };

  }, []);

  return (
<header  className="nav"  id="nav"><div  className="wrap">
<a  className="brand"  href="#top"><img  src={logoUrl}  alt="" />Sivan Ai</a>
<nav  className="links"  id="links"  aria-label="Main"><a  href="#how">How it works</a><a  href="#chats">See it work</a><a  href="#fees">Fees</a><a  href="#safety">Safety</a><a  href="#builders">For builders</a><a  href="#questions">Questions</a></nav>
<div  className="right"  style={{display:'flex',gap:'8px',alignItems:'center'}}><a  className="btn line nav-login"  href="https://app.sivantech.online"  target="_blank"  rel="noopener">Log in</a><a  className="btn"  href="https://wa.me/message/GGKZ6SJCZT67K1"  target="_blank"  rel="noopener"><svg  width="20"  height="20"><use  href="#chat" /></svg><span>Start<span  className="x"> on WhatsApp</span></span></a>
<button  className="burger"  aria-label="Menu"  aria-expanded="false"  aria-controls="links"><span></span><span></span></button></div>
</div></header>
  );
}
