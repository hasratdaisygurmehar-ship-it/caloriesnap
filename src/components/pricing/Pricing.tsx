'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Zap, ShieldCheck, ExternalLink, QrCode, PlusCircle } from 'lucide-react';
import { useFirestore, useUser, useDoc, useMemoFirebase, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';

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

  const handleStartPayment = (planId: string) => {
    if (planId === 'pro') {
      window.open('https://paypal.me/daisyhasratlove/1USD', '_blank');
    }
    setIsConfirming(planId);
    
    toast({
      title: planId === 'pro' ? "Payment Link Opened" : "Scan QR Code",
      description: planId === 'pro' 
        ? "Please complete your payment on PayPal, then return here to confirm."
        : "Please scan the QR code and complete your payment, then click confirm.",
    });
  };

  const handleConfirmPayment = (planId: string) => {
    if (!user || !db) return;
    
    const userRef = doc(db, 'users', user.uid);
    // Set expiry to 5 seconds from now for testing
    const expiryDate = new Date(Date.now() + 5000).toISOString();
    
    setDocumentNonBlocking(userRef, { 
      plan: planId,
      planExpiry: expiryDate
    }, { merge: true });
    
    setIsConfirming(null);
    toast({
      title: "Payment Confirmed!",
      description: `Welcome to ${planId.toUpperCase()}! Your features are unlocked for 5 seconds.`,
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
      price: '$1 (92 Rs)',
      description: 'Unlock the power of AI scanning via PayPal.',
      features: [
        'Everything in Free',
        'Unlimited AI Meal Scans',
        'Itemized food breakdown',
        'Full History access',
        '5-Second Subscription'
      ],
      id: 'pro',
      popular: true,
      icon: Zap
    },
    {
      name: 'QR Pro',
      price: '$1 (92 Rs)',
      description: 'Pay via QR for instant Pro access.',
      features: [
        'Everything in Pro',
        'No PayPal account needed',
        'Fast manual verification',
        'Scan with any UPI app',
        '5-Second Subscription'
      ],
      id: 'qr_pro',
      icon: QrCode
    }
  ];

  const qrImageUrl = "https://i.freeimage.host/B9pZsTu.png";

  return (
    <div className="space-y-12 py-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-black text-primary tracking-tight sm:text-5xl">Choose Your Plan</h2>
        <p className="text-lg text-muted-foreground font-medium">Upgrade for precision AI nutritional insights.</p>
      </div>

      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-2">
        {plans.map((plan) => {
          const isCurrentPlan = currentPlan === plan.id;
          const isPaid = plan.id !== 'free';

          return (
            <Card 
              key={plan.id} 
              className={`relative border-none shadow-2xl rounded-[3rem] overflow-hidden transition-all hover:scale-[1.02] flex flex-col min-h-[600px] ${plan.popular ? 'bg-primary text-primary-foreground ring-8 ring-primary/10' : 'bg-white/80 backdrop-blur-md'}`}
            >
              {plan.popular && (
                <div className="absolute top-8 right-8">
                  <Badge className="bg-white text-primary font-black px-4 py-1.5 uppercase tracking-widest text-[11px] shadow-sm">
                    Most Popular
                  </Badge>
                </div>
              )}
              <CardHeader className="p-10 pb-4">
                <div className="flex items-center gap-4 mb-4">
                  <div className={`p-3 rounded-2xl ${plan.popular ? 'bg-white/20' : 'bg-primary/10'}`}>
                    <plan.icon className={`w-7 h-7 ${plan.popular ? 'text-white' : 'text-primary'}`} />
                  </div>
                  <CardTitle className="text-3xl font-black">{plan.name}</CardTitle>
                </div>
                <CardDescription className={`text-base font-medium leading-relaxed ${plan.popular ? 'text-white/80' : 'text-muted-foreground'}`}>
                  {plan.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="px-10 space-y-8 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-5xl font-black">{plan.price}</span>
                  <span className={`text-sm font-bold uppercase tracking-widest opacity-60`}>/ month</span>
                </div>

                {plan.id === 'qr_pro' && (
                  <div className="bg-white p-6 rounded-[2rem] shadow-inner flex items-center justify-center aspect-square mb-6 border-2 border-dashed border-primary/20 max-w-[280px] mx-auto">
                    <div className="relative w-full h-full">
                      <Image 
                        src={qrImageUrl} 
                        alt="Payment QR Code" 
                        fill 
                        className="object-contain" 
                        unoptimized
                      />
                    </div>
                  </div>
                )}

                <ul className="space-y-4">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-4 text-base font-bold">
                      <div className={`rounded-full p-1 ${plan.popular ? 'bg-white/20' : 'bg-primary/10'}`}>
                        <Check className={`w-4 h-4 flex-shrink-0 ${plan.popular ? 'text-white' : 'text-primary'}`} />
                      </div>
                      <span className={plan.popular ? 'opacity-90' : 'text-foreground/80'}>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter className="p-10 pt-0">
                {isCurrentPlan ? (
                  <Button disabled className="w-full h-16 rounded-[1.5rem] font-black text-xl bg-muted text-muted-foreground">
                    Current Plan
                  </Button>
                ) : isPaid ? (
                  <div className="w-full space-y-4">
                    {isConfirming !== plan.id ? (
                      <Button 
                        className={`w-full h-16 rounded-[1.5rem] font-black text-xl shadow-xl transition-transform active:scale-95 ${plan.popular ? 'bg-white text-primary hover:bg-white/90' : 'bg-primary text-primary-foreground'} shadow-black/10`}
                        onClick={() => handleStartPayment(plan.id)}
                      >
                        {plan.id === 'pro' ? <ExternalLink className="mr-3 w-6 h-6" /> : <QrCode className="mr-3 w-6 h-6" />}
                        {plan.id === 'pro' ? 'Pay with PayPal' : 'Pay by scanning QR'}
                      </Button>
                    ) : (
                      <div className="space-y-3 animate-in zoom-in-95 duration-300">
                        <Button 
                          className="w-full h-16 rounded-[1.5rem] font-black text-xl shadow-xl bg-accent text-accent-foreground hover:bg-accent/90 shadow-accent/20"
                          onClick={() => handleConfirmPayment(plan.id)}
                        >
                          Confirm Payment Done
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className={`h-12 text-base ${plan.popular ? 'text-white/70 hover:text-white hover:bg-white/10' : 'text-muted-foreground hover:text-foreground'} w-full font-bold`}
                          onClick={() => setIsConfirming(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <Button variant="outline" className="w-full h-16 rounded-[1.5rem] font-black text-xl border-2">
                    Select Plan
                  </Button>
                )}
              </CardFooter>
            </Card>
          );
        })}

        {/* Empty placeholder box */}
        <Card className="border-4 border-dashed border-muted-foreground/15 bg-transparent rounded-[3rem] flex flex-col items-center justify-center p-12 text-center opacity-40 min-h-[600px] hover:border-muted-foreground/30 transition-colors">
          <div className="p-6 rounded-full bg-muted-foreground/5 mb-6">
            <PlusCircle className="w-16 h-16 text-muted-foreground/20" />
          </div>
          <h3 className="text-2xl font-black text-muted-foreground/60 uppercase tracking-widest">More Coming Soon</h3>
          <p className="text-base font-medium text-muted-foreground/40 mt-4 max-w-[240px]">Customized coaching and family plans under development.</p>
        </Card>
      </div>

      <p className="text-center text-xs text-muted-foreground/40 font-bold uppercase tracking-[0.4em] pt-8">
        Secure Payments • Manual Verification for QR Scans • Instant Activation
      </p>
    </div>
  );
}
