
import { TierType, MembershipPlan, Transaction, UserMembership } from './types';

export const PLANS: Record<TierType, MembershipPlan> = {
  [TierType.BLACK]: {
    type: TierType.BLACK,
    price: 650000,
    discountRate: 20,
    color: 'bg-slate-900',
    // Premium Dark with Gold accents logic handled in component
    gradient: 'from-gray-900 via-slate-800 to-black', 
    benefits: [
      { id: 'b1', text: '모든 시술 20% 추가 할인' },
      { id: 'b2', text: '담당 디자이너 지정 무료' },
      { id: 'c1', text: '유효기간 1년 (지인 양도 가능)', isCommon: true },
    ]
  },
  [TierType.PURPLE]: {
    type: TierType.PURPLE,
    price: 450000,
    discountRate: 15,
    color: 'bg-purple-600',
    // Standard Violet/Indigo
    gradient: 'from-violet-500 via-purple-600 to-indigo-800',
    benefits: [
      { id: 'p1', text: '모든 시술 15% 추가 할인' },
      { id: 'c1', text: '유효기간 1년 (지인 양도 가능)', isCommon: true },
    ]
  },
  [TierType.RED]: {
    type: TierType.RED,
    price: 250000,
    discountRate: 10,
    color: 'bg-rose-500',
    // Lite Rose/Orange
    gradient: 'from-rose-400 via-red-500 to-orange-600',
    benefits: [
      { id: 'r1', text: '모든 시술 10% 추가 할인' },
      { id: 'c1', text: '유효기간 1년 (지인 양도 가능)', isCommon: true },
    ]
  },
  [TierType.BASIC]: {
    type: TierType.BASIC,
    price: 0,
    discountRate: 0,
    color: 'bg-slate-400',
    gradient: 'from-slate-400 to-slate-500',
    benefits: []
  }
};

export const MOCK_USER: UserMembership = {
  name: "KIM SEOYEON",
  currentTier: TierType.BLACK, // 20% Discount Rate
  balance: 628000,
  expiryDate: "12/25"
};

// Mock Logic: User is BLACK tier (20% off).
// Formula: PaidPrice = OriginalPrice * 0.8
// OriginalPrice = PaidPrice / 0.8
export const MOCK_HISTORY: Transaction[] = [
  { 
    id: 't1', 
    date: '2024.05.20', 
    type: 'usage', 
    amount: -85000, 
    balanceAfter: 628000, 
    description: '레이어드 C컬펌',
    originalPrice: 106250,
    savedAmount: 21250,
    discountRateApplied: 20
  },
  { 
    id: 't2', 
    date: '2024.05.15', // Changed to May to show Monthly Savings logic
    type: 'usage', 
    amount: -35000, 
    balanceAfter: 713000, 
    description: '프리미엄 커트',
    originalPrice: 43750,
    savedAmount: 8750,
    discountRateApplied: 20
  },
  { 
    id: 't3', 
    date: '2024.03.01', 
    type: 'charge', 
    amount: 650000, 
    balanceAfter: 748000, 
    description: 'BLACK 멤버십 충전' 
    // Charges don't have savings
  },
  { 
    id: 't4', 
    date: '2024.02.10', 
    type: 'usage', 
    amount: -120000, 
    balanceAfter: 98000, 
    description: '모발 클리닉',
    originalPrice: 150000,
    savedAmount: 30000,
    discountRateApplied: 20
  }
];
