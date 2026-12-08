import React, { useState, useMemo } from 'react';
import {
  Download,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import PageHeader from '../../../components/common/PageHeader';
import DataTable from '../../../components/common/DataTable';
import CustomSelect from '../../../components/common/CustomSelect';
import {
  daybookSummary,
  customerSavingsPassbook,
} from '../services/daybook.service';

export function DaybookPage() {
  const [summary, setSummary] = useState(null);
  const [entries, setEntries] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState('All customers');
  const [selectedMode, setSelectedMode] = useState('All modes');

  const [toastMessage, setToastMessage] = useState('');

  // Extract distinct customers for dropdown
  const customerOptions = useMemo(() => {
    const names = Array.from(new Set(passbook.map((p) => p.customer)));
    return ['All customers', ...names];
  }, [passbook]);

  // Filter passbook rows
  const filteredPassbook = useMemo(() => {
    return passbook.filter((item) => {
      const matchCust =
        selectedCustomer === 'All customers' || item.customer === selectedCustomer;
      const matchMode =
        selectedMode === 'All modes' || item.mode.toLowerCase() === selectedMode.toLowerCase();
      return matchCust && matchMode;
    });
  }, [passbook, selectedCustomer, selectedMode]);

  const passbookColumns = [
    {
      key: 'date',
      header: 'DATE',
      headerClassName: 'pl-5 pr-3',
      cellClassName: 'py-3 pl-5 pr-3 text-[#7a6e67] whitespace-nowrap',
    },
    {
      key: 'receipt',
      header: 'RECEIPT',
      cellClassName: 'py-3 px-3 font-mono text-[#5e5148] text-[11px] whitespace-nowrap',
    },
    {
      key: 'customer',
      header: 'CUSTOMER',
      cellClassName: 'py-3 px-3 font-medium text-[#2c1b15] whitespace-nowrap',
    },
    {
      key: 'account',
      header: 'ACCOUNT',
      cellClassName: 'py-3 px-3 font-mono text-[#2c1b15] whitespace-nowrap',
    },
    {
      key: 'mode',
      header: 'MODE',
      cellClassName: 'py-3 px-3 text-[#5e5148] whitespace-nowrap',
    },
    {
      key: 'savings',
      header: 'CUSTOMER SAVINGS',
      cellClassName: 'py-3 px-3 font-bold text-[#2c1b15] font-mono whitespace-nowrap',
    },
    {
      key: 'status',
      header: 'STATUS',
      headerClassName: 'pr-5 pl-3 text-right',
      cellClassName: 'py-3 pr-5 pl-3 text-right whitespace-nowrap',
      align: 'right',
      render: (item) => (
        <span
          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
            STATUS_BADGE[item.status] || 'bg-stone-100 text-stone-600'
          }`}
        >
          {item.status}
        </span>
      ),
    },
  ];

  // Export CSV handler
  const handleExport = () => {
    const headers = ['Date', 'Receipt', 'Customer', 'Account', 'Mode', 'Savings', 'Status'];
    const rows = entries.map((r) => [
      r.date,
      r.receipt,
      r.customer,
      r.account,
      r.mode,
      r.savings,
      r.status,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `CBSG_Savings_Daybook_${selectedDate || new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setToastMessage('Daybook records exported to CSV.');
    setTimeout(() => setToastMessage(''), 4000);
  };

  const totalPages = Math.max(1, pagination.totalPages || 1);
  const safePage = Math.min(page, totalPages);
  const rangeStart = pagination.total === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, pagination.total);

  return (
    <DashboardLayout>
      <PageHeader
        crumbs={['Home', 'Collections', 'Daybook']}
        title="Customer savings day book"
        subtitle={formatDisplayDate(summary?.date) || 'Today'}
        onRefresh={() => fetchDaybook()}
        actions={
          <>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              aria-label="Select day"
              className="bg-white/10 text-white text-xs rounded-full border border-white/20 px-3.5 py-2 outline-none backdrop-blur-sm focus:border-white/40 [color-scheme:dark]"
            />
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#c88a29] hover:bg-[#d99a3d] text-[#2c1b15] text-xs font-bold transition-colors shadow-sm cursor-pointer select-none"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>
          </>
        }
        className="mb-5"
      />
      {/* Page content */}

      {/* Global Toast */}
      {toastMessage && (
        <div className="mb-4 py-2.5 px-4 bg-[#e7f7ed] border border-emerald-200 text-emerald-900 rounded-xl text-xs font-semibold flex items-center justify-between shadow-xs animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage('')}
            className="text-emerald-800 hover:text-emerald-950 ml-2"
          >
            ✕
          </button>
        </div>
      )}

      {/* 3. Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Card 1: Day's Customer Savings (Amber Card) */}
        <div className="relative overflow-hidden rounded-2xl p-5 bg-gradient-to-r from-[#d9aa5b] to-[#cca053] text-[#2c1b15] shadow-xs select-none flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#2c1b15]/80">
              DAY'S CUSTOMER SAVINGS
            </span>
            <div className="w-6 h-6 rounded-lg bg-black/10 flex items-center justify-center">
              <BookOpen className="w-3.5 h-3.5 text-[#2c1b15]" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#2c1b15]">
              {summary?.todaySavings ?? '₹0'}
            </span>
          </div>
        </div>

        {/* Card 2: Bank */}
        <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-2xs flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#7a6e67]">
            BANK
          </span>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#2c1b15]">
              {summary?.bank ?? '₹0'}
            </span>
          </div>
        </div>

        {/* Card 3: UPI */}
        <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-2xs flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#7a6e67]">
            UPI
          </span>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#2c1b15]">
              {summary?.upi ?? '₹0'}
            </span>
          </div>
        </div>

        {/* Card 4: Entries */}
        <div className="bg-white rounded-2xl border border-[#e8e2d5] p-5 shadow-2xs flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#7a6e67]">
            ENTRIES
          </span>
          <div className="mt-3">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#2c1b15]">
              {summary?.entries ?? 0}
            </span>
          </div>
        </div>
      </div>

      {error && !loading && (
        <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
          {error}
          <button type="button" className="ml-2 underline cursor-pointer" onClick={() => fetchDaybook()}>
            Retry
          </button>
        </div>
      )}

      {/* 4. Filter Dropdowns */}
      <div className="mb-4 flex items-center gap-3">
        <CustomSelect
          variant="compact"
          value={selectedCustomer}
          onChange={setSelectedCustomer}
          ariaLabel="Filter by customer"
          options={customerOptions}
          className="py-2 min-w-[144px]"
        />

        <CustomSelect
          variant="compact"
          value={selectedMode}
          onChange={setSelectedMode}
          ariaLabel="Filter by payment mode"
          options={MODE_OPTIONS}
          className="py-2 min-w-[136px]"
        />
      </div>

      {/* 5. Customer Savings Passbook Section */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-[#2c1b15]">
          Customer savings passbook
        </h3>

        <DataTable
          columns={passbookColumns}
          data={filteredPassbook}
          emptyMessage="No passbook records match your filter criteria."
          staggerRows
        />
      </div>
    </DashboardLayout>
  );
}

export default DaybookPage;
