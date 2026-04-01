
'use client';

import React, { useState } from 'react';
import { useCollection, useFirestore, useUser, useDoc, useMemoFirebase, setDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, limit, getDocs, doc } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Loader2, Flame, Settings2 } from 'lucide-react';
import { format, isToday } from 'date-fns';

export const DailyDashboard: React.FC = () => {
  const { user } = useUser();
  const db = useFirestore();

  // Fetch user profile for goals
  const userProfileRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);
  const { data: profile, isLoading: profileLoading } = useDoc(userProfileRef);

  // Fetch meals for current day calculation
  const mealsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'users', user.uid, 'mealEntries'),
      orderBy('captureTimestamp', 'desc'),
      limit(20)
    );
  }, [db, user]);

  const { data: meals, isLoading: mealsLoading } = useCollection(mealsQuery);
  
  const [dailyTotals, setDailyTotals] = useState({
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    count: 0
  });
  const [isCalculating, setIsCalculating] = useState(true);
  const [newGoal, setNewGoal] = useState<string>('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Default goals if profile isn't set
  const GOALS = {
    calories: profile?.dailyCalorieGoal || 2000,
    protein: profile?.dailyProteinGoal || 150,
    carbs: profile?.dailyCarbsGoal || 250,
    fat: profile?.dailyFatGoal || 70
  };

  React.useEffect(() => {
    async function calculateTotals() {
      if (!meals || !db || !user) {
        setIsCalculating(false);
        return;
      }

      let cal = 0, pro = 0, carb = 0, fat = 0, count = 0;

      for (const meal of meals) {
        if (isToday(new Date(meal.captureTimestamp))) {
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

      setDailyTotals({ calories: Math.round(cal), protein: Math.round(pro), carbs: Math.round(carb), fat: Math.round(fat), count });
      setIsCalculating(false);
    }

    calculateTotals();
  }, [meals, db, user]);

  const handleUpdateGoal = () => {
    if (!db || !user || !newGoal) return;
    const goalValue = parseInt(newGoal);
    if (isNaN(goalValue)) return;

    const userRef = doc(db, 'users', user.uid);
    setDocumentNonBlocking(userRef, {
      userId: user.uid,
      dailyCalorieGoal: goalValue
    }, { merge: true });
    
    setIsDialogOpen(false);
    setNewGoal('');
  };

  if (mealsLoading || isCalculating || profileLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Loading Dashboard...</p>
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
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="rounded-2xl h-12 px-4 bg-white/50 backdrop-blur-sm shadow-sm border-none flex items-center gap-2">
              <Settings2 className="w-4 h-4 text-muted-foreground" />
              <span className="font-bold text-xs uppercase tracking-widest text-muted-foreground">Set Daily Goal</span>
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-[2rem] sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black text-primary">Set Daily Goal</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="goal" className="font-bold text-muted-foreground uppercase text-[10px] tracking-widest">Daily Calorie Target</Label>
                <Input
                  id="goal"
                  type="number"
                  placeholder={GOALS.calories.toString()}
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  className="h-14 rounded-2xl text-xl font-bold"
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleUpdateGoal} className="w-full h-14 rounded-2xl font-bold text-lg shadow-lg shadow-primary/20">
                Save Goal
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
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
            <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest">
              <span className="opacity-80">{Math.round((dailyTotals.calories / GOALS.calories) * 100)}% Reached</span>
              <span>{Math.max(0, GOALS.calories - dailyTotals.calories)} kcal left</span>
            </div>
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
          <div className="h-14 w-14 rounded-2xl bg-accent/10 flex items-center justify-center">
            <Flame className="w-8 h-8 text-accent animate-pulse" />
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
