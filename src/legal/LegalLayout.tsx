import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import logoUrl from '../assets/img/logo.svg';

const NAV: [string, string][] = [
  ['terms', 'Terms'], ['privacy', 'Privacy'], ['aml-kyc', 'AML and KYC'],
  ['risk-disclosure', 'Risk disclosure'], ['supported-jurisdictions', 'Jurisdictions'],
  ['wrong-network', 'Wrong network'], ['complaints', 'Complaints'],
  ['data-retention', 'Data retention'], ['cookies', 'Cookies'],
];

const TAGLINE = 'This document is provided for product transparency and legal compliance. Sivan Ai is an autonomous, non-custodial multi-chain settlement protocol for milestone-backed Service Agreements and automated bank cashouts.';

export default function LegalLayout({ slug, title, h1, children }: {
  slug: string; title: string; h1: string; children: React.ReactNode;
}) {
  useEffect(() => {
    document.title = `${title} · Sivan Ai`;
    window.scrollTo(0, 0);
  }, [title]);
  return (
    <div className="lp">
      <header className="lp-nav"><div className="lp-wrap">
        <Link className="lp-brand" to="/"><img src={logoUrl} alt="" />Sivan Ai</Link>
        <Link className="lp-back" to="/">Back to site</Link>
      </div></header>
      <section className="lp-hero"><div className="lp-wrap">
        <span className="lp-kick">LEGAL</span>
        <h1>{h1}</h1>
        <p>{TAGLINE}</p>
      </div></section>
      <main className="lp-main"><div className="lp-wrap">
        <div className="lp-card">{children}</div>
        <div className="lp-more">
          <h3>MORE POLICIES</h3>
          <div className="lp-chips">
            {NAV.map(([s, l]) => <Link key={s} to={`/${s}`} className={s === slug ? 'on' : ''}>{l}</Link>)}
          </div>
        </div>
      </div></main>
      <footer className="lp-foot"><div className="lp-wrap">
        <div className="lp-fx">
          <div>
            <Link className="lp-brand" to="/"><img src={logoUrl} alt="" />Sivan Ai</Link>
            <p>Payment and settlement infrastructure for people and AI agents moving money across borders.</p>
          </div>
          <ul>{NAV.map(([s, l]) => <li key={s}><Link to={`/${s}`}>{l}</Link></li>)}</ul>
        </div>
        <div className="lp-fine"><b>Sivan is a software settlement layer, not a bank.</b> Local payouts run through licensed banking and payment partners. Digital assets involve risk. · <a href="mailto:support@sivantech.online">support@sivantech.online</a></div>
      </div></footer>
    </div>
  );
}
