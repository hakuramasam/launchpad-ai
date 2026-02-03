import { useEffect, useState, useCallback } from "react";
import { TrendingUp, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";
import { useRealtimeSubscription } from "@/hooks/useRealtimeSubscription";

interface Trend {
  id: string;
  keyword: string;
  score: number;
  sentiment: string;
  velocity: number;
  risk_status: string;
  status: string;
}

export function RecentTrends() {
  const [trends, setTrends] = useState<Trend[]>([]);

  const fetchTrends = useCallback(async () => {
    const { data, error } = await supabase
      .from("trends")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5);
    
    if (data && !error) {
      setTrends(data);
    }
  }, []);

  useEffect(() => {
    fetchTrends();
  }, [fetchTrends]);

  // Real-time subscription
  useRealtimeSubscription<Trend>({
    table: "trends",
    onChange: fetchTrends,
  });

  const getScoreClass = (score: number) => {
    if (score >= 80) return "score-high";
    if (score >= 50) return "score-medium";
    return "score-low";
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case "very bullish":
      case "bullish":
        return "text-success";
      case "bearish":
      case "very bearish":
        return "text-destructive";
      default:
        return "text-warning";
    }
  };

  return (
    <div className="glow-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Recent Trends
        </h3>
        <div className="flex items-center gap-3">
          <span className="text-xs text-primary animate-pulse">● LIVE</span>
          <Link to="/trends">
            <Button variant="ghost" size="sm" className="text-primary hover:text-primary">
              View All <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      <div className="space-y-3">
        {trends.map((trend) => (
          <div
            key={trend.id}
            className="data-row flex items-center justify-between rounded-lg border border-border p-3"
          >
            <div className="flex items-center gap-3">
              <Badge variant="outline" className={cn("font-mono", getScoreClass(trend.score))}>
                {trend.score}
              </Badge>
              <div>
                <p className="font-medium">{trend.keyword}</p>
                <p className={cn("text-xs", getSentimentColor(trend.sentiment))}>
                  {trend.sentiment} • vel: {trend.velocity}
                </p>
              </div>
            </div>
            <Badge 
              variant={trend.status === "approved" ? "default" : "secondary"}
              className={cn(
                trend.status === "approved" && "bg-success/20 text-success border-success/30",
                trend.status === "blocked" && "bg-destructive/20 text-destructive border-destructive/30"
              )}
            >
              {trend.status}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
}
