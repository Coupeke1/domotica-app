import {Link, useLocation} from 'react-router-dom';
import {Button} from '@/components/ui/button';
import {Badge} from '@/components/ui/badge';
import {Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle} from '@/components/ui/sheet';
import {useAuth} from '@/contexts/AuthContext';
import {Building, Home, Layers, List, Logs, Monitor, Moon, Palette, Sun, ToggleLeft, Users} from 'lucide-react';
import domotica from "@/assets/domotica.svg";
import {useTheme} from "@/components/theme-provider.tsx";

interface NavigationProps {
    isMobileMenuOpen: boolean;
    onMobileMenuClose: () => void;
}

const userNavItems = [
    {path: '/', label: 'Dashboard', icon: Home},
    {path: '/controls', label: 'Apparaten', icon: List},
    {path: '/scenes', label: 'Scènes', icon: Palette},
];

const adminNavItems = [
    ...userNavItems,
    {path: '/admin/verdiepingen', label: 'Verdiepingen', icon: Layers},
    {path: '/admin/ruimten', label: 'Ruimten', icon: Building},
    {path: '/admin/apparaten', label: 'Apparaten', icon: ToggleLeft},
    {path: '/admin/gebruikers', label: 'Gebruikers', icon: Users},
    {path: '/admin/logs', label: 'Logs', icon: Logs},
];

export const Navigation = ({isMobileMenuOpen, onMobileMenuClose}: NavigationProps) => {
    const {user} = useAuth();
    const location = useLocation();
    const {theme, setTheme} = useTheme();

    const navItems = user?.role === 'admin' ? adminNavItems : userNavItems;

    const NavButton = ({item}: { item: typeof navItems[0] }) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.path;
        const isAdminRoute = item.path.startsWith('/admin/');

        return (
            <Link to={item.path} onClick={onMobileMenuClose} className="block">
                <Button
                    variant={isActive ? "default" : "ghost"}
                    className="w-full justify-start gap-2"
                >
                    <Icon className="w-4 h-4"/>
                    {item.label}
                    {user?.role === 'admin' && isAdminRoute && (
                        <Badge
                            variant="secondary"
                            className="ml-auto text-xs font-medium"
                        >
                            Admin
                        </Badge>
                    )}
                </Button>
            </Link>
        );
    };

    const ThemeToggle = () => (
        <div className="flex justify-center gap-2 p-2 border-t mt-4">
            <Button
                variant={theme === "light" ? "default" : "outline"}
                size="icon"
                onClick={() => setTheme("light")}
            >
                <Sun className="w-4 h-4"/>
            </Button>
            <Button
                variant={theme === "dark" ? "default" : "outline"}
                size="icon"
                onClick={() => setTheme("dark")}
            >
                <Moon className="w-4 h-4"/>
            </Button>
            <Button
                variant={theme === "system" ? "default" : "outline"}
                size="icon"
                onClick={() => setTheme("system")}
            >
                <Monitor className="w-4 h-4"/>
            </Button>
        </div>
    );

    return (
        <>
            <nav
                className="hidden lg:flex flex-col border-r bg-background w-64 fixed top-[50px] left-0 bottom-0 overflow-y-auto">
                <div className="p-4 space-y-2 flex-1">
                    {navItems.map((item) => (
                        <NavButton key={item.path} item={item}/>
                    ))}
                </div>
                <div className="p-4 border-t flex justify-center">
                    <ThemeToggle/>
                </div>
            </nav>

            <Sheet open={isMobileMenuOpen} onOpenChange={onMobileMenuClose}>
                <SheetContent side="left" className="w-64 p-0 flex flex-col justify-between">
                    <div>
                        <SheetHeader className="p-4 border-b">
                            <div className="flex items-center gap-2">
                                <img src={domotica} alt="Logo" className="w-8 h-8 dark:invert dark:brightness-125"/>
                                <SheetTitle>Navigatie</SheetTitle>
                            </div>
                            <SheetDescription>
                                Selecteer een pagina
                            </SheetDescription>
                        </SheetHeader>
                        <div className="space-y-2 p-4">
                            {navItems.map((item) => (
                                <NavButton key={item.path} item={item}/>
                            ))}
                        </div>
                    </div>
                    <div className="p-4 border-t">
                        <ThemeToggle/>
                    </div>
                </SheetContent>
            </Sheet>
        </>
    );
};