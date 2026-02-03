import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { 
  Bot, Activity, Shield, Brain, Hammer, Megaphone, Lightbulb,
  Plus, X, Save
} from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Agent {
  id: string;
  agent_name: string;
  enabled: boolean;
  last_active: string | null;
}

interface SystemSettings {
  id: string;
  daily_launch_limit: number;
  risk_blacklist: string[];
}

const agentIcons: Record<string, typeof Bot> = {
  "Trend Scout": Activity,
  "Risk Guardian": Shield,
  "Strategy AI": Brain,
  "Token Smith": Hammer,
  "Hype Engine": Megaphone,
  "Learning Engine": Lightbulb,
};

const agentDescriptions: Record<string, string> = {
  "Trend Scout": "Monitors social platforms for emerging trends and viral content",
  "Risk Guardian": "Evaluates trends for potential risks and red flags",
  "Strategy AI": "Creates optimized launch strategies based on data analysis",
  "Token Smith": "Handles smart contract deployment and token creation",
  "Hype Engine": "Generates marketing content and manages social campaigns",
  "Learning Engine": "Analyzes results and improves future decision making",
};

export default function AgentControl() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [newKeyword, setNewKeyword] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [agentsRes, settingsRes] = await Promise.all([
      supabase.from("agent_states").select("*").order("agent_name"),
      supabase.from("system_settings").select("*").single(),
    ]);

    if (agentsRes.data) setAgents(agentsRes.data);
    if (settingsRes.data) setSettings(settingsRes.data);
  };

  const toggleAgent = async (id: string, enabled: boolean) => {
    const { error } = await supabase
      .from("agent_states")
      .update({ enabled })
      .eq("id", id);

    if (error) {
      toast.error("Failed to update agent status");
      return;
    }

    toast.success(`Agent ${enabled ? "enabled" : "disabled"}`);
    fetchData();
  };

  const updateLaunchLimit = async (value: number[]) => {
    if (!settings) return;

    const { error } = await supabase
      .from("system_settings")
      .update({ daily_launch_limit: value[0], updated_at: new Date().toISOString() })
      .eq("id", settings.id);

    if (error) {
      toast.error("Failed to update launch limit");
      return;
    }

    setSettings({ ...settings, daily_launch_limit: value[0] });
  };

  const addBlacklistKeyword = async () => {
    if (!settings || !newKeyword.trim()) return;

    const updated = [...(settings.risk_blacklist || []), newKeyword.trim()];
    const { error } = await supabase
      .from("system_settings")
      .update({ risk_blacklist: updated, updated_at: new Date().toISOString() })
      .eq("id", settings.id);

    if (error) {
      toast.error("Failed to add keyword");
      return;
    }

    setSettings({ ...settings, risk_blacklist: updated });
    setNewKeyword("");
    toast.success("Keyword added to blacklist");
  };

  const removeBlacklistKeyword = async (keyword: string) => {
    if (!settings) return;

    const updated = settings.risk_blacklist.filter((k) => k !== keyword);
    const { error } = await supabase
      .from("system_settings")
      .update({ risk_blacklist: updated, updated_at: new Date().toISOString() })
      .eq("id", settings.id);

    if (error) {
      toast.error("Failed to remove keyword");
      return;
    }

    setSettings({ ...settings, risk_blacklist: updated });
    toast.success("Keyword removed from blacklist");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in-up">
        <div>
          <h1 className="text-2xl font-bold">Agent Control Center</h1>
          <p className="text-muted-foreground">Manage AI agents and system parameters</p>
        </div>

        {/* Agent Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {agents.map((agent) => {
            const Icon = agentIcons[agent.agent_name] || Bot;
            return (
              <div
                key={agent.id}
                className={cn(
                  "glow-card p-5 transition-all duration-300",
                  agent.enabled && "border-success/30 shadow-[0_0_20px_hsl(var(--success)/0.1)]"
                )}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={cn(
                    "rounded-lg p-3",
                    agent.enabled ? "bg-success/10" : "bg-muted"
                  )}>
                    <Icon className={cn(
                      "h-6 w-6",
                      agent.enabled ? "text-success" : "text-muted-foreground"
                    )} />
                  </div>
                  <Switch
                    checked={agent.enabled}
                    onCheckedChange={(checked) => toggleAgent(agent.id, checked)}
                  />
                </div>
                <h3 className="font-semibold mb-1">{agent.agent_name}</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  {agentDescriptions[agent.agent_name]}
                </p>
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "h-2 w-2 rounded-full",
                    agent.enabled ? "bg-success animate-pulse" : "bg-muted-foreground"
                  )} />
                  <span className={cn(
                    "text-xs",
                    agent.enabled ? "text-success" : "text-muted-foreground"
                  )}>
                    {agent.enabled ? "Online" : "Offline"}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Settings */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Launch Limit */}
          <div className="glow-card p-5">
            <h3 className="text-lg font-semibold mb-4">Daily Launch Limit</h3>
            <p className="text-sm text-muted-foreground mb-6">
              Maximum number of token launches allowed per day
            </p>
            <div className="space-y-4">
              <Slider
                value={[settings?.daily_launch_limit || 5]}
                onValueChange={updateLaunchLimit}
                max={20}
                min={1}
                step={1}
                className="w-full"
              />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">1</span>
                <span className="text-2xl font-bold font-mono text-primary">
                  {settings?.daily_launch_limit || 5}
                </span>
                <span className="text-sm text-muted-foreground">20</span>
              </div>
            </div>
          </div>

          {/* Risk Blacklist */}
          <div className="glow-card p-5">
            <h3 className="text-lg font-semibold mb-4">Risk Keyword Blacklist</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Trends containing these keywords will be automatically flagged
            </p>
            <div className="flex gap-2 mb-4">
              <Input
                placeholder="Add keyword..."
                value={newKeyword}
                onChange={(e) => setNewKeyword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addBlacklistKeyword()}
              />
              <Button onClick={addBlacklistKeyword}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-wrap gap-2">
              {settings?.risk_blacklist?.map((keyword) => (
                <Badge
                  key={keyword}
                  variant="secondary"
                  className="bg-destructive/10 text-destructive border-destructive/30 pr-1"
                >
                  {keyword}
                  <button
                    onClick={() => removeBlacklistKeyword(keyword)}
                    className="ml-2 hover:bg-destructive/20 rounded p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
              {(!settings?.risk_blacklist || settings.risk_blacklist.length === 0) && (
                <span className="text-sm text-muted-foreground">No keywords blacklisted</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
