
'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { type AnalyzeMealOutput } from '@/ai/flows/analyze-meal-flow';

interface NutrientDisplayProps {
  analysis: AnalyzeMealOutput;
}

export const NutrientDisplay: React.FC<NutrientDisplayProps> = ({ analysis }) => {
  const { mealName, nutrients, reasoning } = analysis;

  const NutrientRow = ({ label, value, unit, color, max = 100 }: { label: string, value: number, unit: string, color: string, max?: number }) => (
    <div className="space-y-1">
      <div className="flex justify-between text-sm font-medium">
        <span>{label}</span>
        <span className="text-muted-foreground">{value}{unit}</span>
      </div>
      <Progress value={(value / max) * 100} className={`h-2 ${color}`} />
    </div>
  );

  return (
    <Card className="w-full max-w-md mx-auto border-none shadow-none bg-transparent">
      <CardHeader className="px-0">
        <CardTitle className="text-2xl font-bold text-primary">{mealName}</CardTitle>
        <p className="text-sm text-muted-foreground italic">"{reasoning}"</p>
      </CardHeader>
      <CardContent className="px-0 space-y-6">
        <div className="bg-primary/5 rounded-2xl p-6 text-center">
          <span className="block text-4xl font-black text-primary">{nutrients.totalCalories}</span>
          <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Calories</span>
        </div>

        <div className="grid gap-4">
          <NutrientRow label="Protein" value={nutrients.totalProteinGrams} unit="g" color="[&>div]:bg-orange-500" max={50} />
          <NutrientRow label="Carbs" value={nutrients.totalCarbohydratesGrams} unit="g" color="[&>div]:bg-blue-500" max={100} />
          <NutrientRow label="Fat" value={nutrients.totalFatGrams} unit="g" color="[&>div]:bg-yellow-500" max={40} />
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4 border-t">
          <div className="text-center">
            <span className="block font-bold">{nutrients.fiberGrams || 0}g</span>
            <span className="text-xs text-muted-foreground">Fiber</span>
          </div>
          <div className="text-center">
            <span className="block font-bold">{nutrients.sugarGrams || 0}g</span>
            <span className="text-xs text-muted-foreground">Sugar</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
