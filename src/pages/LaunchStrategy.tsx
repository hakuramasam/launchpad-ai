import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Rocket, Sparkles, Edit2, Save, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface LaunchPlan {
  id: string;
  trend_id: string | null;
  token_name: string;
  symbol: string;
  chain: "base" | "solana";
  supply: number;
  marketing_style: string | null;
  image_url: string | null;
  status: string;
}

export default function LaunchStrategy() {
  const [plans, setPlans] = useState<LaunchPlan[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<LaunchPlan>>({});

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    const { data, error } = await supabase
      .from("launch_plans")
      .select("*")
      .order("created_at", { ascending: false });
    
    if (data && !error) {
      setPlans(data);
    }
  };

  const startEditing = (plan: LaunchPlan) => {
    setEditingId(plan.id);
    setEditForm(plan);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditForm({});
  };

  const saveChanges = async () => {
    if (!editingId) return;

    const { error } = await supabase
      .from("launch_plans")
      .update({
        token_name: editForm.token_name,
        symbol: editForm.symbol,
        chain: editForm.chain,
        supply: editForm.supply,
        marketing_style: editForm.marketing_style,
        updated_at: new Date().toISOString(),
      })
      .eq("id", editingId);

    if (error) {
      toast.error("Failed to save changes");
      return;
    }

    toast.success("Launch plan updated");
    setEditingId(null);
    fetchPlans();
  };

  const approveLaunch = async (id: string) => {
    const { error } = await supabase
      .from("launch_plans")
      .update({ status: "approved", updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      toast.error("Failed to approve launch");
      return;
    }

    toast.success("Launch approved! Deployment will begin shortly.");
    fetchPlans();
  };

  const createSamplePlan = async () => {
    const { error } = await supabase
      .from("launch_plans")
      .insert({
        token_name: "Moon Cat",
        symbol: "MCAT",
        chain: "base",
        supply: 1000000000,
        marketing_style: "Viral Meme",
        status: "pending",
      });

    if (error) {
      toast.error("Failed to create sample plan");
      return;
    }

    toast.success("Sample launch plan created");
    fetchPlans();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in-up">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Launch Strategy</h1>
            <p className="text-muted-foreground">Review and edit AI-generated launch plans</p>
          </div>
          <Button onClick={createSamplePlan}>
            <Sparkles className="h-4 w-4 mr-2" />
            Generate Plan
          </Button>
        </div>

        {plans.length === 0 ? (
          <div className="glow-card p-12 text-center">
            <Rocket className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Launch Plans</h3>
            <p className="text-muted-foreground mb-4">
              Generate a new AI launch plan or wait for approved trends to create plans automatically.
            </p>
            <Button onClick={createSamplePlan}>
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Sample Plan
            </Button>
          </div>
        ) : (
          <div className="grid gap-6">
            {plans.map((plan) => (
              <div key={plan.id} className="glow-card p-6">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                      <Rocket className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">
                        {editingId === plan.id ? editForm.token_name : plan.token_name}
                      </h3>
                      <p className="text-sm text-muted-foreground font-mono">
                        ${editingId === plan.id ? editForm.symbol : plan.symbol}
                      </p>
                    </div>
                  </div>
                  <Badge
                    className={
                      plan.status === "approved"
                        ? "bg-success/20 text-success border-success/30"
                        : plan.status === "deployed"
                        ? "bg-primary/20 text-primary border-primary/30"
                        : "bg-warning/20 text-warning border-warning/30"
                    }
                  >
                    {plan.status}
                  </Badge>
                </div>

                {editingId === plan.id ? (
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="space-y-2">
                      <Label>Token Name</Label>
                      <Input
                        value={editForm.token_name || ""}
                        onChange={(e) => setEditForm({ ...editForm, token_name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Symbol</Label>
                      <Input
                        value={editForm.symbol || ""}
                        onChange={(e) => setEditForm({ ...editForm, symbol: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Chain</Label>
                      <Select
                        value={editForm.chain}
                        onValueChange={(value: "base" | "solana") => setEditForm({ ...editForm, chain: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="base">Base</SelectItem>
                          <SelectItem value="solana">Solana</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Supply</Label>
                      <Input
                        type="number"
                        value={editForm.supply || ""}
                        onChange={(e) => setEditForm({ ...editForm, supply: parseInt(e.target.value) })}
                      />
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label>Marketing Style</Label>
                      <Input
                        value={editForm.marketing_style || ""}
                        onChange={(e) => setEditForm({ ...editForm, marketing_style: e.target.value })}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="rounded-lg bg-secondary/50 p-3">
                      <p className="text-xs text-muted-foreground">Chain</p>
                      <p className="font-mono font-semibold capitalize">{plan.chain}</p>
                    </div>
                    <div className="rounded-lg bg-secondary/50 p-3">
                      <p className="text-xs text-muted-foreground">Supply</p>
                      <p className="font-mono font-semibold">{plan.supply.toLocaleString()}</p>
                    </div>
                    <div className="rounded-lg bg-secondary/50 p-3">
                      <p className="text-xs text-muted-foreground">Marketing Style</p>
                      <p className="font-semibold">{plan.marketing_style || "Not set"}</p>
                    </div>
                    <div className="rounded-lg bg-secondary/50 p-3">
                      <p className="text-xs text-muted-foreground">Mascot</p>
                      <p className="font-semibold text-muted-foreground">
                        {plan.image_url ? "Generated" : "Pending"}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  {editingId === plan.id ? (
                    <>
                      <Button onClick={saveChanges} className="bg-success hover:bg-success/90">
                        <Save className="h-4 w-4 mr-2" />
                        Save Changes
                      </Button>
                      <Button variant="secondary" onClick={cancelEditing}>
                        <X className="h-4 w-4 mr-2" />
                        Cancel
                      </Button>
                    </>
                  ) : (
                    <>
                      {plan.status === "pending" && (
                        <>
                          <Button
                            variant="secondary"
                            onClick={() => startEditing(plan)}
                          >
                            <Edit2 className="h-4 w-4 mr-2" />
                            Edit Plan
                          </Button>
                          <Button
                            className="bg-success hover:bg-success/90"
                            onClick={() => approveLaunch(plan.id)}
                          >
                            <Rocket className="h-4 w-4 mr-2" />
                            Approve Launch
                          </Button>
                        </>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
