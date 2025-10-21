import React, {useState} from 'react';
import {BrowserRouter as Router, Navigate, Route, Routes} from 'react-router-dom';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {Toaster} from '@/components/ui/sonner';
import {AuthProvider, useAuth} from '@/contexts/AuthContext';
import {LoginScreen} from '@/components/LoginScreen';
import {Header} from '@/components/Header';
import {Navigation} from '@/components/Navigation';
import {Dashboard} from '@/views/Dashboard';
import {FloorPlan} from '@/views/FloorPlan';
import {ControlsList} from '@/views/ControlsList';
import {Scenes} from '@/views/Scenes';
import {FloorsManagement} from '@/views/admin/FloorsManagement';
import {UsersManagement} from '@/views/admin/UsersManagement';
import {RoomsManagement} from '@/views/admin/RoomsManagement';
import {DevicesManagement} from '@/views/admin/DevicesManagement';
import {Settings} from '@/views/admin/Settings';
import {useAutoActivateScenes} from "@/hooks/scenes/useAutoActivateScene.tsx";

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 1,
            refetchOnWindowFocus: false,
        },
    },
});

// Protected Route component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({children}) => {
    const {user} = useAuth();

    if (!user) {
        return <LoginScreen/>;
    }

    return <>{children}</>;
};

// Admin Route component
const AdminRoute: React.FC<{ children: React.ReactNode }> = ({children}) => {
    const {user} = useAuth();

    if (!user) {
        return <LoginScreen/>;
    }

    if (user.role !== 'admin') {
        return <Navigate to="/" replace/>;
    }

    return <>{children}</>;
};

// Layout component
const Layout: React.FC<{ children: React.ReactNode }> = ({children}) => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleMobileMenuToggle = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    const handleMobileMenuClose = () => {
        setIsMobileMenuOpen(false);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Header onMobileMenuToggle={handleMobileMenuToggle}/>
            <div className="flex">
                <Navigation
                    isMobileMenuOpen={isMobileMenuOpen}
                    onMobileMenuClose={handleMobileMenuClose}
                />
                <main className="flex-1 min-h-[calc(100vh-73px)] bg-white lg:ml-0">
                    <div className="h-full overflow-auto">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

const AppRoutes: React.FC = () => {
    useAutoActivateScenes();
    return (
        <Routes>
            <Route path="/login" element={<LoginScreen/>}/>
            <Route path="/" element={
                <ProtectedRoute>
                    <Layout>
                        <Dashboard/>
                    </Layout>
                </ProtectedRoute>
            }/>
            <Route path="/plattegrond" element={
                <ProtectedRoute>
                    <Layout>
                        <FloorPlan/>
                    </Layout>
                </ProtectedRoute>
            }/>
            <Route path="/controls" element={
                <ProtectedRoute>
                    <Layout>
                        <ControlsList/>
                    </Layout>
                </ProtectedRoute>
            }/>
            <Route path="/scenes" element={
                <ProtectedRoute>
                    <Layout>
                        <Scenes/>
                    </Layout>
                </ProtectedRoute>
            }/>
            <Route path="/admin/verdiepingen" element={
                <AdminRoute>
                    <Layout>
                        <FloorsManagement/>
                    </Layout>
                </AdminRoute>
            }/>
            <Route path="/admin/ruimten" element={
                <AdminRoute>
                    <Layout>
                        <RoomsManagement/>
                    </Layout>
                </AdminRoute>
            }/>
            <Route path="/admin/apparaten" element={
                <AdminRoute>
                    <Layout>
                        <DevicesManagement/>
                    </Layout>
                </AdminRoute>
            }/>
            <Route path="/admin/gebruikers" element={
                <AdminRoute>
                    <Layout>
                        <UsersManagement/>
                    </Layout>
                </AdminRoute>
            }/>
            <Route path="/admin/instellingen" element={
                <AdminRoute>
                    <Layout>
                        <Settings/>
                    </Layout>
                </AdminRoute>
            }/>
            <Route path="*" element={<Navigate to="/" replace/>}/>
        </Routes>
    );
};

export default function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
                <Router>
                    <AppRoutes/>
                    <Toaster/>
                </Router>
            </AuthProvider>
        </QueryClientProvider>
    );
}