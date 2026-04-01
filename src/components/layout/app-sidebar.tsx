'use client';

import * as React from 'react';
import { 
  Camera, 
  History, 
  BarChart3, 
  Settings, 
  User,
  Utensils,
  LogOut,
  LogIn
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
import { useUser, useAuth } from '@/firebase';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';

interface AppSidebarProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
}

export function AppSidebar({ currentTab, onTabChange }: AppSidebarProps) {
  const { user } = useUser();
  const auth = useAuth();

  const menuItems = [
    { id: 'scan', label: 'Meal Scanner', icon: Camera },
    { id: 'history', label: 'Recent History', icon: History },
    { id: 'stats', label: 'Nutrient Stats', icon: BarChart3 },
  ];

  const secondaryItems = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleAuthAction = () => {
    if (user?.isAnonymous) {
      // In this prototype, we'll just sign out to show the auth screen again
      auth.signOut();
    } else {
      auth.signOut();
    }
  };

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
            Main Features
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    isActive={currentTab === item.id}
                    onClick={() => onTabChange(item.id)}
                    tooltip={item.label}
                    className="h-11 px-4 transition-all hover:bg-primary/5 active:scale-95"
                  >
                    <item.icon className={`h-5 w-5 ${currentTab === item.id ? 'text-primary' : 'text-muted-foreground'}`} />
                    <span className={`font-bold ${currentTab === item.id ? 'text-foreground' : 'text-muted-foreground'}`}>
                      {item.label}
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="px-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground/50">
            Account
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {secondaryItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    isActive={currentTab === item.id}
                    onClick={() => onTabChange(item.id)}
                    tooltip={item.label}
                    className="h-11 px-4 transition-all hover:bg-primary/5 active:scale-95"
                  >
                    <item.icon className="h-5 w-5 text-muted-foreground" />
                    <span className="font-bold text-muted-foreground">
                      {item.label}
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        {user?.isAnonymous ? (
          <div className="flex flex-col gap-2 group-data-[collapsible=icon]:p-0">
             <Button 
                variant="outline" 
                className="w-full rounded-xl font-bold border-primary/20 text-primary hover:bg-primary/5 group-data-[collapsible=icon]:p-0"
                onClick={handleAuthAction}
              >
                <LogIn className="h-4 w-4 mr-2 group-data-[collapsible=icon]:mr-0" />
                <span className="group-data-[collapsible=icon]:hidden">Login</span>
              </Button>
          </div>
        ) : (
          <div className="flex items-center gap-3 rounded-2xl bg-muted/30 p-3 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:bg-transparent">
            <Avatar className="h-9 w-9 border-2 border-white shadow-sm transition-transform hover:scale-105">
              <AvatarImage src={user?.photoURL || ''} />
              <AvatarFallback className="bg-primary/10 text-primary font-bold">
                {user?.email?.[0]?.toUpperCase() || 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-1 flex-col overflow-hidden group-data-[collapsible=icon]:hidden">
              <span className="truncate text-sm font-bold text-foreground">
                {user?.email?.split('@')[0] || 'Member'}
              </span>
              <span className="truncate text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                Full Member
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
