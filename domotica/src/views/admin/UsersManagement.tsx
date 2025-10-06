import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

import {
    Plus,
    Edit2,
    Trash2,
    Users,
    Shield,
    User,
    MoreHorizontal,
    Search
} from 'lucide-react';

export const UsersManagement: React.FC = () => {
    const [users, setUsers] = useState([
        {
            id: '1',
            name: 'Maria van der Berg',
            email: 'maria@example.com',
            role: 'admin',
            status: 'active',
            lastLogin: '2024-10-05T10:30:00',
            created: '2024-01-10',
            permissions: ['manage_users', 'manage_devices', 'manage_scenes']
        },
        {
            id: '2',
            name: 'Jan Peters',
            email: 'jan@example.com',
            role: 'gebruiker',
            status: 'active',
            lastLogin: '2024-10-05T14:23:00',
            created: '2024-01-15',
            permissions: ['control_devices', 'manage_own_scenes']
        },
        {
            id: '3',
            name: 'Lisa de Jong',
            email: 'lisa@example.com',
            role: 'gebruiker',
            status: 'inactive',
            lastLogin: '2024-09-28T16:45:00',
            created: '2024-02-20',
            permissions: ['control_devices']
        },
        {
            id: '4',
            name: 'Piet Janssen',
            email: 'piet@example.com',
            role: 'gebruiker',
            status: 'active',
            lastLogin: '2024-10-04T09:15:00',
            created: '2024-03-05',
            permissions: ['control_devices', 'manage_own_scenes']
        },
    ]);

    const [searchTerm, setSearchTerm] = useState('');
    const [editingUser, setEditingUser] = useState<any>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const handleEdit = (user: any) => {
        setEditingUser(user);
        setIsDialogOpen(true);
    };

    const handleAdd = () => {
        setEditingUser(null);
        setIsDialogOpen(true);
    };

    const handleDelete = (userId: string) => {
        setUsers(users.filter(u => u.id !== userId));
    };

    const handleToggleStatus = (userId: string) => {
        setUsers(users.map(user =>
            user.id === userId
                ? { ...user, status: user.status === 'active' ? 'inactive' : 'active' }
                : user
        ));
    };

    const handleSave = () => {
        // Simulate save
        setIsDialogOpen(false);
        setEditingUser(null);
    };

    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    };

    const formatLastLogin = (dateString: string) => {
        const date = new Date(dateString);
        const today = new Date();
        const diffTime = today.getTime() - date.getTime();
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'Vandaag';
        if (diffDays === 1) return 'Gisteren';
        if (diffDays < 7) return `${diffDays} dagen geleden`;
        return date.toLocaleDateString('nl-NL');
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        Gebruikers beheren
                    </h2>
                    <p className="text-muted-foreground">
                        Beheer gebruikersaccounts en hun toegangsrechten
                    </p>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button onClick={handleAdd}>
                            <Plus className="w-4 h-4 mr-2" />
                            Gebruiker toevoegen
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>
                                {editingUser ? 'Gebruiker bewerken' : 'Nieuwe gebruiker'}
                            </DialogTitle>
                            <DialogDescription>
                                Configureer de gebruiker instellingen en rechten
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="user-name">Volledige naam</Label>
                                <Input
                                    id="user-name"
                                    placeholder="Bijv. Jan Peters"
                                    defaultValue={editingUser?.name || ''}
                                />
                            </div>
                            <div>
                                <Label htmlFor="user-email">E-mailadres</Label>
                                <Input
                                    id="user-email"
                                    type="email"
                                    placeholder="jan@example.com"
                                    defaultValue={editingUser?.email || ''}
                                />
                            </div>
                            <div>
                                <Label htmlFor="user-role">Rol</Label>
                                <Select defaultValue={editingUser?.role || 'gebruiker'}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="gebruiker">
                                            <div className="flex items-center gap-2">
                                                <User className="w-4 h-4" />
                                                Gebruiker
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="admin">
                                            <div className="flex items-center gap-2">
                                                <Shield className="w-4 h-4" />
                                                Administrator
                                            </div>
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div>
                                <Label htmlFor="user-status">Status</Label>
                                <Select defaultValue={editingUser?.status || 'active'}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="active">Actief</SelectItem>
                                        <SelectItem value="inactive">Inactief</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="flex gap-2 pt-4">
                                <Button onClick={handleSave} className="flex-1">
                                    {editingUser ? 'Wijzigingen opslaan' : 'Gebruiker maken'}
                                </Button>
                                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                                    Annuleren
                                </Button>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <Users className="w-5 h-5 text-blue-600" />
                            <div>
                                <p className="text-sm text-muted-foreground">Totaal gebruikers</p>
                                <p className="text-2xl font-semibold">{users.length}</p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <Shield className="w-5 h-5 text-purple-600" />
                            <div>
                                <p className="text-sm text-muted-foreground">Administrators</p>
                                <p className="text-2xl font-semibold">
                                    {users.filter(u => u.role === 'admin').length}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-5 h-5 bg-green-600 rounded"></div>
                            <div>
                                <p className="text-sm text-muted-foreground">Actieve gebruikers</p>
                                <p className="text-2xl font-semibold">
                                    {users.filter(u => u.status === 'active').length}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center gap-3">
                            <div className="w-5 h-5 bg-orange-600 rounded"></div>
                            <div>
                                <p className="text-sm text-muted-foreground">Vandaag ingelogd</p>
                                <p className="text-2xl font-semibold">
                                    {users.filter(u => {
                                        const today = new Date().toDateString();
                                        const loginDate = new Date(u.lastLogin).toDateString();
                                        return today === loginDate;
                                    }).length}
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Search */}
            <div className="flex gap-4">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Zoek gebruikers..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                    />
                </div>
            </div>

            {/* Users Table */}
            <Card>
                <CardHeader>
                    <CardTitle>Gebruikers overzicht</CardTitle>
                    <CardDescription>
                        Beheer alle gebruikersaccounts en hun rechten
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Gebruiker</TableHead>
                                <TableHead>Rol</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Laatste login</TableHead>
                                <TableHead>Aangemaakt</TableHead>
                                <TableHead className="w-[100px]">Acties</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredUsers.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Avatar className="w-8 h-8">
                                                <AvatarFallback className="text-xs">
                                                    {getInitials(user.name)}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-medium">{user.name}</p>
                                                <p className="text-sm text-muted-foreground">{user.email}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>
                                            {user.role === 'admin' ? (
                                                <><Shield className="w-3 h-3 mr-1" />Admin</>
                                            ) : (
                                                <><User className="w-3 h-3 mr-1" />Gebruiker</>
                                            )}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={user.status === 'active' ? 'default' : 'secondary'}>
                                            {user.status === 'active' ? 'Actief' : 'Inactief'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">
                                        {formatLastLogin(user.lastLogin)}
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">
                                        {new Date(user.created).toLocaleDateString('nl-NL')}
                                    </TableCell>
                                    <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="sm">
                                                    <MoreHorizontal className="w-4 h-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => handleEdit(user)}>
                                                    <Edit2 className="w-4 h-4 mr-2" />
                                                    Bewerken
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleToggleStatus(user.id)}>
                                                    <User className="w-4 h-4 mr-2" />
                                                    {user.status === 'active' ? 'Deactiveren' : 'Activeren'}
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    onClick={() => handleDelete(user.id)}
                                                    className="text-red-600"
                                                >
                                                    <Trash2 className="w-4 h-4 mr-2" />
                                                    Verwijderen
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Empty State */}
            {filteredUsers.length === 0 && searchTerm && (
                <Card>
                    <CardContent className="p-8 text-center">
                        <p className="text-muted-foreground">
                            Geen gebruikers gevonden voor "{searchTerm}"
                        </p>
                        <Button variant="outline" onClick={() => setSearchTerm('')} className="mt-4">
                            Zoekfilter wissen
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    );
};