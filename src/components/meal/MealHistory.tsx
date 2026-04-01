
'use client';

import React, { useState } from 'react';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit, doc, getDoc } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { format } from 'date-fns';
import { Loader2, History, ChevronRight } from 'lucide-react';
import { type AnalyzeMealOutput } from '@/ai/flows/analyze-meal-flow';
import { toast } from '@/hooks/use-toast';

interface MealHistoryProps {
  onMealSelect?: (analysis: AnalyzeMealOutput) => void;
}

export const MealHistory: React.FC<MealHistoryProps> = ({ onMealSelect }) => {
  const { user } = useUser();
  const db = useFirestore();
  const [loadingMealId, setLoadingMealId] = useState<string | null>(null);

  const mealsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'users', user.uid, 'mealEntries'),
      orderBy('captureTimestamp', 'desc'),
      limit(10)
    );
  }, [db, user]);

  const { data: meals, isLoading } = useCollection(mealsQuery);

  const handleMealClick = async (meal: any) => {
    if (!db || !user || loadingMealId) return;
    
    setLoadingMealId(meal.id);
    try {
      const summaryDocRef = doc(db, 'users', user.uid, 'mealEntries', meal.id, 'mealNutrientSummaries', 'summary');
      const summarySnap = await getDoc(summaryDocRef);
      
      if (summarySnap.exists()) {
        const summaryData = summarySnap.data();
        
        // Reconstruct AnalyzeMealOutput structure
        const analysis: AnalyzeMealOutput = {
          mealName: meal.mealName,
          items: summaryData.items || [],
          confidence: summaryData.analysisConfidence || 0.9,
          reasoning: summaryData.reasoning || 'Historical scan analysis.',
          nutrients: {
            totalCalories: summaryData.totalCalories,
            totalProteinGrams: summaryData.totalProteinGrams,
            totalCarbohydratesGrams: summaryData.totalCarbohydratesGrams,
            totalFatGrams: summaryData.totalFatGrams,
            fiberGrams: summaryData.fiberGrams,
            sugarGrams: summaryData.sugarGrams,
            sodiumMilligrams: summaryData.sodiumMilligrams,
          }
        };
        
        onMealSelect?.(analysis);
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Nutrient summary not found for this meal.',
        });
      }
    } catch (error) {
      console.error('Error fetching meal summary:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to load meal details.',
      });
    } finally {
      setLoadingMealId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!meals || meals.length === 0) {
    return (
      <div className="text-center p-8 text-muted-foreground">
        <History className="mx-auto w-8 h-8 mb-2 opacity-20" />
        <p>No recent meals scanned yet.</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4">
      <h3 className="text-lg font-bold flex items-center gap-2">
        <History className="w-5 h-5" /> Recent Scans
      </h3>
      <div className="grid gap-3">
        {meals.map((meal) => (
          <Card 
            key={meal.id} 
            className={`overflow-hidden border-none shadow-sm transition-all cursor-pointer ${loadingMealId === meal.id ? 'opacity-60 pointer-events-none' : 'bg-white/50 hover:bg-white hover:shadow-md'}`}
            onClick={() => handleMealClick(meal)}
          >
            <CardContent className="p-3 flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-muted relative">
                <img src={meal.imageUrl} alt={meal.mealName} className="w-full h-full object-cover" />
                {loadingMealId === meal.id && (
                  <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                    <Loader2 className="w-6 h-6 animate-spin text-white" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold truncate">{meal.mealName}</h4>
                <p className="text-xs text-muted-foreground">
                  {format(new Date(meal.captureTimestamp), 'MMM d, h:mm a')}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground/30" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
