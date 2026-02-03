import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { supabase } from "@/integrations/supabase/client";

interface LaunchResult {
  id: string;
  token_address: string | null;
  chain: string;
  performance_score: number;
  engagement_score: number;
  launched_at: string;
  launch_plan: {
    token_name: string;
    symbol: string;
  } | null;
}

interface AIPreference {
  id: string;
  preference_key: string;
  preference_value: string;
  confidence: number;
}

const performanceData = [
  { name: "Week 1", score: 65 },
  { name: "Week 2", score: 72 },
  { name: "Week 3", score: 68 },
  { name: "Week 4", score: 85 },
];

const chainData = [
  { name: "Base", value: 65, color: "hsl(185, 100%, 50%)" },
  { name: "Solana", value: 35, color: "hsl(280, 100%, 60%)" },
];

export default function History() {
  const [results, setResults] = useState<LaunchResult[]>([]);
  const [preferences, setPreferences] = useState<AIPreference[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [resultsRes, prefsRes] = await Promise.all([
      supabase.from("launch_results").select(`
        *,
        launch_plan:launch_plans(token_name, symbol)
      `).order("launched_at", { ascending: false }),
      supabase.from("ai_preferences").select("*").order("confidence", { ascending: false }),
    ]);

    if (resultsRes.data) setResults(resultsRes.data as LaunchResult[]);
    if (prefsRes.data) setPreferences(prefsRes.data);
  };

  const formatPreferenceKey = (key: string) => {
    return key.split("_").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in-up">
        <div>
          <h1 className="text-2xl font-bold">Launch History & Learning</h1>
          <p className="text-muted-foreground">Historical performance data and AI learned preferences</p>
        </div>

        {/* Charts Row */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Performance Chart */}
          <div className="glow-card p-5">
            <h3 className="text-lg font-semibold mb-4">Performance Over Time</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 18%)" />
                  <XAxis 
                    dataKey="name" 
                    stroke="hsl(215, 20%, 55%)" 
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis 
                    stroke="hsl(215, 20%, 55%)" 
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(222, 47%, 10%)",
                      border: "1px solid hsl(222, 30%, 18%)",
                      borderRadius: "8px",
                      color: "hsl(210, 40%, 98%)",
                    }}
                  />
                  <Bar 
                    dataKey="score" 
                    fill="hsl(185, 100%, 50%)" 
                    radius={[4, 4, 0, 0]}
                    name="Performance Score"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chain Distribution */}
          <div className="glow-card p-5">
            <h3 className="text-lg font-semibold mb-4">Chain Success Distribution</h3>
            <div className="h-64 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chainData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chainData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(222, 47%, 10%)",
                      border: "1px solid hsl(222, 30%, 18%)",
                      borderRadius: "8px",
                      color: "hsl(210, 40%, 98%)",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-6 mt-4">
              {chainData.map((chain) => (
                <div key={chain.name} className="flex items-center gap-2">
                  <div 
                    className="h-3 w-3 rounded-full" 
                    style={{ backgroundColor: chain.color }} 
                  />
                  <span className="text-sm text-muted-foreground">
                    {chain.name} ({chain.value}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AI Learned Preferences */}
        <div className="glow-card p-5">
          <h3 className="text-lg font-semibold mb-4">AI Learned Preferences</h3>
          <div className="grid gap-4 md:grid-cols-3">
            {preferences.map((pref) => (
              <div 
                key={pref.id}
                className="rounded-lg border border-primary/20 bg-primary/5 p-4"
              >
                <p className="text-sm text-muted-foreground mb-1">
                  {formatPreferenceKey(pref.preference_key)}
                </p>
                <p className="text-xl font-bold font-mono">{pref.preference_value}</p>
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex-1 h-1.5 rounded-full bg-muted">
                    <div 
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${pref.confidence}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {pref.confidence}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Launch History Table */}
        <div className="glow-card overflow-hidden">
          <div className="p-5 border-b border-border">
            <h3 className="text-lg font-semibold">Launch History</h3>
          </div>
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Token</TableHead>
                <TableHead className="text-muted-foreground">Chain</TableHead>
                <TableHead className="text-muted-foreground">Address</TableHead>
                <TableHead className="text-muted-foreground">Performance</TableHead>
                <TableHead className="text-muted-foreground">Engagement</TableHead>
                <TableHead className="text-muted-foreground">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    No launches recorded yet
                  </TableCell>
                </TableRow>
              ) : (
                results.map((result) => (
                  <TableRow key={result.id} className="data-row border-border">
                    <TableCell>
                      <div>
                        <p className="font-medium">
                          {result.launch_plan?.token_name || "Unknown"}
                        </p>
                        <p className="text-xs text-muted-foreground font-mono">
                          ${result.launch_plan?.symbol || "???"}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={
                          result.chain === "base" 
                            ? "border-primary/30 text-primary" 
                            : "border-chart-4/30 text-chart-4"
                        }
                      >
                        {result.chain}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {result.token_address 
                        ? `${result.token_address.slice(0, 6)}...${result.token_address.slice(-4)}`
                        : "N/A"
                      }
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 rounded-full bg-muted">
                          <div 
                            className="h-full rounded-full bg-success"
                            style={{ width: `${result.performance_score}%` }}
                          />
                        </div>
                        <span className="text-sm font-mono">{result.performance_score}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 rounded-full bg-muted">
                          <div 
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${result.engagement_score}%` }}
                          />
                        </div>
                        <span className="text-sm font-mono">{result.engagement_score}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(result.launched_at).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </DashboardLayout>
  );
}
