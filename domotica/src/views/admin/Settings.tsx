import React from 'react';
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {Switch} from '@/components/ui/switch';
import {Input} from '@/components/ui/input';
import {Label} from '@/components/ui/label';
import {Separator} from '@/components/ui/separator';
import {Skeleton} from '@/components/ui/skeleton';
import {
    Bell,
    Database,
    Monitor,
    Moon,
    RefreshCw,
    Save,
    Settings as SettingsIcon,
    Shield,
    Sun,
    Wifi
} from "lucide-react";
import {toast} from 'sonner';
import {useTheme} from "@/components/theme-provider.tsx";

interface SystemSettings {
    id: string;
    buildingName: string;
    timezone: string;
    language: string;
    darkMode: boolean;
    notifications: {
        email: boolean;
        push: boolean;
        deviceOffline: boolean;
        lowBattery: boolean;
    };
    security: {
        sessionTimeout: number;
        requireTwoFactor: boolean;
        autoLockDoors: boolean;
    };
    network: {
        wifiSSID: string;
        mqttBroker: string;
        apiRateLimit: number;
    };
    system: {
        autoBackup: boolean;
        logLevel: 'debug' | 'info' | 'warn' | 'error';
        maxLogDays: number;
    };
}

// Mock API functions
const fetchSettings = async (): Promise<SystemSettings> => {
    await new Promise(resolve => setTimeout(resolve, 800));

    return {
        id: '1',
        buildingName: 'Smart Home Systeem',
        timezone: 'Europe/Amsterdam',
        language: 'nl',
        darkMode: false,
        notifications: {
            email: true,
            push: true,
            deviceOffline: true,
            lowBattery: false,
        },
        security: {
            sessionTimeout: 60,
            requireTwoFactor: false,
            autoLockDoors: true,
        },
        network: {
            wifiSSID: 'SmartHome_Network',
            mqttBroker: 'mqtt.smarthome.local',
            apiRateLimit: 100,
        },
        system: {
            autoBackup: true,
            logLevel: 'info',
            maxLogDays: 30,
        },
    };
};

const updateSettings = async (settings: Partial<SystemSettings>): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 1000));

    //TODO echte API call maken
    settings.id = '1';
    if (Math.random() > 0.8) {
        throw new Error('Instellingen konden niet worden opgeslagen');
    }
};

export const Settings: React.FC = () => {
    const queryClient = useQueryClient();

    const {data: settings, isLoading, error} = useQuery({
        queryKey: ['settings'],
        queryFn: fetchSettings,
    });
    const {theme, setTheme} = useTheme();


    const updateMutation = useMutation({
        mutationFn: updateSettings,
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ['settings']});
            toast.success('Instellingen succesvol opgeslagen');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Er is een fout opgetreden');
        },
    });

    const handleSave = () => {
        if (settings) {
            updateMutation.mutate(settings);
        }
    };

    const updateSetting = (path: string, value: any) => {
        if (!settings) return;

        const keys = path.split('.');
        const newSettings = {...settings};
        let current: any = newSettings;

        for (let i = 0; i < keys.length - 1; i++) {
            current[keys[i]] = {...current[keys[i]]};
            current = current[keys[i]];
        }

        current[keys[keys.length - 1]] = value;
        queryClient.setQueryData(['settings'], newSettings);
    };

    if (error) {
        return (
            <div className="p-6">
                <div className="text-center py-12">
                    <p className="text-red-600">Er is een fout opgetreden bij het laden van de instellingen.</p>
                    <Button className="mt-4" onClick={() => window.location.reload()}>
                        Opnieuw proberen
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-4xl">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2>Systeem instellingen</h2>
                    <p className="text-muted-foreground">Algemene systeeminstellingen en configuratie</p>
                </div>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        onClick={() => queryClient.invalidateQueries({queryKey: ['settings']})}
                        disabled={isLoading}
                    >
                        <RefreshCw className="w-4 h-4 mr-2"/>
                        Vernieuwen
                    </Button>
                    <Button
                        onClick={handleSave}
                        disabled={isLoading || updateMutation.isPending}
                    >
                        <Save className="w-4 h-4 mr-2"/>
                        {updateMutation.isPending ? 'Opslaan...' : 'Opslaan'}
                    </Button>
                </div>
            </div>

            <div className="space-y-6">
                {/* General Settings */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <SettingsIcon className="w-5 h-5"/>
                            Algemeen
                        </CardTitle>
                        <CardDescription>
                            Basis configuratie van het systeem
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {isLoading ? (
                            <>
                                <Skeleton className="h-16 w-full"/>
                                <Skeleton className="h-16 w-full"/>
                            </>
                        ) : (
                            <>
                                <div className="space-y-2">
                                    <Label htmlFor="buildingName">Gebouw naam</Label>
                                    <Input
                                        id="buildingName"
                                        value={settings?.buildingName || ''}
                                        onChange={(e) => updateSetting('buildingName', e.target.value)}
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="timezone">Tijdzone</Label>
                                        <Input
                                            id="timezone"
                                            value={settings?.timezone || ''}
                                            onChange={(e) => updateSetting('timezone', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="language">Taal</Label>
                                        <Input
                                            id="language"
                                            value={settings?.language || ''}
                                            onChange={(e) => updateSetting('language', e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label>Thema</Label>
                                        <p className="text-sm text-muted-foreground">
                                            Wissel tussen licht, donker of systeemthema
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant={theme === "light" ? "default" : "outline"}
                                            size="icon"
                                            onClick={() => setTheme("light")}
                                            title="Licht thema">
                                            <Sun className="w-4 h-4"/>
                                        </Button>
                                        <Button
                                            variant={theme === "dark" ? "default" : "outline"}
                                            size="icon"
                                            onClick={() => setTheme("dark")}
                                            title="Donker thema">
                                            <Moon className="w-4 h-4"/>
                                        </Button>
                                        <Button
                                            variant={theme === "system" ? "default" : "outline"}
                                            size="icon"
                                            onClick={() => setTheme("system")}
                                            title="Systeemthema">
                                            <Monitor className="w-4 h-4"/>
                                        </Button>
                                    </div>
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>

                {/* Notifications */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Bell className="w-5 h-5"/>
                            Meldingen
                        </CardTitle>
                        <CardDescription>
                            Configureer hoe en wanneer u meldingen ontvangt
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {isLoading ? (
                            <>
                                <Skeleton className="h-12 w-full"/>
                                <Skeleton className="h-12 w-full"/>
                                <Skeleton className="h-12 w-full"/>
                            </>
                        ) : (
                            <>
                                <div className="flex items-center justify-between">
                                    <Label>E-mail meldingen</Label>
                                    <Switch
                                        checked={settings?.notifications.email || false}
                                        onCheckedChange={(checked) => updateSetting('notifications.email', checked)}
                                    />
                                </div>
                                <Separator/>
                                <div className="flex items-center justify-between">
                                    <Label>Push meldingen</Label>
                                    <Switch
                                        checked={settings?.notifications.push || false}
                                        onCheckedChange={(checked) => updateSetting('notifications.push', checked)}
                                    />
                                </div>
                                <Separator/>
                                <div className="flex items-center justify-between">
                                    <Label>Apparaat offline meldingen</Label>
                                    <Switch
                                        checked={settings?.notifications.deviceOffline || false}
                                        onCheckedChange={(checked) => updateSetting('notifications.deviceOffline', checked)}
                                    />
                                </div>
                                <Separator/>
                                <div className="flex items-center justify-between">
                                    <Label>Lage batterij meldingen</Label>
                                    <Switch
                                        checked={settings?.notifications.lowBattery || false}
                                        onCheckedChange={(checked) => updateSetting('notifications.lowBattery', checked)}
                                    />
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>

                {/* Security */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className="w-5 h-5"/>
                            Beveiliging
                        </CardTitle>
                        <CardDescription>
                            Beveiligingsinstellingen en toegangscontrole
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {isLoading ? (
                            <>
                                <Skeleton className="h-16 w-full"/>
                                <Skeleton className="h-12 w-full"/>
                            </>
                        ) : (
                            <>
                                <div className="space-y-2">
                                    <Label htmlFor="sessionTimeout">Sessie timeout (minuten)</Label>
                                    <Input
                                        id="sessionTimeout"
                                        type="number"
                                        value={settings?.security.sessionTimeout || 60}
                                        onChange={(e) => updateSetting('security.sessionTimeout', parseInt(e.target.value))}
                                    />
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label>Twee-factor authenticatie vereist</Label>
                                        <p className="text-sm text-muted-foreground">
                                            Vereist 2FA voor alle gebruikers
                                        </p>
                                    </div>
                                    <Switch
                                        checked={settings?.security.requireTwoFactor || false}
                                        onCheckedChange={(checked) => updateSetting('security.requireTwoFactor', checked)}
                                    />
                                </div>
                                <Separator/>
                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label>Automatisch deuren vergrendelen</Label>
                                        <p className="text-sm text-muted-foreground">
                                            Vergrendel deuren automatisch na inactiviteit
                                        </p>
                                    </div>
                                    <Switch
                                        checked={settings?.security.autoLockDoors || false}
                                        onCheckedChange={(checked) => updateSetting('security.autoLockDoors', checked)}
                                    />
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>

                {/* Network */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Wifi className="w-5 h-5"/>
                            Netwerk
                        </CardTitle>
                        <CardDescription>
                            Netwerk en connectiviteit instellingen
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {isLoading ? (
                            <>
                                <Skeleton className="h-16 w-full"/>
                                <Skeleton className="h-16 w-full"/>
                            </>
                        ) : (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="wifiSSID">WiFi SSID</Label>
                                        <Input
                                            id="wifiSSID"
                                            value={settings?.network.wifiSSID || ''}
                                            onChange={(e) => updateSetting('network.wifiSSID', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="mqttBroker">MQTT Broker</Label>
                                        <Input
                                            id="mqttBroker"
                                            value={settings?.network.mqttBroker || ''}
                                            onChange={(e) => updateSetting('network.mqttBroker', e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="apiRateLimit">API Rate Limit (requests/min)</Label>
                                    <Input
                                        id="apiRateLimit"
                                        type="number"
                                        value={settings?.network.apiRateLimit || 100}
                                        onChange={(e) => updateSetting('network.apiRateLimit', parseInt(e.target.value))}
                                    />
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>

                {/* System */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Database className="w-5 h-5"/>
                            Systeem
                        </CardTitle>
                        <CardDescription>
                            Systeemonderhoud en logging instellingen
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {isLoading ? (
                            <>
                                <Skeleton className="h-12 w-full"/>
                                <Skeleton className="h-16 w-full"/>
                            </>
                        ) : (
                            <>
                                <div className="flex items-center justify-between">
                                    <div className="space-y-0.5">
                                        <Label>Automatische back-ups</Label>
                                        <p className="text-sm text-muted-foreground">
                                            Dagelijkse automatische back-ups van de database
                                        </p>
                                    </div>
                                    <Switch
                                        checked={settings?.system.autoBackup || false}
                                        onCheckedChange={(checked) => updateSetting('system.autoBackup', checked)}
                                    />
                                </div>
                                <Separator/>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="logLevel">Log Level</Label>
                                        <Input
                                            id="logLevel"
                                            value={settings?.system.logLevel || 'info'}
                                            onChange={(e) => updateSetting('system.logLevel', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="maxLogDays">Max log dagen</Label>
                                        <Input
                                            id="maxLogDays"
                                            type="number"
                                            value={settings?.system.maxLogDays || 30}
                                            onChange={(e) => updateSetting('system.maxLogDays', parseInt(e.target.value))}
                                        />
                                    </div>
                                </div>
                            </>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};