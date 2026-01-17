import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import Dashboard from "@/pages/dashboard";
import CreateProject from "@/pages/create-project";
import CheckoutSuccess from "@/pages/checkout-success";
import CommercialDisclosure from "@/pages/commercial-disclosure";
import InsightsPage from "@/pages/insights";
import NegotiationPage from "@/pages/negotiation";
import RedFlagsPage from "@/pages/red-flags";
import ProfitabilityPage from "@/pages/profitability";
import ProposalPage from "@/pages/proposal";
import ShareWinPage from "@/pages/share-win";
import ReferralPage from "@/pages/referral";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-muted-foreground animate-spin" />
      </div>
    );
  }

  if (!user) {
    // Return AuthPage directly instead of redirecting to /login to keep the URL clean
    return <AuthPage />;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={AuthPage} />
      <Route path="/checkout-success" component={CheckoutSuccess} />
      <Route path="/commercial-disclosure" component={CommercialDisclosure} />
      <Route path="/">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/new">
        <ProtectedRoute component={CreateProject} />
      </Route>
      <Route path="/insights">
        <ProtectedRoute component={InsightsPage} />
      </Route>
      <Route path="/negotiation">
        <ProtectedRoute component={NegotiationPage} />
      </Route>
      <Route path="/red-flags">
        <ProtectedRoute component={RedFlagsPage} />
      </Route>
      <Route path="/profitability">
        <ProtectedRoute component={ProfitabilityPage} />
      </Route>
      <Route path="/proposal">
        <ProtectedRoute component={ProposalPage} />
      </Route>
      <Route path="/share-win">
        <ProtectedRoute component={ShareWinPage} />
      </Route>
      <Route path="/referral">
        <ProtectedRoute component={ReferralPage} />
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
