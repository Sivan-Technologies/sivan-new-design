import LegalLayout from './LegalLayout';

export default function SupportedJurisdictions() {
  return (
    <LegalLayout slug="supported-jurisdictions" title="Supported Jurisdictions" h1="Supported Jurisdictions and Availability Policy">
      <><h2>1. Global Availability Overview</h2><p>Sivan is built as a borderless Web3 payment protocol for the global digital workforce. Availability of specific fiat off-ramps and payment rails varies depending on local regulatory requirements and licensed banking partner coverage.</p><h2>2. Current Rail Coverage</h2><ul><li><strong>Global Multi-Chain Settlement:</strong> Freelancers and clients anywhere in the world can settle Service Agreements in USDC and USDm on Celo, Stellar, Base, Arbitrum One, Solana, and Arc.</li><li><strong>Nigeria Direct Bank Cashouts:</strong> Near-instant bank off-ramps (under 1 to 2 minutes) via NIBSS/NIP integration for over 20+ commercial banks and licensed microfinance institutions.</li><li><strong>Global Virtual Accounts:</strong> Incoming USD, EUR, and GBP wire transfers with automated multi-chain ledger crediting.</li><li><strong>Retail Cash Off-Ramp:</strong> Stellar MoneyGram cashout pilot testing across supported retail corridors.</li></ul><h2>3. Prohibited and Sanctioned Regions</h2><p>In accordance with international compliance protocols, Sivan does not provide services to individuals or entities located in, organized in, or resident of sanctioned jurisdictions including Cuba, Iran, North Korea, Syria, the Crimea, Donetsk, and Luhansk regions of Ukraine, or any jurisdictions designated by the FATF as high-risk.</p><h2>4. Contact</h2><p>Questions about geographic availability can be sent to <a href="mailto:support@sivantech.online">support@sivantech.online</a>.</p></>
    </LegalLayout>
  );
}
