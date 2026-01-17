import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button-custom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut, Plus, LayoutGrid, TrendingUp, Wrench, MessageSquare, Shield, Calculator, FileText, Share2, Users, ChevronDown } from "lucide-react";

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <header className="sticky top-0 z-40 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group cursor-pointer">
            <div className="w-8 h-8 bg-white text-black flex items-center justify-center font-serif font-bold text-xl rounded-sm shadow-[0_0_10px_rgba(255,255,255,0.2)] group-hover:shadow-[0_0_15px_rgba(255,255,255,0.4)] transition-all duration-300">
              M
            </div>
            <span className="font-serif font-medium text-lg tracking-tight group-hover:text-white transition-colors">Margin</span>
          </Link>

          {user && (
            <div className="flex items-center gap-4">
              <nav className="hidden md:flex items-center gap-1 mr-4">
                <Link href="/">
                  <Button variant={location === "/" ? "secondary" : "ghost"} size="sm" className="gap-2" data-testid="nav-dashboard">
                    <LayoutGrid className="w-4 h-4" />
                    Dashboard
                  </Button>
                </Link>
                <Link href="/new">
                  <Button variant={location === "/new" ? "secondary" : "ghost"} size="sm" className="gap-2" data-testid="nav-new-project">
                    <Plus className="w-4 h-4" />
                    New Project
                  </Button>
                </Link>
                <Link href="/insights">
                  <Button variant={location === "/insights" ? "secondary" : "ghost"} size="sm" className="gap-2" data-testid="nav-insights">
                    <TrendingUp className="w-4 h-4" />
                    Insights
                  </Button>
                </Link>
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant={["/negotiation", "/red-flags", "/profitability", "/proposal", "/share-win", "/referral"].includes(location) ? "secondary" : "ghost"} 
                      size="sm" 
                      className="gap-1"
                      data-testid="nav-tools"
                    >
                      <Wrench className="w-4 h-4" />
                      Tools
                      <ChevronDown className="w-3 h-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <Link href="/negotiation">
                      <DropdownMenuItem className="cursor-pointer" data-testid="nav-negotiation">
                        <MessageSquare className="w-4 h-4 mr-2" />
                        Negotiation Scripts
                      </DropdownMenuItem>
                    </Link>
                    <Link href="/red-flags">
                      <DropdownMenuItem className="cursor-pointer" data-testid="nav-red-flags">
                        <Shield className="w-4 h-4 mr-2" />
                        Red Flags Checker
                      </DropdownMenuItem>
                    </Link>
                    <Link href="/profitability">
                      <DropdownMenuItem className="cursor-pointer" data-testid="nav-profitability">
                        <Calculator className="w-4 h-4 mr-2" />
                        Profitability Calculator
                      </DropdownMenuItem>
                    </Link>
                    <Link href="/proposal">
                      <DropdownMenuItem className="cursor-pointer" data-testid="nav-proposal">
                        <FileText className="w-4 h-4 mr-2" />
                        Proposal Builder
                      </DropdownMenuItem>
                    </Link>
                    <DropdownMenuSeparator />
                    <Link href="/share-win">
                      <DropdownMenuItem className="cursor-pointer" data-testid="nav-share-win">
                        <Share2 className="w-4 h-4 mr-2" />
                        Share Your Win
                      </DropdownMenuItem>
                    </Link>
                    <Link href="/referral">
                      <DropdownMenuItem className="cursor-pointer" data-testid="nav-referral">
                        <Users className="w-4 h-4 mr-2" />
                        Refer a Friend
                      </DropdownMenuItem>
                    </Link>
                  </DropdownMenuContent>
                </DropdownMenu>
              </nav>
              
              <div className="flex items-center gap-3 pl-4 border-l border-border/40">
                <span className="text-sm text-muted-foreground hidden sm:inline-block">
                  {user.firstName || user.email}
                </span>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => logout()}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8 md:py-12 animate-in fade-in duration-500">
        {children}
      </main>
    </div>
  );
}
