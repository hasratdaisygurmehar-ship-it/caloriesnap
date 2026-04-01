'use client';

import React, { useState } from 'react';
import { useAuth, initiateEmailSignIn, initiateEmailSignUp, initiateAnonymousSignIn } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Utensils, Zap, Mail, Lock, UserPlus, LogIn, ChevronRight } from 'lucide-react';

export function AuthScreen() {
  const auth = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !auth) return;
    setIsLoading(true);
    initiateEmailSignIn(auth, email, password);
  };

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || !auth) return;
    setIsLoading(true);
    initiateEmailSignUp(auth, email, password);
  };

  const handleGuestSignIn = () => {
    if (!auth) return;
    setIsLoading(true);
    initiateAnonymousSignIn(auth);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center space-y-4 animate-in fade-in slide-in-from-top-4 duration-1000">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-2xl shadow-primary/30">
            <Utensils className="h-10 w-10" />
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-primary">CalorieSnap</h1>
          <p className="text-muted-foreground font-medium max-w-xs mx-auto">
            Instant nutritional insights from your meal photos. Join us to start tracking.
          </p>
        </div>

        <Tabs defaultValue="login" className="animate-in fade-in slide-in-from-bottom-8 duration-700 delay-300">
          <TabsList className="grid w-full grid-cols-2 rounded-2xl h-12 bg-muted/40 p-1">
            <TabsTrigger value="login" className="rounded-xl font-bold data-[state=active]:bg-white data-[state=active]:shadow-sm">Login</TabsTrigger>
            <TabsTrigger value="signup" className="rounded-xl font-bold data-[state=active]:bg-white data-[state=active]:shadow-sm">Sign Up</TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="mt-4">
            <Card className="border-none shadow-xl bg-white/80 backdrop-blur-sm rounded-[2rem]">
              <CardHeader className="text-center pb-2">
                <CardTitle className="text-2xl font-black">Welcome Back</CardTitle>
                <CardDescription className="font-medium text-muted-foreground">Sign in to your account</CardDescription>
              </CardHeader>
              <form onSubmit={handleSignIn}>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="you@example.com"
                        className="pl-10 h-11 rounded-xl"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        className="pl-10 h-11 rounded-xl"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-4">
                  <Button type="submit" className="w-full h-12 rounded-2xl font-bold text-lg shadow-lg shadow-primary/20" disabled={isLoading}>
                    {isLoading ? <Zap className="animate-spin w-5 h-5" /> : <LogIn className="mr-2 w-5 h-5" />}
                    Sign In
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>

          <TabsContent value="signup" className="mt-4">
            <Card className="border-none shadow-xl bg-white/80 backdrop-blur-sm rounded-[2rem]">
              <CardHeader className="text-center pb-2">
                <CardTitle className="text-2xl font-black">Create Account</CardTitle>
                <CardDescription className="font-medium text-muted-foreground">Join CalorieSnap today</CardDescription>
              </CardHeader>
              <form onSubmit={handleSignUp}>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="new-email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="new-email"
                        type="email"
                        placeholder="you@example.com"
                        className="pl-10 h-11 rounded-xl"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-password">Create Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="new-password"
                        type="password"
                        placeholder="••••••••"
                        className="pl-10 h-11 rounded-xl"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-4">
                  <Button type="submit" className="w-full h-12 rounded-2xl font-bold text-lg shadow-lg shadow-primary/20" disabled={isLoading}>
                    {isLoading ? <Zap className="animate-spin w-5 h-5" /> : <UserPlus className="mr-2 w-5 h-5" />}
                    Create Account
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex flex-col items-center gap-4 animate-in fade-in duration-1000 delay-1000">
          <div className="flex items-center gap-2 w-full text-muted-foreground/40">
            <div className="h-px bg-current flex-1" />
            <span className="text-[10px] font-bold uppercase tracking-widest">or</span>
            <div className="h-px bg-current flex-1" />
          </div>
          <Button variant="ghost" onClick={handleGuestSignIn} className="rounded-full font-bold group" disabled={isLoading}>
            Try it as a Guest <ChevronRight className="ml-1 w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}
