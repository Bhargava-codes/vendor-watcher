import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage } from "@/components/driftwatch/LegalPage";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — Mooring" },
      { name: "description", content: "Terms for using Mooring's AI dependency intelligence platform and advisory reliability insights." },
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
        <p>Mooring provides an AI dependency intelligence and reliability analytics platform. It offers advisory insights, notifications and health scores to help developers evaluate external software components and models. Available features and coverage may change as the product develops.</p>
        <p>Mooring is not an uptime guarantee, security audit, compliance certification or substitute for testing your own application. A high score does not establish that an application is safe or compliant. Independently evaluate and test your dependencies before acting on an insight or deploying changes.</p>
      </section>
      <section>
        <h2>2. Accounts and responsibilities</h2>
        <p>Provide accurate account information, keep your credentials secure and use only accounts you are authorised to access. If you use Mooring for an organisation, you must have authority to accept these terms on its behalf.</p>
        <p>You are responsible for the workspace configuration, reference URLs and teammate contact information you submit. Do not submit confidential customer content or secrets. You must have the necessary rights and permissions to provide another person's information.</p>
      </section>
      <section>
        <h2>3. Acceptable use</h2>
        <ul>
          <li>Use the service lawfully and respect the rights of other users and vendor content owners.</li>
          <li>Do not attempt to access another user's workspace, bypass access controls or interfere with the service.</li>
          <li>Do not submit malicious content or URLs, probe private networks, or overload the service or third-party systems.</li>
          <li>Do not use the service to distribute malware, spam or unlawful content.</li>
        </ul>
      </section>
      <section>
        <h2>4. Your data and intellectual property</h2>
        <p>You retain your rights in the information you submit. You permit Mooring and its service providers to store and process that information as needed to provide and maintain the service, as described in our <Link to="/privacy">Privacy Policy</Link>.</p>
        <p>Mooring retains its rights in the Platform, including its software, algorithms, analytics models and scoring methodologies. These terms grant you permission to use the service, not ownership of its underlying technology. Third-party content and brand marks remain the property of their respective owners; references to them do not imply endorsement or affiliation. You may use the service's outputs for your own workflow, subject to applicable third-party rights.</p>
      </section>
      <section>
        <h2>5. AI outputs and feature limitations</h2>
        <p>AI-assisted insights and summaries may be incomplete, delayed or incorrect. Reliability metrics are estimates, not predictions or guarantees of future performance. Coverage may vary, and the service may not identify every relevant issue.</p>
        <p>Only features explicitly available in your account should be relied upon. Recording an assignee or reminder does not itself guarantee delivery of an email, ticket or notification. Third-party services have their own terms and availability limits.</p>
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