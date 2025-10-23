import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { useAuth } from '@/contexts/AuthContext';
import {
    Home,
    Map,
    List,
    Palette,
    Settings,
    Users,
    Building,
    Layers,
    ToggleLeft
} from 'lucide-react';
import domotica from "@/assets/domotica.svg";

interface NavigationProps {
    isMobileMenuOpen: boolean;
    onMobileMenuClose: () => void;
}

const userNavItems = [
    { path: '/', label: 'Dashboard', icon: Home },
    { path: '/plattegrond', label: 'Plattegrond', icon: Map },
    { path: '/controls', label: 'Bedieningselementen', icon: List },
    { path: '/scenes', label: 'Scènes', icon: Palette },
];

const adminNavItems = [
    ...userNavItems,
    { path: '/admin/verdiepingen', label: 'Verdiepingen', icon: Layers },
    { path: '/admin/ruimten', label: 'Ruimten', icon: Building },
    { path: '/admin/apparaten', label: 'Apparaten', icon: ToggleLeft },
    { path: '/admin/gebruikers', label: 'Gebruikers', icon: Users },
    { path: '/admin/instellingen', label: 'Instellingen', icon: Settings },
];

export const Navigation = ({ isMobileMenuOpen, onMobileMenuClose }: NavigationProps) => {
    const { user } = useAuth();
    const location = useLocation();

    const navItems = user?.role === 'admin' ? adminNavItems : userNavItems;

    const NavButton = ({ item }: { item: typeof navItems[0] }) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.path;
        const isAdminRoute = item.path.startsWith('/admin/');

        return (
            <Link to={item.path} onClick={onMobileMenuClose} className="block">
                <Button
                    variant={isActive ? "default" : "ghost"}
                    className="w-full justify-start gap-2"
                >
                    <Icon className="w-4 h-4" />
                    {item.label}
                    {user?.role === 'admin' && isAdminRoute && (
                        <Badge
                            variant="outline"
                            className={`ml-auto text-xs ${isActive ? 'text-primary border-primary' : ''}`}
                        >
                            Admin
                        </Badge>
                    )}
                </Button>
            </Link>
        );
    };

    return (
        <>
            {/* Desktop Navigation */}
            <nav className="hidden lg:block border-r bg-background w-64 min-h-[calc(100vh-73px)]">
                <div className="space-y-2 p-4">
                    {navItems.map((item) => (
                        <NavButton key={item.path} item={item} />
                    ))}
                </div>
            </nav>

            {/* Mobile Navigation */}
            <Sheet open={isMobileMenuOpen} onOpenChange={onMobileMenuClose}>
                <SheetContent side="left" className="w-64 p-0">
                    <SheetHeader className="p-4 border-b">
                        <div className="flex items-center gap-2">
                            <img src={domotica} alt="Logo" className="w-8 h-8 dark:invert dark:brightness-125" />
                            <SheetTitle>Navigatie</SheetTitle>
                        </div>
                        <SheetDescription>
                            Selecteer een pagina
                        </SheetDescription>
                    </SheetHeader>
                    <div className="space-y-2 p-4">
                        {navItems.map((item) => (
                            <NavButton key={item.path} item={item} />
                        ))}
                    </div>
                </SheetContent>
            </Sheet>
        </>
    );
};