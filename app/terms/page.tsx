import Link from "next/link";
import { LegalDoc } from "@/components/legal/LegalDoc";
import { LegalTable, fill, grievanceRows } from "@/components/legal/LegalTable";
import { Todo } from "@/components/ui/Todo";
import { pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Terms and conditions",
  description:
    "The terms for using the Pinnacle Studios website and working with us: scope, payment, revisions, refunds, intellectual property and disputes.",
  path: "/terms",
});

/**
 * Commercial terms the document proposes (bracketed values in the source draft).
 * TODO: confirm each before launch.
 */
const T = {
  quoteDays: 14,
  advancePercent: 50,
  balanceDays: 7,
  lateInterestPercent: 1.5,
  invoiceDisputeDays: 7,
  responseDays: 3,
  revisionRounds: "two",
  extraHourlyRate: null as string | null, // TODO: e.g. "₹2,500"
  pauseDays: 14,
  closeDays: 30,
  reviewDays: 7,
  adminFeePercent: 10,
  refundBusinessDays: "7 to 14",
  confidentialityYears: 3,
  platformLiabilityCap: "₹5,000",
  claimMonths: 12,
  forceMajeureDays: 30,
  terminationNoticeDays: 14,
  settleDays: 30,
  arbitratorDays: 15,
};

/**
 * Terms and Conditions (from "Pinnacle Studios — Terms and Conditions", Saket, 28 Nov 2026).
 * The studio's details come from site config (lib/site.ts); anything not filled in shows as
 * a TODO marker. DRAFT: legal review required.
 */
export default function TermsPage() {
  const { legal, contact } = site;
  const email = contact.email ? (
    <a href={`mailto:${contact.email}`}>{contact.email}</a>
  ) : (
    <Todo>email</Todo>
  );
  const phone = contact.phone ? (
    <a href={`tel:${contact.phone}`}>{contact.phone}</a>
  ) : (
    <Todo>phone number</Todo>
  );
  const city = fill(legal.disputeCity, "city, state");

  return (
    <LegalDoc
      title="Terms and conditions"
      updated={legal.effectiveDate}
      intro={
        <p>
          The agreement between you and Pinnacle Studios when you use our website or work with us.
        </p>
      }
      sections={[
        {
          id: "acceptance",
          title: "Acceptance and eligibility",
          body: (
            <>
              <p>
                These Terms and Conditions (“Terms”) are a legally binding agreement between you and
                Pinnacle Studios, {fill(site.legalName, "legal name of the entity")},{" "}
                {fill(legal.entityType, "type of entity")} (“Pinnacle Studios”, “we”, “us”). They
                govern your use of <a href={site.url}>{site.url.replace(/^https?:\/\//, "")}</a>{" "}
                (the “Website”), our social media accounts (together with the Website, the
                “Platforms”) and any creative, design, video, animation, social media content or
                related digital services we provide (the “Services”).
              </p>
              <p>
                By browsing the Platforms, requesting a quote, making a payment, or accepting a
                proposal or invoice, you agree to these Terms and to our{" "}
                <Link href="/privacy">Privacy Policy</Link>. This is an electronic record under the
                Information Technology Act, 2000 and needs no physical or digital signature.
              </p>
              <ul>
                <li>
                  You must be at least 18 and competent to contract under the Indian Contract Act,
                  1872.
                </li>
                <li>
                  If you act for a business, you confirm that you have authority to bind it, and
                  “you” includes that business.
                </li>
                <li>
                  If you and we sign a separate proposal, statement of work or agreement, it
                  prevails over these Terms where the two conflict.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "definitions",
          title: "Definitions and our business details",
          body: (
            <>
              <ul>
                <li>
                  <strong>Client:</strong> a person or business that engages us for Services.
                </li>
                <li>
                  <strong>Project:</strong> a specific engagement described in a proposal, quote,
                  statement of work or invoice.
                </li>
                <li>
                  <strong>Deliverables:</strong> the final, approved creative output we hand over to
                  the Client for a Project.
                </li>
                <li>
                  <strong>Pinnacle Materials:</strong> our names, logos, brand identity, mascot and
                  characters, templates, code, tools, methods, working files, concepts and
                  pre-existing material, and anything we create outside a Project.
                </li>
                <li>
                  <strong>Client Materials:</strong> everything the Client or you give us, including
                  briefs, text, images, logos, footage, music and data.
                </li>
                <li>
                  <strong>Fees:</strong> the amounts payable for a Project.
                </li>
              </ul>
              <p>
                Our business details, published in line with the Consumer Protection (E-Commerce)
                Rules, 2020:
              </p>
              <LegalTable
                label="Business details"
                head={["Detail", "Information"]}
                rows={[
                  ["Legal name", fill(site.legalName, "legal name of entity")],
                  ["Address", fill(contact.address, "registered or principal address, India")],
                  ["Email", email],
                  ["Phone", phone],
                  ["GSTIN", fill(site.registrationNumber, "GSTIN, if registered")],
                  ["Udyam registration", fill(legal.udyam, "number, if registered")],
                ]}
              />
            </>
          ),
        },
        {
          id: "services",
          title: "Services and scope",
          body: (
            <>
              <p>
                We provide the Services described in the proposal, quote or statement of work that
                the Client accepts. That written scope is the only scope. Anything outside it is a
                change request that may add fees and time, which we will confirm in writing before
                we start.
              </p>
              <p>
                We perform the Services with reasonable skill and care and use our professional and
                creative judgement. We may use employees, freelancers and subcontractors, and we
                remain responsible to you for their work.
              </p>
              <p>
                We do not promise any particular result. In particular, we do not guarantee views,
                reach, followers, engagement, sales, search ranking, revenue, awards, or approval of
                your content by any platform or authority. Those outcomes depend on factors outside
                our control.
              </p>
              <p>
                Information on the Platforms is general and is not an offer capable of acceptance.
                We may change, suspend or stop any part of the Platforms or Services, and our
                availability depends on our capacity at the time.
              </p>
            </>
          ),
        },
        {
          id: "payment",
          title: "Quotes, pricing, payment and taxes",
          body: (
            <ul>
              <li>
                <strong>Quotes:</strong> valid for {T.quoteDays} days unless stated. Fees are in
                Indian rupees (INR).
              </li>
              <li>
                <strong>Taxes:</strong> Fees exclude GST and other taxes unless stated. We issue
                GST-compliant invoices where applicable.
              </li>
              <li>
                <strong>Advance:</strong> unless the proposal says otherwise, {T.advancePercent}% of
                the Fees is payable in advance to start work, and the balance is payable before we
                release final files or within {T.balanceDays} days of invoice, whichever is earlier.
              </li>
              <li>
                <strong>Payment methods:</strong> bank transfer, UPI or an online payment gateway.
                Gateway and bank charges, including cross-border charges, are borne by the payer.
              </li>
              <li>
                <strong>Extra costs:</strong> stock assets, fonts, music licences, talent, travel
                and similar third-party costs are billed at actual cost, with your approval
                beforehand.
              </li>
              <li>
                <strong>Late payment:</strong> we may charge interest of {T.lateInterestPercent}%
                per month on overdue amounts, pause work, and withhold final files until we receive
                full payment. If we are registered as a micro or small enterprise, the
                payment-period and interest provisions of the Micro, Small and Medium Enterprises
                Development Act, 2006 also apply to our dues.
              </li>
              <li>
                <strong>TDS:</strong> if you deduct tax at source, you must deposit it on time and
                give us the certificate. Fees are otherwise payable in full.
              </li>
              <li>
                <strong>Invoice disputes:</strong> tell us in writing within {T.invoiceDisputeDays}{" "}
                days of the invoice and say why. Pay the undisputed part on time.
              </li>
              <li>
                <strong>Chargebacks:</strong> reversing a payment without first raising the issue
                with us is a breach of these Terms.
              </li>
            </ul>
          ),
        },
        {
          id: "client-responsibilities",
          title: "Client responsibilities, briefs and revisions",
          body: (
            <>
              <p>
                The Client must give a complete and accurate brief, supply Client Materials on time,
                name one person to give feedback and approvals, and respond within {T.responseDays}{" "}
                business days. Our timelines depend on this. Delays on the Client’s side extend our
                deadlines, and we may charge for rescheduling.
              </p>
              <ul>
                <li>
                  <strong>Revisions:</strong> each milestone includes {T.revisionRounds} rounds of
                  revisions, which are refinements within the approved concept. A change of
                  direction after approval, or any further round, is new work billed at{" "}
                  {fill(T.extraHourlyRate, "₹ rate")} per hour or as quoted.
                </li>
                <li>
                  <strong>Approvals:</strong> approval given in writing, by email or on a messaging
                  app is final for that stage.
                </li>
                <li>
                  <strong>Silence:</strong> if the Client does not respond for {T.pauseDays} days,
                  the Project is treated as paused. After {T.closeDays} days we may close it and
                  invoice the work done.
                </li>
                <li>
                  <strong>Client warranties:</strong> the Client confirms that it owns or is
                  licensed to use all Client Materials, that they do not infringe anyone’s rights or
                  break any law, and that it has the consent of every person who appears in them
                  (and of a guardian for any minor).
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "delivery",
          title: "Delivery, cancellation and refunds",
          body: (
            <>
              <ul>
                <li>
                  <strong>Delivery:</strong> we deliver electronically by download link or email.
                  Dates are our best estimates unless the proposal states a fixed date.
                </li>
                <li>
                  <strong>Checking work:</strong> review each Deliverable within {T.reviewDays} days
                  of delivery and report any defect in writing. We will correct, free of charge, any
                  departure from the approved brief that is our error.
                </li>
                <li>
                  <strong>Cancellation by the Client:</strong> before work starts, we refund the
                  advance less gateway charges and a {T.adminFeePercent}% administration fee. After
                  work starts, the Client pays for work done to date and for third-party costs we
                  cannot cancel, and the advance is not refundable.
                </li>
                <li>
                  <strong>No change-of-mind refunds:</strong> our Services are custom-made to your
                  brief, so they cannot be returned and a change of mind is not a ground for a
                  refund.
                </li>
                <li>
                  <strong>When we refund:</strong> if we materially fail to deliver the agreed scope
                  because of our fault and cannot fix it within a reasonable time, we refund the
                  Fees for the undelivered or non-conforming part to the original payment method
                  within {T.refundBusinessDays} business days.
                </li>
                <li>
                  <strong>Cancellation by us:</strong> if we cancel for any reason other than the
                  Client’s breach, we refund Fees paid for work not yet done.
                </li>
              </ul>
              <p>
                Nothing in this section limits any right you have under the Consumer Protection Act,
                2019.
              </p>
            </>
          ),
        },
        {
          id: "ip",
          title: "Intellectual property",
          body: (
            <>
              <p>
                <strong>Our materials.</strong> Pinnacle Materials belong to us. This includes our
                name, logo, brand identity and mascot, which are protected under the Copyright Act,
                1957, the Trade Marks Act, 1999 and other laws. We grant no right in them except as
                stated here. You may not copy, modify, register or use them, or any confusingly
                similar name, mark, domain or social media handle, without our written permission.
              </p>
              <p>
                <strong>Deliverables.</strong> When we receive full payment, we assign to the Client
                the copyright in the final, approved Deliverables created specifically for it.
                Unless the Project agreement says otherwise, this assignment covers the whole term
                of copyright, all territories worldwide and all media and formats, and does not
                lapse if the Client does not use the work. Until full payment, the Client holds only
                a revocable licence to review the work and may not publish or use it.
              </p>
              <p>
                <strong>What is not included.</strong> The assignment excludes Pinnacle Materials
                and third-party materials built into the Deliverables, for which we grant the Client
                a non-exclusive, perpetual, worldwide licence to use them as part of the
                Deliverables. Drafts, rejected concepts, and working and source files (for example
                layered design files, animation projects and raw footage) remain ours unless the
                proposal says they are included. The authors’ moral rights under section 57 of the
                Copyright Act remain, but we will not exercise them in a way that stops the Client
                using the Deliverables.
              </p>
              <p>
                <strong>Portfolio.</strong> We may show the Deliverables and describe the Project in
                our portfolio, website, social media, case studies and award entries, without
                revealing confidential information, unless the Client asks us in writing before the
                Project starts not to.
              </p>
              <p>
                <strong>Third-party assets.</strong> Stock media, fonts, music and software are
                licensed under their own terms, which may limit use by time, medium or territory.
                The Client is responsible for complying with, and renewing, those licences.
              </p>
              <p>
                <strong>Software and AI tools.</strong> We may use software, including AI-assisted
                tools, to produce Deliverables. We do not guarantee that material produced wholly or
                partly with such tools qualifies for copyright or trademark protection.
              </p>
            </>
          ),
        },
        {
          id: "your-content",
          title: "Content you submit and our licence",
          body: (
            <>
              <p>
                You keep ownership of what you submit to us or post on the Platforms (“Your
                Content”), including briefs, files, comments, reviews and contest entries. You give
                us a non-exclusive, worldwide, royalty-free licence to host, store, copy, format and
                display Your Content so we can provide the Services and run the Platforms. If you
                post publicly, tag us, or send us a testimonial or contest entry, you also let us
                share it on our channels with credit to you until you ask us to remove it.
              </p>
              <p>
                You confirm that Your Content is yours or that you have the right to use it, that it
                does not infringe copyright, trademark, privacy or publicity rights, that it is not
                defamatory, obscene or unlawful, and that you have the consent of everyone who
                appears in it. We may remove content that breaks these Terms or the law.
              </p>
              <p>
                If you believe something on our Platforms infringes your rights, write to our
                Grievance Officer (section 19) with the details and proof of ownership. We will act
                promptly in line with the Information Technology Act, 2000 and the rules under it.
              </p>
            </>
          ),
        },
        {
          id: "acceptable-use",
          title: "Acceptable use",
          body: (
            <>
              <p>You must not:</p>
              <ul>
                <li>
                  break any law, including the Information Technology Act, 2000 and the Bharatiya
                  Nyaya Sanhita, 2023, or help anyone else to do so;
                </li>
                <li>
                  infringe intellectual property, privacy or other rights, or impersonate any person
                  or business;
                </li>
                <li>
                  upload malware, probe or attack our systems, scrape the Platforms, or use bots or
                  automated tools without our permission;
                </li>
                <li>harass, threaten, abuse or defame our team, collaborators or other users;</li>
                <li>
                  give false information, or ask us to create content that is deceptive, hateful,
                  obscene, sexually explicit, promotes violence, or involves harm to children.
                </li>
              </ul>
              <p>
                <strong>Advertising and claims.</strong> The Client is responsible for the truth of
                the claims in content we create for it, for the evidence to support them, and for
                required disclosures such as paid-partnership labels. Advertising must follow the
                Consumer Protection Act, 2019, the Guidelines for Prevention of Misleading
                Advertisements and Endorsements for Misleading Advertisements, 2022, and the ASCI
                Code. We may refuse or stop any work we believe is unlawful, unethical or
                misleading, and charge for the work already done.
              </p>
            </>
          ),
        },
        {
          id: "promotions",
          title: "Promotions, giveaways and social media",
          body: (
            <>
              <p>
                Contests and giveaways have their own rules, posted with the promotion. Entry is
                free, no purchase or payment is needed, and entry is open to residents of India aged
                18 or over unless the rules say otherwise. They are not lotteries. We choose winners
                as the rules state, may disqualify entries that break them, and winners are
                responsible for any tax on a prize. We never ask a winner to pay a fee to claim a
                prize.
              </p>
              <p>
                Our promotions are not sponsored, endorsed, administered by or associated with
                Instagram, Meta or any other platform. The platform’s own rules also apply to you
                when you enter.
              </p>
              <p>
                Only our official accounts, listed on the Website, speak for us. Beware of
                impersonators, and do not send money to any account or UPI ID that claims to be ours
                unless it appears on an invoice we issued. Posts, replies and direct messages on
                social media are not offers or binding commitments. When you tag us or use our
                hashtags, you allow us to reshare your post with credit.
              </p>
            </>
          ),
        },
        {
          id: "third-party",
          title: "Third-party services and links",
          body: (
            <p>
              The Platforms link to and depend on services we do not control, such as Instagram,
              YouTube, payment gateways, cloud tools and other websites. We are not responsible for
              their content, availability, policies or conduct, and you use them at your own risk
              under their own terms. Platform decisions outside our control, such as account
              suspensions, content takedowns, copyright claims on music, or changes to algorithms
              and reach, are not our responsibility and are not a breach by us.
            </p>
          ),
        },
        {
          id: "confidentiality",
          title: "Confidentiality",
          body: (
            <>
              <p>
                Each party must keep the other’s non-public information confidential, use it only
                for the Project, and share it only with people who need it and are bound to keep it
                confidential. This includes the Client’s unreleased campaigns and launch plans, and
                our proposals, pricing, concepts and work in progress.
              </p>
              <p>
                This does not apply to information that is public through no fault of the recipient,
                was already known to or independently developed by the recipient, or must be
                disclosed by law or court order (with prior notice where lawful). These duties last
                for {T.confidentialityYears} years after the Project ends, and for trade secrets for
                as long as they stay secret. We will sign a separate mutual non-disclosure agreement
                on request.
              </p>
            </>
          ),
        },
        {
          id: "disclaimers",
          title: "Disclaimers",
          body: (
            <>
              <p>
                To the fullest extent the law permits, the Platforms and Services are provided “as
                is” and “as available”. We disclaim all implied warranties, including
                merchantability, fitness for a particular purpose, non-infringement, and
                uninterrupted or error-free operation.
              </p>
              <p>
                Content on the Platforms is general information, not legal, financial, tax or other
                professional advice. Creative work is subjective: dissatisfaction with style or
                taste is not a defect where the work follows the approved brief. We cannot warrant
                that third parties will never challenge a Deliverable, although we take reasonable
                care with our own materials.
              </p>
              <p>
                Nothing in these Terms excludes any right that cannot be excluded under the Consumer
                Protection Act, 2019 or other law.
              </p>
            </>
          ),
        },
        {
          id: "liability",
          title: "Limitation of liability",
          body: (
            <>
              <p>
                To the fullest extent the law permits, we are not liable for any indirect,
                incidental, special or consequential loss, or for loss of profit, revenue, goodwill,
                data or business opportunity, however caused.
              </p>
              <p>
                Our total liability for all claims arising from a Project is limited to the Fees you
                actually paid us for that Project. For use of the Platforms that does not involve a
                paid Project, it is limited to {T.platformLiabilityCap}. A claim must be brought
                within {T.claimMonths} months of the event that caused it.
              </p>
              <p>
                These limits do not apply to liability for fraud, wilful misconduct, death or
                personal injury, or any liability that cannot be limited under Indian law.
              </p>
            </>
          ),
        },
        {
          id: "indemnity",
          title: "Indemnity",
          body: (
            <>
              <p>
                You will defend and compensate Pinnacle Studios, its owners, partners, directors,
                employees and collaborators against any claim, loss, damages, penalty or reasonable
                legal cost arising from:
              </p>
              <ul>
                <li>
                  Your Content or Client Materials, including any claim that they infringe rights or
                  break the law;
                </li>
                <li>
                  claims or statements in content we create from your brief, including advertising
                  claims you asked us to make;
                </li>
                <li>
                  use of a person’s name, image or voice without the consent you confirmed you had;
                </li>
                <li>your breach of these Terms or of any law.</li>
              </ul>
              <p>
                We will tell you promptly of any claim and let you control its defence with our
                reasonable cooperation. You may not settle a claim in a way that admits fault by us
                without our written consent.
              </p>
            </>
          ),
        },
        {
          id: "force-majeure",
          title: "Force majeure",
          body: (
            <p>
              Neither party is liable for delay or failure caused by events beyond its reasonable
              control, including natural disasters, epidemics, war, riots, terrorism, government
              orders or restrictions, power or internet failure, cyberattack, strikes, and failure
              of a third-party platform or supplier. The affected party must tell the other promptly
              and resume as soon as it can, and deadlines extend by the length of the delay. If the
              event lasts more than {T.forceMajeureDays} days, either party may end the Project, and
              the Client pays for work done up to that date. This section does not excuse a duty to
              pay money already due.
            </p>
          ),
        },
        {
          id: "termination",
          title: "Suspension and termination",
          body: (
            <>
              <p>
                We may suspend or end your access to the Platforms or a Project immediately if you
                breach these Terms, do not pay when due, use the Services unlawfully, threaten our
                systems or security, treat our team abusively, or ask us for unlawful content.
                Either party may end a Project for convenience on {T.terminationNoticeDays} days’
                written notice, and the Client pays for all work done and costs incurred to that
                date.
              </p>
              <p>
                On termination, amounts due remain payable, and Deliverables transfer only on full
                payment as described in section 7. The sections on intellectual property,
                confidentiality, indemnity, limitation of liability and governing law continue to
                apply. We may keep copies of records as the law requires.
              </p>
            </>
          ),
        },
        {
          id: "disputes",
          title: "Governing law, disputes and arbitration",
          body: (
            <>
              <p>These Terms are governed by the laws of India.</p>
              <ul>
                <li>
                  <strong>Talk first.</strong> Send a written notice of the dispute to the Grievance
                  Officer in section 19. Both parties will try in good faith to settle it within{" "}
                  {T.settleDays} days.
                </li>
                <li>
                  <strong>Arbitration.</strong> If it is not settled, the dispute goes to
                  arbitration under the Arbitration and Conciliation Act, 1996. A sole arbitrator is
                  chosen by agreement or, failing that within {T.arbitratorDays} days, appointed as
                  the Act provides. The seat and venue are {city}, the language is English, and the
                  award is final and binding. The arbitrator decides the costs.
                </li>
                <li>
                  <strong>Courts.</strong> Subject to arbitration, the courts at {city}, India have
                  exclusive jurisdiction, including for urgent interim relief and for enforcing an
                  award.
                </li>
              </ul>
              <p>
                If you are a consumer under the Consumer Protection Act, 2019, nothing here stops
                you from approaching a Consumer Disputes Redressal Commission or the National
                Consumer Helpline.
              </p>
            </>
          ),
        },
        {
          id: "grievance",
          title: "Grievance redressal",
          body: (
            <>
              <p>
                In line with the Information Technology Act, 2000 and the Consumer Protection
                (E-Commerce) Rules, 2020, you may raise any complaint about the Platforms, the
                Services, content or your data with our Grievance Officer:
              </p>
              <LegalTable
                label="Grievance Officer"
                head={["Detail", "Information"]}
                rows={grievanceRows({ ...legal.grievanceOfficer, address: contact.address })}
              />
              <p>
                We acknowledge each complaint within 48 hours and resolve it within one month of
                receiving it, or sooner where the law requires.
              </p>
            </>
          ),
        },
        {
          id: "general",
          title: "General provisions and contact",
          body: (
            <>
              <ul>
                <li>
                  <strong>Entire agreement:</strong> these Terms, the Privacy Policy and any signed
                  proposal or statement of work are the whole agreement and replace earlier
                  discussions.
                </li>
                <li>
                  <strong>Changes:</strong> we may update these Terms by posting the new version
                  with a new date. For a Project already underway, the Terms in force when it began
                  continue to apply unless both parties agree otherwise.
                </li>
                <li>
                  <strong>Severability and waiver:</strong> if a provision is held unenforceable,
                  the rest stays in force. Not enforcing a right does not waive it.
                </li>
                <li>
                  <strong>Assignment:</strong> we may assign these Terms to a successor to our
                  business. You may not assign them without our written consent.
                </li>
                <li>
                  <strong>Relationship:</strong> we are an independent contractor. Nothing creates a
                  partnership, agency or employment.
                </li>
                <li>
                  <strong>Third parties:</strong> no one other than the parties has any right to
                  enforce these Terms.
                </li>
                <li>
                  <strong>Notices:</strong> we give notice by email to the address you gave us or by
                  posting on the Platforms. Notices by email are treated as received on the next
                  business day.
                </li>
                <li>
                  <strong>Electronic signatures:</strong> electronic acceptance and signatures are
                  valid under the Information Technology Act, 2000.
                </li>
                <li>
                  <strong>Language:</strong> these Terms are in English, and the English version
                  prevails.
                </li>
              </ul>
              <p>
                Questions about these Terms: {email}, {phone},{" "}
                {fill(contact.address, "postal address")}.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
