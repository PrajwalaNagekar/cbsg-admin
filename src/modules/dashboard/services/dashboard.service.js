import { api } from '../../../services/api';
import { APP_CONFIG } from '../../../utils/constants';
import { formatCurrency, formatNumber } from '../../../utils/helpers';

const formatCompactINR = (value) => {
  const amount = Number(value || 0);
  if (amount >= 10_000_000) {
    return `₹${(amount / 10_000_000).toFixed(2)} Cr`;
  }
  if (amount >= 100_000) {
    return `₹${(amount / 100_000).toFixed(2)} L`;
  }
  return formatCurrency(amount);
};

const formatIstDateTime = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  const datePart = date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'Asia/Kolkata',
  });
  const timePart = date
    .toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata',
    })
    .toLowerCase();

  return `${datePart} ${timePart}`;
};

export const EMPTY_DASHBOARD_DATA = {
  hero: {
    title: 'Explore your',
    titleEmphasis: 'performance',
    tag: 'Analytics · Portfolio overview',
    organization: APP_CONFIG.APP_NAME,
    depositBookLabel: 'Deposit book',
    depositBookValue: '₹0',
    depositBookExact: '₹0',
    rawDepositBook: 0,
  },
  portfolioPerformance: [
    {
      id: 'active-customers',
      indicator: 'Active customers',
      value: '0',
      status: 'None',
      statusVariant: 'warning',
    },
    {
      id: 'savings-plans',
      indicator: 'Savings plans',
      value: '0',
      status: 'None',
      statusVariant: 'warning',
    },
    {
      id: 'incentives-payable',
      indicator: 'Incentives payable',
      value: '₹0',
      status: 'Settled',
      statusVariant: 'success',
    },
    {
      id: 'pending-kyc',
      indicator: 'Pending KYC',
      value: '0',
      status: 'Clear',
      statusVariant: 'success',
    },
  ],
  goalProgress: {
    percentage: 0,
    label: 'collection efficiency',
    missedWeeks: 0,
    scheduledInstalments: 0,
  },
  operationsOverview: {
    pendingKyc: 0,
    approvals: 0,
    pendingKycList: [],
    pendingApprovalsList: [],
  },
  collectionTrends: {
    todayAmount: '₹0',
    rawTodayAmount: 0,
    todayCount: 0,
    todayLabel: 'Daily deposit collections',
    isTodayActive: true,
    dates: [],
  },
  liveTransactions: [],
  topExecutives: [],
};

const mapDashboardResponse = (payload = {}) => {
  const depositBook = Number(payload.depositBook || 0);
  const portfolio = payload.portfolio || {};
  const goalProgress = payload.goalProgress || {};
  const ops = payload.operationsOverview || {};
  const trends = payload.collectionTrends || {};

  const activeCustomers = Number(portfolio.activeCustomers || 0);
  const savingsPlans = Number(portfolio.savingsPlans || 0);
  const incentivesPayable = Number(portfolio.incentivesPayable || 0);
  const pendingKyc = Number(portfolio.pendingKyc || 0);

  return {
    hero: {
      title: 'Explore your',
      titleEmphasis: 'performance',
      tag: 'Analytics · Portfolio overview',
      organization: APP_CONFIG.APP_NAME,
      depositBookLabel: 'Deposit book',
      depositBookValue: formatCompactINR(depositBook),
      depositBookExact: formatCurrency(depositBook),
      rawDepositBook: depositBook,
    },

    portfolioPerformance: [
      {
        id: 'active-customers',
        indicator: 'Active customers',
        value: formatNumber(activeCustomers),
        status: activeCustomers > 0 ? 'Active' : 'None',
        statusVariant: activeCustomers > 0 ? 'success' : 'warning',
      },
      {
        id: 'savings-plans',
        indicator: 'Savings plans',
        value: formatNumber(savingsPlans),
        status: savingsPlans > 0 ? 'Active' : 'None',
        statusVariant: savingsPlans > 0 ? 'success' : 'warning',
      },
      {
        id: 'incentives-payable',
        indicator: 'Incentives payable',
        value: formatCurrency(incentivesPayable),
        status: incentivesPayable > 0 ? 'Payable' : 'Settled',
        statusVariant: incentivesPayable > 0 ? 'warning' : 'success',
      },
      {
        id: 'pending-kyc',
        indicator: 'Pending KYC',
        value: formatNumber(pendingKyc),
        status: pendingKyc > 0 ? 'Pending' : 'Clear',
        statusVariant: pendingKyc > 0 ? 'warning' : 'success',
      },
    ],

    goalProgress: {
      percentage: Number(goalProgress.percentage || 0),
      label: goalProgress.label || 'collection efficiency',
      missedWeeks: Number(goalProgress.missedWeeks || 0),
      scheduledInstalments: Number(goalProgress.scheduledInstalments || 0),
    },

    operationsOverview: {
      pendingKyc: Number(ops.pendingKyc ?? pendingKyc),
      approvals: Number(ops.approvals || 0),
      pendingKycList: (ops.pendingKycList || []).map((item) => ({
        id: item.id,
        customerId: item.customerId,
        name: item.name || 'Unknown Customer',
        phone: item.phone || '—',
        status: item.status || 'PENDING',
        submittedAt: formatIstDateTime(item.submittedAt),
      })),
      pendingApprovalsList: (ops.pendingApprovalsList || []).map((item) => ({
        id: item.id,
        agentId: item.agentId,
        agentName: item.agentName || 'Unknown Agent',
        employeeId: item.employeeId || null,
        branch: item.branch || null,
        amount: formatCurrency(item.amount),
        rawAmount: Number(item.amount || 0),
        bankName: item.bankName || '—',
        submittedDate: formatIstDateTime(item.submittedDate),
        status: item.status || 'pending',
      })),
    },

    collectionTrends: {
      todayAmount: formatCurrency(trends.todayAmount || 0),
      rawTodayAmount: Number(trends.todayAmount || 0),
      todayCount: Number(trends.todayCount || 0),
      todayLabel: trends.todayLabel || 'Daily deposit collections',
      isTodayActive: trends.isTodayActive ?? true,
      dates: (trends.dates || []).map((entry) => ({
        date: entry.date,
        isoDate: entry.isoDate,
        amount: Number(entry.amount ?? (entry.value || 0) * 1000),
        value: Number(entry.value || 0),
        count: Number(entry.count || 0),
      })),
    },

    liveTransactions: (payload.liveTransactions || []).map((tx) => ({
      id: tx.id,
      transactionId: tx.transactionId,
      customerId: tx.customerId,
      time: formatIstDateTime(tx.createdAt),
      customer: tx.customer || 'Unknown Customer',
      type: tx.type || 'Deposit',
      rawType: tx.rawType || 'SAVING',
      by: tx.by || 'App',
      amount: formatCurrency(tx.amount),
      rawAmount: Number(tx.amount || 0),
      status: tx.status || 'Success',
      rawStatus: tx.rawStatus || 'COMPLETED',
    })),

    topExecutives: (payload.topExecutives || []).map((exec) => ({
      id: exec.id,
      employeeId: exec.employeeId,
      name: exec.name || 'Executive',
      role: exec.role || 'Executive Manager',
      branch: exec.branch,
      city: exec.city,
      avatar: exec.avatar || null,
      customers: Number(exec.customers || 0),
      totalSaving: formatCurrency(exec.totalSaving || 0),
      rawTotalSaving: Number(exec.totalSaving || 0),
      collectedToday: formatCurrency(exec.collectedToday || 0),
      rawCollectedToday: Number(exec.collectedToday || 0),
      trend: exec.trend || 'up',
      trendPoints: Array.isArray(exec.trendPoints) ? exec.trendPoints : [],
    })),
  };
};

export const dashboardService = {
  async getDashboardSummary() {
    const { data } = await api.get('/admin/dashboard');
    return mapDashboardResponse(data?.data || {});
  },

  async getCollectionTrends({
    range = '14d',
    startDate,
    endDate,
    branchId = 'all',
    paymentType = 'all',
  } = {}) {
    const params = { range };
    if (range === 'custom' && startDate && endDate) {
      params.startDate = startDate;
      params.endDate = endDate;
    }
    if (branchId && branchId !== 'all') params.branchId = branchId;
    if (paymentType && paymentType !== 'all') params.paymentType = paymentType;

    const { data } = await api.get('/admin/collection-trends', { params });
    const payload = data?.data || {};
    const summary = payload.summary || {};

    return {
      range: payload.range || range,
      startDate: payload.startDate || '',
      endDate: payload.endDate || '',
      totalDays: Number(payload.totalDays || 0),
      summary: {
        totalAmount: formatCurrency(summary.totalAmount || 0),
        rawTotalAmount: Number(summary.totalAmount || 0),
        totalDeposits: Number(summary.totalDeposits || 0),
        dailyAverage: formatCurrency(Math.round(summary.dailyAverage || 0)),
        rawDailyAverage: Number(summary.dailyAverage || 0),
        todayAmount: formatCurrency(summary.todayAmount || 0),
        rawTodayAmount: Number(summary.todayAmount || 0),
        todayCount: Number(summary.todayCount || 0),
        peakDay: summary.peakDay
          ? {
              ...summary.peakDay,
              formattedAmount: formatCurrency(summary.peakDay.amount || 0),
            }
          : null,
        growthPct: summary.growthPct ?? null,
      },
      series: Array.isArray(payload.series)
        ? payload.series.map((entry) => ({
            ...entry,
            amount: Number(entry.amount || 0),
            value: Number(entry.value || 0),
            count: Number(entry.count || 0),
          }))
        : [],
      byPaymentType: Array.isArray(payload.byPaymentType) ? payload.byPaymentType : [],
      byBranch: Array.isArray(payload.byBranch) ? payload.byBranch : [],
      branches: Array.isArray(payload.branches) ? payload.branches : [],
      recentDeposits: Array.isArray(payload.recentDeposits)
        ? payload.recentDeposits.map((tx) => ({
            ...tx,
            time: formatIstDateTime(tx.createdAt),
            formattedAmount: formatCurrency(tx.amount || 0),
          }))
        : [],
    };
  },
};

export default dashboardService;
