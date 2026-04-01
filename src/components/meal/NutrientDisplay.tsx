
'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { type AnalyzeMealOutput } from '@/ai/flows/analyze-meal-flow';
import { Badge } from '@/components/ui/badge';
import { UtensilsCrossed, ChevronRight } from 'lucide-react';

interface NutrientDisplayProps {
  analysis: AnalyzeMealOutput;
}

export const NutrientDisplay: React.FC<NutrientDisplayProps> = ({ analysis }) => {
  const { mealName, nutrients, reasoning, items = [] } = analysis;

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
        <div className="flex items-center gap-2 mb-1">
          <Badge variant="secondary" className="bg-primary/10 text-primary border-none font-bold uppercase tracking-widest text-[10px]">
            Analysis Complete
          </Badge>
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
            {Math.round(analysis.confidence * 100)}% Confidence
          </div>
        </div>
        <CardTitle className="text-3xl font-black text-primary leading-tight">{mealName}</CardTitle>
        <p className="text-sm text-muted-foreground font-medium leading-relaxed italic">"{reasoning}"</p>
      </CardHeader>
      
      <CardContent className="px-0 space-y-8">
        {/* Main Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-primary/5 rounded-3xl p-6 text-center border border-primary/10 shadow-sm">
            <span className="block text-5xl font-black text-primary">{nutrients.totalCalories}</span>
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Calories</span>
          </div>
          <div className="grid grid-cols-1 gap-2">
            <div className="bg-orange-500/5 rounded-2xl p-3 border border-orange-500/10 flex flex-col justify-center">
              <span className="text-lg font-black text-orange-600">{nutrients.totalProteinGrams}g</span>
              <span className="text-[10px] font-bold text-orange-600/70 uppercase">Protein</span>
            </div>
            <div className="bg-blue-500/5 rounded-2xl p-3 border border-blue-500/10 flex flex-col justify-center">
              <span className="text-lg font-black text-blue-600">{nutrients.totalCarbohydratesGrams}g</span>
              <span className="text-[10px] font-bold text-blue-600/70 uppercase">Carbs</span>
            </div>
          </div>
        </div>

        {/* Individual Items Breakdown */}
        <div className="space-y-4">
          <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2 text-primary/60">
            <UtensilsCrossed className="w-4 h-4" /> Itemized Breakdown
          </h3>
          <div className="space-y-3">
            {items.map((item, idx) => (
              <div key={idx} className="bg-white/40 backdrop-blur-sm rounded-2xl p-4 border border-white/60 shadow-sm animate-in fade-in slide-in-from-right-4 duration-300" style={{ animationDelay: `${idx * 100}ms` }}>
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-black text-foreground">{item.name}</h4>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase">{item.portion}</p>
                  </div>
                  <Badge variant="outline" className="font-black text-primary border-primary/20">
                    {item.calories} kcal
                  </Badge>
                </div>
                <div className="flex gap-4 text-[10px] font-bold uppercase tracking-tighter">
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                    <span>P: {item.protein}g</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                    <span>C: {item.carbohydrates}g</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-yellow-500" />
                    <span>F: {item.fat}g</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Macros Progress */}
        <div className="space-y-4 pt-4 border-t border-primary/10">
          <NutrientRow label="Total Protein" value={nutrients.totalProteinGrams} unit="g" color="[&>div]:bg-orange-500" max={50} />
          <NutrientRow label="Total Carbs" value={nutrients.totalCarbohydratesGrams} unit="g" color="[&>div]:bg-blue-500" max={100} />
          <NutrientRow label="Total Fat" value={nutrients.totalFatGrams} unit="g" color="[&>div]:bg-yellow-500" max={40} />
        </div>

        <div className="grid grid-cols-3 gap-2 pt-4 border-t border-primary/10">
          <div className="bg-muted/30 rounded-xl p-3 text-center">
            <span className="block font-black text-sm">{nutrients.fiberGrams || 0}g</span>
            <span className="text-[10px] text-muted-foreground font-bold uppercase">Fiber</span>
          </div>
          <div className="bg-muted/30 rounded-xl p-3 text-center">
            <span className="block font-black text-sm">{nutrients.sugarGrams || 0}g</span>
            <span className="text-[10px] text-muted-foreground font-bold uppercase">Sugar</span>
          </div>
          <div className="bg-muted/30 rounded-xl p-3 text-center">
            <span className="block font-black text-sm">{nutrients.sodiumMilligrams || 0}mg</span>
            <span className="text-[10px] text-muted-foreground font-bold uppercase">Sodium</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
