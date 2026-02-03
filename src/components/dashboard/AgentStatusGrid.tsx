import { useEffect, useState, useCallback } from "react";
import { Bot, Activity, Shield, Brain, Hammer, Megaphone, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useRealtimeSubscription } from "@/hooks/useRealtimeSubscription";

interface Agent {
  id: string;
  agent_name: string;
  enabled: boolean;
  last_active: string | null;
}

const agentIcons: Record<string, typeof Bot> = {
  "Trend Scout": Activity,
  "Risk Guardian": Shield,
  "Strategy AI": Brain,
  "Token Smith": Hammer,
  "Hype Engine": Megaphone,
  "Learning Engine": Lightbulb,
};

export function AgentStatusGrid() {
  const [agents, setAgents] = useState<Agent[]>([]);

  const fetchAgents = useCallback(async () => {
    const { data, error } = await supabase
      .from("agent_states")
      .select("*")
      .order("agent_name");
    
    if (data && !error) {
      setAgents(data);
    }
  }, []);

  useEffect(() => {
    fetchAgents();
  }, [fetchAgents]);

  // Real-time subscription
  useRealtimeSubscription<Agent>({
    table: "agent_states",
    onChange: fetchAgents,
  });

  return (
    <div className="glow-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Agent Status</h3>
        <span className="text-xs text-primary animate-pulse">● LIVE</span>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {agents.map((agent) => {
          const Icon = agentIcons[agent.agent_name] || Bot;
          return (
            <div
              key={agent.id}
              className={cn(
                "flex items-center gap-3 rounded-lg border p-3 transition-all duration-300",
                agent.enabled ? "agent-active" : "agent-inactive"
              )}
            >
              <div className={cn(
                "rounded-lg p-2",
                agent.enabled ? "bg-success/20" : "bg-muted"
              )}>
                <Icon className={cn(
                  "h-4 w-4",
                  agent.enabled ? "text-success" : "text-muted-foreground"
                )} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{agent.agent_name}</p>
                <p className={cn(
                  "text-xs",
                  agent.enabled ? "text-success" : "text-muted-foreground"
                )}>
                  {agent.enabled ? "Active" : "Inactive"}
                </p>
              </div>
              <div className={cn(
                "h-2 w-2 rounded-full",
                agent.enabled ? "bg-success animate-pulse" : "bg-muted-foreground"
              )} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
