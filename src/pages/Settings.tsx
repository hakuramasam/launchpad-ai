import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Save, Key, Shield, Database } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface SystemSettings {
  id: string;
  deploy_mode: "devnet" | "mixed" | "mainnet";
}

export default function Settings() {
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [apiKeys, setApiKeys] = useState({
    baseRpc: "",
    solanaRpc: "",
    openaiKey: "",
    twitterApi: "",
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    const { data, error } = await supabase
      .from("system_settings")
      .select("id, deploy_mode")
      .single();
    
    if (data && !error) {
      setSettings(data);
    }
  };

  const updateDeployMode = async (mode: "devnet" | "mixed" | "mainnet") => {
    if (!settings) return;

    const { error } = await supabase
      .from("system_settings")
      .update({ deploy_mode: mode, updated_at: new Date().toISOString() })
      .eq("id", settings.id);

    if (error) {
      toast.error("Failed to update deploy mode");
      return;
    }

    setSettings({ ...settings, deploy_mode: mode });
    toast.success(`Deploy mode changed to ${mode}`);
  };

  const saveApiKeys = () => {
    // In production, these would be saved to secure storage
    toast.success("API configuration saved (demo only - not persisted)");
  };

  const getModeDescription = (mode: string) => {
    switch (mode) {
      case "devnet":
        return "All deployments go to test networks only. Safe for testing.";
      case "mixed":
        return "Manual approval required for mainnet. Devnet for testing.";
      case "mainnet":
        return "Production mode enabled. Real deployments possible.";
      default:
        return "";
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in-up">
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-muted-foreground">Configure system environment and API connections</p>
        </div>

        {/* Deploy Mode */}
        <div className="glow-card p-5">
          <div className="flex items-start gap-4 mb-6">
            <div className="rounded-lg bg-primary/10 p-3">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Deployment Mode</h3>
              <p className="text-sm text-muted-foreground">
                Control which blockchain networks the system can deploy to
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {(["devnet", "mixed", "mainnet"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => updateDeployMode(mode)}
                className={`rounded-lg border p-4 text-left transition-all ${
                  settings?.deploy_mode === mode
                    ? mode === "mainnet"
                      ? "border-destructive/50 bg-destructive/10"
                      : mode === "mixed"
                      ? "border-warning/50 bg-warning/10"
                      : "border-success/50 bg-success/10"
                    : "border-border hover:border-primary/30"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold capitalize">{mode}</span>
                  {settings?.deploy_mode === mode && (
                    <Badge
                      className={
                        mode === "mainnet"
                          ? "bg-destructive/20 text-destructive"
                          : mode === "mixed"
                          ? "bg-warning/20 text-warning"
                          : "bg-success/20 text-success"
                      }
                    >
                      Active
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {getModeDescription(mode)}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* API Configuration */}
        <div className="glow-card p-5">
          <div className="flex items-start gap-4 mb-6">
            <div className="rounded-lg bg-warning/10 p-3">
              <Key className="h-6 w-6 text-warning" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">API Configuration</h3>
              <p className="text-sm text-muted-foreground">
                Configure external API connections (placeholder - not stored)
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Base RPC URL</Label>
              <Input
                type="password"
                placeholder="https://..."
                value={apiKeys.baseRpc}
                onChange={(e) => setApiKeys({ ...apiKeys, baseRpc: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Solana RPC URL</Label>
              <Input
                type="password"
                placeholder="https://..."
                value={apiKeys.solanaRpc}
                onChange={(e) => setApiKeys({ ...apiKeys, solanaRpc: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>OpenAI API Key</Label>
              <Input
                type="password"
                placeholder="sk-..."
                value={apiKeys.openaiKey}
                onChange={(e) => setApiKeys({ ...apiKeys, openaiKey: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Twitter API Key</Label>
              <Input
                type="password"
                placeholder="..."
                value={apiKeys.twitterApi}
                onChange={(e) => setApiKeys({ ...apiKeys, twitterApi: e.target.value })}
              />
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-border">
            <Button onClick={saveApiKeys}>
              <Save className="h-4 w-4 mr-2" />
              Save Configuration
            </Button>
          </div>
        </div>

        {/* Database Info */}
        <div className="glow-card p-5">
          <div className="flex items-start gap-4">
            <div className="rounded-lg bg-success/10 p-3">
              <Database className="h-6 w-6 text-success" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold">Database Connection</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Connected to Lovable Cloud backend
              </p>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-success animate-pulse" />
                <span className="text-sm text-success">Connected</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
