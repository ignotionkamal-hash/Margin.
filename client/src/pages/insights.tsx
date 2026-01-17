import { useMemo, useState } from "react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from "recharts";
import { useProjects, useAnalytics } from "@/hooks/use-projects";
import { LayoutShell } from "@/components/layout-shell";
import { formatCurrency } from "@/lib/pricing";
import { Loader2, TrendingUp, TrendingDown, Award, Target, DollarSign, Tag } from "lucide-react";

export default function InsightsPage() {
  const { data: projects, isLoading: projectsLoading } = useProjects();
  const { data: analytics, isLoading: analyticsLoading } = useAnalytics();
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const isLoading = projectsLoading || analyticsLoading;

  const chartData = useMemo(() => {
    if (!projects?.length) return [];
    
    const sorted = [...projects]
      .filter(p => p.createdAt)
      .sort((a, b) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());
    
    return sorted.map(p => ({
      date: format(new Date(p.createdAt!), 'MMM d'),
      price: p.recommendedPrice,
      name: p.name,
    }));
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (!projects) return [];
    if (!selectedTag) return projects;
    return projects.filter(p => (p.tags || []).includes(selectedTag));
  }, [projects, selectedTag]);

  const allTags = useMemo(() => {
    if (!projects) return [];
    const tagSet = new Set<string>();
    projects.forEach(p => (p.tags || []).forEach((t: string) => tagSet.add(t)));
    return Array.from(tagSet);
  }, [projects]);

  const winRateData = useMemo(() => {
    if (!analytics?.winRateByPriceRange) return [];
    return Object.entries(analytics.winRateByPriceRange).map(([label, data]: [string, any]) => ({
      range: label,
      rate: data.rate,
      total: data.total,
      won: data.won,
    }));
  }, [analytics]);

  if (isLoading) {
    return (
      <LayoutShell>
        <div className="flex h-[50vh] items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </LayoutShell>
    );
  }

  return (
    <LayoutShell>
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="border-b border-white/10 pb-6">
          <h1 className="text-3xl font-serif font-medium text-white">Insights</h1>
          <p className="text-muted-foreground mt-1">Track your pricing growth and win rates.</p>
        </div>

        {analytics?.priceGrowth !== 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-xl p-8 text-center"
          >
            <div className="flex items-center justify-center gap-3 mb-2">
              {analytics.priceGrowth > 0 ? (
                <TrendingUp className="w-8 h-8 text-green-400" />
              ) : (
                <TrendingDown className="w-8 h-8 text-orange-400" />
              )}
              <span className="text-4xl font-serif text-white">
                {analytics.priceGrowth > 0 ? '+' : ''}{analytics.priceGrowth}%
              </span>
            </div>
            <p className="text-muted-foreground">
              Your average project price has {analytics.priceGrowth > 0 ? 'increased' : 'decreased'} over the last 3 months
            </p>
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard
            icon={DollarSign}
            label="Average Price"
            value={formatCurrency(analytics?.avgPrice || 0)}
            data-testid="stat-avg-price"
          />
          <StatCard
            icon={TrendingUp}
            label="Highest Price"
            value={formatCurrency(analytics?.highestPrice || 0)}
            data-testid="stat-highest-price"
          />
          <StatCard
            icon={Target}
            label="Lowest Price"
            value={formatCurrency(analytics?.lowestPrice || 0)}
            data-testid="stat-lowest-price"
          />
          <StatCard
            icon={Award}
            label="Win Rate"
            value={`${analytics?.winRate || 0}%`}
            data-testid="stat-win-rate"
          />
        </div>

        {chartData.length > 1 && (
          <section className="bg-card/50 border border-white/5 rounded-xl p-6">
            <h2 className="text-lg font-medium text-white mb-6">Pricing History</h2>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <XAxis 
                    dataKey="date" 
                    stroke="#666" 
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis 
                    stroke="#666" 
                    fontSize={12}
                    tickLine={false}
                    tickFormatter={(v) => `$${v/1000}k`}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1a1a1a', 
                      border: '1px solid #333',
                      borderRadius: '8px'
                    }}
                    formatter={(value: number) => [formatCurrency(value), 'Price']}
                    labelFormatter={(label) => label}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="price" 
                    stroke="#fff" 
                    strokeWidth={2}
                    dot={{ fill: '#fff', strokeWidth: 0, r: 4 }}
                    activeDot={{ r: 6, fill: '#fff' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
        )}

        {winRateData.some(d => d.total > 0) && (
          <section className="bg-card/50 border border-white/5 rounded-xl p-6">
            <h2 className="text-lg font-medium text-white mb-2">Win Rate by Price Range</h2>
            <p className="text-muted-foreground text-sm mb-6">
              See where you're winning and where you might be pricing too high
            </p>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={winRateData} layout="vertical">
                  <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} stroke="#666" />
                  <YAxis type="category" dataKey="range" stroke="#666" width={80} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1a1a1a', 
                      border: '1px solid #333',
                      borderRadius: '8px'
                    }}
                    formatter={(value: number, name: string, props: any) => [
                      `${value}% (${props.payload.won}/${props.payload.total})`,
                      'Win Rate'
                    ]}
                  />
                  <Bar dataKey="rate" radius={[0, 4, 4, 0]}>
                    {winRateData.map((entry, index) => (
                      <Cell 
                        key={index} 
                        fill={entry.rate >= 70 ? '#22c55e' : entry.rate >= 40 ? '#f59e0b' : '#ef4444'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              If you're winning 90%+ at a price point, you could likely charge more. Under 40% might mean you're stretching too far.
            </p>
          </section>
        )}

        {allTags.length > 0 && (
          <section className="bg-card/50 border border-white/5 rounded-xl p-6">
            <h2 className="text-lg font-medium text-white mb-2">Pricing by Tag</h2>
            <p className="text-muted-foreground text-sm mb-6">
              See how your pricing varies by client type, industry, or category
            </p>
            
            <div className="flex flex-wrap gap-2 mb-6">
              <button
                onClick={() => setSelectedTag(null)}
                className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                  !selectedTag 
                    ? 'bg-white text-black' 
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
                data-testid="tag-filter-all"
              >
                All
              </button>
              {allTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => setSelectedTag(tag)}
                  className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                    selectedTag === tag 
                      ? 'bg-white text-black' 
                      : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                  data-testid={`tag-filter-${tag}`}
                >
                  {tag}
                </button>
              ))}
            </div>

            {analytics?.projectsByTag && Object.keys(analytics.projectsByTag).length > 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(analytics.projectsByTag).map(([tag, data]: [string, any]) => (
                  <div 
                    key={tag}
                    className="bg-background/40 p-4 rounded-lg border border-white/5"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Tag className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">{tag}</span>
                    </div>
                    <p className="text-xl font-serif text-white">{formatCurrency(data.avgPrice)}</p>
                    <p className="text-xs text-muted-foreground">{data.count} projects</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {(!projects || projects.length === 0) && (
          <div className="text-center py-16 text-muted-foreground">
            <p>Create some projects to see your pricing insights.</p>
          </div>
        )}
      </div>
    </LayoutShell>
  );
}

function StatCard({ 
  icon: Icon, 
  label, 
  value,
  ...props 
}: { 
  icon: any; 
  label: string; 
  value: string;
  'data-testid'?: string;
}) {
  return (
    <div 
      className="bg-card/50 border border-white/5 rounded-xl p-6"
      data-testid={props['data-testid']}
    >
      <div className="flex items-center gap-2 mb-3">
        <Icon className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">{label}</span>
      </div>
      <p className="text-2xl font-serif text-white">{value}</p>
    </div>
  );
}
