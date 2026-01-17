import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button-custom";
import { Check, Loader2 } from "lucide-react";

export default function AuthPage() {
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [isYearly, setIsYearly] = useState(false);

  const handleCheckout = async () => {
    setIsCheckingOut(true);
    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.url) {
        // Use window.location.assign for more reliable redirect
        window.location.assign(data.url);
      } else if (data.error) {
        console.error('Checkout error:', data.error);
        alert('Unable to start checkout. Please try again.');
        setIsCheckingOut(false);
      } else {
        console.error('Unexpected response:', data);
        alert('Something went wrong. Please try again.');
        setIsCheckingOut(false);
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Unable to connect. Please try again.');
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-background text-foreground flex flex-col items-center justify-center p-6 md:p-12 selection:bg-white selection:text-black">
      <div className="max-w-3xl w-full space-y-24">
        {/* Header/Hero Section */}
        <section className="space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white text-black flex items-center justify-center font-serif font-bold text-xl rounded-sm">
              M
            </div>
            <span className="font-serif text-xl tracking-tight">Margin</span>
          </div>

          <div className="space-y-6">
            <h1 className="font-serif text-5xl md:text-7xl leading-[1.05] tracking-tight max-w-2xl">
              Know what to charge — without second-guessing.
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-xl leading-relaxed font-sans font-light">
              Margin helps freelancers price projects calmly, based on scope, urgency, and risk — not gut feeling.
            </p>
          </div>

          <Button 
            onClick={handleCheckout} 
            size="lg" 
            variant="premium"
            className="text-lg h-14 px-8 rounded-sm"
            disabled={isCheckingOut}
            data-testid="button-price-project"
          >
            {isCheckingOut ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Loading...
              </>
            ) : (
              "Price a project"
            )}
          </Button>
        </section>

        {/* Info Grid */}
        <div className="grid md:grid-cols-2 gap-16 md:gap-24 border-t border-white/10 pt-16">
          <section className="space-y-8">
            <h2 className="text-sm uppercase tracking-widest text-muted-foreground font-medium">What it does</h2>
            <ul className="space-y-6">
              {[
                "Turns vague projects into a clear number",
                "Removes pricing anxiety and underquoting",
                "Helps you respond with confidence",
                "Track project outcomes and win rates",
                "Negotiation scripts for common objections",
                "Professional proposal builder with tiers"
              ].map((text, i) => (
                <li key={i} className="flex items-start gap-4 text-lg">
                  <Check className="w-5 h-5 mt-1 text-muted-foreground shrink-0" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-8">
            <h2 className="text-sm uppercase tracking-widest text-muted-foreground font-medium">How it works</h2>
            <ol className="space-y-6">
              {[
                "Describe the project",
                "Adjust scope and urgency",
                "Get a range of recommended prices"
              ].map((text, i) => (
                <li key={i} className="flex items-start gap-4 text-lg">
                  <span className="font-serif italic text-muted-foreground shrink-0 w-6">{i + 1}.</span>
                  <span>{text}</span>
                </li>
              ))}
            </ol>
            <p className="text-muted-foreground italic pt-2">
              No fluff. No AI chat. Just a number you can stand behind.
            </p>
          </section>
        </div>

        {/* Price Block */}
        <section className="bg-white/5 p-12 md:p-16 rounded-sm space-y-8 text-center border border-white/10">
          <div className="space-y-4">
            <div className="font-serif text-6xl md:text-8xl leading-none" data-testid="text-price">
              {isYearly ? "$120" : "$15"}
            </div>
            <p className="text-muted-foreground uppercase tracking-widest text-sm" data-testid="text-price-period">
              {isYearly ? "per year" : "per month"}
              {isYearly && <span className="ml-2 text-primary/70 normal-case tracking-normal">saves 33%</span>}
            </p>
            <p className="text-primary text-sm font-medium mt-2" data-testid="text-free-trial">
              14-day free trial
            </p>
          </div>

          <div className="flex items-center justify-center gap-4">
            <span className={`text-sm ${!isYearly ? 'text-foreground' : 'text-muted-foreground'}`}>Monthly</span>
            <button
              onClick={() => setIsYearly(!isYearly)}
              className={`relative w-12 h-6 rounded-full transition-colors ${isYearly ? 'bg-white' : 'bg-white/20'}`}
              data-testid="switch-pricing"
              aria-label="Toggle yearly pricing"
            >
              <span 
                className={`absolute top-1 w-4 h-4 rounded-full transition-all ${isYearly ? 'left-7 bg-black' : 'left-1 bg-white'}`}
              />
            </button>
            <span className={`text-sm ${isYearly ? 'text-foreground' : 'text-muted-foreground'}`}>Yearly</span>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground">
            <div>Unlimited projects</div>
            <div>Cancel anytime</div>
            <div>Built for freelancers</div>
            <div>Full control</div>
          </div>

          <Button 
            onClick={handleCheckout} 
            size="lg" 
            variant="premium"
            className="w-full max-w-sm text-lg h-14 rounded-sm"
            disabled={isCheckingOut}
            data-testid="button-get-margin"
          >
            {isCheckingOut ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Loading...
              </>
            ) : (
              "Start Free Trial"
            )}
          </Button>
        </section>

        <div className="text-center space-y-3">
          <p className="text-muted-foreground text-sm">Already have an account?</p>
          <a 
            href="/api/login" 
            className="inline-block text-foreground underline underline-offset-4 hover:text-muted-foreground transition-colors"
            data-testid="link-sign-in"
          >
            Sign in
          </a>
        </div>

        <footer className="pt-8 pb-16 text-muted-foreground/40 text-sm flex flex-wrap justify-between gap-4">
          <div className="flex items-center gap-4">
            <span data-testid="text-copyright">© {new Date().getFullYear()} Margin</span>
            <Link href="/commercial-disclosure" className="hover-elevate transition-colors" data-testid="link-commercial-disclosure">Commercial Disclosure</Link>
          </div>
          <span className="font-serif italic">Calm pricing for the independent professional.</span>
        </footer>
      </div>
    </div>
  );
}
