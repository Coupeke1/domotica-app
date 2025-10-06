import React from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { LogOut, User, Shield, Menu } from "lucide-react";
import domotica from "@/assets/domotica.svg";


interface HeaderProps {
    onMobileMenuToggle: () => void;
}

export const Header: React.FC<HeaderProps> = ({
                                                  onMobileMenuToggle,
                                              }) => {
    const { user, logout } = useAuth();

    if (!user) return null;

    return (
        <header className="border-b bg-white px-4 py-3 sticky top-0 z-40">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="lg:hidden"
                        onClick={onMobileMenuToggle}
                    >
                        <Menu className="w-5 h-5" />
                    </Button>
                    <img src={domotica} alt="Logo" className="w-8 h-8" />
                    <h1 className="hidden sm:block">
                        Domotica Management
                    </h1>
                    <h1 className="sm:hidden text-sm">Domotica</h1>
                </div>

                <div className="flex items-center gap-2 sm:gap-3">
                    <div className="flex items-center gap-2">
                        {user.role === "admin" ? (
                            <Shield className="w-4 h-4 text-blue-600" />
                        ) : (
                            <User className="w-4 h-4 text-green-600" />
                        )}
                        <span className="hidden md:inline text-sm">
              {user.username}
            </span>
                        <Badge
                            variant={
                                user.role === "admin" ? "default" : "secondary"
                            }
                            className="text-xs"
                        >
                            {user.role === "admin" ? "Admin" : "Gebruiker"}
                        </Badge>
                    </div>

                    <Button onClick={logout} variant="outline" size="sm">
                        <LogOut className="w-4 h-4" />
                        <span className="hidden sm:inline ml-2">
              Uitloggen
            </span>
                    </Button>
                </div>
            </div>
        </header>
    );
};