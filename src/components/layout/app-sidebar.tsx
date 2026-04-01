
'use client';

import * as React from 'react';
import { 
  Camera, 
  History, 
  Utensils,
  LogOut,
  LayoutDashboard,
  CreditCard,
  Lock,
  QrCode
} from 'lucide-react';

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from '@/components/ui/sidebar';
import { useUser, useAuth, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { doc } from 'firebase/firestore';

interface AppSidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
}

export function AppSidebar({ currentTab, onTabChange }: AppSidebarProps) {
  const { user } = useUser();
  const auth = useAuth();
  const db = useFirestore();

  const profileRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);

  const { data: profile } = useDoc(profileRef);
  const userPlan = profile?.plan || 'free';

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, free: true },
    { id: 'scan', label: 'Meal Scanner', icon: Camera, free: false },
    { id: 'history', label: 'Recent History', icon: History, free: false },
    { id: 'pricing', label: 'Plans & Pricing', icon: CreditCard, free: true },
  ];

  return (
    <Sidebar collapsible="icon" className="border-r border-border/50 bg-white/50 backdrop-blur-xl">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3 px-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <Utensils className="h-5 w-5" />
          </div>
          <span className="text-xl font-black tracking-tighter text-primary group-data-[collapsible=icon]:hidden">
            CalorieSnap
          </span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="px-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground/50">
            Nutrition Tracker
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                const isLocked = !item.free && userPlan === 'free';
                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      isActive={currentTab === item.id}
                      onClick={() => isLocked ? onTabChange('pricing') : onTabChange(item.id)}
                      tooltip={item.label}
                      className={`h-11 px-4 transition-all hover:bg-primary/5 active:scale-95 ${isLocked ? 'opacity-60' : ''}`}
                    >
                      <item.icon className={`h-5 w-5 ${currentTab === item.id ? 'text-primary' : 'text-muted-foreground'}`} />
                      <span className={`flex-1 font-bold ${currentTab === item.id ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {item.label}
                      </span>
                      {isLocked && (
                        <Lock className="h-3 w-3 text-muted-foreground/50 group-data-[collapsible=icon]:hidden" />
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        {user && (
          <div className="flex items-center gap-3 rounded-2xl bg-muted/30 p-3 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:bg-transparent">
            <Avatar className="h-9 w-9 border-2 border-white shadow-sm transition-transform hover:scale-105">
              <AvatarImage src={user.photoURL || ''} />
              <AvatarFallback className="bg-primary/10 text-primary font-bold">
                {user.email?.[0]?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-1 flex-col overflow-hidden group-data-[collapsible=icon]:hidden">
              <span className="truncate text-sm font-bold text-foreground">
                {user.email?.split('@')[0] || 'Member'}
              </span>
              <span className="truncate text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                {userPlan === 'free' ? 'Standard Plan' : (userPlan === 'qr_pro' ? 'QR Pro Member' : 'Pro Member')}
              </span>
            </div>
            <SidebarMenuButton size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive group-data-[collapsible=icon]:hidden" onClick={() => auth.signOut()}>
              <LogOut className="h-4 w-4" />
            </SidebarMenuButton>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
