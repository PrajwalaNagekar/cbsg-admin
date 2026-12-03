import React, { useState } from 'react';
import { Download } from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import PageHeader from '../../../components/common/PageHeader';
import ReportCard from '../components/ReportCard';
import ReportPreviewModal from '../components/ReportPreviewModal';
import { reportsService } from '../services/reports.service';

export function ReportsPage() {
  const [reports] = useState(() => reportsService.getReports());
  const [selectedFormat, setSelectedFormat] = useState('PDF');
  const [activePreviewReport, setActivePreviewReport] = useState(null);

  const handleExportAll = () => {
    alert(`Exporting complete NBFC Audit Pack (6 Reports) in ${selectedFormat} format... Package generation started.`);
  };

  return (
    <DashboardLayout>
      <PageHeader
        crumbs={['Home', 'Reports', 'Reports & Analytics']}
        title="Reports & analytics"
        className="mb-5"
      />
      <div className="space-y-5 max-w-7xl mx-auto pb-16">
        {/* Format selector + export */}
        <div className="flex items-center justify-end gap-3">
          <div className="inline-flex p-1 bg-white border border-[#e8e2d5] rounded-xl text-xs shadow-2xs">
              {['PDF', 'Excel', 'CSV'].map((format) => (
                <button
                  key={format}
                  type="button"
                  onClick={() => setSelectedFormat(format)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    selectedFormat === format
                      ? 'bg-[#2c1b15] text-white font-semibold shadow-xs'
                      : 'text-[#61554d] hover:text-[#2c1b15]'
                  }`}
                >
                  {format}
                </button>
              ))}
            </div>

            {/* Export All Reports Button */}
            <button
              type="button"
              onClick={handleExportAll}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2c1b15] hover:bg-[#432b22] text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export all reports</span>
            </button>
        </div>

        {/* 6 Report Cards Grid: 2 rows x 3 columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {reports.map((report) => (
            <ReportCard
              key={report.id}
              report={report}
              onPreview={(rep) => setActivePreviewReport(rep)}
            />
          ))}
        </div>

        {/* Report Preview Modal */}
        <ReportPreviewModal
          report={activePreviewReport}
          isOpen={!!activePreviewReport}
          onClose={() => setActivePreviewReport(null)}
        />
      </div>
    </DashboardLayout>
  );
}

export default ReportsPage;

