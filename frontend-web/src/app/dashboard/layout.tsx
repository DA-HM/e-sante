'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/components/auth-provider';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Heart,
  Users,
  Calendar,
  FileText,
  Shield,
  Activity,
  Settings,
  LogOut,
  Menu,
  X,
  Bell,
  Search,
  Home,
  Building,
  TestTube,
  Pill,
  BarChart3,
  UserCheck,
  Crown,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navigation = [
  {
    name: 'Tableau de bord',
    href: '/dashboard',
    icon: Home,
    current: false,
  },
  {
    name: 'Patients',
    href: '/dashboard/patients',
    icon: Users,
    current: false,
    roles: ['MEDICIN', 'ADMIN_CENTRE', 'SUPER_ADMIN'],
  },
  {
    name: 'Rendez-vous',
    href: '/dashboard/appointments',
    icon: Calendar,
    current: false,
    roles: ['MEDICIN', 'PATIENT', 'ADMIN_CENTRE'],
  },
  {
    name: 'Prescriptions',
    href: '/dashboard/prescriptions',
    icon: FileText,
    current: false,
    roles: ['MEDICIN', 'PHARMACIEN', 'PATIENT'],
  },
  {
    name: 'Pharmacie',
    href: '/dashboard/pharmacy',
    icon: Pill,
    current: false,
    roles: ['PHARMACIEN', 'ADMIN_CENTRE'],
  },
  {
    name: 'Laboratoire',
    href: '/dashboard/laboratory',
    icon: TestTube,
    current: false,
    roles: ['LABORANTIN', 'MEDICIN', 'PATIENT'],
  },
  {
    name: 'Cartes NFC',
    href: '/dashboard/nfc',
    icon: Shield,
    current: false,
    roles: ['PATIENT', 'SUPER_ADMIN', 'ADMIN_CENTRE'],
  },
  {
    name: 'Analytics',
    href: '/dashboard/analytics',
    icon: BarChart3,
    current: false,
    roles: ['SUPER_ADMIN', 'ADMIN_CENTRE'],
  },
  {
    name: 'Centres de santé',
    href: '/dashboard/health-centers',
    icon: Building,
    current: false,
    roles: ['SUPER_ADMIN'],
  },
  {
    name: 'Utilisateurs',
    href: '/dashboard/users',
    icon: UserCheck,
    current: false,
    roles: ['SUPER_ADMIN', 'ADMIN_CENTRE'],
  },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const filteredNavigation = navigation.filter(item => 
    !item.roles || item.roles.includes(user?.role || '')
  );

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return <Crown className="h-4 w-4" />;
      case 'ADMIN_CENTRE':
        return <Building className="h-4 w-4" />;
      case 'MEDICIN':
        return <Heart className="h-4 w-4" />;
      case 'PHARMACIEN':
        return <Pill className="h-4 w-4" />;
      case 'LABORANTIN':
        return <TestTube className="h-4 w-4" />;
      default:
        return <Users className="h-4 w-4" />;
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return 'Super Administrateur';
      case 'ADMIN_CENTRE':
        return 'Admin Centre';
      case 'MEDICIN':
        return 'Médecin';
      case 'PHARMACIEN':
        return 'Pharmacien';
      case 'LABORANTIN':
        return 'Laborantin';
      case 'PATIENT':
        return 'Patient';
      default:
        return role;
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return 'destructive';
      case 'ADMIN_CENTRE':
        return 'warning';
      case 'MEDICIN':
        return 'medical';
      case 'PHARMACIEN':
        return 'success';
      case 'LABORANTIN':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="absolute inset-0 bg-gray-600 opacity-75" />
        </div>
      )}

      {/* Sidebar */}
      <div className={cn(
        'fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      )}>
        <div className="flex items-center justify-between h-16 px-6 border-b">
          <div className="flex items-center">
            <Heart className="h-8 w-8 text-primary" />
            <span className="ml-2 text-xl font-bold">E-Santé</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <nav className="mt-6 px-3">
          <div className="space-y-1">
            {filteredNavigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    'group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  )}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon
                    className={cn(
                      'mr-3 h-5 w-5',
                      isActive ? 'text-primary-foreground' : 'text-gray-400 group-hover:text-gray-500'
                    )}
                  />
                  {item.name}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* User info in sidebar */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t">
          <div className="flex items-center">
            <Avatar className="h-8 w-8">
              <AvatarImage src={user?.avatar} alt={user?.firstName} />
              <AvatarFallback>
                {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div className="ml-3 flex-1">
              <p className="text-sm font-medium text-gray-900">
                {user?.firstName} {user?.lastName}
              </p>
              <div className="flex items-center mt-1">
                {getRoleIcon(user?.role || '')}
                <Badge variant={getRoleBadgeVariant(user?.role || '')} className="ml-1 text-xs">
                  {getRoleLabel(user?.role || '')}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top header */}
        <header className="bg-white shadow-sm border-b">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>
              
              {/* Search bar */}
              <div className="hidden md:block ml-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Rechercher patients, rendez-vous..."
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent w-96"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>
              </Button>

              {/* User dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user?.avatar} alt={user?.firstName} />
                      <AvatarFallback>
                        {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {user?.firstName} {user?.lastName}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user?.email}
                      </p>
                      <div className="flex items-center mt-1">
                        {getRoleIcon(user?.role || '')}
                        <Badge variant={getRoleBadgeVariant(user?.role || '')} className="ml-1 text-xs">
                          {getRoleLabel(user?.role || '')}
                        </Badge>
                      </div>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <UserCheck className="mr-2 h-4 w-4" />
                    <span>Profil</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Paramètres</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Déconnexion</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
