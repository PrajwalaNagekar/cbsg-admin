import React from 'react';
import LegalDocumentLayout from '../components/LegalDocumentLayout';

const PRIVACY_HIGHLIGHTS = [
  'Applies to the CBSG CustomerApp and the CBSG Field App (Executive Manager and Team Lead).',
  'We do not sell your personal data and never use KYC documents outside verification and legal compliance.',
  'OTP-based sign-in with no stored passwords, 1-minute OTP expiry, and role-based access control.',
  'Operated in compliance with India’s DPDP Act, 2023, IT Act, 2000, and Reserve Bank of India (RBI) norms.',
];

const PRIVACY_SECTIONS = [
  {
    id: 'introduction',
    heading: 'Introduction',
    paragraphs: [
      'CBSG Finance Limited ("CBSG", "we", "us", or "our") is a Non-Banking Financial Company registered with the Reserve Bank of India. We take the privacy of the people who use our services seriously. This Privacy Policy explains what personal data we collect, why we collect it, how we use and protect it, who we share it with, how long we keep it, and the choices and rights you have.',
      'This policy applies to everyone who uses the CBSG CustomerApp ("Customers") and the CBSG Field App ("Executive Managers" and "Team Leads"), and to related services we operate, including our administrative systems. We process personal data in accordance with the Digital Personal Data Protection Act, 2023 ("DPDP Act"), the Information Technology Act, 2000 and rules made under it, and the directions and norms of the Reserve Bank of India that apply to us.',
      'By creating an account, signing in, or continuing to use our apps, you confirm that you have read this policy. Where the law requires your consent for a particular use of your data, we ask for it before we proceed.',
    ],
  },
  {
    id: 'who-we-are-and-accounts',
    heading: 'Who We Are and How Accounts Are Created',
    paragraphs: [
      'CBSG operates a savings and investment service for customers who earn a return of 1% per month on amounts starting from ₹100, with returns paid monthly.',
      'Customer accounts are created by a CBSG Executive Manager or Team Lead, who enters the customer’s full name and mobile number. The customer then verifies that mobile number with a one-time password (OTP) in the CustomerApp and completes Know Your Customer (KYC) verification. Executive Managers and Team Leads have their accounts created and managed by CBSG. Executive Managers and Team Leads do not collect cash or other payments from customers.',
    ],
  },
  {
    id: 'personal-data-we-collect',
    heading: 'Personal Data We Collect',
    subsections: [
      {
        heading: '3.1 Customers',
        table: {
          headers: ['Category', 'Examples', 'Why we collect it'],
          rows: [
            [
              'Account details',
              'Full name, mobile number, the Executive Manager or Team Lead who created your account, and their branch',
              'To create and identify your account, to let you sign in, and to link your account to the right CBSG team',
            ],
            [
              'KYC details and documents',
              'Identity details and supporting documents that you submit for KYC, and the status and outcome of our review',
              'To verify your identity as required for regulated financial services, and to approve your account',
            ],
            [
              'Bank details',
              'Bank account information needed for account verification and for moving money',
              'To verify your account and to process payments and returns',
            ],
            [
              'Transaction data',
              'Payments you make, payment status, receipts, transaction IDs, amounts, statements, and returns paid',
              'To process payments, show your statements, and pay returns',
            ],
            [
              'Communications',
              'Messages you send to CBSG support through WhatsApp, and notifications we send you',
              'To answer queries and grievances and keep you informed',
            ],
            [
              'Technical data',
              'Device type, operating system, app version, push notification token, and security and sign-in logs',
              'To deliver notifications, secure your account, prevent fraud, and fix problems',
            ],
          ],
        },
      },
      {
        heading: '3.2 Executive Managers and Team Leads',
        paragraphs: [
          'We collect your name, registered mobile number, role, branch, and team assignment. We also record your activity in the Field App, including customers you create, your day book entries, commissions credited to you, and sign-in and sign-out events with time and result. We use this information to operate the app, calculate and display your commissions, and keep an audit trail.',
        ],
      },
      {
        heading: '3.3 What We Do Not Collect',
        paragraphs: [
          'The Field App does not collect or store customer card or payment data, because Executive Managers and Team Leads do not take payments from customers. We do not ask for your RBI registration details or any data unrelated to the services described in this policy.',
        ],
      },
    ],
  },
  {
    id: 'how-we-use-personal-data',
    heading: 'How We Use Personal Data',
    paragraphs: ['We use personal data only for specified, lawful purposes:'],
    bullets: [
      {
        text: 'Creating, verifying, and managing your account and signing you in with an OTP.',
      },
      {
        text: 'Completing KYC verification and approval.',
      },
      {
        text: 'Processing payments, issuing receipts, preparing statements, and paying monthly returns.',
      },
      {
        text: 'Calculating, approving, and paying commissions to Executive Managers and Team Leads, and showing them their customers, day book, team, and commissions.',
      },
      {
        text: 'Sending OTPs, account and transaction updates, KYC status updates, and other service notifications.',
      },
      {
        text: 'Providing support, including handling grievances, through WhatsApp.',
      },
      {
        text: 'Detecting, preventing, and investigating fraud, misuse, and security incidents.',
      },
      {
        text: 'Maintaining records, audits, and reports, and meeting our legal and regulatory obligations.',
      },
      {
        text: 'Improving the reliability and performance of our apps.',
      },
    ],
    afterParagraphs: [
      'We will not send you promotional messages without your consent, and we will not use your KYC documents for any purpose other than verification and legal compliance.',
    ],
  },
  {
    id: 'legal-basis-and-consent',
    heading: 'Legal Basis and Consent',
    paragraphs: [
      'We process personal data on the basis of your consent, and for the legitimate uses permitted by the DPDP Act, including to provide the services you request, to comply with law and regulatory requirements, and to respond to emergencies or fraud. When we rely on your consent, you can withdraw it at any time as described in Section 11. Withdrawing consent does not affect processing that took place before withdrawal, and we may be required by law to retain certain records even after you withdraw.',
    ],
  },
  {
    id: 'who-we-share-personal-data-with',
    heading: 'Who We Share Personal Data With',
    paragraphs: [
      'We do not sell your personal data. We share it only as needed for the purposes in Section 4:',
    ],
    bullets: [
      {
        label: 'Within CBSG',
        text: 'Authorised CBSG administrators approve KYC, manage accounts, set commission rules, and handle corrections. Access is limited by role.',
      },
      {
        label: 'The Executive Manager or Team Lead who created your account',
        text: 'They can see your name, KYC status, and the date your account was created. Your mobile number is visible only to the user who created your account and to that user’s Team Lead. Team Leads have read-only visibility of the customers created by the Executive Managers assigned to them.',
      },
      {
        label: 'Service providers',
        text: 'We use providers for SMS delivery of OTPs, identity and KYC verification, payment processing, bank account verification and money movement, push notifications, and WhatsApp messaging for support. They receive only the data needed to perform their service and are bound to protect it and use it only on our instructions.',
      },
      {
        label: 'Authorities and advisers',
        text: 'We may disclose data to regulators, courts, law enforcement, auditors, and legal advisers where required by law or to protect our rights and the safety of others.',
      },
      {
        label: 'Business transfers',
        text: 'If CBSG undergoes a merger, acquisition, or restructuring, personal data may be transferred to the successor, which will be bound by this policy or an equivalent one.',
      },
    ],
    callout: {
      variant: 'mint',
      title: 'Zero Data Selling Commitment',
      text: 'CBSG Finance Limited does not sell personal data or share customer contact or KYC records with unauthorized third parties.',
    },
  },
  {
    id: 'data-security',
    heading: 'Data Security',
    paragraphs: [
      'We protect personal data with technical and organisational safeguards, including:',
    ],
    bullets: [
      {
        text: 'Encrypted transmission of all data between the apps and our servers, and encryption of stored personal data.',
      },
      {
        text: 'Role-based access so that each user sees only the data their role requires.',
      },
      {
        text: 'OTP-based sign-in with no stored passwords for Customers, Executive Managers, and Team Leads, one-minute OTP expiry, blocking after repeated wrong attempts, and automatic sign-out after inactivity.',
      },
      {
        text: 'Logging of sign-in, sign-out, customer creation, and administrative actions, so that access to data can be audited.',
      },
      {
        text: 'Restricted and monitored access to databases and sensitive records, regular backups, and tested recovery procedures.',
      },
    ],
    afterParagraphs: [
      'No system is completely secure. If a personal data breach occurs that affects you, we will notify you and the Data Protection Board of India as required by law.',
    ],
  },
  {
    id: 'data-retention',
    heading: 'Data Retention',
    paragraphs: [
      'We keep personal data only for as long as it is needed for the purposes in Section 4 or as the law requires. KYC records, transaction records, and related audit logs are kept for the period required by applicable law, including RBI KYC and anti-money-laundering requirements, even after your account becomes inactive or closed. When data is no longer needed or required to be kept, we delete it or anonymise it so that it can no longer identify you.',
    ],
  },
  {
    id: 'where-your-data-is-stored',
    heading: 'Where Your Data Is Stored',
    paragraphs: [
      'We store and process personal data on secure cloud infrastructure. Where any of our service providers process data outside India, we do so only to the extent permitted by the DPDP Act and applicable RBI directions, and we require the provider to protect the data to the same standard as this policy.',
    ],
  },
  {
    id: 'children',
    heading: 'Children',
    paragraphs: [
      'Our services are intended only for adults aged 18 and over. We do not knowingly create accounts for, or collect personal data from, anyone under 18. If you believe a person under 18 has been registered, please tell us through Support so that we can act.',
    ],
  },
  {
    id: 'your-rights-and-choices',
    heading: 'Your Rights and Choices',
    paragraphs: ['Under the DPDP Act you have the right to:'],
    bullets: [
      {
        text: 'Access a summary of the personal data we hold about you and the processing we carry out.',
      },
      {
        text: 'Correct and update inaccurate or incomplete personal data. Customer records created by a field user cannot be edited by that user, so corrections are handled by CBSG administrators on request.',
      },
      {
        text: 'Erase your personal data when it is no longer needed for the purpose it was collected, subject to the legal retention requirements in Section 8.',
      },
      {
        text: 'Withdraw consent where processing is based on consent.',
      },
      {
        text: 'Grievance redressal, as described in Section 12.',
      },
      {
        text: 'Nominate another person to exercise your rights in the event of your death or incapacity.',
      },
    ],
    afterParagraphs: [
      'To exercise these rights, contact us as described in Section 12. We may need to verify your identity before acting on a request, and we will respond within the time required by law.',
      'You can also manage push notifications in your device settings. Turning them off may mean you do not receive timely account and KYC updates.',
    ],
  },
  {
    id: 'support-and-grievance-redressal',
    heading: 'Support and Grievance Redressal',
    paragraphs: [
      'Support, including grievances, is provided through WhatsApp. Customers can reach us from the Support option in the CustomerApp. Executive Managers and Team Leads can raise privacy requests and corrections through CBSG administration.',
      'When you send a privacy request or grievance, please include your registered mobile number and a brief description of your request. We will acknowledge it, investigate it, and respond with the outcome within the period set by applicable law. If you are not satisfied with our response, you may complain to the Data Protection Board of India, and you may also approach the Reserve Bank of India’s complaint mechanisms for matters that concern our regulated financial services.',
    ],
  },
  {
    id: 'changes-to-this-policy',
    heading: 'Changes to This Policy',
    paragraphs: [
      'We may update this policy to reflect changes in our services, technology, or legal requirements. When we make a material change, we will notify you in the app before it takes effect. The effective date at the top of this document shows when the current version came into force. Continued use of the apps after an update means you accept the updated policy, and where the law requires fresh consent, we will ask for it.',
    ],
  },
  {
    id: 'contact',
    heading: 'Contact',
    paragraphs: [
      'CBSG Finance Limited',
      'For privacy questions, requests, and grievances, use Support in the CustomerApp (WhatsApp). Field users should contact CBSG administration.',
    ],
    callout: {
      variant: 'amber',
      title: 'CBSG Finance Limited — Privacy Support & Escalation',
      text: 'Customers: use Support in the CBSG CustomerApp (WhatsApp) and include your registered mobile number. Field users (Executive Managers & Team Leads): contact CBSG administration.',
    },
  },
];

export function PrivacyPolicyPage() {
  return (
    <LegalDocumentLayout
      activeDoc="privacy"
      title="CBSG Finance Limited – Privacy Policy"
      subtitle="Applies to the CBSG CustomerApp and the CBSG Field App (Executive Manager and Team Lead)"
      effectiveDate="30 November 2026"
      version="Version 1.0"
      summaryTitle="Privacy at a glance"
      summaryPoints={PRIVACY_HIGHLIGHTS}
      contactCard={{
        title: 'Support & Grievance Redressal',
        description:
          'Customers: reach us via Support in the CBSG CustomerApp (WhatsApp) with your registered mobile number.',
        note: 'Field users (Executive Managers & Team Leads): raise privacy requests and corrections through CBSG administration.',
      }}
      sections={PRIVACY_SECTIONS}
    />
  );
}

export default PrivacyPolicyPage;
