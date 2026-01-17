import { useState } from "react";
import { LayoutShell } from "@/components/layout-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button-custom";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertTriangle, CheckCircle2, AlertCircle, Info, Shield, Zap } from "lucide-react";

interface RedFlag {
  id: string;
  title: string;
  description: string;
  severity: "high" | "medium" | "low";
  recommendation: string;
}

export default function RedFlagsPage() {
  const [urgency, setUrgency] = useState("medium");
  const [scopeClarity, setScopeClarity] = useState([50]);
  const [clientType, setClientType] = useState("startup");
  const [budgetFlexibility, setBudgetFlexibility] = useState("normal");
  const [decisionMaker, setDecisionMaker] = useState("yes");
  const [previousFreelancer, setPreviousFreelancer] = useState("no");
  const [analyzed, setAnalyzed] = useState(false);

  const analyzeProject = () => {
    setAnalyzed(true);
  };

  const getRedFlags = (): RedFlag[] => {
    const flags: RedFlag[] = [];

    if (urgency === "high" && scopeClarity[0] < 50) {
      flags.push({
        id: "scope-creep-risk",
        title: "High Scope Creep Risk",
        description: "Urgent timeline combined with unclear scope is a recipe for scope creep. When clients rush, they often skip proper planning.",
        severity: "high",
        recommendation: "Insist on a detailed scope document before starting. Consider charging a discovery phase fee to define requirements properly."
      });
    }

    if (urgency === "high") {
      flags.push({
        id: "unrealistic-expectations",
        title: "Potentially Unrealistic Expectations",
        description: "High urgency clients may have unrealistic expectations about what can be accomplished in limited time.",
        severity: "medium",
        recommendation: "Have a frank conversation about realistic timelines. If they insist on the rush, charge a rush fee (25-50% premium) and get sign-off on a reduced scope."
      });
    }

    if (scopeClarity[0] < 30) {
      flags.push({
        id: "vague-requirements",
        title: "Vague Requirements",
        description: "Projects with unclear scope almost always expand beyond initial estimates. \"I will know it when I see it\" is a warning sign.",
        severity: "high",
        recommendation: "Do not provide a fixed price. Offer hourly billing or a paid discovery phase first. Get specific deliverables in writing before any work begins."
      });
    }

    if (budgetFlexibility === "fixed" && scopeClarity[0] < 60) {
      flags.push({
        id: "fixed-budget-unclear-scope",
        title: "Fixed Budget with Unclear Scope",
        description: "A rigid budget paired with loose requirements puts all the risk on you. Any additions will come out of your margin.",
        severity: "high",
        recommendation: "Either get the scope locked down in detail, or insist on flexibility in budget or timeline. One of the three must be flexible."
      });
    }

    if (decisionMaker === "no") {
      flags.push({
        id: "no-decision-maker",
        title: "Not Speaking to Decision Maker",
        description: "When you are not talking to the person who approves budget, you risk doing work that gets rejected or changed by someone else.",
        severity: "medium",
        recommendation: "Request a call with the decision maker before finalizing scope and price. At minimum, get written approval from whoever holds the budget."
      });
    }

    if (previousFreelancer === "yes") {
      flags.push({
        id: "previous-freelancer",
        title: "Previous Freelancer Left/Fired",
        description: "There is a reason the last freelancer is not doing this work. It could be them, or it could be the client.",
        severity: "medium",
        recommendation: "Ask directly: \"What happened with the previous person? What would you do differently this time?\" Their answer will tell you a lot."
      });
    }

    if (clientType === "personal" && budgetFlexibility === "fixed") {
      flags.push({
        id: "personal-tight-budget",
        title: "Personal Client with Fixed Budget",
        description: "Personal clients with tight budgets often have champagne taste on a beer budget. Expectations may exceed budget reality.",
        severity: "low",
        recommendation: "Be very clear about what is included and what is not. Consider a smaller initial project to test the working relationship."
      });
    }

    if (flags.length === 0) {
      flags.push({
        id: "low-risk",
        title: "Low Risk Project",
        description: "Based on the inputs, this project has relatively low risk factors. Still stay vigilant and get everything in writing!",
        severity: "low",
        recommendation: "Proceed with standard contract and communication practices. Trust but verify."
      });
    }

    return flags;
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high": return "text-red-500 bg-red-500/10";
      case "medium": return "text-amber-500 bg-amber-500/10";
      case "low": return "text-green-500 bg-green-500/10";
      default: return "text-muted-foreground bg-muted";
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "high": return <AlertTriangle className="w-5 h-5" />;
      case "medium": return <AlertCircle className="w-5 h-5" />;
      case "low": return <CheckCircle2 className="w-5 h-5" />;
      default: return <Info className="w-5 h-5" />;
    }
  };

  const flags = analyzed ? getRedFlags() : [];
  const highRiskCount = flags.filter(f => f.severity === "high").length;
  const mediumRiskCount = flags.filter(f => f.severity === "medium").length;

  return (
    <LayoutShell>
      <div className="p-6 max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground" data-testid="text-title">Client Red Flags Checker</h1>
          <p className="text-muted-foreground mt-2">
            Answer a few questions about your potential project to spot warning signs before you commit.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                Project Assessment
              </CardTitle>
              <CardDescription>Tell us about the project opportunity</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>How urgent is this project?</Label>
                <Select value={urgency} onValueChange={setUrgency}>
                  <SelectTrigger data-testid="select-urgency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low - Flexible timeline</SelectItem>
                    <SelectItem value="medium">Medium - Within a few weeks</SelectItem>
                    <SelectItem value="high">High - ASAP / Rush job</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>How clear is the project scope? ({scopeClarity}%)</Label>
                <Slider
                  value={scopeClarity}
                  onValueChange={setScopeClarity}
                  min={0}
                  max={100}
                  step={10}
                  className="w-full"
                  data-testid="slider-scope"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Vague ("just make it nice")</span>
                  <span>Crystal clear specs</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Client type</Label>
                <Select value={clientType} onValueChange={setClientType}>
                  <SelectTrigger data-testid="select-client-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="personal">Personal / Individual</SelectItem>
                    <SelectItem value="startup">Startup / Small Business</SelectItem>
                    <SelectItem value="corporate">Corporate / Enterprise</SelectItem>
                    <SelectItem value="nonprofit">Non-profit / Charity</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Budget flexibility</Label>
                <Select value={budgetFlexibility} onValueChange={setBudgetFlexibility}>
                  <SelectTrigger data-testid="select-budget">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fixed">Fixed - "This is all we have"</SelectItem>
                    <SelectItem value="normal">Normal - Some room to negotiate</SelectItem>
                    <SelectItem value="flexible">Flexible - Willing to pay for quality</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Are you speaking with the decision maker?</Label>
                <Select value={decisionMaker} onValueChange={setDecisionMaker}>
                  <SelectTrigger data-testid="select-decision-maker">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="yes">Yes - They approve the budget</SelectItem>
                    <SelectItem value="no">No - Someone else decides</SelectItem>
                    <SelectItem value="unsure">Not sure</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Did a previous freelancer leave or get fired?</Label>
                <Select value={previousFreelancer} onValueChange={setPreviousFreelancer}>
                  <SelectTrigger data-testid="select-previous">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="no">No - Fresh project</SelectItem>
                    <SelectItem value="yes">Yes - Taking over from someone</SelectItem>
                    <SelectItem value="unknown">I do not know</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button onClick={analyzeProject} className="w-full" data-testid="btn-analyze">
                <Zap className="w-4 h-4 mr-2" />
                Analyze Project
              </Button>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {analyzed ? (
              <>
                <Card className={highRiskCount > 0 ? "border-red-500/50" : mediumRiskCount > 0 ? "border-amber-500/50" : "border-green-500/50"}>
                  <CardContent className="pt-6">
                    <div className="text-center">
                      <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${highRiskCount > 0 ? "bg-red-500/10" : mediumRiskCount > 0 ? "bg-amber-500/10" : "bg-green-500/10"}`}>
                        {highRiskCount > 0 ? (
                          <AlertTriangle className="w-8 h-8 text-red-500" />
                        ) : mediumRiskCount > 0 ? (
                          <AlertCircle className="w-8 h-8 text-amber-500" />
                        ) : (
                          <CheckCircle2 className="w-8 h-8 text-green-500" />
                        )}
                      </div>
                      <h3 className="mt-4 text-xl font-semibold text-foreground" data-testid="text-risk-level">
                        {highRiskCount > 0 ? "High Risk Detected" : mediumRiskCount > 0 ? "Some Concerns" : "Looking Good"}
                      </h3>
                      <p className="text-muted-foreground mt-1" data-testid="text-risk-count">
                        {flags.length} {flags.length === 1 ? "flag" : "flags"} identified
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {flags.map((flag) => (
                  <Card key={flag.id} data-testid={`flag-${flag.id}`}>
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-full ${getSeverityColor(flag.severity)}`}>
                          {getSeverityIcon(flag.severity)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-foreground">{flag.title}</h4>
                            <Badge 
                              variant="secondary" 
                              className={flag.severity === "high" ? "bg-red-500/10 text-red-500" : flag.severity === "medium" ? "bg-amber-500/10 text-amber-500" : "bg-green-500/10 text-green-500"}
                            >
                              {flag.severity}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{flag.description}</p>
                          <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                            <p className="text-sm font-medium text-foreground">Recommendation:</p>
                            <p className="text-sm text-muted-foreground">{flag.recommendation}</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </>
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-12">
                    <Shield className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-foreground">Ready to Check</h3>
                    <p className="text-muted-foreground mt-1">
                      Fill in the project details and click "Analyze Project" to see potential red flags.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </LayoutShell>
  );
}
