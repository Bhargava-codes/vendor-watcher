import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/driftwatch/LegalPage";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — Mooring" },
      { name: "description", content: "How Mooring handles account information, AI stack configuration, visitor analytics and data stored with Lovable Cloud." },
      { property: "og:title", content: "Privacy Policy — Mooring" },
      { property: "og:description", content: "Learn what Mooring collects, why it uses it, and how Lovable Cloud supports the service." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" introduction="Mooring monitors vendor changes for your AI stack. This policy describes the information we use to provide that service, the providers that process it, and your choices.">
      <section>
        <h2>1. Information you provide</h2>
        <ul>
          <li><strong>Account details:</strong> your email address and, when supplied by your sign-in provider, your display name and avatar. Email/password credentials are handled by Lovable Cloud authentication.</li>
          <li><strong>Stack configuration:</strong> selected vendors, products, models and tracking preferences, plus monitoring URLs you submit.</li>
          <li><strong>Routing and activity:</strong> owner or teammate email addresses you enter, assigned alerts, resolution status, reminder dates, scan results and reliability scores. Only provide another person's details when you are entitled to do so.</li>
        </ul>
        <p>Mooring does not connect to your running AI application to collect its customer traffic, prompts, model responses or source code. Do not submit secrets, API keys or customer content in stack fields or monitoring URLs.</p>
      </section>
      <section>
        <h2>2. How we use information</h2>
        <p>We use account information to authenticate you and associate your saved workspace with your account. We use stack configuration to match stored vendor changes to your dependencies, calculate reliability scores and show relevant alerts. We use operational error reports to diagnose failures and maintain the service.</p>
        <p>Owner and teammate details currently support assignment inside Mooring. Entering an address does not send an invitation or email. External ticket and chat delivery are not currently connected.</p>
      </section>
      <section>
        <h2>3. Hosting, sign-in and AI processing</h2>
        <p><strong>Lovable Cloud</strong> provides our hosting, account authentication and database storage. It processes account details, saved workspace data and operational information to run Mooring. Saved per-user workspace data is restricted to its account owner through access controls; it is not published in the homepage examples.</p>
        <p>If you choose Google or Microsoft sign-in, that provider processes your sign-in request and shares the identity information needed to create or access your account. Lovable's authentication service handles the sign-in flow. Those providers' own privacy terms also apply.</p>
        <p>Vendor page content and extracted changes are sent through <strong>Lovable AI Gateway to OpenAI</strong> for classification. The monitoring classifier also receives a vendor usage manifest, which may include configured vendor, product and model identifiers. It is not intended to receive passwords or teammate email addresses. Personalised workspace matching and reliability scoring use deterministic rules, not a separate AI request for each user.</p>
        <p>Google Fonts receives requests to supply the site's Geist typefaces, including the network information needed to serve those requests. Following an external vendor documentation link takes you to that provider's site, where its own policy applies.</p>
        <p>Providers may process information outside your country. Their processing locations, retention practices and safeguards are governed by the arrangements and terms applicable to their services. See <a href="https://lovable.dev/privacy" target="_blank" rel="noreferrer">Lovable's privacy policy</a>, <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Google's privacy policy</a>, <a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noreferrer">Microsoft's privacy statement</a> and <a href="https://openai.com/policies/privacy-policy/" target="_blank" rel="noreferrer">OpenAI's privacy policy</a>.</p>
      </section>
      <section>
        <h2>4. Visitor analytics</h2>
        <p>We record clicks and other actions for every visitor, unless your browser sends a Global Privacy Control signal.</p>
        <p>We count basic visit statistics for every visitor: pages visited, time on page, page speed and errors. This uses no cookies and doesn't identify you.</p>
        <p>Lovable's visitor analytics uses no cookies, stores nothing on your device, does not keep IP addresses and does not identify visitors. It records pages visited, where visitors came from, their country, browser, operating system and device type, how long they stay, how fast pages load, errors, and clicks on buttons and links. Detailed data is kept for 90 days and daily summaries for a year.</p>
        <p>Lovable collects this data for us. <a href="https://lovable.dev/privacy" target="_blank" rel="noreferrer">Lovable's privacy policy</a> explains how it handles it.</p>
      </section>
      <section>
        <h2>5. Cookies and browser storage</h2>
        <p>Our hosting provider sets one strictly necessary cookie. It makes sure every page you load comes from the same version of the site. It holds no information about you and expires within 7 days.</p>
        <p>Mooring also uses browser storage to maintain account sign-in state and save your setup selections, including configured owners, between visits. This storage is separate from cookie-free visitor analytics. Setup data remains in local storage until replaced or cleared; signing out does not necessarily clear it. You can clear site data in your browser, but doing so may sign you out and remove locally saved setup selections.</p>
      </section>
      <section>
        <h2>6. Retention and your choices</h2>
        <p>We retain saved account and workspace data while it is needed to provide the service. Mooring's alert and scoring view covers the last 90 days; that viewing window is not a promise that all underlying records are automatically deleted after 90 days. Backups, security records and information required by law may have different retention periods.</p>
        <p>Depending on where you live, you may have rights to access, correct, export or delete personal information, or object to or restrict certain processing. You can edit your stack and routing details in Mooring and clear locally saved data through your browser. A self-service account deletion or export feature is not currently available.</p>
        <p>Mooring is intended for developers and is not directed at children under 13. If you believe a child has supplied personal information, contact us using the email below.</p>
      </section>
      <section>
        <h2>7. Contact and policy changes</h2>
        <p>For privacy questions or requests to access, correct, export or delete your personal information, email <a href="mailto:tbhargava7@gmail.com">tbhargava7@gmail.com</a>. We may need to verify that a request relates to your account before taking action.</p>
        <p>We may update this policy as the service changes. The date above identifies the latest revision; material changes will be communicated through the service or another appropriate channel.</p>
      </section>
    </LegalPage>
  );
}