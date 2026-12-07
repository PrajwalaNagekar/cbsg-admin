import React from 'react';
import LegalDocumentLayout from '../components/LegalDocumentLayout';

const TERMS_HIGHLIGHTS = [
  'Governs CBSG Finance Limited savings schemes, deposit collections, payouts, and digital portals.',
  'All accounts and high-value disbursements follow mandatory KYC and maker-checker verification.',
  'Deposit receipts and daybook records are authoritative once reconciled with core NBFC ledgers.',
  'Governed by the laws of India and applicable Reserve Bank of India (RBI) regulations.',
];

const TERMS_SECTIONS = [
  {
    id: 'acceptance-and-eligibility',
    heading: 'Acceptance of Terms & Eligibility',
    paragraphs: [
      'These Terms and Conditions ("Terms") form a legally binding agreement between you ("Customer", "Depositor", or "Authorized User") and CBSG Finance Limited ("CBSG", "we", "us", or "Company"), an RBI-registered Non-Banking Financial Company.',
      'By enrolling in a CBSG savings or deposit scheme, submitting KYC documentation, receiving collection receipts, or accessing CBSG web portals and administrative tools, you confirm that you are at least 18 years of age, legally competent to contract under the Indian Contract Act, 1872, and agree to abide by these Terms.',
    ],
  },
  {
    id: 'savings-and-deposit-services',
    heading: 'Savings Schemes & Deposit Accounts',
    paragraphs: [
      'CBSG offers structured savings and deposit plans configured under our Scheme Master, including daily and weekly recurring deposit products. Specific plan parameters—such as tenure, instalment frequency, applicable interest rate, minimum deposit amount, and maturity payout schedule—are disclosed to the customer at the time of account opening.',
    ],
    bullets: [
      {
        label: 'Instalment Discipline',
        text: 'Customers are expected to remit scheduled instalments on time through authorized CBSG field executives or approved digital/branch channels.',
      },
      {
        label: 'Missed Instalments & Maturity',
        text: 'Missed instalments may adjust effective yield, extend maturity, or affect bonus eligibility strictly in accordance with the specific scheme terms issued upon enrolment.',
      },
      {
        label: 'Premature Withdrawal',
        text: 'Early closure or partial withdrawal requests are subject to scheme lock-in periods, applicable premature interest adjustments, and maker-checker approval.',
      },
    ],
  },
  {
    id: 'kyc-and-maker-checker',
    heading: 'Mandatory KYC & Maker-Checker Verification',
    paragraphs: [
      'In compliance with RBI Master Directions and the Prevention of Money Laundering Act, 2002 (PMLA), no deposit account or payout facility is permanently activated without valid Know Your Customer (KYC) verification.',
      'CBSG enforces a dual-control Maker-Checker governance model: operational entries initiated by branch staff or field teams require independent verification and approval before customer onboarding, ledger adjustments, or payouts are finalized.',
    ],
  },
  {
    id: 'collections-receipts-payouts',
    heading: 'Collections, Receipts & Payouts',
    paragraphs: [
      'Only authorized CBSG representatives mapped to an active branch and team hierarchy are permitted to record field collections on behalf of CBSG Finance Limited.',
    ],
    bullets: [
      {
        label: 'Official Receipts',
        text: 'Customers should always obtain a verified digital confirmation or official CBSG receipt immediately upon handing over cash or completing a collection transfer.',
      },
      {
        label: 'Ledger Reconciliation',
        text: 'Daybook entries are reconciled against core NBFC settlement accounts. In the event of any discrepancy, the verified core ledger and banking settlement record shall prevail pending investigation.',
      },
      {
        label: 'Payout Disbursements',
        text: 'Maturity proceeds, withdrawals, and executive incentives are settled only to verified bank accounts after KYC clearance and maker-checker sign-off.',
      },
    ],
    callout: {
      variant: 'mint',
      title: 'Customer Protection Reminder',
      text: 'Never share one-time passwords (OTPs), PINs, or account credentials with any staff member or third party. Official CBSG representatives will never ask for your 2FA code.',
    },
  },
  {
    id: 'platform-and-console-use',
    heading: 'Authorized Portal & Console Usage',
    paragraphs: [
      'Access to the CBSG Admin Console and internal operational tools is restricted to authorized employees, branch managers, and designated officers. Public legal and informational pages may be accessed freely without authentication.',
    ],
    bullets: [
      {
        label: 'Credential Confidentiality',
        text: 'Authorized staff must safeguard their login credentials and two-factor authentication tokens and immediately report suspected compromise.',
      },
      {
        label: 'Prohibited Conduct',
        text: 'You must not attempt to bypass authentication, alter audit logs, scrape protected endpoints, introduce malicious code, or impersonate another user or CBSG representative.',
      },
    ],
  },
  {
    id: 'fees-taxes-and-disclosures',
    heading: 'Fees, Charges & Statutory Taxes',
    paragraphs: [
      'Any account maintenance, premature closure, or servicing charges applicable to a scheme are communicated transparently prior to enrolment. Interest or returns earned on deposits are subject to Tax Deducted at Source (TDS) and reporting requirements under the Income-tax Act, 1961, as applicable.',
    ],
  },
  {
    id: 'intellectual-property',
    heading: 'Intellectual Property',
    paragraphs: [
      'All trademarks, brand assets, the CBSG Finance Limited name and logo, software interfaces, visual charts, documentation, and underlying workflows remain the exclusive intellectual property of CBSG Finance Limited or its licensors. Unauthorized reproduction, redistribution, or commercial exploitation is strictly prohibited.',
    ],
  },
  {
    id: 'liability-and-availability',
    heading: 'Service Availability & Limitation of Liability',
    paragraphs: [
      'While CBSG maintains high-availability infrastructure and daily reconciliation controls, digital services may occasionally undergo scheduled maintenance or experience delays caused by banking settlement rails, telecom networks, or force majeure events.',
      'To the maximum extent permitted by Indian law, CBSG shall not be liable for indirect, incidental, or consequential losses resulting from unauthorized credential sharing by a user, third-party payment network downtime, or inaccurate details provided during onboarding.',
    ],
  },
  {
    id: 'suspension-and-governing-law',
    heading: 'Account Suspension, Termination & Governing Law',
    paragraphs: [
      'CBSG reserves the right to freeze, restrict, or close an account or revoke portal access where KYC remains incomplete, suspicious or fraudulent activity is detected, or suspension is required by the RBI, law enforcement, or statutory order.',
      'These Terms are governed by and construed in accordance with the laws of India. Any dispute not resolved amicably through our Grievance Redressal mechanism shall be subject to the exclusive jurisdiction of the competent courts in Pune, Maharashtra.',
    ],
  },
  {
    id: 'amendments-and-contact',
    heading: 'Amendments & Grievance Contact',
    paragraphs: [
      'CBSG may update these Terms periodically to reflect new savings products, security enhancements, or RBI regulatory circulars. Continued use of CBSG services after publication of updated Terms constitutes acceptance of the revised terms.',
    ],
    callout: {
      variant: 'amber',
      title: 'Compliance & Legal Inquiries — CBSG Finance Limited',
      text: 'Pune Central Head Office, Maharashtra, India · Email: compliance@cbsg.online · Portal: https://www.cbsg.online/',
    },
  },
];

export function TermsConditionsPage() {
  return (
    <LegalDocumentLayout
      activeDoc="terms"
      crumbLabel="Terms & Conditions"
      title="Terms & Conditions"
      subtitle="Governing rules for CBSG Finance Limited savings plans, deposit collections, payouts, and platform access."
      effectiveDate="1 April 2026"
      lastUpdated="30 November 2026"
      version="Terms v2.6"
      summaryTitle="Key terms overview"
      summaryPoints={TERMS_HIGHLIGHTS}
      sections={TERMS_SECTIONS}
    />
  );
}

export default TermsConditionsPage;

