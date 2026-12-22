import LegalLayout from './LegalLayout';

export default function Complaints() {
  return (
    <LegalLayout slug="complaints" title="Complaints Policy" h1="Complaints and Dispute Handling Policy">
      <><h2>1. Submission Process</h2><p>You can submit any dispute, transaction discrepancy, or service issue through the Sivan support center in the app, via our Telegram channel, or by contacting our operations team directly at <a href="mailto:support@sivantech.online">support@sivantech.online</a>.</p><h2>2. Information to Provide</h2><ul><li>Your registered email, phone number, or Sivan handle.</li><li>Relevant Service Agreement identifier or payment reference.</li><li>Transaction hash (TxID), bank statement screenshot, or payout reference code.</li><li>Date, amount, currency, counterparty details, and a clear explanation of the dispute.</li></ul><h2>3. Response Standard</h2><p>We acknowledge all incoming complaints promptly. Urgent settlement inquiries and wrong-network transfer reports receive highest operational priority. Complex multi-party disputes involving banking partners or smart contract arbitration will receive regular status updates throughout the investigation.</p><h2>4. Three-Way Dispute Resolution for Service Agreements</h2><p>For milestone-backed Service Agreements, Sivan provides an immutable deliverable proof trail, timestamp verification, and transparent milestone approval mechanisms to ensure objective, impartial resolution for both freelancers and clients.</p><h2>5. Contact</h2><p>For official complaints and escalations: <a href="mailto:support@sivantech.online">support@sivantech.online</a>.</p></>
    </LegalLayout>
  );
}
