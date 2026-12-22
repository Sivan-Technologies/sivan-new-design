

const $ = (s: string, r: any = document): any => r.querySelector(s);
const $$ = (s: string, r: any = document): any[] => [...r.querySelectorAll(s)];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export default function Steps() {
  return (
<section  className="steps"  id="how"><div  className="wrap"><h2>Three steps, inside the chat you already use.</h2>
<div  className="stack">
<article  className="step"  style={{'--i':'0'}}><div><span  className="n">Step 1</span><h3>Agree the terms in chat.</h3><p>Set the amount, what you will deliver and who is paying. Sivan records it as a Service Agreement. On stablecoin deals, the money is locked before work starts.</p></div>
<div  className="viz paper"><h4>Service Agreement</h4><div  className="kv"><span>Work</span><b>Brand identity</b></div><div  className="kv"><span>Value</span><b>600.00 USDC</b></div><div  className="kv"><span>Client</span><b>@amara-studios</b></div><div  className="kv"><span>Funds</span><b><span  className="lock">Locked</span></b></div></div></article>
<article  className="step"  style={{'--i':'1'}}><div><span  className="n">Step 2</span><h3>Your client pays.</h3><p>Sivan prepares the payment details right in your chat. Share them with your client, and they pay in USDC or USDT from any wallet or exchange, on a chain Sivan supports. No Sivan account is needed on their side. If your client is on Sivan too, they simply pay your tag.</p></div>
<div  className="viz"><ul  className="chains"><li>Solana</li><li>Celo</li><li>Stellar</li><li>Base</li><li>Arbitrum</li><li>Starknet</li><li>Arc</li></ul><svg  className="into"  viewBox="0 0 12 92"  aria-hidden="true"><path  d="M6 6V90"  stroke="#05202a"  strokeWidth="6"  strokeLinecap="round" /></svg><div  className="tagcard">@your-tag</div></div></article>
<article  className="step"  style={{'--i':'2'}}><div><span  className="n">Step 3</span><h3>Confirm delivery and withdraw.</h3><p>Once the work is approved, the money is released. Withdrawals land the same day once your verification is complete.</p></div>
<ul  className="viz outs"><li><svg  width="34"  height="34"><use  href="#bank" /></svg>Your bank account</li><li><svg  width="34"  height="34"><use  href="#phone" /></svg>Mobile money</li><li><svg  width="34"  height="34"><use  href="#wallet" /></svg>Your own wallet</li></ul></article>
</div></div></section>
  );
}
