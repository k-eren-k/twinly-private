'use client';

import { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/components/LanguageProvider';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  User,
  Brain,
  BarChart2,
  Link2,
  Settings,
  ArrowRight,
  ArrowLeft,
  X,
  Loader2,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

interface OnboardingTourProps {
  isOpen: boolean;
  onComplete: () => Promise<void>;
}

interface TourFeature {
  id: string;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
  dotColor: string;
  gradientFrom: string;
  gradientTo: string;
}

const tourFeatures: TourFeature[] = [
  {
    id: 'overview',
    icon: LayoutDashboard,
    iconColor: 'text-violet-500',
    iconBg: 'bg-violet-50 dark:bg-violet-500/10',
    dotColor: 'bg-violet-500',
    gradientFrom: 'from-violet-500/20',
    gradientTo: 'to-violet-500/0',
  },
  {
    id: 'profile',
    icon: User,
    iconColor: 'text-blue-500',
    iconBg: 'bg-blue-50 dark:bg-blue-500/10',
    dotColor: 'bg-blue-500',
    gradientFrom: 'from-blue-500/20',
    gradientTo: 'to-blue-500/0',
  },
  {
    id: 'knowledge',
    icon: Brain,
    iconColor: 'text-amber-500',
    iconBg: 'bg-amber-50 dark:bg-amber-500/10',
    dotColor: 'bg-amber-500',
    gradientFrom: 'from-amber-500/20',
    gradientTo: 'to-amber-500/0',
  },
  {
    id: 'analytics',
    icon: BarChart2,
    iconColor: 'text-emerald-500',
    iconBg: 'bg-emerald-50 dark:bg-emerald-500/10',
    dotColor: 'bg-emerald-500',
    gradientFrom: 'from-emerald-500/20',
    gradientTo: 'to-emerald-500/0',
  },
  {
    id: 'links',
    icon: Link2,
    iconColor: 'text-pink-500',
    iconBg: 'bg-pink-50 dark:bg-pink-500/10',
    dotColor: 'bg-pink-500',
    gradientFrom: 'from-pink-500/20',
    gradientTo: 'to-pink-500/0',
  },
  {
    id: 'settings',
    icon: Settings,
    iconColor: 'text-zinc-500 dark:text-zinc-400',
    iconBg: 'bg-zinc-100 dark:bg-zinc-800/50',
    dotColor: 'bg-zinc-500 dark:bg-zinc-400',
    gradientFrom: 'from-zinc-500/20',
    gradientTo: 'to-zinc-500/0',
  },
];

export function OnboardingTour({ isOpen, onComplete }: OnboardingTourProps) {
  const { t } = useLanguage();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');

  const totalSteps = tourFeatures.length;
  const feature = tourFeatures[currentStep];
  const Icon = feature.icon;

  const stepTitle =
    t(`tour.steps.${feature.id}.title`) ||
    t(`nav.${feature.id}`) ||
    feature.id;

  const stepDescription =
    t(`tour.steps.${feature.id}.description`) ||
    '';

  const stepTip =
    t(`tour.steps.${feature.id}.tip`) || '';

  const handleNext = () => {
    setDirection('forward');
    setCurrentStep((s) => s + 1);
  };

  const handlePrev = () => {
    setDirection('backward');
    setCurrentStep((s) => s - 1);
  };

  const handleComplete = async () => {
    setLoading(true);
    try {
      await onComplete();
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    handleComplete();
  };

  const variants = {
    enter: (direction: 'forward' | 'backward') => ({
      x: direction === 'forward' ? 50 : -50,
      opacity: 0,
      scale: 0.95
    }),
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1
    },
    exit: (direction: 'forward' | 'backward') => ({
      zIndex: 0,
      x: direction === 'forward' ? -50 : 50,
      opacity: 0,
      scale: 0.95
    })
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen}>
      <DialogContent
        className="sm:max-w-[560px] p-0 overflow-hidden bg-white/90 dark:bg-background/95 backdrop-blur-3xl border border-white/20 dark:border-white/10 sm:rounded-[40px] shadow-[0_0_50px_rgba(0,0,0,0.05)] dark:shadow-[0_0_50px_rgba(0,0,0,0.5)]"
        showCloseButton={false}
      >
        {/* Dynamic Background Glow based on active step */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[40px] z-0">
          <AnimatePresence mode="popLayout">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              className={`absolute top-0 right-0 w-[400px] h-[400px] bg-gradient-to-br ${feature.gradientFrom} to-transparent opacity-60 blur-[80px] -translate-y-1/2 translate-x-1/4`}
            />
          </AnimatePresence>
        </div>

        <div className="relative z-10 px-8 pt-8 pb-8 flex flex-col h-full min-h-[520px]">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex gap-2">
              {tourFeatures.map((_, i) => (
                <motion.div
                  key={i}
                  className={`h-1.5 rounded-full ${i === currentStep ? feature.dotColor : 'bg-zinc-200 dark:bg-zinc-800'}`}
                  initial={false}
                  animate={{
                    width: i === currentStep ? 32 : 12,
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                />
              ))}
            </div>
            <button
              onClick={handleSkip}
              className="group flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-white/5 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-all"
            >
              <X className="w-3.5 h-3.5 group-hover:rotate-90 transition-transform duration-300" />
              {t('tour.skip') || 'Atla'}
            </button>
          </div>

          {/* Content Body */}
          <div className="flex-1 relative flex flex-col items-center justify-center min-h-[300px]">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={currentStep}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="absolute inset-0 flex flex-col items-center text-center mt-2"
              >
                <motion.div 
                  initial={{ scale: 0.8, rotate: -10 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", bounce: 0.5, delay: 0.1 }}
                  className={`relative w-28 h-28 rounded-[28px] flex items-center justify-center mb-8 shadow-xl ${feature.iconBg} border border-white/50 dark:border-white/5`}
                >
                  <div className={`absolute inset-0 bg-gradient-to-tr ${feature.gradientFrom} to-transparent rounded-[28px] opacity-50`} />
                  <Icon className={`relative z-10 w-12 h-12 ${feature.iconColor}`} />
                  {/* Subtle pulsing ring */}
                  <div className={`absolute inset-0 rounded-[28px] border-2 border-current opacity-10 animate-ping`} style={{ animationDuration: '3s', color: 'inherit' }} />
                </motion.div>

                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="space-y-4"
                >
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-100 dark:bg-white/5 text-[10px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                     <Sparkles className="w-3 h-3" />
                     {t('tour.featureLabel') || 'Özellik'} {currentStep + 1}/{totalSteps}
                  </div>
                  <h2 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
                    {stepTitle}
                  </h2>
                  <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-[400px] mx-auto">
                    {stepDescription || t(`tour.steps.${feature.id}.fallback`) || 'Bu bölümde profilinizi ve ayarlarınızı yönetebilirsiniz.'}
                  </p>
                </motion.div>
                
                {stepTip && (
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="mt-6 flex items-center gap-3 rounded-2xl border border-white/40 dark:border-white/5 bg-white/60 dark:bg-background/60 backdrop-blur-xl px-4 py-3.5 max-w-[420px] shadow-sm mx-auto"
                  >
                    <div className="w-8 h-8 rounded-full flex items-center justify-center bg-emerald-500/10 text-emerald-500 shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 text-left leading-snug">{stepTip}</p>
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer Controls */}
          <div className="mt-8 pt-6 border-t border-zinc-100 dark:border-white/5 flex items-center gap-4 relative z-20">
            <Button
              variant="outline"
              onClick={handlePrev}
              disabled={currentStep === 0 || loading}
              className="h-14 px-6 rounded-full border-zinc-200 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-white/5 font-semibold text-zinc-700 dark:text-zinc-300 disabled:opacity-30 transition-all hover:scale-[1.02] active:scale-95 bg-white dark:bg-transparent"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t('common.back') || 'Geri'}
            </Button>

            <Button
              onClick={currentStep < totalSteps - 1 ? handleNext : handleComplete}
              disabled={loading}
              className={`flex-1 h-14 rounded-full font-bold text-white shadow-lg transition-all hover:scale-[1.02] active:scale-95 text-sm ${
                 currentStep === totalSteps - 1 
                 ? 'bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 shadow-emerald-500/25 border-none text-white' 
                 : 'bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200 dark:shadow-white/10'
              }`}
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : currentStep < totalSteps - 1 ? (
                <>
                  {t('common.next') || 'Devam Et'}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              ) : (
                <>
                  {t('onboarding.buttons.finish') || 'Keşfetmeye Başla'}
                  <CheckCircle2 className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
