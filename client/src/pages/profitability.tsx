import { useState, useMemo } from "react";
import { LayoutShell } from "@/components/layout-shell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button-custom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/pricing";
import { Calculator, TrendingUp, TrendingDown, DollarSign, Clock, Minus, Plus, AlertCircle } from "lucide-react";

interface Expense {
  id: string;
  name: string;
  amount: number;
}

export default function ProfitabilityPage() {
  const [projectPrice, setProjectPrice] = useState<string>("3000");
  const [estimatedHours, setEstimatedHours] = useState<string>("20");
  const [targetHourlyRate, setTargetHourlyRate] = useState<string>("100");
  const [expenses, setExpenses] = useState<Expense[]>([
    { id: "1", name: "Software subscriptions", amount: 50 },
    { id: "2", name: "Stock assets", amount: 30 },
  ]);
  const [newExpenseName, setNewExpenseName] = useState("");
  const [newExpenseAmount, setNewExpenseAmount] = useState("");

  const calculations = useMemo(() => {
    const price = parseFloat(projectPrice) || 0;
    const hours = parseFloat(estimatedHours) || 1;
    const targetRate = parseFloat(targetHourlyRate) || 0;
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

    const netProfit = price - totalExpenses;
    const effectiveHourlyRate = netProfit / hours;
    const hourlyRateDifference = effectiveHourlyRate - targetRate;
    const profitMargin = price > 0 ? (netProfit / price) * 100 : 0;

    const hoursAtTargetRate = targetRate > 0 ? netProfit / targetRate : 0;
    const overtimeWarning = hours > hoursAtTargetRate * 1.2;

    const breakEvenHours = targetRate > 0 ? netProfit / targetRate : 0;
    const priceNeededForTarget = (hours * targetRate) + totalExpenses;

    return {
      netProfit,
      effectiveHourlyRate,
      hourlyRateDifference,
      profitMargin,
      hoursAtTargetRate,
      overtimeWarning,
      breakEvenHours,
      priceNeededForTarget,
      totalExpenses,
    };
  }, [projectPrice, estimatedHours, targetHourlyRate, expenses]);

  const addExpense = () => {
    if (!newExpenseName.trim() || !newExpenseAmount) return;
    setExpenses([
      ...expenses,
      {
        id: Date.now().toString(),
        name: newExpenseName.trim(),
        amount: parseFloat(newExpenseAmount) || 0,
      }
    ]);
    setNewExpenseName("");
    setNewExpenseAmount("");
  };

  const removeExpense = (id: string) => {
    setExpenses(expenses.filter(e => e.id !== id));
  };

  const getRateColor = () => {
    if (calculations.hourlyRateDifference >= 0) return "text-green-500";
    if (calculations.hourlyRateDifference >= -20) return "text-amber-500";
    return "text-red-500";
  };

  return (
    <LayoutShell>
      <div className="p-6 max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground" data-testid="text-title">Profitability Calculator</h1>
          <p className="text-muted-foreground mt-2">
            Find out your real hourly rate after factoring in actual hours and expenses.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-primary" />
                  Project Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Project Price ($)</Label>
                  <Input
                    id="price"
                    type="number"
                    value={projectPrice}
                    onChange={(e) => setProjectPrice(e.target.value)}
                    placeholder="3000"
                    data-testid="input-price"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="hours">Estimated Hours</Label>
                  <Input
                    id="hours"
                    type="number"
                    value={estimatedHours}
                    onChange={(e) => setEstimatedHours(e.target.value)}
                    placeholder="20"
                    data-testid="input-hours"
                  />
                  <p className="text-xs text-muted-foreground">
                    Include all time: meetings, revisions, admin work
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="target">Your Target Hourly Rate ($)</Label>
                  <Input
                    id="target"
                    type="number"
                    value={targetHourlyRate}
                    onChange={(e) => setTargetHourlyRate(e.target.value)}
                    placeholder="100"
                    data-testid="input-target-rate"
                  />
                  <p className="text-xs text-muted-foreground">
                    What you want to make per hour
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Minus className="w-5 h-5 text-primary" />
                  Project Expenses
                </CardTitle>
                <CardDescription>
                  Subtract costs specific to this project
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {expenses.map((expense) => (
                  <div key={expense.id} className="flex items-center justify-between p-2 bg-muted/30 rounded-lg" data-testid={`expense-${expense.id}`}>
                    <span className="text-sm text-foreground">{expense.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">${expense.amount}</span>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => removeExpense(expense.id)}
                        data-testid={`btn-remove-expense-${expense.id}`}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}

                <div className="flex gap-2">
                  <Input
                    placeholder="Expense name"
                    value={newExpenseName}
                    onChange={(e) => setNewExpenseName(e.target.value)}
                    className="flex-1"
                    data-testid="input-expense-name"
                  />
                  <Input
                    type="number"
                    placeholder="$"
                    value={newExpenseAmount}
                    onChange={(e) => setNewExpenseAmount(e.target.value)}
                    className="w-24"
                    data-testid="input-expense-amount"
                  />
                  <Button size="icon" variant="secondary" onClick={addExpense} data-testid="btn-add-expense">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                <div className="pt-2 border-t">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Total Expenses:</span>
                    <span className="font-medium text-foreground" data-testid="text-total-expenses">
                      {formatCurrency(calculations.totalExpenses)}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">Your Effective Hourly Rate</p>
                  <div className={`text-4xl font-bold ${getRateColor()}`} data-testid="text-effective-rate">
                    {formatCurrency(calculations.effectiveHourlyRate)}/hr
                  </div>
                  <div className="flex items-center justify-center gap-1 mt-2">
                    {calculations.hourlyRateDifference >= 0 ? (
                      <>
                        <TrendingUp className="w-4 h-4 text-green-500" />
                        <span className="text-sm text-green-500" data-testid="text-rate-diff">
                          {formatCurrency(calculations.hourlyRateDifference)} above target
                        </span>
                      </>
                    ) : (
                      <>
                        <TrendingDown className="w-4 h-4 text-red-500" />
                        <span className="text-sm text-red-500" data-testid="text-rate-diff">
                          {formatCurrency(Math.abs(calculations.hourlyRateDifference))} below target
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Net Profit</span>
                  </div>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-net-profit">
                    {formatCurrency(calculations.netProfit)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Profit Margin</span>
                  </div>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-profit-margin">
                    {calculations.profitMargin.toFixed(1)}%
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Insights</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 bg-muted/30 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Clock className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium text-foreground">Hours at Target Rate</span>
                  </div>
                  <p className="text-sm text-muted-foreground" data-testid="text-hours-insight">
                    At your target rate of {formatCurrency(parseFloat(targetHourlyRate) || 0)}/hr, you can work{" "}
                    <span className="font-medium text-foreground">{calculations.breakEvenHours.toFixed(1)} hours</span>{" "}
                    before going below target.
                  </p>
                </div>

                {calculations.overtimeWarning && (
                  <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <AlertCircle className="w-4 h-4 text-amber-500" />
                      <span className="text-sm font-medium text-amber-500">Overtime Warning</span>
                    </div>
                    <p className="text-sm text-muted-foreground" data-testid="text-overtime-warning">
                      Your estimated hours exceed a safe buffer. Consider raising the price to{" "}
                      <span className="font-medium text-foreground">{formatCurrency(calculations.priceNeededForTarget)}</span>{" "}
                      to hit your target rate.
                    </p>
                  </div>
                )}

                <div className="p-3 bg-muted/30 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <DollarSign className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium text-foreground">Price for Target Rate</span>
                  </div>
                  <p className="text-sm text-muted-foreground" data-testid="text-price-needed">
                    To make {formatCurrency(parseFloat(targetHourlyRate) || 0)}/hr for {estimatedHours} hours with your expenses, you need to charge at least{" "}
                    <span className="font-medium text-foreground">{formatCurrency(calculations.priceNeededForTarget)}</span>.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-full bg-primary/10">
                    <AlertCircle className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground">Pro Tip: Track Actual Hours</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      Most freelancers underestimate their time by 20-40%. After completing projects, compare estimated vs. actual hours to improve future pricing accuracy.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </LayoutShell>
  );
}
