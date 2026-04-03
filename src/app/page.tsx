'use client';

import React, { useState, useEffect } from 'react';
import { MealScanner } from '@/components/meal/MealScanner';
import { NutrientDisplay } from '@/components/meal/NutrientDisplay';
import { MealHistory } from '@/components/meal/MealHistory';
import { DailyDashboard } from '@/components/meal/DailyDashboard';
import { Pricing } from '@/components/pricing/Pricing';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { AuthScreen } from '@/components/auth/auth-screen';
import { type AnalyzeMealOutput } from '@/ai/flows/analyze-meal-flow';
import { useUser, useAuth, FirebaseClientProvider, useFirestore, useDoc, useMemoFirebase, setDocumentNonBlocking } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Zap, ChevronLeft, Settings } from 'lucide-react';
import { Toaster } from '@/components/ui/toaster';
import { SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

export default function CalorieSnapApp() {
  return (
    <FirebaseClientProvider>
      <CalorieSnapContent />
      <Toaster />
    </FirebaseClientProvider>
  );
}

function CalorieSnapContent() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const db = useFirestore();
  const { toast } = useToast();
  const [analysis, setAnalysis] = useState<AnalyzeMealOutput | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [view, setView] = useState<'main' | 'result'>('main');

  // Fetch user profile for plan status
  const profileRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);
  const { data: profile } = useDoc(profileRef);

  // Subscription Expiry Logic with Overflow Protection
  useEffect(() => {
    if (profile?.plan && profile.plan !== 'free' && profile.planExpiry) {
      const expiryDate = new Date(profile.planExpiry);
      const now = new Date();
      const diff = expiryDate.getTime() - now.getTime();
      
      const revertPlan = () => {
        if (db && user) {
          const userRef = doc(db, 'users', user.uid);
          setDocumentNonBlocking(userRef, { plan: 'free' }, { merge: true });
          toast({
            title: "Plan Expired",
            description: "Your subscription period has ended. Plan reverted to Free.",
          });
        }
      };

      if (diff <= 0) {
        // Only revert if the date is actually in the past
        revertPlan();
      } else {
        // setTimeout has a max value of 2147483647ms (approx 24.8 days)
        // 30 days is ~2592000000ms, which causes immediate execution if not capped.
        const MAX_TIMEOUT = 2147483647;
        if (diff < MAX_TIMEOUT) {
          const timer = setTimeout(revertPlan, diff);
          return () => clearTimeout(timer);
        }
        // If it's longer than 24 days, we don't set a timer. 
        // The check on next page load will handle it.
      }
    }
  }, [profile?.plan, profile?.planExpiry, db, user, toast]);

  const handleAnalysisComplete = (data: AnalyzeMealOutput) => {
    setAnalysis(data);
    setView('result');
  };

  const handleHistorySelect = (data: AnalyzeMealOutput) => {
    setAnalysis(data);
    setView('result');
  };

  const backToMain = () => {
    setView('main');
    setAnalysis(null);
  };

  if (isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Zap className="w-12 h-12 text-primary animate-pulse" />
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DailyDashboard />;
      case 'scan':
        return (
          <div className="space-y-10">
            <section className="space-y-4">
              <MealScanner onAnalysisComplete={handleAnalysisComplete} />
            </section>
          </div>
        );
      case 'history':
        return (
          <div className="space-y-6">
            <div className="flex items-center gap-3 border-b pb-4">
              <div className="p-2 bg-primary/10 rounded-xl">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-2xl font-black text-primary">Your History</h2>
            </div>
            <MealHistory onMealSelect={handleHistorySelect} />
          </div>
        );
      case 'pricing':
        return <Pricing />;
      default:
        return (
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
            <Settings className="w-12 h-12 text-muted-foreground/20 mb-4" />
            <h2 className="text-xl font-bold">Coming Soon</h2>
            <p className="text-muted-foreground">This feature is currently under development.</p>
          </div>
        );
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-background animate-in fade-in duration-500">
      <AppSidebar currentTab={activeTab} onTabChange={(tab) => { setActiveTab(tab); setView('main'); }} />
      
      <SidebarInset className="flex flex-col bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/5 via-background to-background">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/60 px-4 backdrop-blur-md sm:px-8">
          <SidebarTrigger className="-ml-1" />
          <div className="h-4 w-px bg-border" />
          <div className="flex flex-1 items-center justify-between">
            <h1 className="text-lg font-black tracking-tight text-primary sm:text-xl capitalize">
              {activeTab === 'pricing' ? 'Upgrade' : (activeTab === 'scan' ? 'CalorieSnap' : activeTab)}
            </h1>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">
          <div className={`mx-auto transition-all duration-500 ${activeTab === 'pricing' ? 'max-w-6xl' : 'max-w-xl'}`}>
            {view === 'main' ? (
              <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                {renderTabContent()}
              </div>
            ) : (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <Button variant="ghost" onClick={backToMain} className="rounded-full hover:bg-primary/5">
                  <ChevronLeft className="mr-1 w-4 h-4" /> Back to App
                </Button>
                {analysis && <NutrientDisplay analysis={analysis} />}
                <Button className="w-full rounded-2xl h-14 font-bold text-lg shadow-lg shadow-primary/20" onClick={backToMain}>
                  Done
                </Button>
              </div>
            )}
          </div>
        </main>

        <footer className="text-center text-[10px] text-muted-foreground/40 py-8 uppercase tracking-widest font-bold">
          AI Analysis Powered • Precision Nutrition
        </footer>
      </SidebarInset>
    </div>
  );
}
