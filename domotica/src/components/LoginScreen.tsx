import {Button} from '@/components/ui/button';
import {Separator} from '@/components/ui/separator';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {useAuth} from '@/contexts/AuthContext';
import {Shield, User} from 'lucide-react';
import domotica from "@/assets/domotica.svg";

export const LoginScreen = () => {
    const {login} = useAuth();

    return (
        <div className="min-h-screen flex items-center justify-center bg-muted p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="text-center">
                    <CardTitle className="flex items-center justify-center gap-2">
                        <img src={domotica} alt="Logo" className="w-8 h-8 dark:invert dark:brightness-125"/>
                        Domotica Management
                    </CardTitle>
                    <CardDescription>Kies uw rol</CardDescription>
                </CardHeader>
                <Separator/>
                <CardContent className="space-y-4 pt-4">
                    <Button
                        onClick={() => login({id: 1, username: 'Mathias Meeus', role: 'admin'})}
                        className="w-full flex items-center gap-2"
                    >
                        <Shield className="w-4 h-4"/>
                        Aanmelden als Admin
                    </Button>
                    <Button
                        onClick={() => login({id: 2, username: 'Lee Coppens', role: 'gebruiker'})}
                        className="w-full flex items-center gap-2"
                        variant="outline"
                    >
                        <User className="w-4 h-4"/>
                        Aanmelden als Gebruiker
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
};