import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import NotFound from "@/pages/not-found";

import LoginPage from "./pages/login";
import AdminDashboard from "./pages/admin/dashboard";
import AdminProducts from "./pages/admin/products";
import AdminOrders from "./pages/admin/orders";
import AdminUsers from "./pages/admin/users";
import AdminFeedback from "./pages/admin/feedback";
import AdminForecasting from "./pages/admin/forecasting";
import DealerDashboard from "./pages/dealer/dashboard";
import DealerInventory from "./pages/dealer/inventory";
import DealerOrders from "./pages/dealer/orders";
import ClientDashboard from "./pages/client/dashboard";
import ClientProducts from "./pages/client/products";
import ClientOrders from "./pages/client/orders";
import ClientFeedback from "./pages/client/feedback";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        if ((error as { status?: number })?.status === 401) return false;
        return failureCount < 2;
      },
    },
  },
});

function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[hsl(216,33%,97%)]">
        <div className="w-6 h-6 rounded-full border-2 border-[hsl(199,89%,48%)] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === "admin") return <Redirect to="/admin/dashboard" />;
    if (user.role === "dealer") return <Redirect to="/dealer/dashboard" />;
    return <Redirect to="/client/dashboard" />;
  }

  return <>{children}</>;
}

function Router() {
  const { user, isLoading } = useAuth();

  return (
    <Switch>
      <Route path="/login" component={LoginPage} />

      {/* Admin routes */}
      <Route path="/admin/dashboard">
        <ProtectedRoute allowedRoles={["admin"]}><AdminDashboard /></ProtectedRoute>
      </Route>
      <Route path="/admin/products">
        <ProtectedRoute allowedRoles={["admin"]}><AdminProducts /></ProtectedRoute>
      </Route>
      <Route path="/admin/orders">
        <ProtectedRoute allowedRoles={["admin"]}><AdminOrders /></ProtectedRoute>
      </Route>
      <Route path="/admin/users">
        <ProtectedRoute allowedRoles={["admin"]}><AdminUsers /></ProtectedRoute>
      </Route>
      <Route path="/admin/feedback">
        <ProtectedRoute allowedRoles={["admin"]}><AdminFeedback /></ProtectedRoute>
      </Route>
      <Route path="/admin/forecasting">
        <ProtectedRoute allowedRoles={["admin"]}><AdminForecasting /></ProtectedRoute>
      </Route>

      {/* Dealer routes */}
      <Route path="/dealer/dashboard">
        <ProtectedRoute allowedRoles={["dealer"]}><DealerDashboard /></ProtectedRoute>
      </Route>
      <Route path="/dealer/inventory">
        <ProtectedRoute allowedRoles={["dealer"]}><DealerInventory /></ProtectedRoute>
      </Route>
      <Route path="/dealer/orders">
        <ProtectedRoute allowedRoles={["dealer"]}><DealerOrders /></ProtectedRoute>
      </Route>

      {/* Client routes */}
      <Route path="/client/dashboard">
        <ProtectedRoute allowedRoles={["client"]}><ClientDashboard /></ProtectedRoute>
      </Route>
      <Route path="/client/products">
        <ProtectedRoute allowedRoles={["client"]}><ClientProducts /></ProtectedRoute>
      </Route>
      <Route path="/client/orders">
        <ProtectedRoute allowedRoles={["client"]}><ClientOrders /></ProtectedRoute>
      </Route>
      <Route path="/client/feedback">
        <ProtectedRoute allowedRoles={["client"]}><ClientFeedback /></ProtectedRoute>
      </Route>

      {/* Root redirect */}
      <Route path="/">
        {() => {
          if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-[hsl(216,33%,97%)]"><div className="w-6 h-6 rounded-full border-2 border-[hsl(199,89%,48%)] border-t-transparent animate-spin" /></div>;
          if (!user) return <Redirect to="/login" />;
          if (user.role === "admin") return <Redirect to="/admin/dashboard" />;
          if (user.role === "dealer") return <Redirect to="/dealer/dashboard" />;
          return <Redirect to="/client/dashboard" />;
        }}
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function AppInner() {
  return (
    <AuthProvider>
      <Router />
    </AuthProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AppInner />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
