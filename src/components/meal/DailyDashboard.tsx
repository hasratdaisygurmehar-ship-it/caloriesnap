'use client';

import React from 'react';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Loader2, Zap, Trophy, Flame } from 'lucide-react';
import { format, isToday } from 'date-fns';

export const DailyDashboard: React.FC = () => {
  const { user } = useUser();
  const db = useFirestore();

  // Fetch all summaries for today's calculation
  // In a real app, we'd query by date, but for MVP we'll fetch recent and filter
  const mealsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'users', user.uid, 'mealEntries'),
      orderBy('captureTimestamp', 'desc'),
      limit(20)
    );
  }, [db, user]);

  const { data: meals, isLoading: mealsLoading } = useCollection(mealsQuery);
  const [dailyTotals, setDailyTotals] = React.useState({
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    count: 0
  });
  const [isCalculating, setIsCalculating] = React.useState(true);

  React.useEffect(() => {
    async function calculateTotals() {
      if (!meals || !db || !user) {
        setIsCalculating(false);
        return;
      }

      let cal = 0, pro = 0, carb = 0, fat = 0, count = 0;

      for (const meal of meals) {
        if (isToday(new Date(meal.captureTimestamp))) {
          // We need the summary for each meal to get nutrients
          // For speed, we try to fetch summaries. 
          // Note: In production, we'd denormalize daily totals into a 'dailyLog' doc.
          try {
            const summaryRef = collection(db, 'users', user.uid, 'mealEntries', meal.id, 'mealNutrientSummaries');
            const summarySnap = await getDocs(summaryRef);
            if (!summarySnap.empty) {
              const data = summarySnap.docs[0].data();
              cal += data.totalCalories || 0;
              pro += data.totalProteinGrams || 0;
              carb += data.totalCarbohydratesGrams || 0;
              fat += data.totalFatGrams || 0;
              count++;
            }
          } catch (e) {
            console.error("Error fetching summary for daily total", e);
          }
        }
      }

      setDailyTotals({ calories: cal, protein: pro, carbs: carb, fat: fat, count });
      setIsCalculating(false);
    }

    calculateTotals();
  }, [meals, db, user]);

  const GOALS = {
    calories: 2000,
    protein: 150,
    carbs: 250,
    fat: 70
  };

  if (mealsLoading || isCalculating) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Crunching Numbers...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-primary tracking-tight">Today</h2>
          <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider">
            {format(new Date(), 'EEEE, MMMM do')}
          </p>
        </div>
        <div className="p-3 bg-accent/10 rounded-2xl">
          <Flame className="w-8 h-8 text-accent animate-pulse" />
        </div>
      </div>

      {/* Main Calorie Card */}
      <Card className="border-none shadow-xl bg-primary text-primary-foreground rounded-[2.5rem] overflow-hidden">
        <CardContent className="p-8 space-y-6">
          <div className="flex justify-between items-end">
            <div>
              <span className="block text-6xl font-black leading-none">{dailyTotals.calories}</span>
              <span className="text-xs font-bold uppercase tracking-[0.2em] opacity-80">Calories Consumed</span>
            </div>
            <div className="text-right">
              <span className="block text-2xl font-black opacity-60">/{GOALS.calories}</span>
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">Daily Goal</span>
            </div>
          </div>
          
          <div className="space-y-2">
            <Progress 
              value={(dailyTotals.calories / GOALS.calories) * 100} 
              className="h-3 bg-white/20 [&>div]:bg-white" 
            />
            <p className="text-[10px] font-bold uppercase text-right tracking-widest">
              {Math.max(0, GOALS.calories - dailyTotals.calories)} kcal remaining
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Macro Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: 'Protein', value: dailyTotals.protein, goal: GOALS.protein, unit: 'g', color: 'bg-orange-500' },
          { label: 'Carbs', value: dailyTotals.carbs, goal: GOALS.carbs, unit: 'g', color: 'bg-blue-500' },
          { label: 'Fat', value: dailyTotals.fat, goal: GOALS.fat, unit: 'g', color: 'bg-yellow-500' },
        ].map((macro) => (
          <Card key={macro.label} className="border-none shadow-sm bg-white/50 backdrop-blur-sm rounded-3xl">
            <CardContent className="p-5 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">{macro.label}</span>
                <span className="text-sm font-black">{macro.value}{macro.unit}</span>
              </div>
              <Progress value={(macro.value / macro.goal) * 100} className={`h-2 [&>div]:${macro.color}`} />
              <span className="block text-[10px] text-right font-bold text-muted-foreground">Goal: {macro.goal}{macro.unit}</span>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Activity Summary */}
      <Card className="border-none shadow-sm bg-white/80 rounded-[2rem]">
        <CardContent className="p-6 flex items-center gap-6">
          <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Trophy className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h4 className="font-black text-lg">Daily Streak</h4>
            <p className="text-sm text-muted-foreground">You've logged {dailyTotals.count} meals today. Keep it up!</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
