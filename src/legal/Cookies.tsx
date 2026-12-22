import LegalLayout from './LegalLayout';

export default function Cookies() {
  return (
    <LegalLayout slug="cookies" title="Cookie Policy" h1="Cookie and Local Storage Policy">
      <><h2>1. Overview</h2><p>Sivan uses minimal, privacy-preserving client storage technologies (such as essential cookies and localStorage) to ensure smooth authentication, maintain session state, and remember your visual interface preferences (such as Light/Dark mode).</p><h2>2. Types of Storage Used</h2><ul><li><strong>Essential Security &amp; Session Tokens:</strong> Cryptographic session identifiers stored locally to keep you signed in securely without repeatedly requesting credentials.</li><li><strong>Display Preferences:</strong> The 'sivan-theme' setting stored in localStorage to preserve your preferred theme (dark or light mode).</li><li><strong>Performance &amp; Telemetry:</strong> Ephemeral diagnostic counters used solely to monitor platform availability and prevent DDoS attacks.</li></ul><h2>3. No Invasive Tracking or Third-Party Ad Networks</h2><p>Sivan does not sell user data, does not use behavioral advertising trackers, and does not embed cross-site advertising networks.</p><h2>4. Managing Local Storage and Cookies</h2><p>You can clear your cookies and local storage anytime via your web browser settings. Clearing your storage will sign you out of your active workspace session and reset theme preferences.</p><h2>5. Contact</h2><p>Questions about our cookie and storage policies can be sent to <a href="mailto:support@sivantech.online">support@sivantech.online</a>.</p></>
    </LegalLayout>
  );
}
