
'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Check, Zap, ShieldCheck, ExternalLink, QrCode } from 'lucide-react';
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
        'Full History access'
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
        'Scan with any UPI app'
      ],
      id: 'qr_pro',
      icon: QrCode
    }
  ];

  const qrImageUrl = "https://i.freeimage.host/B9pZsTu.png";
  const promoImageUrl = "https://picsum.photos/seed/wellness/800/1000";

  return (
    <div className="space-y-12 py-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center space-y-4">
        <h2 className="text-4xl font-black text-primary tracking-tight sm:text-5xl">Choose Your Plan</h2>
        <p className="text-lg text-muted-foreground font-medium">Upgrade for precision AI nutritional insights.</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
        {plans.map((plan) => {
          const isCurrentPlan = currentPlan === plan.id;
          const isPaid = plan.id !== 'free';

          return (
            <Card 
              key={plan.id} 
              className={`relative border-none shadow-xl rounded-[2.5rem] overflow-hidden transition-all hover:scale-[1.01] flex flex-col min-h-[420px] ${plan.popular ? 'bg-primary text-primary-foreground ring-4 ring-primary/10' : 'bg-white/80 backdrop-blur-md'}`}
            >
              {plan.popular && (
                <div className="absolute top-6 right-6">
                  <Badge className="bg-white text-primary font-black px-3 py-1 uppercase tracking-widest text-[10px] shadow-sm">
                    Popular
                  </Badge>
                </div>
              )}
              <CardHeader className="p-8 pb-4">
                <div className="flex items-center gap-4 mb-2">
                  <div className={`p-2.5 rounded-2xl ${plan.popular ? 'bg-white/20' : 'bg-primary/10'}`}>
                    <plan.icon className={`w-6 h-6 ${plan.popular ? 'text-white' : 'text-primary'}`} />
                  </div>
                  <CardTitle className="text-2xl font-black">{plan.name}</CardTitle>
                </div>
                <CardDescription className={`text-sm font-medium leading-relaxed ${plan.popular ? 'text-white/80' : 'text-muted-foreground'}`}>
                  {plan.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="px-8 space-y-6 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-black">{plan.price}</span>
                  <span className={`text-[10px] font-bold uppercase tracking-widest opacity-60`}>/ month</span>
                </div>

                {plan.id === 'qr_pro' && (
                  <div className="bg-white p-4 rounded-[1.5rem] shadow-inner flex items-center justify-center aspect-square mb-4 border-2 border-dashed border-primary/20 max-w-[160px] mx-auto">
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

                <ul className="space-y-2">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-3 text-sm font-bold">
                      <div className={`rounded-full p-0.5 ${plan.popular ? 'bg-white/20' : 'bg-primary/10'}`}>
                        <Check className={`w-3.5 h-3.5 flex-shrink-0 ${plan.popular ? 'text-white' : 'text-primary'}`} />
                      </div>
                      <span className={plan.popular ? 'opacity-90' : 'text-foreground/80'}>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter className="p-8 pt-0">
                {isCurrentPlan ? (
                  <Button disabled className="w-full h-14 rounded-[1.25rem] font-black text-lg bg-muted text-muted-foreground">
                    Current Plan
                  </Button>
                ) : isPaid ? (
                  <div className="w-full space-y-3">
                    {isConfirming !== plan.id ? (
                      <Button 
                        className={`w-full h-14 rounded-[1.25rem] font-black text-lg shadow-lg transition-transform active:scale-95 ${plan.popular ? 'bg-white text-primary hover:bg-white/90' : 'bg-primary text-primary-foreground'} shadow-black/10`}
                        onClick={() => handleStartPayment(plan.id)}
                      >
                        {plan.id === 'pro' ? <ExternalLink className="mr-2 w-5 h-5" /> : <QrCode className="mr-2 w-5 h-5" />}
                        {plan.id === 'pro' ? 'Pay via PayPal' : 'Pay by scanning QR'}
                      </Button>
                    ) : (
                      <div className="space-y-2 animate-in zoom-in-95 duration-300">
                        <Button 
                          className="w-full h-14 rounded-[1.25rem] font-black text-lg shadow-lg bg-accent text-accent-foreground hover:bg-accent/90 shadow-accent/20"
                          onClick={() => handleConfirmPayment(plan.id)}
                        >
                          Confirm Payment
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          className={`h-10 text-sm ${plan.popular ? 'text-white/70 hover:text-white hover:bg-white/10' : 'text-muted-foreground hover:text-foreground'} w-full font-bold`}
                          onClick={() => setIsConfirming(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <Button variant="outline" className="w-full h-14 rounded-[1.25rem] font-black text-lg border-2">
                    Select Plan
                  </Button>
                )}
              </CardFooter>
            </Card>
          );
        })}

        <Card className="relative border-none shadow-xl rounded-[2.5rem] overflow-hidden min-h-[420px] group">
          <Image 
            src={promoImageUrl} 
            alt="Healthy Living" 
            fill 
            className="object-cover transition-transform duration-700 group-hover:scale-110"
            data-ai-hint="healthy living"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-8 text-white">
            <h3 className="text-2xl font-black mb-2 uppercase tracking-tighter">Your Journey Starts Here</h3>
            <p className="text-sm font-medium opacity-80 leading-relaxed">Join thousands of members achieving their goals with CalorieSnap AI.</p>
          </div>
        </Card>
      </div>

      <p className="text-center text-[10px] text-muted-foreground/40 font-bold uppercase tracking-[0.4em] pt-8">
        Secure Payments • Manual Verification • Instant Activation
      </p>
    </div>
  );
}
