import React from 'react';
import { Wifi } from 'lucide-react';
import { MembershipPlan, UserMembership, TierType } from '../types';
import { PLANS } from '../constants';

interface MembershipCardProps {
  user: UserMembership;
  onTopUpClick?: () => void;
}

// 1. Noise Filter for Texture
const NoiseFilter = () => (
  <svg className="absolute inset-0 w-full h-full opacity-20 mix-blend-overlay pointer-events-none">
    <filter id="noiseFilter">
      <feTurbulence type="fractalNoise" baseFrequency="0.6" stitchTiles="stitch" />
    </filter>
    <rect width="100%" height="100%" filter="url(#noiseFilter)" />
  </svg>
);

// 2. Custom Brand Logo "HV" Monogram (Gold Foil Effect)
const HVLogo = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FCD34D" />
        <stop offset="30%" stopColor="#F59E0B" />
        <stop offset="70%" stopColor="#B45309" />
        <stop offset="100%" stopColor="#FCD34D" />
      </linearGradient>
    </defs>
    {/* Serif H */}
    <path d="M20 20 V80 M35 20 V80 M20 50 H75" stroke="url(#goldGradient)" strokeWidth="6" strokeLinecap="square" />
    <path d="M15 20 H40 M15 80 H40" stroke="url(#goldGradient)" strokeWidth="4" />
    
    {/* Serif V interlaced */}
    <path d="M60 20 L75 80 L90 20" stroke="url(#goldGradient)" strokeWidth="6" strokeLinecap="square" strokeLinejoin="round" />
    <path d="M55 20 H65 M85 20 H95" stroke="url(#goldGradient)" strokeWidth="4" />
  </svg>
);

// 3. Subtle Brand Pattern Background (Repetition)
const BrandPattern = () => (
  <svg className="absolute inset-0 w-full h-full opacity-[0.03] pointer-events-none" width="100%" height="100%">
    <defs>
      <pattern id="hvPattern" x="0" y="0" width="30" height="30" patternUnits="userSpaceOnUse">
        <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" fontFamily="serif" fontSize="10" fill="white">H</text>
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#hvPattern)" />
  </svg>
);

// 4. Organic "Banana" Curve for Dynamism
const OrganicCurve = ({ gradientId }: { gradientId: string }) => (
  <svg className="absolute bottom-0 right-0 w-full h-full opacity-20 pointer-events-none overflow-hidden" preserveAspectRatio="none">
    <defs>
      <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="white" stopOpacity="0" />
        <stop offset="100%" stopColor="white" stopOpacity="0.5" />
      </linearGradient>
    </defs>
    <path 
      d="M100 300 Q 250 150 400 300 V 400 H 0 V 300 Z" 
      fill={`url(#${gradientId})`} 
      transform="translate(0, -50)"
    />
    <path 
      d="M0 100 C 150 200, 250 0, 400 150" 
      fill="none" 
      stroke={`url(#${gradientId})`} 
      strokeWidth="2"
      opacity="0.5"
    />
  </svg>
);

export const MembershipCard: React.FC<MembershipCardProps> = ({ user }) => {
  const currentPlan: MembershipPlan = PLANS[user.currentTier];
  const isBlack = user.currentTier === TierType.BLACK;

  // Dynamic text color logic for Premium feel
  const textColorClass = isBlack ? 'text-amber-50' : 'text-white';
  const labelColorClass = isBlack ? 'text-amber-200/60' : 'text-white/70';
  const accentColorClass = isBlack ? 'text-amber-300' : 'text-white';
  const borderClass = isBlack ? 'border-amber-200/20' : 'border-white/20';

  return (
    <div className="relative group perspective-1000 w-full">
      {/* 
        ISO 7810 ID-1 Aspect Ratio Strategy: 
        Approx 1.586 (85.60mm x 53.98mm)
      */}
      <div 
        className={`
          relative w-full aspect-[1.586/1] rounded-3xl overflow-hidden
          bg-gradient-to-br ${currentPlan.gradient}
          shadow-xl shadow-slate-400/30 
          transition-all duration-500 transform group-hover:scale-[1.02] group-hover:-translate-y-1
          border ${borderClass}
        `}
        role="region"
        aria-label={`${user.currentTier} 등급 멤버십 카드, 잔액 ${user.balance.toLocaleString()}원`}
      >
        {/* === Layers of Materiality === */}
        
        {/* 1. Texture */}
        <NoiseFilter />
        
        {/* 2. Brand Pattern (Depth) */}
        <BrandPattern />
        
        {/* 3. Organic Curve (The "Banana" Flow) */}
        <OrganicCurve gradientId="organicFlow" />

        {/* 4. Holographic Sheen (Levitation Effect) */}
        <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/5 to-white/20 pointer-events-none z-10" />
        <div className="absolute -top-[100%] -left-[100%] w-[300%] h-[300%] bg-gradient-to-br from-transparent via-white/10 to-transparent rotate-45 transition-all duration-700 group-hover:top-[100%] group-hover:left-[100%]" />

        {/* === Content Layout === */}
        <div className={`relative z-20 h-full flex flex-col justify-between p-6 ${textColorClass}`}>
          
          {/* Top Row: Brand Identity */}
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              {/* BRAND LOGO REPLACEMENT (No more generic IC Chip) */}
              <div className="relative w-12 h-10 filter drop-shadow-md">
                 <HVLogo className="w-full h-full" />
              </div>
              
              <Wifi className={`w-6 h-6 rotate-90 opacity-60 ${accentColorClass}`} />
            </div>
            
            {/* Card Tier Badge */}
            <span className={`text-sm font-bold tracking-widest ${accentColorClass} uppercase font-inter border border-white/10 px-2 py-0.5 rounded backdrop-blur-sm`}>
              {user.currentTier}
            </span>
          </div>

          {/* Middle Row: Balance (Hero) */}
          <div className="flex flex-col pl-1">
            <span className={`text-[10px] uppercase tracking-wider mb-1 ${labelColorClass}`}>Total Balance</span>
            <div className="flex items-baseline gap-1.5">
              <span className={`text-3xl sm:text-4xl font-extrabold tracking-tight font-inter ${accentColorClass} drop-shadow-sm`}>
                {user.balance.toLocaleString()}
              </span>
              <span className={`text-lg font-medium ${labelColorClass}`}>KRW</span>
            </div>
          </div>

          {/* Bottom Row: Metadata */}
          <div className="flex justify-between items-end">
            <div className="flex flex-col">
              <span className={`text-[9px] uppercase tracking-widest mb-0.5 ${labelColorClass}`}>Member Name</span>
              <span className="font-medium tracking-wide font-inter uppercase text-sm shadow-black drop-shadow-sm">{user.name}</span>
            </div>
            
            <div className="flex flex-col items-end">
              <span className={`text-[8px] uppercase tracking-widest mb-0.5 ${labelColorClass}`}>Valid Thru</span>
              <div className="flex items-center gap-1">
                <span className="font-inter font-bold tracking-widest text-sm">{user.expiryDate}</span>
              </div>
            </div>
          </div>

        </div>
      </div>
      
      {/* Reflective Ambient Shadow */}
      <div className={`absolute -bottom-4 left-6 right-6 h-6 rounded-[100%] blur-xl opacity-30 transition-opacity duration-300 -z-10 bg-gradient-to-r ${currentPlan.gradient}`} />
    </div>
  );
};