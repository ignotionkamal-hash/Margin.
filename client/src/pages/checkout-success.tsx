import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button-custom";
import { Check, Loader2, XCircle } from "lucide-react";

export default function CheckoutSuccess() {
  const [, setLocation] = useLocation();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sessionId = params.get('session_id');

    if (!sessionId) {
      setStatus('error');
      return;
    }

    fetch(`/api/checkout/verify?session_id=${sessionId}`)
      .then(res => res.json())
      .then(data => {
        if (data.valid) {
          setStatus('success');
        } else {
          setStatus('error');
        }
      })
      .catch(() => {
        setStatus('error');
      });
  }, []);

  const handleContinue = () => {
    window.location.href = '/api/login';
  };

  const handleRetry = () => {
    setLocation('/');
  };

  return (
    <div className="min-h-screen w-full bg-background text-foreground flex flex-col items-center justify-center p-6 md:p-12">
      <div className="max-w-md w-full text-center space-y-8">
        {status === 'loading' && (
          <>
            <Loader2 className="h-16 w-16 animate-spin mx-auto text-muted-foreground" />
            <h1 className="text-2xl font-semibold">Verifying payment...</h1>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="h-20 w-20 rounded-full bg-green-500/10 flex items-center justify-center mx-auto">
              <Check className="h-10 w-10 text-green-500" />
            </div>
            <h1 className="text-2xl font-semibold">Payment successful</h1>
            <p className="text-muted-foreground">
              Thank you for purchasing Margin. Sign in to start pricing your projects with confidence.
            </p>
            <Button 
              onClick={handleContinue} 
              size="lg"
              variant="premium"
              className="w-full"
              data-testid="button-continue-to-app"
            >
              Continue to Margin
            </Button>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="h-20 w-20 rounded-full bg-destructive/10 flex items-center justify-center mx-auto">
              <XCircle className="h-10 w-10 text-destructive" />
            </div>
            <h1 className="text-2xl font-semibold">Something went wrong</h1>
            <p className="text-muted-foreground">
              We couldn't verify your payment. Please try again or contact support.
            </p>
            <Button 
              onClick={handleRetry} 
              size="lg"
              variant="outline"
              className="w-full"
              data-testid="button-try-again"
            >
              Try Again
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
