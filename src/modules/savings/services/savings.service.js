import { api } from '../../../services/api';

/**
 * Savings Schemes & Deposit Accounts Dataset & Service
 * Matches CBSG Finance Limited Savings Modules
 */

export const initialSchemeConfig = {
  name: 'Monthly Income Plan',
  planType: 'MIP',
  minInvestment: 100,
  payout: 'Monthly',
  monthlyInterest: 1.0,
  monthlyInterestDate: '1st of every month',
  preClosureRule: '180 days: cap reached plus six months. Medical emergency subject to admin approval. No penalty.',
  rules: [
    {
      id: 'rule-1',
      name: 'hjhj',
      description: 'mnn',
    },
    {
      id: 'rule-2',
      name: 'kjk',
      description: 'jkjk',
    },
  ],
};

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const calculateTimeProgress = (startDate, endDate, now = new Date()) => {
  if (!startDate || !endDate) {
    return { percent: 0, elapsedDays: 0, totalDays: 0, remainingDays: 0 };
  }

  const startMs = new Date(startDate).setHours(0, 0, 0, 0);
  const endMs = new Date(endDate).setHours(0, 0, 0, 0);
  const todayMs = new Date(now).setHours(0, 0, 0, 0);

  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
    return { percent: 0, elapsedDays: 0, totalDays: 0, remainingDays: 0 };
  }

  const totalDays = Math.max(1, Math.round((endMs - startMs) / MS_PER_DAY));
  const rawElapsed = Math.round((todayMs - startMs) / MS_PER_DAY);
  const elapsedDays = Math.min(totalDays, Math.max(0, rawElapsed));
  const remainingDays = Math.max(0, totalDays - elapsedDays);

  const rawPct = ((todayMs - startMs) / (endMs - startMs)) * 100;
  const clampedPct = Math.min(100, Math.max(0, rawPct));
  const percent = Math.round(clampedPct * 10) / 10;

  return { percent, elapsedDays, totalDays, remainingDays };
};

export const mockDepositAccounts = [
  {
    id: 'dep-1',
    account: 'A1001',
    customer: 'dodmdd',
    plan: 'Monthly Income Plan',
    startDate: '2026-06-10',
    endDate: '2027-06-10',
    balance: '₹11,200',
    balanceNumeric: 11200,
    maturity: '10 Jun 2027',
    status: 'Active',
  },
  {
    id: 'dep-2',
    account: 'A1002',
    customer: 'dodmdd',
    plan: 'Monthly Income Plan',
    startDate: '2026-09-09',
    endDate: '2027-09-09',
    balance: '₹1,00,000',
    balanceNumeric: 100000,
    maturity: '9 Sept 2027',
    status: 'Active',
  },
  {
    id: 'dep-3',
    account: 'A1003',
    customer: 'Amit Patel',
    plan: 'Monthly Income Plan',
    startDate: '2026-02-10',
    endDate: '2028-02-10',
    balance: '₹38,000',
    balanceNumeric: 38000,
    maturity: '10 Feb 2028',
    status: 'Active',
  },
  {
    id: 'dep-4',
    account: 'A1004',
    customer: 'Sunita Deshmukh',
    plan: 'Monthly Income Plan',
    startDate: '2025-12-10',
    endDate: '2026-12-10',
    balance: '₹24,500',
    balanceNumeric: 24500,
    maturity: '10 Dec 2026',
    status: 'Nearing maturity',
  },
  {
    id: 'dep-5',
    account: 'A1005',
    customer: 'Rohan Kulkarni',
    plan: 'Monthly Income Plan',
    startDate: '2026-04-22',
    endDate: '2027-04-22',
    balance: '₹4,400',
    balanceNumeric: 4400,
    maturity: '22 Apr 2027',
    status: 'Active',
  },
  {
    id: 'dep-6',
    account: 'A1006',
    customer: 'Neha Gupta',
    plan: 'Monthly Income Plan',
    startDate: '2026-08-05',
    endDate: '2027-08-05',
    balance: '₹7,000',
    balanceNumeric: 7000,
    maturity: '5 Aug 2027',
    status: 'Active',
  },
  {
    id: 'dep-7',
    account: 'A1007',
    customer: 'Lakshmi Reddy',
    plan: 'Monthly Income Plan',
    startDate: '2026-07-01',
    endDate: '2027-07-01',
    balance: '₹3,800',
    balanceNumeric: 3800,
    maturity: '1 Jul 2027',
    status: 'Active',
  },
  {
    id: 'dep-8',
    account: 'A1008',
    customer: 'Deepak Yadav',
    plan: 'Monthly Income Plan',
    startDate: '2026-10-07',
    endDate: '2027-10-07',
    balance: '₹50,000',
    balanceNumeric: 50000,
    maturity: '7 Oct 2027',
    status: 'Active',
  },
  {
    id: 'dep-9',
    account: 'A1009',
    customer: 'Anjali Menon',
    plan: 'Monthly Income Plan',
    startDate: '2025-12-17',
    endDate: '2026-12-17',
    balance: '₹5,00,000',
    balanceNumeric: 500000,
    maturity: '17 Dec 2026',
    status: 'Nearing maturity',
  },
  {
    id: 'dep-10',
    account: 'A1010',
    customer: 'Suresh Pillai',
    plan: 'Monthly Income Plan',
    startDate: '2026-07-13',
    endDate: '2028-07-13',
    balance: '₹16,000',
    balanceNumeric: 16000,
    maturity: '13 Jul 2028',
    status: 'Active',
  },
  {
    id: 'dep-11',
    account: 'A1011',
    customer: 'Manoj Tiwari',
    plan: 'Monthly Income Plan',
    startDate: '2026-09-23',
    endDate: '2027-09-23',
    balance: '₹3,500',
    balanceNumeric: 3500,
    maturity: '23 Sept 2027',
    status: 'Active',
  },
  {
    id: 'dep-12',
    account: 'A2013',
    customer: 'Ramesh Gowda',
    plan: 'Monthly Income Plan',
    startDate: '2026-08-17',
    endDate: '2029-08-17',
    balance: '₹6,000',
    balanceNumeric: 6000,
    maturity: '17 Aug 2029',
    status: 'Active',
  },
  {
    id: 'dep-13',
    account: 'A2014',
    customer: 'Lakshmi Hegde',
    plan: 'Monthly Income Plan',
    startDate: '2026-08-27',
    endDate: '2029-08-27',
    balance: '₹4,500',
    balanceNumeric: 4500,
    maturity: '27 Aug 2029',
    status: 'Active',
  },
  {
    id: 'dep-14',
    account: 'A2015',
    customer: 'Prakash Shetty',
    plan: 'Monthly Income Plan',
    startDate: '2026-09-06',
    endDate: '2029-09-06',
    balance: '₹3,000',
    balanceNumeric: 3000,
    maturity: '6 Sept 2029',
    status: 'Active',
  },
];

export const publishedSchemes = [
  {
    id: 'sch-1',
    name: 'Monthly Income Plan',
    code: 'MIP',
    minInvestment: 100,
    monthlyInterest: '1.0%',
    payout: 'Monthly',
    status: 'Live',
    accountsCount: 14,
  },
  {
    id: 'sch-2',
    name: 'Growth Fixed Deposit',
    code: 'GFD',
    minInvestment: 10000,
    monthlyInterest: '1.15%',
    payout: 'At Maturity',
    status: 'Live',
    accountsCount: 8,
  },
  {
    id: 'sch-3',
    name: 'Senior Citizen Samriddhi',
    code: 'SCS',
    minInvestment: 5000,
    monthlyInterest: '1.25%',
    payout: 'Quarterly',
    status: 'Live',
    accountsCount: 6,
  },
];

export const savingsService = {
  getDepositAccounts() {
    return mockDepositAccounts.map((acc) => ({
      ...acc,
      ...calculateTimeProgress(acc.startDate, acc.endDate),
      progress: calculateTimeProgress(acc.startDate, acc.endDate).percent,
    }));
  },

  getPublishedSchemes() {
    return publishedSchemes;
  },

  // ---------- Real plan API (/admin/plans) ----------

  async getPlans() {
    const { data } = await api.get('/admin/plans');
    return data?.data || [];
  },

  async createPlan(payload) {
    const { data } = await api.post('/admin/plans', payload);
    return data?.data;
  },

  async updatePlan(id, payload) {
    const { data } = await api.patch(`/admin/plans/${id}`, payload);
    return data?.data;
  },

  async getPlanHistory(id) {
    const { data } = await api.get(`/admin/plans/${id}/history`);
    return data?.data || [];
  },
};

export default savingsService;

