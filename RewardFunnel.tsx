import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Mail, User, MapPin, CheckCircle2, ArrowRight, Sparkles, 
  Loader2, ChevronRight, Gift, Copy, Check, ExternalLink, RefreshCw, Barcode
} from 'lucide-react';
import { Deal, RegistrationData } from '../types';

interface RewardFunnelProps {
  isOpen: boolean;
  onClose: () => void;
}

const INITIAL_DEALS: Deal[] = [
  {
    id: 'deal-1',
    title: 'OpinionSphere Premium Survey',
    description: 'Provide your feedback on digital luxury jewelry collections in a quick 3-question survey.',
    category: 'Market Research',
    completionTime: '1 min',
    rewardValue: '£25.00 Credit Value',
    logoType: 'survey',
    status: 'idle',
  },
  {
    id: 'deal-2',
    title: 'Pandora Smart Savings Newsletter',
    description: 'Subscribe to our exclusive, weekly savings newsletter with insider coupons.',
    category: 'Subscription',
    completionTime: '15 secs',
    rewardValue: '£15.00 Credit Value',
    logoType: 'newsletter',
    status: 'idle',
  },
  {
    id: 'deal-3',
    title: 'Streamify Plus - Premium 7-Day Trial',
    description: 'Sign up for a risk-free 7-day trial of our partner streaming network.',
    category: 'Free Trial',
    completionTime: '2 mins',
    rewardValue: '£35.00 Credit Value',
    logoType: 'streaming',
    status: 'idle',
  },
  {
    id: 'deal-4',
    title: 'Idle Kingdoms - Quick Mobile Quest',
    description: 'Install and simulate launching this action quest adventure game.',
    category: 'App Install',
    completionTime: '3 mins',
    rewardValue: '£30.00 Credit Value',
    logoType: 'app',
    status: 'idle',
  },
  {
    id: 'deal-5',
    title: 'HealthyBites Superfoods Offer',
    description: 'Browse customizable organic meal kits tailored to your food preferences.',
    category: 'Special Offer',
    completionTime: '1 min',
    rewardValue: '£20.00 Credit Value',
    logoType: 'shopping',
    status: 'idle',
  }
];

export default function RewardFunnel({ isOpen, onClose }: RewardFunnelProps) {
  const [step, setStep] = useState<number>(1); // 1: Info Form, 2: Deals Selection, 3: Processing, 4: Reward Voucher
  const [formData, setFormData] = useState<RegistrationData>({
    email: '',
    firstName: '',
    lastName: '',
    zipCode: '',
  });
  const [formErrors, setFormErrors] = useState<Partial<RegistrationData>>({});
  const [deals, setDeals] = useState<Deal[]>(INITIAL_DEALS);
  const [activeSubModal, setActiveSubModal] = useState<string | null>(null); // For active quiz/trial gameplay
  const [surveyStep, setSurveyStep] = useState<number>(1);
  const [surveyAnswers, setSurveyAnswers] = useState<string[]>([]);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedPin, setCopiedPin] = useState<boolean>(false);
  const [appStoreProgress, setAppStoreProgress] = useState<number>(0);
  const [appRunState, setAppRunState] = useState<'idle' | 'installing' | 'ready' | 'running' | 'completed'>('idle');
  const [newsAgreed, setNewsAgreed] = useState<boolean>(false);
  const [processingStage, setProcessingStage] = useState<number>(0);
  const [streamifyProgress, setStreamifyProgress] = useState<number>(0);

  // Auto-generate some randomized voucher values
  const [giftCardNumber, setGiftCardNumber] = useState<string>('');
  const [giftCardPin, setGiftCardPin] = useState<string>('');
  
  useEffect(() => {
    if (isOpen) {
      // Re-generate random numbers each game session
      const num1 = Math.floor(1000 + Math.random() * 9000);
      const num2 = Math.floor(1000 + Math.random() * 9000);
      const num3 = Math.floor(1000 + Math.random() * 9000);
      const num4 = Math.floor(1000 + Math.random() * 9000);
      setGiftCardNumber(`6032 ${num1} ${num2} ${num3}`);
      setGiftCardPin(Math.floor(1000 + Math.random() * 9000).toString());
    }
  }, [isOpen]);

  const resetState = () => {
    setStep(1);
    setFormData({ email: '', firstName: '', lastName: '', zipCode: '' });
    setFormErrors({});
    setDeals(INITIAL_DEALS.map(d => ({ ...d, status: 'idle' })));
    setActiveSubModal(null);
    setSurveyStep(1);
    setSurveyAnswers([]);
    setAppStoreProgress(0);
    setAppRunState('idle');
    setNewsAgreed(false);
    setProcessingStage(0);
    setStreamifyProgress(0);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name as keyof RegistrationData]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors: Partial<RegistrationData> = {};
    if (!formData.firstName.trim()) errors.firstName = 'First name is required';
    if (!formData.lastName.trim()) errors.lastName = 'Last name is required';
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      errors.email = 'Email address is required';
    } else if (!emailRegex.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    const zipRegex = /^\d{5}$/;
    if (!formData.zipCode) {
      errors.zipCode = 'ZIP code is required';
    } else if (!zipRegex.test(formData.zipCode)) {
      errors.zipCode = 'ZIP code must be 5 digits (e.g., 90210)';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateForm()) {
      setStep(2);
    }
  };

  const completedCount = deals.filter(d => d.status === 'completed').length;
  const targetCompletedCount = 3;
  const isGoalReached = completedCount >= targetCompletedCount;

  // Simulate deal completion events
  const startDeal = (dealId: string) => {
    setDeals(prev => prev.map(d => d.id === dealId ? { ...d, status: 'completing' } : d));
    setActiveSubModal(dealId);

    // Initializations for submodal scenarios
    if (dealId === 'deal-1') {
      setSurveyStep(1);
      setSurveyAnswers([]);
    } else if (dealId === 'deal-4') {
      setAppStoreProgress(0);
      setAppRunState('installing');
      // Simulate App download
      const interval = setInterval(() => {
        setAppStoreProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setAppRunState('ready');
            return 100;
          }
          return prev + 10;
        });
      }, 250);
    } else if (dealId === 'deal-3') {
      setStreamifyProgress(0);
      const interval = setInterval(() => {
        setStreamifyProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 8;
        });
      }, 150);
    }
  };

  const completeActiveDeal = (dealId: string) => {
    setDeals(prev => prev.map(d => d.id === dealId ? { ...d, status: 'completed' } : d));
    setActiveSubModal(null);
  };

  const cancelActiveDeal = (dealId: string) => {
    setDeals(prev => prev.map(d => d.id === dealId ? { ...d, status: 'idle' } : d));
    setActiveSubModal(null);
  };

  const handleSurveyOption = (option: string) => {
    const nextAnswers = [...surveyAnswers, option];
    setSurveyAnswers(nextAnswers);
    if (surveyStep < 3) {
      setSurveyStep(prev => prev + 1);
    } else {
      // Finished
      completeActiveDeal('deal-1');
    }
  };

  // Run downloaded game app simulation
  const runDownloadedApp = () => {
    setAppRunState('running');
    const interval = setInterval(() => {
      setAppStoreProgress(prev => {
        if (prev <= 10) {
          clearInterval(interval);
          setAppRunState('completed');
          return 0;
        }
        return prev - 25;
      });
    }, 500);
  };

  // Processing steps animation
  const startGenerationFlow = () => {
    setStep(3);
    setProcessingStage(0);
    const stages = [
      'Validating unique email and address coordinates...',
      'Verifying sponsor deal callback approvals...',
      'Securing unique £500 Pandora Reward Serial & Activation tokens...',
      'Finalizing your digital coupon voucher...'
    ];

    let current = 0;
    const interval = setInterval(() => {
      current += 1;
      if (current < 4) {
        setProcessingStage(current);
      } else {
        clearInterval(interval);
        setStep(4);
      }
    }, 1500);
  };

  const handleCopyText = (text: string, type: 'code' | 'pin') => {
    navigator.clipboard.writeText(text);
    if (type === 'code') {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } else {
      setCopiedPin(true);
      setTimeout(() => setCopiedPin(false), 2000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm overflow-y-auto">
      <div id="funnel-container" className="relative w-full max-w-xl bg-[#faf6f5] rounded-3xl shadow-2xl border border-rose-100/40 overflow-hidden my-8">
        
        {/* Header Ribbon */}
        <div className="bg-[#111111] py-4 px-6 flex items-center justify-between text-white border-b border-rose-100/10">
          <div className="flex items-center gap-3">
            {/* Crown Logo block */}
            <div className="p-1.5 bg-white/10 rounded-lg shrink-0 text-white">
              <svg className="w-5 h-5" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M 38 34 L 62 34 L 59 41 L 41 41 Z" fill="currentColor" opacity="0.15" />
                <path d="M 38 34 L 30 18 L 44 27 L 50 12 L 56 27 L 70 18 L 62 34" />
                <circle cx="30" cy="18" r="3" fill="currentColor" />
                <circle cx="50" cy="12" r="3" fill="currentColor" />
                <circle cx="70" cy="18" r="3" fill="currentColor" />
                <circle cx="50" cy="62" r="18" strokeWidth="10" />
              </svg>
            </div>
            <div>
              <h2 className="font-bold text-sm tracking-widest uppercase text-[#f3d3d0]">
                PANDORA REWARD PORTAL
              </h2>
              <p className="text-[11px] text-white/70 font-medium">Earn Your Reward Verification</p>
            </div>
          </div>
          {step !== 3 && (
            <button 
              onClick={onClose}
              type="button" 
              className="p-1 text-slate-400 hover:text-white rounded-full hover:bg-white/10 transition-colors"
              aria-label="Close Portal"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Dynamic Funnel Progress Bar */}
        {step < 3 && (
          <div className="w-full h-1 bg-slate-200 flex">
            <div 
              className="h-full bg-[#cca5a1] transition-all duration-500 ease-out" 
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        )}

        <div className="p-6 md:p-8">
          <AnimatePresence mode="wait">
            
            {/* STEP 1: Registration Form */}
            {step === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                <div className="text-center mb-6">
                  <div className="w-12 h-12 rounded-full bg-[#111111]/5 flex items-center justify-center mx-auto mb-3">
                    <User className="text-[#cca5a1]" size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800">
                    Enter Basic Registration Details
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Provide the correct destination info to dispatch your £500 reward voucher.
                  </p>
                </div>

                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 uppercase tracking-widest mb-1">
                        First Name
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleInputChange}
                          placeholder="John"
                          className={`w-full px-4 py-2.5 bg-white border ${formErrors.firstName ? 'border-red-500 ring-2 ring-red-100' : 'border-slate-200'} rounded-xl text-sm focus:outline-none focus:border-[#002D72] focus:ring-2 focus:ring-[#002D72]/10`}
                        />
                      </div>
                      {formErrors.firstName && (
                        <p className="text-xs text-red-500 mt-1">{formErrors.firstName}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-600 uppercase tracking-widest mb-1">
                        Last Name
                      </label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        placeholder="Doe"
                        className={`w-full px-4 py-2.5 bg-white border ${formErrors.lastName ? 'border-red-500 ring-2 ring-red-100' : 'border-slate-200'} rounded-xl text-sm focus:outline-none focus:border-[#002D72] focus:ring-2 focus:ring-[#002D72]/10`}
                      />
                      {formErrors.lastName && (
                        <p className="text-xs text-red-500 mt-1">{formErrors.lastName}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-widest mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="john.doe@example.com"
                        className={`w-full pl-10 pr-4 py-2.5 bg-white border ${formErrors.email ? 'border-red-500 ring-2 ring-red-100' : 'border-slate-200'} rounded-xl text-sm focus:outline-none focus:border-[#002D72] focus:ring-2 focus:ring-[#002D72]/10`}
                      />
                    </div>
                    {formErrors.email && (
                      <p className="text-xs text-red-500 mt-1">{formErrors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 uppercase tracking-widest mb-1">
                      Postal Zip Code
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input
                        type="text"
                        name="zipCode"
                        maxLength={5}
                        value={formData.zipCode}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '');
                          handleInputChange({ ...e, target: { ...e.target, name: 'zipCode', value: val } } as any);
                        }}
                        placeholder="10001"
                        className={`w-full pl-10 pr-4 py-2.5 bg-white border ${formErrors.zipCode ? 'border-red-500 ring-2 ring-red-100' : 'border-slate-200'} rounded-xl text-sm focus:outline-none focus:border-[#002D72] focus:ring-2 focus:ring-[#002D72]/10`}
                      />
                    </div>
                    {formErrors.zipCode && (
                      <p className="text-xs text-red-500 mt-1">{formErrors.zipCode}</p>
                    )}
                  </div>

                  {/* Anti-fraud disclaimer */}
                  <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-100 mt-2">
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      💡 <strong>Verification Policy:</strong> Ensure details correspond to a valid postal household. Limit one coupon dispatch per registered residency. Secure SSL protocols shield your personal records.
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 px-4 bg-[#002D72] hover:bg-[#001e4e] text-white rounded-xl text-sm font-bold tracking-wide flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.98]"
                  >
                    Continue to Direct Deals
                    <ArrowRight size={16} />
                  </button>
                </form>
              </motion.div>
            )}

            {/* STEP 2: Interactive Deals List */}
            {step === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25 }}
              >
                {/* Visual claim progress counter */}
                <div className="mb-6 p-4 bg-[#111111]/5 rounded-2xl border border-rose-100/30">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="text-[#cca5a1]" size={18} />
                      <span className="font-bold text-sm text-slate-800">Your Progress Badge</span>
                    </div>
                    <span className="text-xs font-bold text-[#b07d79]">
                      {completedCount} / {targetCompletedCount} Deals Verified
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min((completedCount / targetCompletedCount) * 100, 100)}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-2 text-center">
                    {isGoalReached 
                      ? "🎉 Qualification complete! Secure your £500 reward now below." 
                      : `Complete at least ${targetCompletedCount - completedCount} more of the offers below to claim credit.`
                    }
                  </p>
                </div>

                <div className="space-y-4 max-h-[340px] overflow-y-auto pr-1 mb-6">
                  {deals.map((deal) => (
                    <div 
                      key={deal.id}
                      className="p-4 bg-white border border-slate-200/80 rounded-xl flex items-start gap-4 transition-all hover:border-[#cca5a1]/50 hover:shadow-xs group"
                    >
                      {/* Deal Category / Icon mapping */}
                      <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 border border-slate-200/50">
                        {deal.logoType === 'survey' && <span className="text-lg">📋</span>}
                        {deal.logoType === 'newsletter' && <span className="text-lg">📩</span>}
                        {deal.logoType === 'streaming' && <span className="text-lg">🎬</span>}
                        {deal.logoType === 'app' && <span className="text-lg">🎮</span>}
                        {deal.logoType === 'shopping' && <span className="text-lg">🥗</span>}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] uppercase font-bold tracking-wider">
                            {deal.category}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            ⏱️ {deal.completionTime}
                          </span>
                        </div>
                        <h4 className="font-bold text-slate-800 text-[14px] mt-1 group-hover:text-[#b07d79] transition-colors leading-tight">
                          {deal.title}
                        </h4>
                        <p className="text-[12px] text-slate-500 mt-0.5 leading-relaxed">
                          {deal.description}
                        </p>
                        <p className="text-[11px] text-emerald-600 font-semibold mt-1">
                          {deal.rewardValue}
                        </p>
                      </div>

                      <div className="shrink-0 self-center">
                        {deal.status === 'completed' ? (
                          <div className="bg-emerald-100 text-emerald-700 p-1.5 rounded-full">
                            <Check size={16} strokeWidth={3} />
                          </div>
                        ) : deal.status === 'completing' ? (
                          <div className="text-[#cca5a1]">
                            <Loader2 size={18} className="animate-spin" />
                          </div>
                        ) : (
                          <button
                            onClick={() => startDeal(deal.id)}
                            type="button"
                            className="px-3 py-1.5 bg-[#111111]/5 hover:bg-[#111111] text-[#111111] hover:text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                          >
                            Claim Deal
                            <ChevronRight size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-4 pt-3 border-t border-slate-200">
                  <button
                    onClick={() => setStep(1)}
                    type="button"
                    className="flex-1 py-3 text-slate-500 hover:text-slate-800 hover:bg-slate-100/50 border border-transparent rounded-xl text-xs font-bold transition-all text-center"
                  >
                    Back to Info
                  </button>
                  <button
                    onClick={startGenerationFlow}
                    disabled={!isGoalReached}
                    type="button"
                    className={`flex-1 py-3 px-4 ${isGoalReached ? 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer' : 'bg-slate-200 text-slate-400 cursor-not-allowed'} rounded-xl text-xs font-bold tracking-wider uppercase transition-all shadow-md flex items-center justify-center gap-2`}
                  >
                    <Gift size={16} />
                    Collect £500 Reward
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 3: Verification Loading Screens */}
            {step === 3 && (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col items-center justify-center py-10"
              >
                <div className="relative mb-6">
                  {/* Pulsing loading rings */}
                  <div className="absolute inset-0 rounded-full bg-[#111111]/10 animate-ping" />
                  <div className="relative w-16 h-16 rounded-full bg-[#111111]/5 flex items-center justify-center">
                    <Loader2 size={32} className="text-[#cca5a1] animate-spin" />
                  </div>
                </div>

                <h3 className="text-lg font-bold text-slate-800 text-center mb-1">
                  Validating Reward Criteria
                </h3>
                <p className="text-sm text-slate-400 text-center max-w-sm mb-6">
                  Securing communication handshake with partners and database registers...
                </p>

                {/* Simulated Verification Pipeline Checklist */}
                <div className="w-full max-w-sm bg-slate-100 rounded-xl p-4 border border-slate-200 space-y-3">
                  {[
                    'Verify verified residence profile',
                    'Acknowledge deal activation callbacks',
                    'Generate high-security serial numbers',
                    'Initialize digital cash gift barcode code'
                  ].map((task, i) => (
                    <div key={i} className="flex items-center gap-3">
                      {processingStage > i ? (
                        <div className="bg-emerald-500 text-white rounded-full p-0.5">
                          <Check size={12} strokeWidth={3} />
                        </div>
                      ) : processingStage === i ? (
                        <div className="animate-spin text-[#cca5a1]">
                          <Loader2 size={14} />
                        </div>
                      ) : (
                        <div className="w-3.5 h-3.5 rounded-full bg-slate-300" />
                      )}
                      <span className={`text-xs ${processingStage >= i ? 'text-slate-700 font-medium' : 'text-slate-400'}`}>
                        {task}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* STEP 4: Beautiful Final Gift Card Render */}
            {step === 4 && (
              <motion.div
                key="step-4"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', damping: 20 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-3">
                    <CheckCircle2 className="text-emerald-600" size={28} />
                  </div>
                  <h3 className="text-2xl font-black text-slate-800 tracking-tight">
                    Congratulations, {formData.firstName}!
                  </h3>
                  <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                    Your deals were successfully cross-referenced. Your digital voucher has been dispatched securely.
                  </p>
                </div>

                {/* Perfect digital Pandora luxury card representation */}
                <div className="relative bg-[#111111] text-white rounded-2xl p-6 shadow-xl overflow-hidden border-2 border-[#cca5a1]/40">
                  {/* Subtle pattern background */}
                  <div className="absolute inset-0 bg-radial-[circle_at_bottom_left] from-white/10 to-transparent pointer-events-none" />
                  
                  {/* Crown logo decorative overlay */}
                  <div className="absolute -bottom-8 -right-8 text-white/5 pointer-events-none">
                    <svg className="w-36 h-36" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="6">
                      <path d="M 38 34 L 62 34 L 59 41 L 41 41 Z" fill="currentColor" opacity="0.15" />
                      <path d="M 38 34 L 30 18 L 44 27 L 50 12 L 56 27 L 70 18 L 62 34" strokeLinecap="round" strokeLinejoin="round" />
                      <circle cx="30" cy="18" r="3" fill="currentColor" />
                      <circle cx="50" cy="12" r="3" fill="currentColor" />
                      <circle cx="70" cy="18" r="3" fill="currentColor" />
                      <circle cx="50" cy="62" r="18" strokeWidth="10" />
                    </svg>
                  </div>

                  {/* Card Header */}
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-[#cca5a1] rounded-md text-[#111111]">
                        <svg className="w-4 h-4" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="8">
                          <path d="M 38 34 L 62 34 L 59 41 L 41 41 Z" fill="currentColor" />
                          <path d="M 38 34 L 30 18 L 44 27 L 50 12 L 56 27 L 70 18 L 62 34" />
                          <circle cx="50" cy="62" r="18" strokeWidth="12" />
                        </svg>
                      </div>
                      <span className="font-bold tracking-[0.25em] text-[#f3d3d0] text-sm uppercase">
                        PANDORA
                      </span>
                    </div>
                    <span className="px-2 py-0.5 bg-emerald-500 text-[10px] uppercase font-bold rounded-md tracking-wider text-white shadow-xs">
                      Ready to Use
                    </span>
                  </div>

                  {/* Gift card details */}
                  <div className="mb-4">
                    <p className="text-xs text-white/60 uppercase tracking-widest leading-none">
                      Gift Card Reward Amount
                    </p>
                    <p className="text-4xl font-extrabold text-white mt-1 select-all font-mono leading-none">
                      £500.00
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-1 mb-4 border-t border-white/10">
                    <div>
                      <p className="text-[10px] text-white/50 uppercase tracking-wider">Recipient Name</p>
                      <p className="font-bold text-xs truncate uppercase tracking-wide">
                        {formData.firstName} {formData.lastName}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-white/50 uppercase tracking-wider">Registered ZIP</p>
                      <p className="font-bold text-xs font-mono">{formData.zipCode}</p>
                    </div>
                  </div>

                  {/* Barcode Mock Rendering */}
                  <div className="bg-white rounded-lg p-3 text-slate-800 flex flex-col items-center">
                    <div className="flex justify-center items-center h-12 w-full gap-[2px] select-none text-slate-800">
                      {/* Realistic CSS Barcode effect */}
                      {[2,4,1,3,1,2,5,1,3,2,1,4,2,1,3,2,4,1,1,2,3,4,1,2,5,1,2,3,4,1,2,3].map((width, idx) => (
                        <div 
                          key={idx} 
                          className="h-full bg-slate-900 shrink-0" 
                          style={{ width: `${width}px`, opacity: idx % 6 === 0 ? 0.2 : 0.9 }} 
                        />
                      ))}
                    </div>
                    <span className="text-[10px] font-mono text-slate-500 tracking-[0.25em] font-semibold mt-1">
                      PND-{formData.zipCode}-940733-500
                    </span>
                  </div>

                </div>

                {/* Copyable code widgets */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-white border border-slate-200 rounded-xl relative">
                    <span className="text-[10px] uppercase text-slate-400 font-bold block">
                      Card Number
                    </span>
                    <p className="text-sm font-semibold font-mono text-slate-800 mt-0.5 select-all">
                      {giftCardNumber}
                    </p>
                    <button
                      onClick={() => handleCopyText(giftCardNumber, 'code')}
                      className="absolute right-2 top-2 p-1.5 text-slate-400 hover:text-[#111111] bg-slate-50 hover:bg-slate-100 rounded-md transition-colors"
                      title="Copy Card Number"
                    >
                      {copiedCode ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                    </button>
                  </div>

                  <div className="p-3 bg-white border border-slate-200 rounded-xl relative">
                    <span className="text-[10px] uppercase text-slate-400 font-bold block">
                      Security PIN
                    </span>
                    <p className="text-sm font-semibold font-mono text-slate-800 mt-0.5 select-all">
                      {giftCardPin}
                    </p>
                    <button
                      onClick={() => handleCopyText(giftCardPin, 'pin')}
                      className="absolute right-2 top-2 p-1.5 text-slate-400 hover:text-[#111111] bg-slate-50 hover:bg-slate-100 rounded-md transition-colors"
                      title="Copy Security PIN"
                    >
                      {copiedPin ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>

                {/* Redeem Instructions */}
                <div className="p-4 bg-[#cca5a1]/10 border border-[#cca5a1]/35 rounded-2xl">
                  <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wide">
                    ⚠️ Easy Redemption Instructions
                  </h4>
                  <ol className="text-[11px] text-slate-600 mt-2 space-y-1 pl-4 list-decimal leading-relaxed">
                    <li>Copy your digital high-security Card Number & PIN.</li>
                    <li>Head to any checkout lines at your local Pandora Store.</li>
                    <li>Alternatively, input keycodes securely on checking out at <strong>Pandora.net</strong>.</li>
                    <li>Enjoy £500 off any charms, gold bracelets, necklaces or accessories!</li>
                  </ol>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={resetState}
                    type="button"
                    className="flex-1 py-3 text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold transition-all text-center flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw size={14} />
                    Try Again
                  </button>
                  <a
                    href="https://www.pandora.net"
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 py-3 bg-[#111111] hover:bg-[#252528] text-white text-center rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5"
                  >
                    Go to Pandora.net
                    <ExternalLink size={14} />
                  </a>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>

      {/* ACTIVE SUBMODE GAMEPLAY SIMULATORS OVERLAY AND MODALS */}
      <AnimatePresence>
        {activeSubModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-xs">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
              
              {/* Header */}
              <div className="bg-[#002D72] text-white py-3.5 px-5 flex items-center justify-between">
                <span className="font-bold text-xs uppercase tracking-wider">
                  Partner Sponsored Verification
                </span>
                <button 
                  onClick={() => cancelActiveDeal(activeSubModal)}
                  className="text-white/80 hover:text-white p-1"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Submodal content based on selected deal */}
              <div className="p-6">
                
                {/* 📋 OPINION SPHERE QUIZ SIMULATOR */}
                {activeSubModal === 'deal-1' && (
                  <div className="space-y-4">
                    <div className="flex justify-between text-xs text-slate-400 font-semibold uppercase">
                      <span>Survey Questionnaire</span>
                      <span>Question {surveyStep} / 3</span>
                    </div>

                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="h-full bg-[#cca5a1]" style={{ width: `${(surveyStep / 3) * 100}%` }} />
                    </div>

                    {surveyStep === 1 && (
                      <div className="space-y-3">
                        <h4 className="font-bold text-slate-800 text-[15px]">
                          How frequently do you shop premium jewelry or accessories like Pandora?
                        </h4>
                        {['Every week', 'Once a month', 'Occasionally for special events', 'Rarely or Never'].map((opt, i) => (
                          <button
                            key={i}
                            onClick={() => handleSurveyOption(opt)}
                            className="w-full text-left px-4 py-2.5 rounded-xl border border-slate-200 hover:border-[#cca5a1] hover:bg-rose-50/20 font-medium text-sm text-slate-700 transition-all focus:outline-none"
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}

                    {surveyStep === 2 && (
                      <div className="space-y-3">
                        <h4 className="font-bold text-slate-800 text-[15px]">
                          Which jewelry collections provide the highest value for you or your loved ones?
                        </h4>
                        {['Elegant Rose-Gold Charms', 'Classic Sterling Silver Bracelets', 'Luxury Engagement/Promise Rings', 'Stunning Necklaces & Accessories'].map((opt, i) => (
                          <button
                            key={i}
                            onClick={() => handleSurveyOption(opt)}
                            className="w-full text-left px-4 py-2.5 rounded-xl border border-slate-200 hover:border-[#cca5a1] hover:bg-rose-50/20 font-medium text-sm text-slate-700 transition-all focus:outline-none"
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}

                    {surveyStep === 3 && (
                      <div className="space-y-3">
                        <h4 className="font-bold text-slate-800 text-[15px]">
                          Are you likely to try virtual sizing and custom engraving tools online?
                        </h4>
                        {['Yes, absolutely', 'Maybe, if convenient', 'No, I prefer visiting a physical boutique'].map((opt, i) => (
                          <button
                            key={i}
                            onClick={() => handleSurveyOption(opt)}
                            className="w-full text-left px-4 py-2.5 rounded-xl border border-slate-200 hover:border-[#cca5a1] hover:bg-rose-50/20 font-medium text-sm text-slate-700 transition-all focus:outline-none"
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 📩 PANDORA'S SMART NEWSLETTER SIMULATOR */}
                {activeSubModal === 'deal-2' && (
                  <div className="space-y-4 text-center">
                    <span className="text-4xl block">📩</span>
                    <h4 className="font-black text-lg text-slate-800 leading-tight">
                      Weekly VIP Royal Newsletter Signup
                    </h4>
                    <p className="text-slate-500 text-xs leading-relaxed">
                      Tick the box below to authorize email communications regarding premium Pandora charm discounts, boutique sale updates, and VIP jewelry styling guides.
                    </p>

                    <label className="flex items-start gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer text-left">
                      <input 
                        type="checkbox" 
                        checked={newsAgreed}
                        onChange={(e) => setNewsAgreed(e.target.checked)}
                        className="mt-1 accent-[#111111] shrink-0" 
                      />
                      <span className="text-[11px] text-slate-600 font-medium leading-relaxed">
                        I confirm that my email <strong>{formData.email || 'user@example.com'}</strong> is correct, and I consent to receiving local coupon books weekly.
                      </span>
                    </label>

                    <button
                      onClick={() => completeActiveDeal('deal-2')}
                      disabled={!newsAgreed}
                      className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider ${newsAgreed ? 'bg-[#111111] hover:bg-[#252528] text-white' : 'bg-slate-200 text-slate-400 cursor-not-allowed'} transition-all`}
                    >
                      Verify Membership Subscription
                    </button>
                  </div>
                )}

                {/* 🎬 STREAMIFY STREAMING SIMULATOR */}
                {activeSubModal === 'deal-3' && (
                  <div className="space-y-4 text-center">
                    <span className="text-4xl block">🎬</span>
                    <h4 className="font-black text-lg text-slate-800 leading-tight">
                      Redirection & API Synchronization
                    </h4>
                    <p className="text-slate-500 text-xs leading-relaxed max-w-sm mx-auto">
                      Connecting securely with Streamify networks to verify browser installation state. Loading credentials token...
                    </p>

                    <div className="p-4 bg-slate-100 rounded-xl space-y-2">
                      <div className="flex justify-between text-[11px] font-bold text-[#cca5a1] font-mono">
                        <span>ESTABLISHING CONNECTION</span>
                        <span>{Math.floor(streamifyProgress)}%</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${streamifyProgress}%` }} />
                      </div>
                    </div>

                    <button
                      onClick={() => completeActiveDeal('deal-3')}
                      disabled={streamifyProgress < 100}
                      className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider ${streamifyProgress >= 100 ? 'bg-[#111111] hover:bg-[#252528] text-white' : 'bg-slate-200 text-slate-400 cursor-not-allowed'} transition-all`}
                    >
                      Authorize Verification Handshake
                    </button>
                  </div>
                )}

                {/* 🎮 IDLE KINGDOMS GAME INSTALLATION SIMULATOR */}
                {activeSubModal === 'deal-4' && (
                  <div className="space-y-4 text-center">
                    <span className="text-4xl block">🎮</span>
                    <h4 className="font-black text-lg text-slate-800 leading-tight">
                      Simulated Play Store Install
                    </h4>
                    <p className="text-slate-500 text-xs leading-relaxed">
                      Experience instant emulation of gameplay directly inside this sandboxed container.
                    </p>

                    {appRunState === 'installing' && (
                      <div className="p-4 bg-slate-100 rounded-xl">
                        <p className="text-xs text-slate-500 font-semibold mb-2">
                          Downloading Game Packages... {appStoreProgress}%
                        </p>
                        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                          <div className="h-full bg-[#cca5a1]" style={{ width: `${appStoreProgress}%` }} />
                        </div>
                      </div>
                    )}

                    {appRunState === 'ready' && (
                      <div className="p-4 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl">
                        <p className="text-xs font-bold">✓ Installation Complete!</p>
                        <p className="text-[11px] text-emerald-600 mt-1">
                          Press below to simulate starting the game and registering 3 seconds of active gameplay session.
                        </p>
                      </div>
                    )}

                    {appRunState === 'running' && (
                      <div className="p-6 bg-slate-900 text-white rounded-xl flex flex-col items-center justify-center animate-pulse">
                        <Loader2 className="animate-spin text-emerald-400" size={24} />
                        <span className="text-xs font-bold font-mono tracking-widest text-[#cca5a1] mt-3 uppercase">
                          [Playing Level 1-1 Quest]
                        </span>
                        <span className="text-[10px] text-slate-400 mt-1">Collecting Gold Coin credits...</span>
                      </div>
                    )}

                    {appRunState === 'completed' && (
                      <div className="p-4 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl">
                        <p className="text-xs font-extrabold flex items-center justify-center gap-1.5 uppercase tracking-wider">
                          <Check className="text-emerald-600" size={16} /> Game Goal Achieved!
                        </p>
                        <p className="text-[11px] text-emerald-600 mt-1">
                          Requirement verified. Your mobile download credit is verified successfully.
                        </p>
                      </div>
                    )}

                    {appRunState === 'ready' && (
                      <button
                        onClick={runDownloadedApp}
                        className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold uppercase tracking-wide transition-all"
                      >
                        Launch Simulated Game Play
                      </button>
                    )}

                    {appRunState === 'completed' && (
                      <button
                        onClick={() => completeActiveDeal('deal-4')}
                        className="w-full py-2.5 px-4 bg-[#111111] hover:bg-[#252528] text-white rounded-xl text-xs font-bold uppercase tracking-wide transition-all"
                      >
                        Claim Credit & Complete
                      </button>
                    )}
                  </div>
                )}

                {/* 🥗 HEALTHY BITES SHOPPING SIMULATOR */}
                {activeSubModal === 'deal-5' && (
                  <div className="space-y-4 text-center">
                    <span className="text-4xl block">🥗</span>
                    <h4 className="font-black text-lg text-slate-800 leading-tight">
                      Organic Meal Kits Customizer
                    </h4>
                    <p className="text-slate-500 text-xs leading-relaxed">
                      Build your free mock selection box of fresh pesticide-free greens below to complete deal.
                    </p>

                    <div className="grid grid-cols-3 gap-2">
                      {['🍓 Berries Blend', '🥦 Green Kale', '🥑 Avocado Bowl', '🥕 Sweet Carrots', '🫐 Super Oats', '🥜 Daily Seeds'].map((item, i) => (
                        <div key={i} className="px-2 py-2.5 bg-slate-100 hover:bg-[#cca5a1]/5 hover:border-[#cca5a1] border border-slate-200 rounded-lg text-xs font-bold text-slate-700 cursor-pointer text-center select-none active:scale-95 transition-all">
                          {item}
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={() => completeActiveDeal('deal-5')}
                      className="w-full py-2.5 px-4 bg-[#111111] hover:bg-[#252528] text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
                    >
                      Confirm Box Selection
                    </button>
                  </div>
                )}

              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
