'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Zap, ShieldCheck, ExternalLink, QrCode } from 'lucide-react';
import { useFirestore, useUser, useDoc, useMemoFirebase, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

export function Pricing() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [isConfirming, setIsConfirming] = useState<string | null>(null);

  const profileRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile } = useDoc(profileRef);
  const currentPlan = profile?.plan || 'free';

  // The direct URL for the QR code image
  const qrUrl = "https://iili.io/B9pZsTu.png";

  const handleStartPayment = (planId: string) => {
    if (planId === 'pro') {
      window.open('https://paypal.me/daisyhasratlove/1USD', '_blank');
    } else if (planId === 'qr_pro') {
      window.open(qrUrl, '_blank');
    }
    setIsConfirming(planId);
    
    toast({
      title: planId === 'pro' ? "Payment Link Opened" : "QR Code Opened",
      description: planId === 'pro' 
        ? "Please complete your payment on PayPal, then return here to confirm."
        : "The QR code has opened in a new tab. Scan it to pay, then return here to confirm.",
    });
  };

  const handleConfirmPayment = (planId: string) => {
    if (!user || !db) return;
    
    const userRef = doc(db, 'users', user.uid);
    // Set expiry for 5 seconds for testing (5000ms)
    const fiveSecondsInMs = 5000;
    const expiryDate = new Date(Date.now() + fiveSecondsInMs).toISOString();
    
    setDocumentNonBlocking(userRef, { 
      plan: planId,
      planExpiry: expiryDate
    }, { merge: true });
    
    setIsConfirming(null);
    toast({
      title: "Payment Confirmed!",
      description: `Welcome to ${planId.toUpperCase()}! Your features are unlocked for 5 seconds (Testing Mode).`,
    });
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
      id: 'free',
      icon: ShieldCheck
    },
    {
      name: 'Pro',
      price: '$1',
      priceDetail: '(92 Rs)',
      description: 'Unlock the power of AI scanning via PayPal.',
      features: [
        'Everything in Free',
        'Unlimited AI Meal Scans',
        'Itemized food breakdown',
        'Full History access'
      ],
      id: 'pro',
      popular: true,
      icon: Zap
    },
    {
      name: 'QR Pro',
      price: '$1',
      priceDetail: '(92 Rs)',
      description: 'Pay via QR for instant Pro access.',
      features: [
        'Everything in Pro',
        'No PayPal account needed',
        'Fast manual verification',
        'Scan with any UPI app'
      ],
      id: 'qr_pro',
      icon: QrCode
    }
  ];

  return (
    <div className="space-y-8 py-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-black text-primary tracking-tight sm:text-4xl">Choose Your Plan</h2>
        <p className="text-sm text-muted-foreground font-medium">Upgrade for precision AI nutritional insights.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
        {plans.map((plan) => {
          const isCurrentPlan = currentPlan === plan.id;
          const isPaid = plan.id !== 'free';

          return (
            <Card 
              key={plan.id} 
              className={`relative border-none shadow-xl rounded-[2rem] overflow-hidden transition-all hover:scale-[1.01] flex flex-col min-h-[250px] ${plan.popular ? 'bg-primary text-primary-foreground ring-4 ring-primary/10' : 'bg-white/80 backdrop-blur-md'}`}
            >
              {plan.popular && (
                <div className="absolute top-4 right-4">
                  <Badge className="bg-white text-primary font-black px-2 py-0.5 uppercase tracking-widest text-[9px] shadow-sm">
                    Popular
                  </Badge>
                </div>
              )}
              <CardHeader className="p-6 pb-2">
                <div className="flex items-center gap-3 mb-1">
                  <div className={`p-2 rounded-xl ${plan.popular ? 'bg-white/20' : 'bg-primary/10'}`}>
                    <plan.icon className={`w-5 h-5 ${plan.popular ? 'text-white' : 'text-primary'}`} />
                  </div>
                  <CardTitle className="text-2xl font-black">{plan.name}</CardTitle>
                </div>
                <CardDescription className={`text-xs font-medium leading-tight ${plan.popular ? 'text-white/80' : 'text-muted-foreground'}`}>
                  {plan.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="px-6 space-y-4 flex-1">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl font-black">{plan.price}</span>
                  {plan.priceDetail && <span className="text-xl font-bold opacity-80">{plan.priceDetail}</span>}
                  <span className={`text-[10px] font-bold uppercase tracking-widest opacity-60`}>/ month</span>
                </div>

                <ul className="space-y-1.5">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-xs font-bold">
                      <div className={`rounded-full p-0.5 ${plan.popular ? 'bg-white/20' : 'bg-primary/10'}`}>
                        <Check className={`w-3 h-3 flex-shrink-0 ${plan.popular ? 'text-white' : 'text-primary'}`} />
                      </div>
                      <span className={plan.popular ? 'opacity-90' : 'text-foreground/80'}>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter className="p-6 pt-0">
                {isCurrentPlan ? (
                  <Button disabled className="w-full h-12 rounded-xl font-black text-base bg-muted text-muted-foreground">
                    Current Plan
                  </Button>
                ) : isPaid ? (
                  <div className="w-full space-y-2">
                    {isConfirming !== plan.id ? (
                      <Button 
                        className={`w-full h-12 rounded-xl font-black text-base shadow-lg transition-transform active:scale-95 ${plan.popular ? 'bg-white text-primary hover:bg-white/90' : 'bg-primary text-primary-foreground'} shadow-black/10`}
                        onClick={() => handleStartPayment(plan.id)}
                      >
                        {plan.id === 'pro' ? <ExternalLink className="mr-1.5 w-4 h-4" /> : <QrCode className="mr-1.5 w-4 h-4" />}
                        {plan.id === 'pro' ? 'Pay via PayPal' : 'Pay by scanning QR'}
                      </Button>
                    ) : (
                      <div className="space-y-1.5 animate-in zoom-in-95 duration-300">
                        <Button 
                          className="w-full h-12 rounded-xl font-black text-base shadow-lg bg-accent text-accent-foreground hover:bg-accent/90 shadow-accent/20"
                          onClick={() => handleConfirmPayment(plan.id)}
                        >
                          Confirm Payment
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className={`h-8 text-xs ${plan.popular ? 'text-white/70 hover:text-white hover:bg-white/10' : 'text-muted-foreground hover:text-foreground'} w-full font-bold`}
                          onClick={() => setIsConfirming(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <Button variant="outline" className="w-full h-12 rounded-xl font-black text-base border-2">
                    Select Plan
                  </Button>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <p className="text-center text-[9px] text-muted-foreground/40 font-bold uppercase tracking-[0.3em] pt-4">
        Secure Payments • Manual Verification • Instant Activation
      </p>
    </div>
  );
}