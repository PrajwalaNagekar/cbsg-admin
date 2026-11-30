import React from 'react';
import LegalDocumentLayout from '../components/LegalDocumentLayout';

const PRIVACY_HIGHLIGHTS = [
  'No personal customer or financial data is sold or rented to third parties.',
  'KYC documents and deposit ledgers are protected under ISO 27001 & RBI NBFC controls.',
  'Every sensitive approval follows maker-checker verification and immutable audit logging.',
  'Accessible publicly without sign-in for complete customer and partner transparency.',
];

const PRIVACY_SECTIONS = [
  {
    id: 'scope-and-commitment',
    heading: 'Scope & Regulatory Commitment',
    paragraphs: [
      'CBSG Finance Limited ("CBSG", "we", "our", or "us") is a Reserve Bank of India (RBI) registered Non-Banking Financial Company (NBFC). This Privacy Policy explains how we collect, verify, store, process, and safeguard personal and financial information across our savings and deposit schemes, field collection operations, customer portals, and administrative systems.',
      'We process personal information strictly in accordance with applicable Indian laws, including the Information Technology Act, 2000, the Digital Personal Data Protection Act, 2023 (DPDPA), the Prevention of Money Laundering Act, 2002 (PMLA), and RBI Master Directions on Know Your Customer (KYC) and Information Security.',
    ],
  },
  {
    id: 'information-we-collect',
    heading: 'Information We Collect',
    paragraphs: [
      'Depending on whether you interact with CBSG as a deposit customer, prospective applicant, authorized field executive, or staff member, we collect only information reasonably necessary to deliver regulated financial services:',
    ],
    bullets: [
      {
        label: 'Identity & KYC Details',
        text: 'Full name, photograph, date of birth, residential/correspondence address, mobile number, email address, PAN, Aadhaar/Officially Valid Documents (OVD), and nominee information required under RBI KYC norms.',
      },
      {
        label: 'Financial & Deposit Records',
        text: 'Savings scheme enrolments, deposit account numbers, daily or weekly collection entries, instalment schedules, maturity values, bank account/IFSC details for payouts, and transaction receipts.',
      },
      {
        label: 'Operational & Field Telemetry',
        text: 'Executive collection attribution, branch mapping, maker-checker approval timestamps, incentive ledger entries, and verification status updates.',
      },
      {
        label: 'Security & Audit Logs',
        text: 'Device metadata, IP address, browser session identifiers, two-factor authentication events, and immutable audit trail records maintained for fraud prevention and regulatory inspection.',
      },
    ],
  },
  {
    id: 'how-we-use-data',
    heading: 'How We Use Your Information',
    paragraphs: [
      'CBSG processes collected data solely for legitimate, disclosed, and regulated financial purposes:',
    ],
    bullets: [
      {
        label: 'Customer Onboarding & KYC Verification',
        text: 'Verifying identity, conducting due diligence, and maintaining accurate Customer 360 records via dual-control maker-checker workflows.',
      },
      {
        label: 'Savings & Collection Servicing',
        text: 'Recording daily and weekly deposit collections, calculating scheme interest or maturity entitlements, issuing digital acknowledgements, and executing timely payouts.',
      },
      {
        label: 'Compliance & Statutory Reporting',
        text: 'Fulfilling RBI regulatory returns, PMLA anti-money laundering monitoring, FIU-IND reporting where mandated, and statutory financial audits.',
      },
      {
        label: 'Platform Integrity & Fraud Prevention',
        text: 'Detecting anomalous transactions, enforcing role-based access control (RBAC), and protecting customer funds and operational systems.',
      },
    ],
  },
  {
    id: 'data-sharing-and-disclosures',
    heading: 'Data Sharing & Third-Party Disclosures',
    paragraphs: [
      'We never sell, trade, or monetize personal or financial records. Access within CBSG is restricted on a strict need-to-know basis enforced through branch and role permissions.',
    ],
    bullets: [
      {
        label: 'Regulatory & Law Enforcement Bodies',
        text: 'The Reserve Bank of India (RBI), Financial Intelligence Unit (FIU-IND), statutory auditors, or courts when required under applicable law or regulatory directive.',
      },
      {
        label: 'Banking & Settlement Partners',
        text: 'Scheduled commercial banks, NPCI/payment gateways, and KYC verification utilities solely to settle deposits, verify identity, or disburse approved payouts.',
      },
      {
        label: 'Audited Infrastructure Providers',
        text: 'Vetted cloud hosting and communication providers bound by strict confidentiality, Indian data-residency expectations, and ISO 27001 security obligations.',
      },
    ],
    callout: {
      variant: 'mint',
      title: 'Zero Commercial Data Resale',
      text: 'CBSG Finance Limited does not share customer contact lists, deposit balances, or KYC records with external marketers, lead brokers, or unauthorized third parties.',
    },
  },
  {
    id: 'security-and-retention',
    heading: 'Data Security & Retention',
    paragraphs: [
      'All communications with CBSG platforms are encrypted in transit (TLS) and sensitive credentials and financial records are protected at rest. Administrative access requires two-factor authentication (2FA), session timeouts, and maker-checker sign-off for privileged operations.',
      'We retain KYC records, deposit ledgers, transaction logs, and audit trails for the minimum statutory period mandated under the PMLA, Companies Act, and RBI guidelines (typically at least 5 to 8 years following account closure or completion of the transaction), after which data is securely purged or anonymized.',
    ],
  },
  {
    id: 'your-rights',
    heading: 'Your Privacy Rights',
    paragraphs: [
      'Subject to statutory NBFC record-keeping obligations, you have the right to:',
    ],
    bullets: [
      {
        label: 'Access & Summary',
        text: 'Request confirmation of the personal data held by CBSG and inspect your deposit or KYC profile.',
      },
      {
        label: 'Correction & Updation',
        text: 'Request prompt rectification of inaccurate contact, address, nominee, or KYC details through your branch or our Compliance Desk.',
      },
      {
        label: 'Consent Withdrawal & Grievance Redressal',
        text: 'Withdraw optional consents or raise any privacy concern with our Grievance Officer, understanding that mandatory KYC and ledger data must continue to be retained as required by Indian financial regulations.',
      },
    ],
  },
  {
    id: 'cookies-and-local-storage',
    heading: 'Cookies & Session Storage',
    paragraphs: [
      'CBSG web applications use strictly necessary browser storage and session tokens to maintain authenticated sessions, preserve interface preferences, and protect against unauthorized requests. We do not deploy third-party advertising trackers or cross-site behavioral profiling cookies.',
    ],
  },
  {
    id: 'grievance-officer',
    heading: 'Grievance Redressal & Contact',
    paragraphs: [
      'If you have questions about this Privacy Policy, wish to update your records, or want to report a suspected privacy or security incident, please contact our Grievance & Nodal Compliance Officer:',
    ],
    callout: {
      variant: 'amber',
      title: 'Nodal Compliance & Grievance Officer — CBSG Finance Limited',
      text: 'Pune Central Head Office, Maharashtra, India · Email: compliance@cbsg.online · Grievances are acknowledged within 48 hours and resolved within 30 days in line with RBI Fair Practices norms.',
    },
  },
];

export function PrivacyPolicyPage() {
  return (
    <LegalDocumentLayout
      activeDoc="privacy"
      crumbLabel="Privacy Policy"
      title="Privacy Policy"
      subtitle="How CBSG Finance Limited collects, safeguards, and governs personal, KYC, and deposit information."
      effectiveDate="1 April 2026"
      lastUpdated="30 November 2026"
      version="Policy v2.6"
      summaryTitle="Privacy at a glance"
      summaryPoints={PRIVACY_HIGHLIGHTS}
      sections={PRIVACY_SECTIONS}
    />
  );
}

export default PrivacyPolicyPage;

