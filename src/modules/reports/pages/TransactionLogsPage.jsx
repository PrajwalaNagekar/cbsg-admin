import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, Upload, X } from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import PageHeader from '../../../components/common/PageHeader';
import DataTable from '../../../components/common/DataTable';
import CustomSelect from '../../../components/common/CustomSelect';
import TransactionDetailModal from '../components/TransactionDetailModal';
import { transactionsService } from '../services/transactions.service';

const PAGE_SIZE = 10;

export function TransactionLogsPage() {
  const [transactions] = useState(() => transactionsService.getTransactions());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [selectedTx, setSelectedTx] = useState(null);

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((tx) => {
      const matchesSearch =
        !q ||
        tx.reference.toLowerCase().includes(q) ||
        tx.customer.toLowerCase().includes(q) ||
        tx.channel.toLowerCase().includes(q) ||
        tx.date.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || tx.status === statusFilter;
      const matchesType = typeFilter === 'All' || tx.type === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [transactions, searchQuery, statusFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const paginatedTransactions = filteredTransactions.slice(startIndex, startIndex + PAGE_SIZE);
  const rangeStart = filteredTransactions.length === 0 ? 0 : startIndex + 1;
  const rangeEnd = Math.min(startIndex + PAGE_SIZE, filteredTransactions.length);

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setPage(1);
  };

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handleTypeChange = (value) => {
    setTypeFilter(value);
    setPage(1);
  };

  const handleExportCSV = () => {
    const headers = ['Date,Reference,Customer,Type,Mode,Channel,Amount,Status,UTR'];
    const rows = filteredTransactions.map(
      (tx) =>
        `"${tx.date}","${tx.reference}","${tx.customer}","${tx.type}","${tx.mode}","${tx.channel}","${tx.amount}","${tx.status}","${tx.utr}"`
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `cbsg_transaction_logs_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const columns = [
    {
      key: 'date',
      header: 'Date',
      cellClassName: 'text-[#443831] font-normal whitespace-nowrap',
    },
    {
      key: 'reference',
      header: 'Reference',
      cellClassName:
        'font-medium text-[#2c1b15] font-mono whitespace-nowrap group-hover:text-[#9e6212] transition-colors',
    },
    {
      key: 'customer',
      header: 'Customer',
      cellClassName: 'font-normal text-[#2c1b15] whitespace-nowrap',
    },
    {
      key: 'type',
      header: 'Type',
      cellClassName: 'text-[#73665c] font-normal whitespace-nowrap',
    },
    {
      key: 'mode',
      header: 'Mode',
      cellClassName: 'text-[#443831] font-normal whitespace-nowrap',
    },
    {
      key: 'channel',
      header: 'Channel',
      cellClassName: 'text-[#73665c] font-normal whitespace-nowrap',
    },
    {
      key: 'amount',
      header: 'Amount',
      cellClassName: 'font-semibold text-[#2c1b15] whitespace-nowrap',
    },
    {
      key: 'status',
      header: 'Status',
      align: 'center',
      cellClassName: 'text-center whitespace-nowrap',
      render: (tx) => (
        <span
          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
            tx.status === 'Success'
              ? 'bg-[#e7f7ed] text-[#0d7a3e] border border-[#c3eed4]'
              : 'bg-[#fef4e6] text-[#b86200] border border-[#fde4c4]'
          }`}
        >
          {tx.status}
        </span>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <PageHeader
        crumbs={['Home', 'Reports', 'Transaction Logs']}
        title="Transaction logs"
        subtitle={`${filteredTransactions.length} of ${transactions.length} transactions`}
        actions={
          <>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-white/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search reference or customer"
                aria-label="Search reference or customer"
                className="w-full bg-white/10 text-white placeholder:text-white/50 text-xs rounded-full border border-white/20 pl-9 pr-8 py-2 outline-none backdrop-blur-sm focus:border-white/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <CustomSelect
              variant="header"
              value={statusFilter}
              onChange={handleStatusChange}
              ariaLabel="Filter by status"
              options={[
                { value: 'All', label: 'All status' },
                { value: 'Success', label: 'Success' },
                { value: 'Pending', label: 'Pending' },
                { value: 'Failed', label: 'Failed' },
              ]}
              className="min-w-[132px]"
            />

            <CustomSelect
              variant="header"
              value={typeFilter}
              onChange={handleTypeChange}
              ariaLabel="Filter by type"
              options={[
                { value: 'All', label: 'All types' },
                { value: 'Deposit', label: 'Deposit' },
                { value: 'Settlement', label: 'Settlement' },
                { value: 'Withdrawal', label: 'Withdrawal' },
              ]}
              align="right"
              className="min-w-[132px]"
            />

            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#c88a29] hover:bg-[#d99a3d] text-[#2c1b15] text-xs font-bold transition-colors shadow-sm cursor-pointer select-none"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Export</span>
            </button>
          </>
        }
        className="mb-5"
      />
      <div className="space-y-4 max-w-7xl mx-auto pb-16">
        {/* Table */}
        <DataTable
          columns={columns}
          data={paginatedTransactions}
          emptyMessage="No transaction records found matching current query."
          onRowClick={setSelectedTx}
          rowClassName="group"
        />

        {/* Pagination */}
        {filteredTransactions.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-[#e8d9bd] bg-[#faf0da] px-4 py-3 shadow-[0_1px_2px_rgba(44,27,21,0.05)]">
            <p className="text-[11px] font-medium text-[#8a6d3b]">
              Showing{' '}
              <span className="font-bold text-[#2c1b15]">
                {rangeStart}–{rangeEnd}
              </span>{' '}
              of <span className="font-bold text-[#2c1b15]">{filteredTransactions.length}</span>{' '}
              transactions
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
                aria-label="Previous page"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e0cba4] bg-white/70 text-[#5e4a2a] transition-colors hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((n) => n === 1 || n === totalPages || Math.abs(n - safePage) <= 1)
                .reduce((acc, n, idx, arr) => {
                  if (idx > 0 && n - arr[idx - 1] > 1) acc.push('…');
                  acc.push(n);
                  return acc;
                }, [])
                .map((item, idx) =>
                  item === '…' ? (
                    <span
                      key={`ellipsis-${idx}`}
                      className="px-1 text-[11px] font-semibold text-[#8a6d3b]"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setPage(item)}
                      aria-label={`Page ${item}`}
                      aria-current={item === safePage ? 'page' : undefined}
                      className={`h-8 min-w-8 px-2 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                        item === safePage
                          ? 'bg-[#2c1b15] text-white shadow-xs'
                          : 'border border-[#e0cba4] bg-white/70 text-[#5e4a2a] hover:bg-white'
                      }`}
                    >
                      {item}
                    </button>
                  )
                )}

              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
                aria-label="Next page"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#e0cba4] bg-white/70 text-[#5e4a2a] transition-colors hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Transaction Detail Modal */}
        <TransactionDetailModal
          tx={selectedTx}
          isOpen={!!selectedTx}
          onClose={() => setSelectedTx(null)}
        />
      </div>
    </DashboardLayout>
  );
}

export default TransactionLogsPage;

