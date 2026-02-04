import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Save, Key, Shield, Database, Lock, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUserRole } from "@/hooks/useUserRole";
import { toast } from "sonner";

interface SystemSettings {
  id: string;
  deploy_mode: "devnet" | "mixed" | "mainnet";
}

export default function Settings() {
  const { isAdmin, loading: roleLoading } = useUserRole();
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [loading, setLoading] = useState(true);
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
      .maybeSingle();
    
    if (data && !error) {
      setSettings(data);
    }
    setLoading(false);
  };

  const updateDeployMode = async (mode: "devnet" | "mixed" | "mainnet") => {
    if (!settings || !isAdmin) {
      toast.error("Admin access required");
      return;
    }

    const { error } = await supabase
      .from("system_settings")
      .update({ deploy_mode: mode, updated_at: new Date().toISOString() })
      .eq("id", settings.id);

    if (error) {
      if (error.code === "42501") {
        toast.error("Admin access required to modify settings");
      } else {
        toast.error("Failed to update deploy mode");
      }
      return;
    }

    setSettings({ ...settings, deploy_mode: mode });
    toast.success(`Deploy mode changed to ${mode}`);
  };

  const saveApiKeys = () => {
    if (!isAdmin) {
      toast.error("Admin access required");
      return;
    }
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

  if (loading || roleLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in-up">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Settings</h1>
            <p className="text-muted-foreground">Configure system environment and API connections</p>
          </div>
          {isAdmin && (
            <Badge className="bg-primary/20 text-primary border-primary/50">
              <Shield className="h-3 w-3 mr-1" />
              Admin Access
            </Badge>
          )}
        </div>

        {!isAdmin && (
          <Alert className="border-warning/50 bg-warning/10">
            <Lock className="h-4 w-4 text-warning" />
            <AlertTitle className="text-warning">View Only Mode</AlertTitle>
            <AlertDescription className="text-warning/80">
              You don't have admin privileges. Settings can be viewed but not modified.
            </AlertDescription>
          </Alert>
        )}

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
                disabled={!isAdmin}
                className={`rounded-lg border p-4 text-left transition-all ${
                  !isAdmin ? "opacity-60 cursor-not-allowed" : ""
                } ${
                  settings?.deploy_mode === mode
                    ? mode === "mainnet"
                      ? "border-destructive/50 bg-destructive/10"
                      : mode === "mixed"
                      ? "border-warning/50 bg-warning/10"
                      : "border-primary/50 bg-primary/10"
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
                          : "bg-primary/20 text-primary"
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
                disabled={!isAdmin}
                className={!isAdmin ? "opacity-60" : ""}
              />
            </div>
            <div className="space-y-2">
              <Label>Solana RPC URL</Label>
              <Input
                type="password"
                placeholder="https://..."
                value={apiKeys.solanaRpc}
                onChange={(e) => setApiKeys({ ...apiKeys, solanaRpc: e.target.value })}
                disabled={!isAdmin}
                className={!isAdmin ? "opacity-60" : ""}
              />
            </div>
            <div className="space-y-2">
              <Label>OpenAI API Key</Label>
              <Input
                type="password"
                placeholder="sk-..."
                value={apiKeys.openaiKey}
                onChange={(e) => setApiKeys({ ...apiKeys, openaiKey: e.target.value })}
                disabled={!isAdmin}
                className={!isAdmin ? "opacity-60" : ""}
              />
            </div>
            <div className="space-y-2">
              <Label>Twitter API Key</Label>
              <Input
                type="password"
                placeholder="..."
                value={apiKeys.twitterApi}
                onChange={(e) => setApiKeys({ ...apiKeys, twitterApi: e.target.value })}
                disabled={!isAdmin}
                className={!isAdmin ? "opacity-60" : ""}
              />
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-border">
            <Button onClick={saveApiKeys} disabled={!isAdmin}>
              {!isAdmin && <Lock className="h-4 w-4 mr-2" />}
              {isAdmin && <Save className="h-4 w-4 mr-2" />}
              {isAdmin ? "Save Configuration" : "Admin Only"}
            </Button>
          </div>
        </div>

        {/* Database Info */}
        <div className="glow-card p-5">
          <div className="flex items-start gap-4">
            <div className="rounded-lg bg-primary/10 p-3">
              <Database className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold">Database Connection</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Connected to Lovable Cloud backend
              </p>
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
                <span className="text-sm text-primary">Connected</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
