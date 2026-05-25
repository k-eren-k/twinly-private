'use client';

import { useState } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useLanguage } from '@/components/LanguageProvider';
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
  gradientFrom: string;
  gradientTo: string;
}

const tourFeatures: TourFeature[] = [
  {
    id: 'overview',
    icon: LayoutDashboard,
    iconColor: 'text-violet-500',
    iconBg: 'bg-violet-50 dark:bg-violet-500/10',
    gradientFrom: 'from-violet-500/10',
    gradientTo: 'to-transparent',
  },
  {
    id: 'profile',
    icon: User,
    iconColor: 'text-blue-500',
    iconBg: 'bg-blue-50 dark:bg-blue-500/10',
    gradientFrom: 'from-blue-500/10',
    gradientTo: 'to-transparent',
  },
  {
    id: 'knowledge',
    icon: Brain,
    iconColor: 'text-amber-500',
    iconBg: 'bg-amber-50 dark:bg-amber-500/10',
    gradientFrom: 'from-amber-500/10',
    gradientTo: 'to-transparent',
  },
  {
    id: 'analytics',
    icon: BarChart2,
    iconColor: 'text-green-500',
    iconBg: 'bg-green-50 dark:bg-green-500/10',
    gradientFrom: 'from-green-500/10',
    gradientTo: 'to-transparent',
  },
  {
    id: 'links',
    icon: Link2,
    iconColor: 'text-pink-500',
    iconBg: 'bg-pink-50 dark:bg-pink-500/10',
    gradientFrom: 'from-pink-500/10',
    gradientTo: 'to-transparent',
  },
  {
    id: 'settings',
    icon: Settings,
    iconColor: 'text-zinc-500',
    iconBg: 'bg-zinc-100 dark:bg-zinc-800',
    gradientFrom: 'from-zinc-500/10',
    gradientTo: 'to-transparent',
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

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen}>
      <DialogContent
        className="sm:max-w-[520px] p-0 overflow-hidden bg-white dark:bg-[#0f0f0f] border-zinc-200 dark:border-zinc-800 sm:rounded-[32px] shadow-2xl"
        showCloseButton={false}
      >
        {/* Top gradient accent based on step */}
        <div
          className={`h-1.5 w-full bg-gradient-to-r transition-all duration-500 ${
            currentStep === 0
              ? 'from-violet-400 to-violet-600'
              : currentStep === 1
              ? 'from-blue-400 to-blue-600'
              : currentStep === 2
              ? 'from-amber-400 to-orange-500'
              : currentStep === 3
              ? 'from-green-400 to-emerald-600'
              : currentStep === 4
              ? 'from-pink-400 to-rose-500'
              : 'from-zinc-400 to-zinc-600'
          }`}
        />

        <div className="px-8 pt-7 pb-8 space-y-6">
          {/* Step dots */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              {tourFeatures.map((_, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setDirection(i > currentStep ? 'forward' : 'backward');
                    setCurrentStep(i);
                  }}
                  className={`rounded-full transition-all duration-300 ${
                    i === currentStep
                      ? 'w-6 h-2 bg-zinc-900 dark:bg-white'
                      : i < currentStep
                      ? 'w-2 h-2 bg-zinc-400 dark:bg-zinc-500'
                      : 'w-2 h-2 bg-zinc-200 dark:bg-zinc-800'
                  }`}
                />
              ))}
            </div>
            <button
              onClick={handleSkip}
              className="flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
            >
              <X className="w-3 h-3" />
              {t('tour.skip') || 'Geç'}
            </button>
          </div>

          {/* Icon & content area */}
          <div className={`relative rounded-3xl p-6 overflow-hidden bg-gradient-to-br ${feature.gradientFrom} ${feature.gradientTo} border border-zinc-100 dark:border-zinc-800`}>
            {/* Background icon watermark */}
            <Icon
              className={`absolute -right-4 -bottom-4 w-28 h-28 opacity-5 ${feature.iconColor}`}
              strokeWidth={1}
            />

            <div className="relative space-y-4">
              <div className={`inline-flex p-3.5 rounded-2xl ${feature.iconBg}`}>
                <Icon className={`w-7 h-7 ${feature.iconColor}`} />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-1">
                  {t('tour.featureLabel') || 'Özellik'} {currentStep + 1}/{totalSteps}
                </p>
                <h2 className="text-2xl font-bold text-zinc-900 dark:text-white leading-tight">
                  {stepTitle}
                </h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2 leading-relaxed">
                  {stepDescription || t(`tour.steps.${feature.id}.fallback`) || 'Bu bölümde profilinizi ve ayarlarınızı yönetebilirsiniz.'}
                </p>
              </div>

              {stepTip && (
                <div className="flex items-start gap-2.5 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-white/70 dark:bg-zinc-900/50 p-3">
                  <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-zinc-600 dark:text-zinc-300">{stepTip}</p>
                </div>
              )}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={handlePrev}
              disabled={currentStep === 0 || loading}
              className="h-12 px-5 rounded-full border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 disabled:opacity-40"
            >
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              {t('common.back') || 'Geri'}
            </Button>

            {currentStep < totalSteps - 1 ? (
              <Button
                onClick={handleNext}
                className="flex-1 h-12 rounded-full bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-100 text-white font-bold text-sm"
              >
                {t('common.next') || 'İleri'}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleComplete}
                disabled={loading}
                className="flex-1 h-12 rounded-full bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-100 text-white font-bold text-sm"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    {t('onboarding.buttons.finish') || 'Tamamla'}
                    <CheckCircle2 className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
