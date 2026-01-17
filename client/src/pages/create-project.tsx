import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation } from "wouter";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { useCreateProject } from "@/hooks/use-projects";
import { insertProjectSchema } from "@shared/schema";
import { calculatePrice, formatCurrency, type PricingInputs } from "@/lib/pricing";

import { LayoutShell } from "@/components/layout-shell";
import { Button } from "@/components/ui/button-custom";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { ArrowRight, Save, RefreshCw } from "lucide-react";

// Extend schema for frontend form to handle calculated fields manually
const formSchema = insertProjectSchema.omit({
  recommendedPrice: true,
  confidenceLow: true,
  confidenceHigh: true
});

type FormValues = z.infer<typeof formSchema>;

export default function CreateProject() {
  const [, setLocation] = useLocation();
  const createProject = useCreateProject();
  
  // Calculated state for live preview
  const [calculation, setCalculation] = useState<{
    recommendedPrice: number;
    confidenceLow: number;
    confidenceHigh: number;
  } | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      clientType: "personal",
      projectType: "web",
      scopeClarity: 80,
      urgency: "medium",
      experienceLevel: "mid",
      safetyMargin: 20,
      baseRate: 50,
      estimatedHours: 10,
    },
    mode: "onChange",
  });

  const values = form.watch();

  // Live calculation effect
  useEffect(() => {
    // Only calculate if basic numbers are valid
    if (values.baseRate > 0 && values.estimatedHours > 0) {
      const result = calculatePrice({
        baseRate: Number(values.baseRate),
        estimatedHours: Number(values.estimatedHours),
        safetyMargin: Number(values.safetyMargin),
        scopeClarity: Number(values.scopeClarity),
        urgency: values.urgency as any,
        clientType: values.clientType as any,
        experienceLevel: values.experienceLevel as any,
      });
      setCalculation(result);
    }
  }, [JSON.stringify(values)]); // Deep compare to trigger update

  const onSubmit = (data: FormValues) => {
    if (!calculation) return;

    createProject.mutate({
      ...data,
      recommendedPrice: calculation.recommendedPrice,
      confidenceLow: calculation.confidenceLow,
      confidenceHigh: calculation.confidenceHigh,
    }, {
      onSuccess: () => setLocation("/")
    });
  };

  return (
    <LayoutShell>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-medium text-white mb-2">New Estimation</h1>
          <p className="text-muted-foreground">Define the parameters to calculate a fair, profitable price.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* LEFT COLUMN: FORM */}
          <div className="lg:col-span-7 space-y-8">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                
                {/* Project Identity */}
                <div className="space-y-6 bg-card/30 p-6 rounded-xl border border-border/50">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Project Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Website Redesign for Acme Co." {...field} className="bg-background/50 text-lg py-6" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="projectType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Project Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="bg-background/50 h-12">
                                <SelectValue placeholder="Select type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="web">Web Development</SelectItem>
                              <SelectItem value="mobile">Mobile App</SelectItem>
                              <SelectItem value="design">UI/UX Design</SelectItem>
                              <SelectItem value="writing">Content & Copy</SelectItem>
                              <SelectItem value="strategy">Consulting</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="clientType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Client Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="bg-background/50 h-12">
                                <SelectValue placeholder="Select client" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="startup">Startup (Funded)</SelectItem>
                              <SelectItem value="corporate">Corporate</SelectItem>
                              <SelectItem value="nonprofit">Non-Profit</SelectItem>
                              <SelectItem value="personal">Personal / Small Biz</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Quantitative Inputs */}
                <div className="space-y-6 bg-card/30 p-6 rounded-xl border border-border/50">
                  <h3 className="text-lg font-serif mb-4">Base Calculations</h3>
                  <div className="grid grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="baseRate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Hourly Rate ($)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="0" 
                              {...field} 
                              className="bg-background/50 h-12 font-mono" 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="estimatedHours"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Est. Hours</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              min="0" 
                              {...field} 
                              className="bg-background/50 h-12 font-mono" 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Qualitative Sliders */}
                <div className="space-y-8 bg-card/30 p-6 rounded-xl border border-border/50">
                  <h3 className="text-lg font-serif mb-4">Risk Factors</h3>
                  
                  <FormField
                    control={form.control}
                    name="scopeClarity"
                    render={({ field: { value, onChange } }) => (
                      <FormItem>
                        <div className="flex justify-between mb-2">
                          <FormLabel>Scope Clarity</FormLabel>
                          <span className="text-sm font-mono text-muted-foreground">{value}%</span>
                        </div>
                        <FormControl>
                          <Slider
                            min={1}
                            max={100}
                            step={5}
                            value={[value]}
                            onValueChange={(vals) => onChange(vals[0])}
                            className="py-4"
                          />
                        </FormControl>
                        <FormDescription className="text-xs">
                          How clearly defined are the requirements? Lower clarity increases risk buffer.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <FormField
                      control={form.control}
                      name="urgency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Urgency</FormLabel>
                          <div className="flex gap-2">
                            {['low', 'medium', 'high'].map((level) => (
                              <div
                                key={level}
                                onClick={() => field.onChange(level)}
                                className={`
                                  flex-1 py-2 px-3 text-center text-xs uppercase tracking-wider rounded-md cursor-pointer transition-all border
                                  ${field.value === level 
                                    ? "bg-white text-black border-white font-semibold" 
                                    : "bg-transparent text-muted-foreground border-border hover:border-white/30"}
                                `}
                              >
                                {level}
                              </div>
                            ))}
                          </div>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="experienceLevel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Experience Level</FormLabel>
                          <div className="flex gap-2">
                            {['junior', 'mid', 'senior'].map((level) => (
                              <div
                                key={level}
                                onClick={() => field.onChange(level)}
                                className={`
                                  flex-1 py-2 px-3 text-center text-xs uppercase tracking-wider rounded-md cursor-pointer transition-all border
                                  ${field.value === level 
                                    ? "bg-white text-black border-white font-semibold" 
                                    : "bg-transparent text-muted-foreground border-border hover:border-white/30"}
                                `}
                              >
                                {level === 'mid' ? 'Mid' : level}
                              </div>
                            ))}
                          </div>
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="safetyMargin"
                    render={({ field: { value, onChange } }) => (
                      <FormItem>
                        <div className="flex justify-between mb-2">
                          <FormLabel>Safety Margin (Profit Buffer)</FormLabel>
                          <span className="text-sm font-mono text-muted-foreground">{value}%</span>
                        </div>
                        <FormControl>
                          <Slider
                            min={0}
                            max={100}
                            step={5}
                            value={[value]}
                            onValueChange={(vals) => onChange(vals[0])}
                            className="py-4"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Mobile-only Save Button (desktop is in sticky panel) */}
                <div className="lg:hidden pb-12">
                   <Button 
                    type="submit" 
                    size="lg" 
                    className="w-full"
                    disabled={createProject.isPending || !calculation}
                  >
                    {createProject.isPending ? "Saving..." : "Save Project"}
                  </Button>
                </div>
              </form>
            </Form>
          </div>

          {/* RIGHT COLUMN: STICKY PREVIEW */}
          <div className="hidden lg:block lg:col-span-5 relative">
            <div className="sticky top-24 space-y-6">
              <AnimatePresence mode="wait">
                {calculation ? (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="space-y-6"
                  >
                    {/* Walk-Away Price Card */}
                    <div className="bg-card/40 rounded-xl border border-white/5 p-6 backdrop-blur-sm opacity-80 hover:opacity-100 transition-opacity">
                      <div className="flex justify-between items-end mb-2">
                        <p className="text-muted-foreground text-xs uppercase tracking-widest">Walk-Away</p>
                        <h3 className="text-2xl font-serif text-white/70">{formatCurrency(calculation.confidenceLow)}</h3>
                      </div>
                      <p className="text-[10px] text-destructive/60 uppercase tracking-tight">Below this, the project isn’t worth your time.</p>
                    </div>

                    {/* Target Price Card (Primary) */}
                    <div className="bg-card rounded-2xl border border-white/10 p-8 shadow-2xl shadow-black/40 relative overflow-hidden group">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
                      <div className="relative z-10 text-center space-y-6">
                        <div>
                          <p className="text-muted-foreground text-xs uppercase tracking-widest mb-3">Target Price</p>
                          <h2 className="text-6xl font-serif text-white tracking-tight group-hover:scale-[1.02] transition-transform duration-500">
                            {formatCurrency(calculation.recommendedPrice)}
                          </h2>
                          <p className="text-[11px] text-muted-foreground uppercase tracking-widest mt-4">This is the price you should propose.</p>
                        </div>
                      </div>
                    </div>

                    {/* Stretch Price Card */}
                    <div className="bg-card/40 rounded-xl border border-white/5 p-6 backdrop-blur-sm opacity-80 hover:opacity-100 transition-opacity">
                      <div className="flex justify-between items-end mb-2">
                        <p className="text-muted-foreground text-xs uppercase tracking-widest">Stretch</p>
                        <h3 className="text-2xl font-serif text-white/70">{formatCurrency(calculation.confidenceHigh)}</h3>
                      </div>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-tight">Use when scope or urgency increases.</p>
                    </div>

                    <div className="pt-4">
                      <Button 
                        onClick={form.handleSubmit(onSubmit)}
                        size="lg" 
                        variant="premium"
                        className="w-full text-base h-14 rounded-sm"
                        disabled={createProject.isPending}
                      >
                        {createProject.isPending ? (
                          <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                        ) : (
                          <Save className="mr-2 h-5 w-5" />
                        )}
                        {createProject.isPending ? "Saving..." : "Save Pricing Model"}
                      </Button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="bg-card/30 rounded-2xl border border-white/5 p-8 text-center min-h-[300px] flex flex-col items-center justify-center border-dashed"
                  >
                    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
                      <RefreshCw className="w-6 h-6 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground">Enter project details to see pricing recommendation</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </LayoutShell>
  );
}
