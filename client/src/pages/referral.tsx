import { useState, useEffect } from "react";
import { LayoutShell } from "@/components/layout-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button-custom";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { Copy, Users, Gift, Share2, CheckCircle2, Sparkles } from "lucide-react";

export default function ReferralPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [referralCode, setReferralCode] = useState<string>("");
  const [referralCount, setReferralCount] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (user) {
      const code = `MARGIN-${user.id?.slice(-6).toUpperCase() || "FRIEND"}`;
      setReferralCode(code);
    }
  }, [user]);

  const referralLink = `${window.location.origin}?ref=${referralCode}`;

  const copyLink = async () => {
    await navigator.clipboard.writeText(referralLink);
    setCopied(true);
    toast({
      title: "Copied to clipboard",
      description: "Your referral link is ready to share",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const copyCode = async () => {
    await navigator.clipboard.writeText(referralCode);
    toast({
      title: "Copied to clipboard",
      description: "Your referral code is ready to share",
    });
  };

  const shareViaEmail = () => {
    const subject = encodeURIComponent("Stop undercharging for your freelance work");
    const body = encodeURIComponent(`Hey!

I have been using this tool called Margin to price my freelance projects, and it has been a game-changer. No more guessing or undercharging.

If you want to try it, use my referral link:
${referralLink}

Trust me, your future self (and bank account) will thank you!`);
    window.open(`mailto:?subject=${subject}&body=${body}`);
  };

  const shareToTwitter = () => {
    const text = encodeURIComponent(`Stop undercharging for your freelance work. I've been using @MarginApp to price my projects with confidence. Check it out: ${referralLink}`);
    window.open(`https://twitter.com/intent/tweet?text=${text}`, "_blank");
  };

  const rewards = [
    { count: 1, reward: "1 month of premium features free", unlocked: referralCount >= 1 },
    { count: 3, reward: "Exclusive negotiation script pack", unlocked: referralCount >= 3 },
    { count: 5, reward: "1-on-1 pricing strategy call", unlocked: referralCount >= 5 },
    { count: 10, reward: "Lifetime premium access", unlocked: referralCount >= 10 },
  ];

  return (
    <LayoutShell>
      <div className="p-6 max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground" data-testid="text-title">Refer a Friend</h1>
          <p className="text-muted-foreground mt-2">
            Help other freelancers charge what they are worth. You both win!
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Share2 className="w-5 h-5 text-primary" />
                  Your Referral Link
                </CardTitle>
                <CardDescription>
                  Share this link with freelancer friends
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    value={referralLink}
                    readOnly
                    className="font-mono text-sm"
                    data-testid="input-referral-link"
                  />
                  <Button onClick={copyLink} data-testid="btn-copy-link">
                    {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Your code:</span>
                  <Badge 
                    variant="secondary" 
                    className="font-mono cursor-pointer"
                    onClick={copyCode}
                    data-testid="badge-referral-code"
                  >
                    {referralCode}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Share Via</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full justify-start" onClick={shareViaEmail} data-testid="btn-email">
                  <span className="mr-2">📧</span>
                  Send Email Invite
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={shareToTwitter} data-testid="btn-twitter">
                  <span className="mr-2">🐦</span>
                  Share on Twitter/X
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={copyLink} data-testid="btn-copy-text">
                  <Copy className="w-4 h-4 mr-2" />
                  Copy Link to Share Anywhere
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-medium text-foreground">How it works</h4>
                    <ol className="text-sm text-muted-foreground mt-2 space-y-1 list-decimal list-inside">
                      <li>Share your unique link with a friend</li>
                      <li>They sign up and save their first project</li>
                      <li>You both get rewarded!</li>
                    </ol>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  Your Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-4">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-3">
                    <span className="text-3xl font-bold text-primary" data-testid="text-referral-count">{referralCount}</span>
                  </div>
                  <p className="text-muted-foreground">Friends referred</p>
                </div>

                <div className="mt-4 relative">
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all"
                      style={{ width: `${Math.min((referralCount / 10) * 100, 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between mt-1 text-xs text-muted-foreground">
                    <span>0</span>
                    <span>10</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gift className="w-5 h-5 text-primary" />
                  Rewards
                </CardTitle>
                <CardDescription>
                  Unlock rewards as you refer more friends
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {rewards.map((reward, idx) => (
                  <div 
                    key={idx}
                    className={`flex items-center justify-between p-3 rounded-lg border ${
                      reward.unlocked 
                        ? "bg-green-500/10 border-green-500/30" 
                        : "bg-muted/30 border-transparent"
                    }`}
                    data-testid={`reward-${reward.count}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                        reward.unlocked 
                          ? "bg-green-500 text-white" 
                          : "bg-muted text-muted-foreground"
                      }`}>
                        {reward.count}
                      </div>
                      <span className={`text-sm ${reward.unlocked ? "text-foreground" : "text-muted-foreground"}`}>
                        {reward.reward}
                      </span>
                    </div>
                    {reward.unlocked && (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </LayoutShell>
  );
}
