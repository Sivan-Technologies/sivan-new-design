import logoUrl from '../assets/img/logo.svg';

const $ = (s: string, r: any = document): any => r.querySelector(s);
const $$ = (s: string, r: any = document): any[] => [...r.querySelectorAll(s)];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export default function Footer() {
  return (
<footer><div  className="wrap"><div  className="fgrid">
<div><a  className="brand"  href="#top"><img  src={logoUrl}  alt="" />Sivan Ai</a><p>Payment and settlement infrastructure for people and AI agents moving money across borders.</p></div>
<div><h3>Product</h3><ul><li><a  href="https://wa.me/message/GGKZ6SJCZT67K1">WhatsApp</a></li><li><a  href="https://t.me/SivanAi_bot">Telegram</a></li><li><a  href="https://app.sivantech.online">Web app</a></li><li><a  href="https://agent.sivantech.online">Agent Portal</a></li><li><a  href="https://partners.sivantech.online">Partner Portal</a></li><li><a  href="https://docs.sivantech.online">API docs</a></li></ul></div>
<div><h3>Community</h3><ul><li><a  href="https://x.com/sivan_Tech">X, @sivan_Tech</a></li><li><a  href="https://t.me/Sivan_Ai">Telegram group</a></li><li><a  href="mailto:support@sivantech.online">Email support</a></li></ul></div>
<div><h3>Legal</h3><ul  className="two"><li><a  href="https://www.sivantech.online/terms">Terms</a></li><li><a  href="https://www.sivantech.online/privacy">Privacy</a></li><li><a  href="https://www.sivantech.online/aml-kyc">AML and KYC</a></li><li><a  href="https://www.sivantech.online/risk-disclosure">Risk disclosure</a></li><li><a  href="https://www.sivantech.online/supported-jurisdictions">Jurisdictions</a></li><li><a  href="https://www.sivantech.online/wrong-network">Wrong network</a></li><li><a  href="https://www.sivantech.online/complaints">Complaints</a></li><li><a  href="https://www.sivantech.online/data-retention">Data retention</a></li><li><a  href="https://www.sivantech.online/cookies">Cookies</a></li></ul></div>
</div><div  className="legal"><p>Sivan Technology is a software settlement layer. It is not a bank. Local currency settlement funds are held with licensed banking and payment partners, and each user’s balance is tracked individually on Sivan’s ledger. On the stablecoin leg, funds stay in dedicated per-user on-chain wallets, never pooled, and move only on the user’s authorization or on the terms set in a Service Agreement. Digital assets involve risk, and availability of local withdrawal rails varies by jurisdiction and provider.</p><p>© 2026 Sivan Technology. All rights reserved.</p></div></div></footer>
  );
}
