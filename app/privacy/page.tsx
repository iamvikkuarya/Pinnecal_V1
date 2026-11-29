import Link from "next/link";
import { LegalDoc } from "@/components/legal/LegalDoc";
import { LegalTable, fill, grievanceRows } from "@/components/legal/LegalTable";
import { analyticsConfig } from "@/lib/analytics";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Privacy policy",
  description:
    "How Pinnacle Studios collects, uses, shares and protects personal data, and the rights you have over it.",
  path: "/privacy",
});

/**
 * Privacy Policy (from "Pinnacle Studios — Privacy Policy", Saket, 28 Nov 2026).
 * The studio's details come from site config (lib/site.ts → legalName, contact, legal);
 * anything not filled in shows as a TODO marker. DRAFT: legal review required.
 */
export default function PrivacyPage() {
  const { legal, contact } = site;
  const privacyEmail = legal.privacyEmail ? (
    <a href={`mailto:${legal.privacyEmail}`}>{legal.privacyEmail}</a>
  ) : (
    fill(null, "privacy email")
  );
  const analyticsTools = [
    analyticsConfig.ga && "Google Analytics",
    analyticsConfig.clarity && "Microsoft Clarity",
    analyticsConfig.plausible && "Plausible",
  ].filter(Boolean) as string[];

  return (
    <LegalDoc
      title="Privacy policy"
      updated={legal.effectiveDate}
      intro={
        <p>
          How we collect, use, share and protect your personal data, and the rights you have over
          it.
        </p>
      }
      sections={[
        {
          id: "who-we-are",
          title: "Who we are and what this policy covers",
          body: (
            <>
              <p>
                This Privacy Policy explains how Pinnacle Studios,{" "}
                {fill(site.legalName, "legal name of the entity")},{" "}
                {fill(legal.entityType, "type of entity, e.g. private limited company")}, with its
                registered office at {fill(contact.address, "full address")}, India (“Pinnacle
                Studios”, “we”, “us”), collects, uses, shares and protects your personal data. It
                applies when you visit <a href={site.url}>{site.url.replace(/^https?:\/\//, "")}</a>{" "}
                (the “Website”), follow or interact with our social media accounts including
                Instagram (together with the Website, the “Platforms”), contact us, or use our
                creative, design, video, animation and related digital services (the “Services”).
              </p>
              <p>
                For the purposes of Indian law we are the “Data Fiduciary” (and a “body corporate”)
                for the personal data described in this policy. This policy is written to comply
                with the Information Technology Act, 2000, the Information Technology (Reasonable
                Security Practices and Procedures and Sensitive Personal Data or Information) Rules,
                2011, and the Digital Personal Data Protection Act, 2023 and its Rules, in each case
                as and when they apply to us.
              </p>
              <p>
                By using the Platforms, giving us your personal data, or continuing to deal with us
                after reading this policy, you agree to it. If you do not agree, please do not use
                the Platforms or give us your personal data. Please read this policy together with
                our <Link href="/terms">Terms and Conditions</Link>.
              </p>
            </>
          ),
        },
        {
          id: "data-we-collect",
          title: "Personal data we collect",
          body: (
            <>
              <p>We collect only what we need, from the sources below.</p>
              <ul>
                <li>
                  <strong>Information you give us:</strong> name, email address, phone or WhatsApp
                  number, city, business name and role, project briefs, reference material, files
                  and media you upload, messages, feedback, survey answers and, if you apply to work
                  with us, your CV and portfolio.
                </li>
                <li>
                  <strong>Billing information:</strong> billing name and address, and GSTIN and PAN
                  where needed for invoicing and tax compliance.
                </li>
                <li>
                  <strong>Payment information:</strong> payments are handled by third-party payment
                  gateways and banks. We do not receive or store your full card number, CVV, UPI PIN
                  or net-banking credentials. We receive only confirmation details such as
                  transaction ID, amount, status and payment method.
                </li>
                <li>
                  <strong>Information collected automatically:</strong> IP address, device and
                  browser type, operating system, pages viewed, referring page, date and time of
                  visit, approximate location derived from your IP address, and cookie identifiers.
                </li>
                <li>
                  <strong>Social media information:</strong> your handle, public profile details,
                  comments, messages and tags when you interact with our accounts. The platform
                  itself (for example Instagram) also processes this data under its own policy.
                </li>
                <li>
                  <strong>Information from others:</strong> details that a client, collaborator or
                  referrer gives us about you for a project, and publicly available business contact
                  details.
                </li>
                <li>
                  <strong>Images, voice and likeness:</strong> if you appear in content we shoot or
                  produce, we will first obtain a separate written release from you.
                </li>
              </ul>
              <p>
                <strong>Sensitive data.</strong> We do not ask you to share passwords to your
                personal or financial accounts. If we manage a business account for you, we will ask
                for role-based access instead of your password. We do not ask for health or medical
                records, biometric data, sexual orientation or similar sensitive information, and we
                ask you not to send them. If client materials contain other people’s personal data,
                the client is responsible for having the right to share it, as set out in our{" "}
                <Link href="/terms">Terms and Conditions</Link>.
              </p>
            </>
          ),
        },
        {
          id: "why-we-use-it",
          title: "Why we use your data",
          body: (
            <>
              <p>
                We use your personal data only for the purposes in this table, and we do not sell or
                rent it.
              </p>
              <LegalTable
                label="Purposes, data and basis"
                head={["Purpose", "Data used", "Our basis"]}
                rows={[
                  [
                    "Reply to enquiries; prepare quotes and proposals",
                    "Contact details, project brief",
                    "Your request and consent",
                  ],
                  [
                    "Deliver Services, manage projects, share drafts and files",
                    "Contact, project, billing and uploaded files",
                    "Contract with you; data you voluntarily provide",
                  ],
                  [
                    "Invoicing, tax, accounting and audits",
                    "Billing name, address, GSTIN, PAN, payment confirmations",
                    "Legal obligation",
                  ],
                  [
                    "Send updates, launches and offers by email, WhatsApp or SMS",
                    "Contact details, preferences",
                    "Your consent (optional; withdraw any time)",
                  ],
                  [
                    "Run and improve the Platforms; analytics",
                    "Device and usage data, cookies",
                    "Your consent (cookie choices)",
                  ],
                  [
                    "Security, fraud prevention, enforcing our Terms",
                    "Device, usage and account data",
                    "Legitimate use; legal obligation",
                  ],
                  [
                    "Show your testimonial, name or project in our portfolio",
                    "Name, feedback, project details",
                    "Your consent",
                  ],
                  [
                    "Recruit and onboard collaborators",
                    "CV, portfolio, contact details",
                    "Your consent",
                  ],
                  [
                    "Comply with law, court orders and government requests",
                    "As required",
                    "Legal obligation",
                  ],
                ]}
              />
              <p>
                We will not use your data for a new purpose that is unrelated to the ones above
                without first telling you and, where the law requires, obtaining your fresh consent.
                We do not make decisions about you that have legal effect solely by automated means.
              </p>
            </>
          ),
        },
        {
          id: "consent",
          title: "Consent and withdrawing it",
          body: (
            <>
              <p>
                We process your data on your free, specific, informed and unambiguous consent, given
                by a clear action such as submitting a form, ticking a box or replying to us, or on
                another lawful ground recognised by Indian law (for example, data you voluntarily
                provide for a stated purpose, or data we must keep to comply with law).
              </p>
              <ul>
                <li>
                  You may withdraw consent at any time by writing to {privacyEmail}. Withdrawing is
                  as easy as giving consent.
                </li>
                <li>
                  Withdrawal does not affect processing done before it. We will tell you what
                  withdrawal means for you (for example, we may be unable to continue a project)
                  and, unless the law requires us to keep the data, we will stop processing it and
                  ask our service providers to do the same.
                </li>
                <li>
                  Marketing consent is separate and optional. You can also unsubscribe using the
                  link in any email or by replying STOP to a message.
                </li>
                <li>
                  You may choose not to give us information, but then we may not be able to provide
                  some Services.
                </li>
                <li>
                  Once consent managers are available under Indian law, you may also give, manage or
                  withdraw consent through one.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "cookies",
          title: "Cookies and similar technologies",
          body: (
            <>
              <p>
                We use cookies and similar tools to keep the Website working and to understand how
                it is used. Where required, we ask for your consent before using non-essential ones.
                The full list is in our <Link href="/cookies">cookie policy</Link>.
              </p>
              <ul>
                <li>
                  <strong>Strictly necessary:</strong> security, load balancing and remembering your
                  cookie choice. These cannot be switched off.
                </li>
                <li>
                  <strong>Analytics:</strong>{" "}
                  {analyticsTools.length
                    ? `${analyticsTools.join(" and ")} show which pages are visited and how the Website performs.`
                    : "none run on the Website right now. If we add any, they will load only after you accept them."}
                </li>
                <li>
                  <strong>Functional:</strong> remember preferences such as the intro animation,
                  sound and a project brief you haven’t sent yet.
                </li>
              </ul>
              <p>
                You can accept, reject or change non-essential cookies through our cookie banner or
                your browser settings. Blocking some cookies may affect how the Website works. Third
                parties that set cookies have their own privacy policies, which we do not control.
              </p>
            </>
          ),
        },
        {
          id: "sharing",
          title: "Sharing and disclosure",
          body: (
            <>
              <p>
                We share personal data only with the people below, and only as much as they need.
              </p>
              <ul>
                <li>
                  <strong>Service providers (data processors):</strong> website hosting, cloud
                  storage, email and messaging tools, project-management and CRM tools, analytics,
                  payment gateways, and accountants. They may process your data only on our
                  instructions and must protect it under a written contract.
                </li>
                <li>
                  <strong>Collaborators:</strong> freelancers, editors, voice artists and other
                  vendors we engage on your project, under confidentiality obligations.
                </li>
                <li>
                  <strong>Professional advisers:</strong> lawyers, auditors and tax advisers, who
                  are bound by confidentiality.
                </li>
                <li>
                  <strong>Authorities:</strong> government agencies, courts and regulators, when we
                  are required by law or legal process, or when we need to protect our rights,
                  prevent fraud or ensure safety.
                </li>
                <li>
                  <strong>Business transfers:</strong> a buyer or successor if Pinnacle Studios is
                  merged, acquired or restructured. We will tell you, and the new owner must honour
                  this policy.
                </li>
                <li>
                  <strong>With your consent:</strong> for example, when you agree that we may
                  publish your testimonial or project.
                </li>
              </ul>
              <p>
                Things you post publicly, such as comments on our Instagram posts, are visible to
                everyone and are not private. We do not sell your personal data.
              </p>
            </>
          ),
        },
        {
          id: "third-parties",
          title: "Third-party platforms and cross-border transfers",
          body: (
            <>
              <p>
                Our Platforms link to, and are run on, services we do not own, including Instagram,
                YouTube, Google, WhatsApp and payment gateways. Their own terms and privacy policies
                govern how they handle your data, and we are not responsible for their practices.
                Messages you send us through a social platform are also processed by that platform.
              </p>
              <p>
                Some of our service providers store or process data on servers outside India. We
                transfer personal data abroad only to providers and countries that the Government of
                India has not restricted, and we require appropriate security and confidentiality
                commitments from them. By using the Platforms or giving us your data, you consent to
                these transfers.
              </p>
            </>
          ),
        },
        {
          id: "retention",
          title: "Retention and deletion",
          body: (
            <>
              <p>
                We keep personal data only as long as the purpose needs, or as long as the law
                requires, and then erase or anonymise it.
              </p>
              <LegalTable
                label="How long we keep data"
                head={["Data", "How long we keep it"]}
                rows={[
                  ["Enquiries that did not become a project", "Up to 12 months from last contact"],
                  [
                    "Client project files and communications",
                    "Length of the engagement plus 3 years for disputes and support",
                  ],
                  [
                    "Invoices and accounting records",
                    "As required by tax and company law (generally 6 to 8 years)",
                  ],
                  [
                    "Marketing subscriptions",
                    "Until you withdraw consent or are inactive for 24 months",
                  ],
                  ["Website analytics and cookies", "Up to 26 months"],
                  [
                    "Job and collaborator applications",
                    "Up to 12 months, unless you agree to a longer period",
                  ],
                ]}
              />
              <p>
                Backups may hold data for a short additional period before they are overwritten. We
                may keep data longer if needed for a legal claim, a dispute or a legal duty. You can
                ask us to erase your data at any time, as explained in section 11.
              </p>
            </>
          ),
        },
        {
          id: "security",
          title: "Security and breach response",
          body: (
            <>
              <p>
                We use reasonable security safeguards to protect personal data, including encrypted
                connections (HTTPS), access controls limited to people who need the data, strong
                passwords and multi-factor authentication where available, regular backups,
                confidentiality commitments from our team and collaborators, and checks on the
                security of our service providers.
              </p>
              <p>
                No system is completely secure, and we cannot guarantee absolute security. Please
                protect your own passwords and devices, and tell us at once if you suspect misuse of
                your data or of any account linked to us.
              </p>
              <p>
                If a personal data breach affects you, we will notify you and the Data Protection
                Board of India as the law requires, and we will report cyber incidents to CERT-In
                where it applies. Our notice will describe what happened, what data was involved,
                what we are doing about it and what you can do.
              </p>
            </>
          ),
        },
        {
          id: "children",
          title: "Children’s data",
          body: (
            <>
              <p>
                Our Services are meant for adults aged 18 and over. Our brand and social content may
                still be seen by younger people, but we do not knowingly collect personal data from
                anyone under 18 without the verifiable consent of a parent or lawful guardian. We do
                not track or behaviourally monitor children, and we do not direct targeted
                advertising at them. The same applies to a person with a disability who has a lawful
                guardian.
              </p>
              <p>
                If you believe a child has given us personal data, please write to {privacyEmail}{" "}
                and we will delete it promptly.
              </p>
            </>
          ),
        },
        {
          id: "your-rights",
          title: "Your rights",
          body: (
            <>
              <p>
                You have the following rights over your personal data, and you can exercise them by
                writing to {privacyEmail}:
              </p>
              <ul>
                <li>
                  <strong>Access:</strong> a summary of the personal data we hold about you, what we
                  do with it, and who we have shared it with.
                </li>
                <li>
                  <strong>Correction and updating:</strong> correct inaccurate or misleading data
                  and complete or update it.
                </li>
                <li>
                  <strong>Erasure:</strong> ask us to delete your data, unless we need it for the
                  purpose you gave it or to comply with law.
                </li>
                <li>
                  <strong>Withdraw consent:</strong> at any time, as described in section 4.
                </li>
                <li>
                  <strong>Grievance redressal:</strong> raise a complaint with our Grievance Officer
                  in section 12.
                </li>
                <li>
                  <strong>Nominate:</strong> name another person to exercise these rights for you if
                  you die or become unable to act.
                </li>
              </ul>
              <p>
                We may need to verify your identity before acting on a request. We aim to
                acknowledge requests within 2 working days and resolve them within 30 days, or
                within any other period the law prescribes. If you remain dissatisfied after using
                our grievance process, you may complain to the Data Protection Board of India.
              </p>
              <p>
                You also agree to give us accurate information, not to impersonate anyone, and not
                to make false or frivolous complaints.
              </p>
            </>
          ),
        },
        {
          id: "grievance",
          title: "Grievance Officer and contact",
          body: (
            <>
              <p>
                For questions about this policy, to exercise your rights, or to make a complaint
                about how we handle your data, contact:
              </p>
              <LegalTable
                label="Grievance Officer"
                head={["Detail", "Information"]}
                rows={grievanceRows({ ...legal.grievanceOfficer, address: contact.address })}
              />
            </>
          ),
        },
        {
          id: "changes",
          title: "Changes, language and governing law",
          body: (
            <>
              <p>
                We may update this policy when our practices or the law change. We will post the new
                version on the Website with a new effective date and, for material changes, tell you
                by email or a notice on the Platforms, and ask for fresh consent where the law
                requires it. Earlier versions are available on request.
              </p>
              <p>
                This policy is written in English. On request, we will provide it in any language
                listed in the Eighth Schedule to the Constitution of India. It is governed by the
                laws of India, and disputes are resolved as set out in our{" "}
                <Link href="/terms">Terms and Conditions</Link>.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
