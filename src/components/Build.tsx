import { useEffect } from 'react';


const $ = (s: string, r: any = document): any => r.querySelector(s);
const $$ = (s: string, r: any = document): any[] => [...r.querySelectorAll(s)];
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export default function Build() {
  useEffect(() => {

    const code = [`POST https://api.sivantech.online/api/v1/cngn/payout-intents
X-Sivan-Api-Key: sk_live_...
Content-Type: application/json

{
  "amountNgn": 20000,
  "bankCode": "999992",
  "accountNumber": "8012345678",
  "reference": "order_2026_001"
}`, `const result = await sivanMcp.callTool({
  name: "create_service_agreement",
  arguments: {
    title: "Frontend Integration Milestone",
    amount: "25.00",
    currency: "USDC",
    network: "celo"
  }
});`, `POST https://api.sivantech.online/api/v1/agent/x402
X-Self-Agent-Id: 271
X-Payment: <EIP-3009 signed USDC/USDT authorization>

// Settled on Celo Mainnet via api.x402.celo.org
// Automatic on-chain refund if downstream
// provider fails`];
    const tabs = $$('[role=tab]'), pre = $('#code'); let ti = 0;
    const tab = (n: number) => { ti = (n + 3) % 3; tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(j === ti)); t.tabIndex = j === ti ? 0 : -1; }); pre.textContent = code[ti]; pre.setAttribute('aria-labelledby', 't' + ti); };
    tabs.forEach((t, j) => { t.onclick = () => tab(j); t.onkeydown = (e: KeyboardEvent) => { const d = ({ ArrowRight: 1, ArrowLeft: -1 } as any)[e.key]; if (d) { tab(ti + d); tabs[ti].focus(); } }; }); tab(0);
    $('#copy').onclick = async (e: any) => { const b = e.target; try { await navigator.clipboard.writeText(code[ti]); b.textContent = 'Code copied'; } catch { const r = document.createRange(); r.selectNodeContents(pre); getSelection()!.removeAllRanges(); getSelection()!.addRange(r); b.textContent = 'Selected, now copy'; } setTimeout(() => b.textContent = 'Copy code', 2000); };

  }, []);

  return (
<section  className="build"  id="builders"><div  className="wrap">
<div><h2>Put Sivan inside your product.</h2><p  className="lead">Add dollar settlement, local bank payouts and bill payments to your app or AI agent, without becoming a payments company.</p>
<ul><li>REST API, Model Context Protocol and HTTP 402</li><li>Status APIs, so your own ledger stays correct</li><li>Sandbox and live keys in the Partner Portal</li></ul>
<div  className="cta"><a  className="btn"  href="https://docs.sivantech.online"  target="_blank"  rel="noopener">Read the docs</a><a  className="btn line"  href="https://partners.sivantech.online"  target="_blank"  rel="noopener">Open Partner Portal</a></div></div>
<div  className="code"><div  className="tabs"  role="tablist"  aria-label="Code examples"><button  role="tab"  aria-selected="true"  id="t0"  aria-controls="code">Payout API</button><button  role="tab"  aria-selected="false"  tabIndex={-1}  id="t1"  aria-controls="code">MCP tool</button><button  role="tab"  aria-selected="false"  tabIndex={-1}  id="t2"  aria-controls="code">HTTP 402</button></div><pre  id="code"  role="tabpanel"  tabIndex={0}  aria-labelledby="t0"></pre><div  className="copy"><button  id="copy">Copy code</button></div></div>
</div></section>
  );
}
