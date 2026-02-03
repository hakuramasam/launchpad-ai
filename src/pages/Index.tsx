import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { AgentStatusGrid } from "@/components/dashboard/AgentStatusGrid";
import { RecentTrends } from "@/components/dashboard/RecentTrends";
import { PerformanceChart } from "@/components/dashboard/PerformanceChart";
import { TrendingUp, Rocket, Coins, Bot } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export default function Index() {
  const [stats, setStats] = useState({
    activeTrends: 0,
    pendingLaunches: 0,
    liveTokens: 0,
    activeAgents: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const [trendsRes, plansRes, resultsRes, agentsRes] = await Promise.all([
      supabase.from("trends").select("*", { count: "exact" }).in("status", ["detected", "approved"]),
      supabase.from("launch_plans").select("*", { count: "exact" }).eq("status", "pending"),
      supabase.from("launch_results").select("*", { count: "exact" }),
      supabase.from("agent_states").select("*", { count: "exact" }).eq("enabled", true),
    ]);

    setStats({
      activeTrends: trendsRes.count || 0,
      pendingLaunches: plansRes.count || 0,
      liveTokens: resultsRes.count || 0,
      activeAgents: agentsRes.count || 0,
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in-up">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold">Mission Control</h1>
          <p className="text-muted-foreground">Monitor and manage your autonomous launch ecosystem</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Active Trends"
            value={stats.activeTrends}
            subtitle="Detected this week"
            icon={TrendingUp}
            variant="primary"
            trend={{ value: 12.5, positive: true }}
          />
          <StatsCard
            title="Pending Launches"
            value={stats.pendingLaunches}
            subtitle="Awaiting approval"
            icon={Rocket}
            variant="warning"
          />
          <StatsCard
            title="Live Tokens"
            value={stats.liveTokens}
            subtitle="Deployed & active"
            icon={Coins}
            variant="success"
            trend={{ value: 8.3, positive: true }}
          />
          <StatsCard
            title="Active Agents"
            value={`${stats.activeAgents}/6`}
            subtitle="Online & operational"
            icon={Bot}
            variant="default"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Performance Chart - Takes 2 columns */}
          <div className="lg:col-span-2">
            <PerformanceChart />
          </div>

          {/* Agent Status */}
          <div className="lg:col-span-1">
            <AgentStatusGrid />
          </div>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <RecentTrends />
          
          {/* AI Insights */}
          <div className="glow-card p-5">
            <h3 className="text-lg font-semibold mb-4">AI Insights</h3>
            <div className="space-y-4">
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                <p className="text-sm font-medium text-primary">Preferred Chain</p>
                <p className="text-2xl font-bold font-mono">Base</p>
                <p className="text-xs text-muted-foreground mt-1">72.5% confidence</p>
              </div>
              <div className="rounded-lg border border-success/20 bg-success/5 p-4">
                <p className="text-sm font-medium text-success">Best Meme Category</p>
                <p className="text-2xl font-bold font-mono">Animals</p>
                <p className="text-xs text-muted-foreground mt-1">85.0% confidence</p>
              </div>
              <div className="rounded-lg border border-warning/20 bg-warning/5 p-4">
                <p className="text-sm font-medium text-warning">Optimal Launch Time</p>
                <p className="text-2xl font-bold font-mono">14:00 UTC</p>
                <p className="text-xs text-muted-foreground mt-1">68.0% confidence</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
