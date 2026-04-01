
'use client';

import React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Zap, Star, ShieldCheck, Lock } from 'lucide-react';
import { useFirestore, useUser, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';

export function Pricing() {
  const { user } = useUser();
  const db = useFirestore();

  const handleUpgrade = (plan: string) => {
    if (!user || !db) return;
    const userRef = doc(db, 'users', user.uid);
    setDocumentNonBlocking(userRef, { plan: plan.toLowerCase() }, { merge: true });
  };

  const plans = [
    {
      name: 'Free',
      price: '$0',
      description: 'The basics for your health journey.',
      features: [
        'Daily Progress Dashboard',
        'Custom Calorie Goal',
        'Standard support'
      ],
      buttonText: 'Current Plan',
      variant: 'outline' as const,
      icon: ShieldCheck
    },
    {
      name: 'Pro',
      price: '$9.99',
      description: 'Unlock the power of AI scanning.',
      features: [
        'Everything in Free',
        'Unlimited AI Meal Scans',
        'Itemized food breakdown',
        'Full History access',
        'Priority AI analysis'
      ],
      buttonText: 'Upgrade to Pro',
      variant: 'default' as const,
      popular: true,
      icon: Zap
    },
    {
      name: 'Elite',
      price: '$19.99',
      description: 'The ultimate health companion.',
      features: [
        'Everything in Pro',
        'AI Nutrition Coaching',
        'PDF Macro Reports',
        'Advanced Analytics',
        'Family sharing'
      ],
      buttonText: 'Go Elite',
      variant: 'default' as const,
      icon: Star
    }
  ];

  return (
    <div className="space-y-10 py-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-black text-primary tracking-tight">Simple Pricing</h2>
        <p className="text-muted-foreground font-medium">Choose the plan that fits your lifestyle.</p>
      </div>

      <div className="grid gap-6">
        {plans.map((plan) => (
          <Card 
            key={plan.name} 
            className={`relative border-none shadow-xl rounded-[2.5rem] overflow-hidden transition-all hover:scale-[1.02] ${plan.popular ? 'bg-primary text-primary-foreground ring-4 ring-primary/20' : 'bg-white/80 backdrop-blur-sm'}`}
          >
            {plan.popular && (
              <div className="absolute top-6 right-6">
                <Badge className="bg-white text-primary font-black px-3 py-1 uppercase tracking-widest text-[10px]">
                  Most Popular
                </Badge>
              </div>
            )}
            <CardHeader className="pb-2">
              <div className="flex items-center gap-3 mb-2">
                <div className={`p-2 rounded-xl ${plan.popular ? 'bg-white/20' : 'bg-primary/10'}`}>
                  <plan.icon className={`w-5 h-5 ${plan.popular ? 'text-white' : 'text-primary'}`} />
                </div>
                <CardTitle className="text-2xl font-black">{plan.name}</CardTitle>
              </div>
              <CardDescription className={`font-medium ${plan.popular ? 'text-white/80' : 'text-muted-foreground'}`}>
                {plan.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-baseline gap-1">
                <span className="text-5xl font-black">{plan.price}</span>
                <span className={`text-sm font-bold uppercase tracking-widest opacity-60`}>/ month</span>
              </div>
              <ul className="space-y-3">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3 text-sm font-bold">
                    <Check className={`w-4 h-4 flex-shrink-0 ${plan.popular ? 'text-white' : 'text-primary'}`} />
                    <span className={plan.popular ? 'opacity-90' : 'text-foreground/80'}>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button 
                variant={plan.variant} 
                className={`w-full h-14 rounded-2xl font-black text-lg shadow-lg ${plan.popular ? 'bg-white text-primary hover:bg-white/90 shadow-black/10' : 'shadow-primary/10'}`}
                onClick={() => plan.name !== 'Free' && handleUpgrade(plan.name)}
              >
                {plan.buttonText}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      <p className="text-center text-[10px] text-muted-foreground/40 font-bold uppercase tracking-[0.3em]">
        Secure Payments • Cancel Anytime
      </p>
    </div>
  );
}
