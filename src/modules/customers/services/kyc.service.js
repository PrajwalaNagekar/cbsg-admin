import { api } from '../../../services/api';

export const KYC_UPDATED_EVENT = 'cbsg:kyc-updated';

const emitKycUpdated = (pendingCount) => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(KYC_UPDATED_EVENT, {
      detail: { pendingCount },
    })
  );
};

/**
 * KYC Approval Queue Service & Dataset
 * Matches official CBSG Finance Limited KYC Queue Console
 */

export const mockKycQueueData = [
  {
    id: 'kyc-1',
    customer: 'dodmdd',
    name: 'Priya Verma (dodmdd)',
    phone: '98765 43210',
    branch: 'Pune - FC Road',
    kycStatus: 'Pending',
    reviewReason: '—',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80',
    panNumber: 'ABCDE1234E',
    aadhaarNumber: 'XXXX-XXXX-4892',
    bankAccount: 'HDFC Bank ·· 2002',
    submittedDate: '19 Nov 2026',
    submissionType: 'Mobile App Upload',
  },
  {
    id: 'kyc-2',
    customer: 'Amit Patel',
    name: 'Amit Patel',
    phone: '9013580237',
    branch: 'Pune - FC Road',
    kycStatus: 'Approved',
    reviewReason: '—',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&q=80',
    panNumber: 'BRRPA8921K',
    aadhaarNumber: 'XXXX-XXXX-9912',
    bankAccount: 'ICICI Bank ·· 4819',
    submittedDate: '18 Aug 2026',
    submissionType: 'Branch Physical Verification',
  },
  {
    id: 'kyc-3',
    customer: 'Sunita Deshmukh',
    name: 'Sunita Deshmukh',
    phone: '9060493783',
    branch: 'Pune - FC Road',
    kycStatus: 'Approved',
    reviewReason: '—',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=120&q=80',
    panNumber: 'CLPDS3920M',
    aadhaarNumber: 'XXXX-XXXX-3341',
    bankAccount: 'SBI Bank ·· 9012',
    submittedDate: '04 May 2026',
    submissionType: 'DigiLocker Online',
  },
  {
    id: 'kyc-4',
    customer: 'Rohan Kulkarni',
    name: 'Rohan Kulkarni',
    phone: '9018510606',
    branch: 'Pune - FC Road',
    kycStatus: 'Approved',
    reviewReason: '—',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=120&q=80',
    panNumber: 'AYRPK4920L',
    aadhaarNumber: 'XXXX-XXXX-7128',
    bankAccount: 'Kotak Bank ·· 3390',
    submittedDate: '29 Oct 2026',
    submissionType: 'Mobile App Upload',
  },
  {
    id: 'kyc-5',
    customer: 'Neha Gupta',
    name: 'Neha Gupta',
    phone: '9039506144',
    branch: 'Pune - FC Road',
    kycStatus: 'Approved',
    reviewReason: '—',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80',
    panNumber: 'DFGNG8912P',
    aadhaarNumber: 'XXXX-XXXX-8821',
    bankAccount: 'Axis Bank ·· 7401',
    submittedDate: '14 Oct 2026',
    submissionType: 'DigiLocker Online',
  },
  {
    id: 'kyc-6',
    customer: 'Farhan Shaikh',
    name: 'Farhan Shaikh',
    phone: '9072839453',
    branch: 'Pune - FC Road',
    kycStatus: 'Rejected',
    reviewReason: "Identity: Personal details — Name, Father's name: Needs correction",
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80',
    panNumber: 'BTRFS9921R',
    aadhaarNumber: 'XXXX-XXXX-1920',
    bankAccount: 'HDFC Bank ·· 4410',
    submittedDate: '19 Nov 2026',
    submissionType: 'Mobile App Upload',
  },
  {
    id: 'kyc-7',
    customer: 'Lakshmi Reddy',
    name: 'Lakshmi Reddy',
    phone: '9032098742',
    branch: 'Nagpur - Sitabuldi',
    kycStatus: 'Approved',
    reviewReason: '—',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80',
    panNumber: 'GHYLR4419E',
    aadhaarNumber: 'XXXX-XXXX-6612',
    bankAccount: 'Canara Bank ·· 1189',
    submittedDate: '08 Nov 2026',
    submissionType: 'Branch Physical Verification',
  },
  {
    id: 'kyc-8',
    customer: 'Deepak Yadav',
    name: 'Deepak Yadav',
    phone: '9074074020',
    branch: 'Nagpur - Sitabuldi',
    kycStatus: 'Approved',
    reviewReason: '—',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=120&q=80',
    panNumber: 'KPLDY3301Q',
    aadhaarNumber: 'XXXX-XXXX-9901',
    bankAccount: 'Bank of Baroda ·· 4429',
    submittedDate: '01 Jul 2026',
    submissionType: 'DigiLocker Online',
  },
  {
    id: 'kyc-9',
    customer: 'Anjali Menon',
    name: 'Anjali Menon',
    phone: '9050617247',
    branch: 'Mumbai - Fort',
    kycStatus: 'Approved',
    reviewReason: '—',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=120&q=80',
    panNumber: 'AMNAM4820Z',
    aadhaarNumber: 'XXXX-XXXX-2248',
    bankAccount: 'Standard Chartered ·· 5501',
    submittedDate: '15 Jan 2026',
    submissionType: 'HNI Desk Verifier',
  },
  {
    id: 'kyc-10',
    customer: 'Suresh Pillai',
    name: 'Suresh Pillai',
    phone: '9083950556',
    branch: 'Mumbai - Fort',
    kycStatus: 'Approved',
    reviewReason: '—',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=120&q=80',
    panNumber: 'SPLSP7719W',
    aadhaarNumber: 'XXXX-XXXX-4490',
    bankAccount: 'HDFC Bank ·· 9912',
    submittedDate: '22 Sep 2026',
    submissionType: 'Branch Physical Verification',
  },
  {
    id: 'kyc-11',
    customer: 'Pooja Bhatt',
    name: 'Pooja Bhatt',
    phone: '9028395041',
    branch: 'Mumbai - Fort',
    kycStatus: 'Pending',
    reviewReason: 'Bank passbook / Cheque photo blurred: Awaiting re-upload',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=120&q=80',
    panNumber: 'PQRPB2209S',
    aadhaarNumber: 'XXXX-XXXX-5521',
    bankAccount: 'IDFC First Bank ·· 3302',
    submittedDate: '21 Nov 2026',
    submissionType: 'Mobile App Upload',
  },
  {
    id: 'kyc-12',
    customer: 'Vikram Joshi',
    name: 'Vikram Joshi',
    phone: '9048123901',
    branch: 'Pune - FC Road',
    kycStatus: 'Approved',
    reviewReason: '—',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=120&q=80',
    panNumber: 'VKRPS9102X',
    aadhaarNumber: 'XXXX-XXXX-7719',
    bankAccount: 'Kotak Bank ·· 8812',
    submittedDate: '10 Feb 2026',
    submissionType: 'DigiLocker Online',
  },
  {
    id: 'kyc-13',
    customer: 'Meera Nair',
    name: 'Meera Nair',
    phone: '9067341290',
    branch: 'Mumbai - Fort',
    kycStatus: 'Approved',
    reviewReason: '—',
    avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=120&q=80',
    panNumber: 'MERNM3391K',
    aadhaarNumber: 'XXXX-XXXX-8840',
    bankAccount: 'SBI Bank ·· 6610',
    submittedDate: '19 Jun 2026',
    submissionType: 'DigiLocker Online',
  },
  {
    id: 'kyc-14',
    customer: 'Rajesh Iyer',
    name: 'Rajesh Iyer',
    phone: '9012984567',
    branch: 'Nagpur - Sitabuldi',
    kycStatus: 'Approved',
    reviewReason: '—',
    avatar: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=120&q=80',
    panNumber: 'RJSIY5519P',
    aadhaarNumber: 'XXXX-XXXX-1129',
    bankAccount: 'Bank of India ·· 2209',
    submittedDate: '02 Apr 2026',
    submissionType: 'Branch Physical Verification',
  },
  {
    id: 'kyc-15',
    customer: 'Swati Patil',
    name: 'Swati Patil',
    phone: '9034567812',
    branch: 'Pune - FC Road',
    kycStatus: 'Approved',
    reviewReason: '—',
    avatar: 'https://images.unsplash.com/photo-1548142813-c348350df52b?auto=format&fit=crop&w=120&q=80',
    panNumber: 'SWTPS9901M',
    aadhaarNumber: 'XXXX-XXXX-9942',
    bankAccount: 'ICICI Bank ·· 7712',
    submittedDate: '20 Nov 2026',
    submissionType: 'DigiLocker Online',
  },
];

export const kycService = {
  getKycRecords() {
    return mockKycQueueData;
  },

  getStats(records = mockKycQueueData) {
    const approved = records.filter((r) => r.kycStatus === 'Approved').length;
    const rejected = records.filter((r) => r.kycStatus === 'Rejected').length;
    const pending = records.filter((r) => r.kycStatus === 'Pending').length;

    return {
      approved,
      rejected,
      pending,
      total: records.length,
    };
  },

  // ---- Real backend endpoints (/admin/kyc) ----

  async getKycList(params = {}, signal) {
    const { data } = await api.get('/admin/kyc', { params, signal });
    const result = data?.data;
    if (typeof result?.meta?.pending === 'number') {
      emitKycUpdated(result.meta.pending);
    }
    return result;
  },

  async getKycByCustomer(customerId, signal) {
    const { data } = await api.get(`/admin/kyc/${customerId}`, { signal });
    return data?.data;
  },

  async approveSection(customerId, section, payload = {}) {
    const { data } = await api.patch(
      `/admin/kyc/${customerId}/sections/${section}/approve`,
      payload
    );
    emitKycUpdated();
    return data?.data;
  },

  async approveAllKyc(customerId, message = '') {
    const payload = message?.trim() ? { message: message.trim() } : {};
    const { data } = await api.post(
      `/admin/kyc/${customerId}/approve-all`,
      payload
    );
    emitKycUpdated();
    return data?.data;
  },

  async rejectSection(customerId, section, payload = {}) {
    const { data } = await api.patch(
      `/admin/kyc/${customerId}/sections/${section}/reject`,
      payload
    );
    emitKycUpdated();
    return data?.data;
  },

  async rejectAll(customerId, reason) {
    const { data } = await api.post(`/admin/kyc/${customerId}/reject`, {
      reason,
    });
    emitKycUpdated();
    return data?.data;
  },
};

export default kycService;

