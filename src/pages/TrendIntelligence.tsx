import { useEffect, useState, useCallback } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Check, X, RefreshCw, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useRealtimeSubscription } from "@/hooks/useRealtimeSubscription";
import { useUserRole } from "@/hooks/useUserRole";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface Trend {
  id: string;
  keyword: string;
  score: number;
  sentiment: string;
  velocity: number;
  risk_status: string;
  status: string;
  created_at: string;
}

export default function TrendIntelligence() {
  const [trends, setTrends] = useState<Trend[]>([]);
  const [loading, setLoading] = useState(true);
  const { isAdmin, loading: roleLoading } = useUserRole();
  const fetchTrends = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("trends")
      .select("*")
      .order("score", { ascending: false });
    
    if (data && !error) {
      setTrends(data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchTrends();
  }, [fetchTrends]);

  // Real-time subscription
  useRealtimeSubscription<Trend>({
    table: "trends",
    onChange: fetchTrends,
  });

  const updateTrendStatus = async (id: string, newStatus: "approved" | "blocked") => {
    if (!isAdmin) {
      toast.error("Admin access required to modify trends");
      return;
    }
    
    const { error } = await supabase
      .from("trends")
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      toast.error("Failed to update trend status");
      return;
    }

    toast.success(`Trend ${newStatus === "approved" ? "approved for launch" : "blocked"}`);
  };

  const getScoreClass = (score: number) => {
    if (score >= 80) return "score-high";
    if (score >= 50) return "score-medium";
    return "score-low";
  };

  const getRiskBadge = (risk: string) => {
    switch (risk) {
      case "low":
        return <Badge className="bg-success/20 text-success border-success/30">Low Risk</Badge>;
      case "medium":
        return <Badge className="bg-warning/20 text-warning border-warning/30">Medium Risk</Badge>;
      case "high":
        return <Badge className="bg-destructive/20 text-destructive border-destructive/30">High Risk</Badge>;
      default:
        return <Badge variant="secondary">{risk}</Badge>;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in-up">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Trend Intelligence</h1>
            <p className="text-muted-foreground">AI-detected social trends ready for evaluation</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-primary animate-pulse">● LIVE UPDATES</span>
            <Button onClick={fetchTrends} variant="secondary">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        {!roleLoading && !isAdmin && (
          <Alert className="border-warning/50 bg-warning/10">
            <Shield className="h-4 w-4 text-warning" />
            <AlertDescription className="text-warning">
              View only mode - Admin access required to approve or block trends.
            </AlertDescription>
          </Alert>
        )}

        <div className="glow-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="border-border hover:bg-transparent">
                <TableHead className="text-muted-foreground">Keyword</TableHead>
                <TableHead className="text-muted-foreground">Score</TableHead>
                <TableHead className="text-muted-foreground">Sentiment</TableHead>
                <TableHead className="text-muted-foreground">Velocity</TableHead>
                <TableHead className="text-muted-foreground">Risk</TableHead>
                <TableHead className="text-muted-foreground">Status</TableHead>
                <TableHead className="text-muted-foreground text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trends.map((trend) => (
                <TableRow 
                  key={trend.id} 
                  className="data-row border-border"
                >
                  <TableCell className="font-medium font-mono">{trend.keyword}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn("font-mono", getScoreClass(trend.score))}>
                      {trend.score}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className={cn(
                      "text-sm",
                      trend.sentiment.includes("bullish") ? "text-success" : 
                      trend.sentiment.includes("bearish") ? "text-destructive" : "text-warning"
                    )}>
                      {trend.sentiment}
                    </span>
                  </TableCell>
                  <TableCell className="font-mono">{trend.velocity}</TableCell>
                  <TableCell>{getRiskBadge(trend.risk_status)}</TableCell>
                  <TableCell>
                    <Badge 
                      variant={trend.status === "approved" ? "default" : "secondary"}
                      className={cn(
                        trend.status === "approved" && "bg-success/20 text-success border-success/30",
                        trend.status === "blocked" && "bg-destructive/20 text-destructive border-destructive/30",
                        trend.status === "launched" && "bg-primary/20 text-primary border-primary/30"
                      )}
                    >
                      {trend.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {trend.status === "detected" && isAdmin && (
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-success hover:text-success hover:bg-success/10"
                          onClick={() => updateTrendStatus(trend.id, "approved")}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => updateTrendStatus(trend.id, "blocked")}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Block
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </DashboardLayout>
  );
}
