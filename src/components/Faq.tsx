

const $ = (s: string, r: any = document): any => r.querySelector(s);
const $$ = (s: string, r: any = document): any[] => [...r.querySelectorAll(s)];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export default function Faq() {
  return (
<section  className="faq"  id="questions"><div  className="wrap"><div  className="side"><h2>Straight answers before you start.</h2><p  className="lead">Still unsure? Write to <a  href="mailto:support@sivantech.online">support@sivantech.online</a>.</p></div><div>
<details  open><summary>Do I need a crypto wallet or seed phrase?<svg  width="24"  height="24"><use  href="#plus" /></svg></summary><p>No. Sivan creates and secures a wallet for you, so there is no seed phrase to keep. You get a Sivan tag for paying other Sivan users, and everything works from WhatsApp, Telegram, MiniPay or the web.</p></details>
<details><summary>Which countries are live?<svg  width="24"  height="24"><use  href="#plus" /></svg></summary><p>Nigeria and Ghana today, with more African and global routes rolling out.</p></details>
<details><summary>How fast is a withdrawal?<svg  width="24"  height="24"><use  href="#plus" /></svg></summary><p>Local currency withdrawals land the same day once your verification is complete.</p></details>
<details><summary>Where can I withdraw to?<svg  width="24"  height="24"><use  href="#plus" /></svg></summary><p>Supported local bank accounts, wallets and mobile money. More currencies are added as routes open.</p></details>
<details><summary>Is Sivan a bank?<svg  width="24"  height="24"><use  href="#plus" /></svg></summary><p>No. Sivan Technology is a software settlement layer. Local currency settlement runs through licensed banking and payment partners.</p></details>
</div></div></section>
  );
}
