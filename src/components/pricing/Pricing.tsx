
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
    <div className="space-y-10 py-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-black text-primary tracking-tight">Choose Your Plan</h2>
        <p className="text-muted-foreground font-medium">Upgrade for precision AI nutritional insights.</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
        {plans.map((plan) => {
          const isCurrentPlan = currentPlan === plan.id;
          const isPaid = plan.id !== 'free';

          return (
            <Card 
              key={plan.id} 
              className={`relative border-none shadow-xl rounded-[2.5rem] overflow-hidden transition-all hover:scale-[1.01] ${plan.popular ? 'bg-primary text-primary-foreground ring-4 ring-primary/20' : 'bg-white/80 backdrop-blur-sm'}`}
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
                  <span className="text-4xl font-black">{plan.price}</span>
                  <span className={`text-sm font-bold uppercase tracking-widest opacity-60`}>/ month</span>
                </div>

                {plan.id === 'qr_pro' && (
                  <div className="bg-white p-4 rounded-3xl shadow-inner flex items-center justify-center aspect-square mb-4 border-2 border-dashed border-primary/20">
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
                {isCurrentPlan ? (
                  <Button disabled className="w-full h-14 rounded-2xl font-black text-lg bg-muted text-muted-foreground">
                    Current Plan
                  </Button>
                ) : isPaid ? (
                  <div className="w-full space-y-3">
                    {isConfirming !== plan.id ? (
                      <Button 
                        className={`w-full h-14 rounded-2xl font-black text-lg shadow-lg ${plan.popular ? 'bg-white text-primary hover:bg-white/90' : 'bg-primary text-primary-foreground'} shadow-black/10`}
                        onClick={() => handleStartPayment(plan.id)}
                      >
                        {plan.id === 'pro' ? <ExternalLink className="mr-2 w-5 h-5" /> : <QrCode className="mr-2 w-5 h-5" />}
                        {plan.id === 'pro' ? 'Pay with PayPal' : 'Pay by scanning QR'}
                      </Button>
                    ) : (
                      <div className="space-y-2 animate-in zoom-in-95 duration-300">
                        <Button 
                          className="w-full h-14 rounded-2xl font-black text-lg shadow-lg bg-accent text-accent-foreground hover:bg-accent/90"
                          onClick={() => handleConfirmPayment(plan.id)}
                        >
                          Confirm Payment Done
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className={`${plan.popular ? 'text-white/70 hover:text-white' : 'text-muted-foreground hover:text-foreground'} w-full`}
                          onClick={() => setIsConfirming(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <Button variant="outline" className="w-full h-14 rounded-2xl font-black text-lg">
                    Select Plan
                  </Button>
                )}
              </CardFooter>
            </Card>
          );
        })}

        {/* Empty placeholder box */}
        <Card className="border-2 border-dashed border-muted-foreground/20 bg-transparent rounded-[2.5rem] flex flex-col items-center justify-center p-12 text-center opacity-50 min-h-[400px]">
          <PlusCircle className="w-12 h-12 text-muted-foreground/30 mb-4" />
          <h3 className="text-xl font-black text-muted-foreground/60 uppercase tracking-widest">More Coming Soon</h3>
          <p className="text-sm font-medium text-muted-foreground/40 mt-2">Customized coaching and family plans.</p>
        </Card>
      </div>

      <p className="text-center text-[10px] text-muted-foreground/40 font-bold uppercase tracking-[0.3em]">
        Secure Payments • Manual Verification for QR Scans
      </p>
    </div>
  );
}
