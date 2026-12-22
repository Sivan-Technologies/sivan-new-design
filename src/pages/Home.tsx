import Nav from '../components/Nav';
import Hero from '../components/Hero';
import Partners from '../components/Partners';
import People from '../components/People';
import Steps from '../components/Steps';
import Chats from '../components/Chats';
import Fees from '../components/Fees';
import Safety from '../components/Safety';
import Build from '../components/Build';
import Faq from '../components/Faq';
import End from '../components/End';
import Footer from '../components/Footer';

export default function Home() {
  return (
    <>
<a  className="skip"  href="#main">Skip to content</a>
<svg  width="0"  height="0"  style={{position:'absolute'}}  aria-hidden="true"><defs>
<symbol  id="chat"  viewBox="0 0 24 24"><path  d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Z"  fill="none"  stroke="currentColor"  strokeWidth="2.2"  strokeLinejoin="round" /></symbol>
<symbol  id="plus"  viewBox="0 0 24 24"><path  d="M12 4v16M4 12h16"  stroke="currentColor"  strokeWidth="3"  strokeLinecap="round" /></symbol>
<symbol  id="prev"  viewBox="0 0 24 24"><path  d="M15 4l-8 8 8 8"  fill="none"  stroke="currentColor"  strokeWidth="2.8"  strokeLinecap="round"  strokeLinejoin="round" /></symbol>
<symbol  id="next"  viewBox="0 0 24 24"><path  d="M9 4l8 8-8 8"  fill="none"  stroke="currentColor"  strokeWidth="2.8"  strokeLinecap="round"  strokeLinejoin="round" /></symbol>
<symbol  id="coin"  viewBox="0 0 24 24"><circle  cx="12"  cy="12"  r="8.5"  fill="none"  stroke="currentColor"  strokeWidth="2.2" /><path  d="M12 7.5v9M9 10h6"  stroke="currentColor"  strokeWidth="2.2"  strokeLinecap="round" /></symbol>
<symbol  id="lock"  viewBox="0 0 24 24"><rect  x="5"  y="11"  width="14"  height="9"  rx="2.5"  fill="none"  stroke="currentColor"  strokeWidth="2.2" /><path  d="M8 11V8a4 4 0 0 1 8 0v3"  fill="none"  stroke="currentColor"  strokeWidth="2.2" /></symbol>
<symbol  id="bank"  viewBox="0 0 24 24"><path  d="M3 10l9-6 9 6H3Zm2.5 3v5M10 13v5M14 13v5M18.500 13v5M3 21h18"  fill="none"  stroke="currentColor"  strokeWidth="2.2"  strokeLinecap="round"  strokeLinejoin="round" /></symbol>
<symbol  id="wallet"  viewBox="0 0 24 24"><path  d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11M16 13.500h.01"  fill="none"  stroke="currentColor"  strokeWidth="2.2"  strokeLinecap="round"  strokeLinejoin="round" /></symbol>
<symbol  id="phone"  viewBox="0 0 24 24"><rect  x="6.500"  y="2.500"  width="11"  height="19"  rx="2.500"  fill="none"  stroke="currentColor"  strokeWidth="2.2" /><path  d="M11 18.500h2"  stroke="currentColor"  strokeWidth="2.2"  strokeLinecap="round" /></symbol>
</defs></svg>
      <Nav />
      <main id="main">
        <Hero />
        <Partners />
        <People />
        <Steps />
        <Chats />
        <Fees />
        <Safety />
        <Build />
        <Faq />
        <End />
      </main>
      <Footer />
    </>
  );
}
