
'use client';

import React, { useState, useEffect } from 'react';
import { MealScanner } from '@/components/meal/MealScanner';
import { NutrientDisplay } from '@/components/meal/NutrientDisplay';
import { MealHistory } from '@/components/meal/MealHistory';
import { type AnalyzeMealOutput } from '@/ai/flows/analyze-meal-flow';
import { useUser, useAuth, initiateAnonymousSignIn, FirebaseClientProvider } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Camera, Utensils, Zap, ChevronLeft } from 'lucide-react';
import { Toaster } from '@/components/ui/toaster';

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
  const [analysis, setAnalysis] = useState<AnalyzeMealOutput | null>(null);
  const [view, setView] = useState<'scan' | 'result'>('scan');

  useEffect(() => {
    if (!isUserLoading && !user && auth) {
      initiateAnonymousSignIn(auth);
    }
  }, [user, isUserLoading, auth]);

  const handleAnalysisComplete = (data: AnalyzeMealOutput) => {
    setAnalysis(data);
    setView('result');
  };

  const backToScan = () => {
    setView('scan');
    setAnalysis(null);
  };

  if (isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Zap className="w-12 h-12 text-primary animate-pulse" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background p-4 sm:p-8">
      <div className="max-w-md mx-auto space-y-8">
        {/* Header */}
        <header className="flex flex-col items-center gap-2 text-center">
          <div className="bg-primary text-primary-foreground p-3 rounded-2xl shadow-lg">
            <Utensils className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-primary">CalorieSnap</h1>
          <p className="text-muted-foreground font-medium">Smart nutrition, instantly.</p>
        </header>

        {view === 'scan' ? (
          <div className="space-y-10">
            <section className="space-y-4">
              <MealScanner onAnalysisComplete={handleAnalysisComplete} />
            </section>
            
            <section className="pt-4">
              <MealHistory />
            </section>
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Button variant="ghost" onClick={backToScan} className="rounded-full">
              <ChevronLeft className="mr-1 w-4 h-4" /> Back to Scanner
            </Button>
            {analysis && <NutrientDisplay analysis={analysis} />}
            <Button className="w-full rounded-2xl h-14 font-bold text-lg shadow-lg" onClick={backToScan}>
              Scan Another Meal
            </Button>
          </div>
        )}

        <footer className="text-center text-xs text-muted-foreground/60 py-8">
          AI-generated estimates • Always consult a professional
        </footer>
      </div>
    </main>
  );
}
