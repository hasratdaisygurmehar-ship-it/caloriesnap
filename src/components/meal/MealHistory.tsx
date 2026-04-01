
'use client';

import React from 'react';
import { useCollection, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { Card, CardContent } from '@/components/ui/card';
import { format } from 'date-fns';
import { Loader2, History } from 'lucide-react';

export const MealHistory: React.FC = () => {
  const { user } = useUser();
  const db = useFirestore();

  const mealsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'users', user.uid, 'mealEntries'),
      orderBy('captureTimestamp', 'desc'),
      limit(10)
    );
  }, [db, user]);

  const { data: meals, isLoading } = useCollection(mealsQuery);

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
          <Card key={meal.id} className="overflow-hidden border-none shadow-sm bg-white/50 hover:bg-white transition-colors">
            <CardContent className="p-3 flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 bg-muted">
                <img src={meal.imageUrl} alt={meal.mealName} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold truncate">{meal.mealName}</h4>
                <p className="text-xs text-muted-foreground">
                  {format(new Date(meal.captureTimestamp), 'MMM d, h:mm a')}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
