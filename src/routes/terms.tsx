import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage } from "@/components/driftwatch/LegalPage";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — Mooring" },
      { name: "description", content: "Terms for using Mooring's AI dependency monitoring, vendor alerts and advisory reliability scores." },
      { property: "og:title", content: "Terms of Service — Mooring" },
      { property: "og:description", content: "Account responsibilities, acceptable use and the limits of Mooring's reliability insights." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <LegalPage title="Terms of Service" introduction="These terms describe your responsibilities when using Mooring and the limits of the reliability information it provides. By creating an account or using the service, you agree to these terms.">
      <section>
        <h2>1. The service</h2>
        <p>Mooring monitors public vendor documentation and changelogs, matches changes to your configured AI dependencies, and provides advisory classifications, alerts and reliability scores. Available features and vendor coverage may change as the product develops.</p>
        <p>Mooring is not an uptime guarantee, security audit, compliance certification or substitute for testing your own application. A high score does not establish that an application is safe or compliant. Verify source evidence and assess changes before acting on them.</p>
      </section>
      <section>
        <h2>2. Accounts and responsibilities</h2>
        <p>Provide accurate account information, keep your credentials secure and use only accounts you are authorised to access. If you use Mooring for an organisation, you must have authority to accept these terms on its behalf.</p>
        <p>You are responsible for the stack details, monitoring URLs and teammate contact information you submit. Do not submit confidential customer content or secrets. You must have the necessary rights and permissions to provide another person's information.</p>
      </section>
      <section>
        <h2>3. Acceptable use</h2>
        <ul>
          <li>Use the service lawfully and respect the rights of other users and vendor content owners.</li>
          <li>Do not attempt to access another user's workspace, bypass access controls or interfere with the service.</li>
          <li>Do not submit malicious URLs, use monitoring to probe private networks, or overload Mooring or vendor sites.</li>
          <li>Do not use the service to distribute malware, spam or unlawful content.</li>
        </ul>
      </section>
      <section>
        <h2>4. Your data and vendor content</h2>
        <p>You retain your rights in the information you submit. You permit Mooring and its service providers to store and process that information as needed to provide and maintain the service, as described in our <Link to="/privacy">Privacy Policy</Link>.</p>
        <p>Vendor documentation, brand marks and third-party materials remain the property of their respective owners. Mooring's references to a vendor do not imply endorsement or affiliation. You may use the service's outputs for your own workflow, subject to applicable third-party rights.</p>
      </section>
      <section>
        <h2>5. AI outputs and feature limitations</h2>
        <p>AI-generated classifications and summaries may be incomplete or incorrect. Vendor pages can change, disappear or omit important information. Mooring may miss or delay changes, and not all vendors have complete historical coverage.</p>
        <p>Current workspace scoring uses stored vendor history. Scheduled monitoring and delivery integrations should not be assumed available unless explicitly enabled in your account. Recording an assignee or reminder does not guarantee an email, ticket or notification will be delivered.</p>
      </section>
      <section>
        <h2>6. Beta access and future pricing</h2>
        <p>The current beta is free to explore. Features, capacity and access may be limited or changed. If paid plans are introduced, their prices and terms will be shown before you choose a paid service; these terms do not authorise an undisclosed charge.</p>
      </section>
      <section>
        <h2>7. Availability and liability</h2>
        <p>To the extent permitted by applicable law, Mooring is provided “as is” and “as available,” without warranties of uninterrupted availability, complete coverage or fitness for a particular purpose.</p>
        <p>To the extent permitted by applicable law, Mooring is not responsible for indirect or consequential losses, including lost profits or losses caused by relying solely on an alert, classification or score. Nothing in these terms excludes liability that cannot lawfully be excluded or limits mandatory consumer rights.</p>
      </section>
      <section>
        <h2>8. Suspension, ending use and changes</h2>
        <p>You may stop using Mooring at any time. Access may be suspended or ended for misuse, security risks or legal requirements. Stopping use or signing out does not automatically delete saved data; retention and privacy requests are described in the Privacy Policy.</p>
        <p>We may revise these terms as the service develops. Material changes will be communicated through the service or another appropriate channel. If you do not accept revised terms, stop using the service. Applicable mandatory rights continue to apply.</p>
      </section>
      <section>
        <h2>9. Contact</h2>
        <p>For questions about these terms, contact Mooring at <a href="mailto:tbhargava7@gmail.com">tbhargava7@gmail.com</a>.</p>
      </section>
    </LegalPage>
  );
}