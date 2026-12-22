import { useEffect } from 'react';
import qr from '../assets/img/qr.svg';

const $ = (s: string, r: any = document): any => r.querySelector(s);
const $$ = (s: string, r: any = document): any[] => [...r.querySelectorAll(s)];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export default function End() {
  useEffect(() => {

    const er = $('#endRib'), el = er.getTotalLength(), end = $('.end');
    if (still()) return;
    er.style.strokeDasharray = el; 
    const d = () => { const r = end.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight - r.top) / (r.height * .95))); er.style.strokeDashoffset = String(el * (1 - p)); };
    addEventListener('scroll', d, { passive: true }); addEventListener('resize', d); d();
    return () => { removeEventListener('scroll', d); removeEventListener('resize', d); };

  }, []);

  return (
<section  className="end"><svg  viewBox="0 0 1440 700"  preserveAspectRatio="xMidYMid slice"  aria-hidden="true"><path  id="endRib"  d="M1500 -60C1150 60 760 40 760 250C760 470 1230 380 1190 600C1170 700 980 760 860 800"  fill="none"  stroke="#fff"  strokeWidth="170" /></svg><div  className="wrap"><div><h2>Just say<br />“Hi Sivan”.</h2><p  className="lead">It opens a chat on WhatsApp. No app to download, no seed phrase to keep.</p><div  className="cta"><a  className="btn"  href="https://wa.me/message/GGKZ6SJCZT67K1"  target="_blank"  rel="noopener"><svg  width="22"  height="22"><use  href="#chat" /></svg>Start on WhatsApp</a><a  className="btn line"  href="https://t.me/SivanAi_bot"  target="_blank"  rel="noopener">Start on Telegram</a></div><p  style={{marginTop:'18px',fontSize:'16px',fontWeight:600}}><a  href="https://app.sivantech.online"  target="_blank"  rel="noopener"  style={{textDecoration:'underline',textUnderlineOffset:'3px'}}>Or open the Web App →</a></p></div><div  className="qr"><img  src={qr}  alt="QR code that opens the Sivan chat on WhatsApp" />Scan with your phone to open the chat</div></div></section>
  );
}
