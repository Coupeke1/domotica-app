import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './contexts/AuthContext';
import {LoginScreen} from "@/components/LoginScreen.tsx";



const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 1,
            refetchOnWindowFocus: false,
        },
    },
});


export default function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <AuthProvider>
               <LoginScreen />
            </AuthProvider>
        </QueryClientProvider>
    );
}