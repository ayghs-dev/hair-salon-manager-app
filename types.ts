
export enum TierType {
  BLACK = 'BLACK',
  PURPLE = 'PURPLE',
  RED = 'RED',
  BASIC = 'BASIC'
}

export interface Benefit {
  id: string;
  text: string;
  isCommon?: boolean;
}

export interface MembershipPlan {
  type: TierType;
  price: number;
  discountRate: number;
  color: string;
  gradient: string;
  benefits: Benefit[];
}

export interface Transaction {
  id: string;
  date: string; // YYYY.MM.DD
  type: 'usage' | 'charge';
  amount: number; // Actual amount deducted or added
  balanceAfter: number;
  description: string;
  // New fields for Value Visualization
  originalPrice?: number; // Price before discount (only for usage)
  savedAmount?: number;   // Amount saved (original - amount)
  discountRateApplied?: number; // Snapshot of discount rate at that time
}

export interface UserMembership {
  name: string;
  currentTier: TierType;
  balance: number;
  expiryDate: string;
}
