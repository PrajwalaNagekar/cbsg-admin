import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Calendar,
  CheckCircle2,
  FileText,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { APP_CONFIG, ROUTES } from '../../../utils/constants';
import { cn } from '../../../utils/helpers';

/**
 * Shared public layout for CBSG Finance Limited legal & compliance documents.
 * Accessible without authentication; follows the warm cream, espresso, and gold palette.
 */
export function LegalDocumentLayout({
  activeDoc, // 'privacy' | 'terms' | 'delete-account'
  title,
  subtitle,
  effectiveDate,
  lastUpdated,
  version,
  summaryTitle,
  summaryPoints = [],
  contactCard,
  topContent = null,
  sections = [],
}) {
  const isPrivacy = activeDoc === 'privacy';
  const isTerms = activeDoc === 'terms';
  const isDeleteAccount = activeDoc === 'delete-account';

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f4ed] text-[#2c1b15] font-sans antialiased">
      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Document Hero Header */}
        {(title || subtitle || effectiveDate || version) && (
          <header className="mb-6 rounded-2xl bg-linear-to-br from-[#2c1b15] via-[#3a241c] to-[#4a2f24] text-white p-6 sm:p-7 shadow-sm border border-[#4f3429]">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#f3d49b]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{APP_CONFIG.APP_NAME} · Official Compliance Document</span>
              </div>

              {version && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[11px] font-mono font-semibold text-[#f8e6c2]">
                  <FileText className="w-3 h-3" />
                  <span>{version}</span>
                </span>
              )}
            </div>

            {title && (
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                {title}
              </h1>
            )}

            {subtitle && (
              <p className="mt-1.5 text-xs sm:text-sm text-[#e8ddd0] max-w-3xl leading-relaxed">
                {subtitle}
              </p>
            )}

            {(effectiveDate || lastUpdated) && (
              <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center gap-4 text-[11px] text-[#e4d5c3]">
                {effectiveDate && (
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#e5a93b]" />
                    <span>
                      Effective date:{' '}
                      <strong className="text-white font-semibold">{effectiveDate}</strong>
                    </span>
                  </span>
                )}
                {lastUpdated && lastUpdated !== effectiveDate && (
                  <span>
                    Last updated:{' '}
                    <strong className="text-white font-semibold">{lastUpdated}</strong>
                  </span>
                )}
              </div>
            )}
          </header>
        )}

        {/* 2-Column Layout: Sticky TOC + Document Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Table of Contents & Compliance Contact */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-6 print:hidden">
            {/* Table of Contents */}
            <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-2xs">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#8a7e75]">
                  Table of contents
                </h3>
                <span className="text-[11px] font-mono text-[#9e6212] bg-[#fef1db] px-2 py-0.5 rounded-full font-semibold">
                  {sections.length} sections
                </span>
              </div>

              <nav aria-label="Document sections" className="space-y-1">
                {sections.map((section, idx) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="group flex items-start gap-2.5 px-2.5 py-2 rounded-xl text-xs text-[#5a4e42] hover:text-[#2c1b15] hover:bg-[#f6f2e9] transition-colors"
                  >
                    <span className="font-mono text-[10.5px] font-bold text-[#9e6212] bg-[#fef1db] group-hover:bg-[#fbd398]/60 px-1.5 py-0.5 rounded-md shrink-0 mt-0.5">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-medium leading-snug">{section.heading}</span>
                  </a>
                ))}
              </nav>
            </div>

            {/* Key Highlights Card */}
            {summaryPoints.length > 0 && (
              <div className="rounded-2xl border border-[#fbd398]/80 bg-linear-to-br from-[#fffdf9] to-[#fef6e6] p-5 shadow-2xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#9e6212] mb-3">
                  {summaryTitle}
                </h3>
                <ul className="space-y-2.5">
                  {summaryPoints.map((point) => (
                    <li key={point} className="flex items-start gap-2 text-xs text-[#5a4e42] leading-relaxed">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0f7642] shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Registered Office / Compliance Card */}
            <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-2xs">
              <div className="flex items-center gap-2 text-xs font-bold text-[#2c1b15] mb-2">
                <Building2 className="w-4 h-4 text-[#c88a29]" />
                <span>{contactCard?.title || 'Grievance & Compliance Desk'}</span>
              </div>
              <p className="text-xs text-[#6f6355] leading-relaxed">
                {contactCard?.description ||
                  `${APP_CONFIG.APP_NAME} — ${APP_CONFIG.DEMO_STAFF_BRANCH}, Pune, Maharashtra, India.`}
              </p>
              {contactCard?.note ? (
                <div className="mt-3 pt-3 border-t border-[#f3efe6] text-xs text-[#5a4e42] leading-relaxed">
                  {contactCard.note}
                </div>
              ) : (
                <div className="mt-3 pt-3 border-t border-[#f3efe6] flex items-center gap-2 text-xs text-[#5a4e42]">
                  <Mail className="w-3.5 h-3.5 text-[#9e6212] shrink-0" />
                  <a
                    href="mailto:compliance@cbsg.online"
                    className="font-semibold text-[#9e6212] hover:underline"
                  >
                    compliance@cbsg.online
                  </a>
                </div>
              )}
            </div>
          </aside>

          {/* Right Column: Full Policy / Terms Content */}
          <div className="lg:col-span-8 space-y-5">
            {topContent}
            {sections.map((section, idx) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-6 bg-white rounded-2xl border border-[#e8e2d5] p-6 sm:p-7 shadow-2xs"
              >
                <div className="flex items-center gap-3 mb-3.5 pb-3 border-b border-[#f3efe6]">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-xl bg-[#fef1db] border border-[#fbd398] text-xs font-extrabold font-mono text-[#9e6212] shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h2 className="text-base sm:text-lg font-bold text-[#2c1b15] tracking-tight">
                    {section.heading}
                  </h2>
                </div>

                <div className="space-y-3 text-[13.5px] leading-relaxed text-[#4f4338]">
                  {section.paragraphs?.map((para, pIdx) => (
                    <p key={pIdx}>{para}</p>
                  ))}

                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="space-y-2 pt-1">
                      {section.bullets.map((item, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#c88a29] shrink-0 mt-2" />
                          <span>
                            {item.label && (
                              <strong className="font-semibold text-[#2c1b15]">
                                {item.label}:{' '}
                              </strong>
                            )}
                            {item.text}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {section.afterParagraphs?.map((para, aIdx) => (
                    <p key={`after-${aIdx}`}>{para}</p>
                  ))}

                  {section.subsections && section.subsections.length > 0 && (
                    <div className="space-y-4 pt-1">
                      {section.subsections.map((sub, sIdx) => (
                        <div key={sIdx} className="space-y-2.5">
                          <h3 className="text-sm font-bold text-[#2c1b15]">
                            {sub.heading}
                          </h3>
                          {sub.paragraphs?.map((para, spIdx) => (
                            <p key={spIdx}>{para}</p>
                          ))}
                          {sub.bullets && sub.bullets.length > 0 && (
                            <ul className="space-y-2 pt-0.5">
                              {sub.bullets.map((item, sbIdx) => (
                                <li key={sbIdx} className="flex items-start gap-2.5">
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#c88a29] shrink-0 mt-2" />
                                  <span>
                                    {item.label && (
                                      <strong className="font-semibold text-[#2c1b15]">
                                        {item.label}:{' '}
                                      </strong>
                                    )}
                                    {item.text}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                          {sub.table && (
                            <div className="overflow-x-auto rounded-xl border border-[#e8e2d5]">
                              <table className="w-full text-left text-xs border-collapse">
                                <thead>
                                  <tr className="bg-[#faf7f0] border-b border-[#e8e2d5] text-[11px] uppercase tracking-wider text-[#6f6355]">
                                    {sub.table.headers.map((header) => (
                                      <th key={header} className="py-2.5 px-3.5 font-bold">
                                        {header}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-[#f3efe6]">
                                  {sub.table.rows.map((row, rIdx) => (
                                    <tr key={rIdx} className="align-top hover:bg-[#fcfaf5]">
                                      {row.map((cell, cIdx) => (
                                        <td
                                          key={cIdx}
                                          className={cn(
                                            'py-2.5 px-3.5 leading-relaxed',
                                            cIdx === 0
                                              ? 'font-semibold text-[#2c1b15] whitespace-nowrap'
                                              : 'text-[#4f4338]'
                                          )}
                                        >
                                          {cell}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {section.callout && (
                    <div
                      className={cn(
                        'mt-3 rounded-xl px-4 py-3 text-xs leading-relaxed border',
                        section.callout.variant === 'mint'
                          ? 'bg-[#e7f7ed] border-[#bfe6cd] text-[#0f7642]'
                          : 'bg-[#fef1db]/70 border-[#fbd398] text-[#7c4704]'
                      )}
                    >
                      {section.callout.title && (
                        <p className="font-bold mb-0.5">{section.callout.title}</p>
                      )}
                      <p>{section.callout.text}</p>
                    </div>
                  )}
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>

      {/* Public Footer */}
      <footer className="mt-10 bg-white border-t border-[#e8e2d5] px-4 sm:px-6 py-5 text-xs text-[#6f6355]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
            <span className="font-semibold text-[#2c1b15]">
              © 2026 {APP_CONFIG.APP_NAME}
            </span>
            <span className="hidden sm:inline text-[#d8cdb9]">|</span>
            <span>RBI Registered NBFC · ISO 27001 Certified</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to={ROUTES.PRIVACY_POLICY}
              className={cn(
                'hover:text-[#9e6212] transition-colors',
                isPrivacy && 'font-bold text-[#9e6212]'
              )}
            >
              Privacy Policy
            </Link>
            <span className="text-[#d8cdb9]">·</span>
            <Link
              to={ROUTES.TERMS_AND_CONDITIONS}
              className={cn(
                'hover:text-[#9e6212] transition-colors',
                isTerms && 'font-bold text-[#9e6212]'
              )}
            >
              Terms &amp; Conditions
            </Link>
            <span className="text-[#d8cdb9]">·</span>
            <Link
              to={ROUTES.DELETE_ACCOUNT}
              className={cn(
                'hover:text-[#9e6212] transition-colors',
                isDeleteAccount && 'font-bold text-[#9e6212]'
              )}
            >
              Delete Account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LegalDocumentLayout;
