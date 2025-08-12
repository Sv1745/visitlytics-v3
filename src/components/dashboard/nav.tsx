'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  Building2,
  Users,
  Plane,
  ClipboardList,
  Calendar,
  FileText,
  LucideIcon,
  User,
  Settings,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const navItems: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: Home },
  { href: '/dashboard/companies', label: 'Companies', icon: Building2 },
  { href: '/dashboard/customers', label: 'Customers', icon: Users },
  { href: '/dashboard/visits', label: 'Visits', icon: Plane },
  { href: '/dashboard/requirements', label: 'Requirements', icon: ClipboardList },
  { href: '/dashboard/calendar', label: 'Calendar', icon: Calendar },
  { href: '/dashboard/reports', label: 'Reports', icon: FileText },
];

const secondaryNavItems: NavItem[] = [
    { href: '/dashboard/profile', label: 'Profile', icon: User },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings },
]

export function DashboardNav({ isCollapsed }: { isCollapsed: boolean }) {
  const pathname = usePathname();

  const renderNavItem = (item: NavItem) => {
    const isActive = pathname === item.href;
    return isCollapsed ? (
      <Tooltip key={item.href} delayDuration={0}>
        <TooltipTrigger asChild>
          <Link
            href={item.href}
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8',
              isActive && 'bg-accent text-accent-foreground'
            )}
          >
            <item.icon className="h-5 w-5" />
            <span className="sr-only">{item.label}</span>
          </Link>
        </TooltipTrigger>
        <TooltipContent side="right" className="flex items-center gap-4">
          {item.label}
        </TooltipContent>
      </Tooltip>
    ) : (
      <Link
        key={item.href}
        href={item.href}
        className={cn(
          'group flex items-center rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground',
          isActive && 'bg-accent text-accent-foreground'
        )}
      >
        <item.icon className="mr-2 h-5 w-5" />
        <span>{item.label}</span>
      </Link>
    )
  }

  return (
    <TooltipProvider>
        <nav className="grid gap-1 px-2 group-[[data-collapsed=true]]:justify-center group-[[data-collapsed=true]]:px-2">
            {navItems.map(renderNavItem)}
        </nav>
        <div className="mt-auto">
             <nav className="grid gap-1 px-2 group-[[data-collapsed=true]]:justify-center group-[[data-collapsed=true]]:px-2">
                {secondaryNavItems.map(renderNavItem)}
            </nav>
        </div>
    </TooltipProvider>
  );
}
