'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useSession } from 'next-auth/react';
import { OnboardingModal } from './OnboardingModal';
import { OnboardingTour } from './OnboardingTour';

interface OnboardingContextType {
  isOnboarding: boolean;
  completeOnboarding: () => Promise<void>;
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const { data: session } = useSession();
  const [showModal, setShowModal] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [currentUsername, setCurrentUsername] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Check if onboarding is needed
  useEffect(() => {
    if (!session?.user?.id) return;

    const checkOnboardingStatus = async () => {
      try {
        const response = await fetch('/api/user/onboarding-status');
        const data = await response.json();
        
        if (!data.completed) {
          setCurrentUsername(session.user?.username || '');
          setShowModal(true);
        }
      } catch (error) {
        console.error('Failed to check onboarding status:', error);
      }
    };

    // Add slight delay to ensure UI is ready
    const timer = setTimeout(checkOnboardingStatus, 500);
    return () => clearTimeout(timer);
  }, [session?.user?.id]);

  const handleModalComplete = async (username: string, cvUrl?: string, gender?: string, avatarUrl?: string) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/user/update-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username,
          cvUrl,
          gender,
          avatarUrl,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to update profile');
      }

      // Extract knowledge from CV if available
      if (cvUrl) {
        try {
          await fetch('/api/user/extract-cv-knowledge', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cvUrl }),
          });
        } catch (error) {
          console.error('Failed to extract CV knowledge:', error);
          // Don't fail the onboarding if extraction fails
        }
      }

      setShowModal(false);
      setShowTour(true);
    } catch (error) {
      console.error('Failed to complete onboarding modal:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const completeOnboarding = async () => {
    try {
      const response = await fetch('/api/user/complete-onboarding', {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error('Failed to complete onboarding');
      }

      setShowTour(false);
    } catch (error) {
      console.error('Failed to complete onboarding:', error);
      throw error;
    }
  };

  return (
    <OnboardingContext.Provider value={{ isOnboarding: showModal || showTour, completeOnboarding }}>
      {children}

      <OnboardingModal
        isOpen={showModal}
        currentUsername={currentUsername}
        onComplete={handleModalComplete}
      />

      <OnboardingTour
        isOpen={showTour}
        onComplete={completeOnboarding}
      />
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (context === undefined) {
    throw new Error('useOnboarding must be used within OnboardingProvider');
  }
  return context;
}
