import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { User, Activity, Settings, TrendingUp, Rocket, History, Loader2, Save } from "lucide-react";

interface UserPreferences {
  notifications?: boolean;
  darkMode?: boolean;
  autoApprove?: boolean;
}

interface Profile {
  id: string;
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  preferences: UserPreferences;
  created_at: string;
  updated_at: string;
}

interface ActivityItem {
  id: string;
  type: "trend_approved" | "trend_blocked" | "launch_deployed" | "agent_toggled" | "settings_changed";
  description: string;
  timestamp: string;
}

export default function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [preferences, setPreferences] = useState({
    notifications: true,
    darkMode: true,
    autoApprove: false,
  });
  const [recentActivity, setRecentActivity] = useState<ActivityItem[]>([]);

  useEffect(() => {
    if (user) {
      fetchProfile();
      fetchRecentActivity();
    }
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (error && error.code !== "PGRST116") {
      toast.error("Failed to load profile");
      return;
    }

    if (data) {
      const prefs = (data.preferences as UserPreferences) || {};
      setProfile({
        ...data,
        preferences: prefs,
      });
      setDisplayName(data.display_name || "");
      setPreferences({
        notifications: prefs.notifications ?? true,
        darkMode: prefs.darkMode ?? true,
        autoApprove: prefs.autoApprove ?? false,
      });
    }
    setLoading(false);
  };

  const fetchRecentActivity = async () => {
    // Fetch recent trends that were approved/blocked
    const { data: trends } = await supabase
      .from("trends")
      .select("id, keyword, status, updated_at")
      .in("status", ["approved", "blocked"])
      .order("updated_at", { ascending: false })
      .limit(5);

    // Fetch recent launches
    const { data: launches } = await supabase
      .from("launch_results")
      .select("id, launched_at, chain")
      .order("launched_at", { ascending: false })
      .limit(3);

    const activities: ActivityItem[] = [];

    trends?.forEach((trend) => {
      activities.push({
        id: trend.id,
        type: trend.status === "approved" ? "trend_approved" : "trend_blocked",
        description: `Trend "${trend.keyword}" ${trend.status}`,
        timestamp: trend.updated_at,
      });
    });

    launches?.forEach((launch) => {
      activities.push({
        id: launch.id,
        type: "launch_deployed",
        description: `Token deployed on ${launch.chain}`,
        timestamp: launch.launched_at,
      });
    });

    // Sort by timestamp
    activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    setRecentActivity(activities.slice(0, 8));
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    setSaving(true);

    const { error } = await supabase
      .from("profiles")
      .update({
        display_name: displayName,
        preferences,
        updated_at: new Date().toISOString(),
      })
      .eq("user_id", user.id);

    if (error) {
      toast.error("Failed to save profile");
    } else {
      toast.success("Profile updated successfully");
    }
    setSaving(false);
  };

  const getActivityIcon = (type: ActivityItem["type"]) => {
    switch (type) {
      case "trend_approved":
      case "trend_blocked":
        return <TrendingUp className="h-4 w-4" />;
      case "launch_deployed":
        return <Rocket className="h-4 w-4" />;
      case "agent_toggled":
        return <Settings className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  const getActivityColor = (type: ActivityItem["type"]) => {
    switch (type) {
      case "trend_approved":
        return "text-green-500";
      case "trend_blocked":
        return "text-red-500";
      case "launch_deployed":
        return "text-primary";
      default:
        return "text-muted-foreground";
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const date = new Date(timestamp);
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return "Just now";
  };

  if (loading) {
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
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Profile</h1>
          <p className="text-muted-foreground">Manage your account and preferences</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Profile Card */}
          <Card className="glow-card lg:col-span-1">
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <Avatar className="h-24 w-24 border-2 border-primary/50">
                  <AvatarImage src={profile?.avatar_url || undefined} />
                  <AvatarFallback className="bg-primary/20 text-primary text-2xl">
                    {displayName?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
                <h2 className="mt-4 text-xl font-semibold">{displayName || "Commander"}</h2>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
                <Badge variant="outline" className="mt-2 border-primary/50 text-primary">
                  Active Operator
                </Badge>
                <div className="mt-4 w-full pt-4 border-t border-border">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <p className="text-2xl font-bold text-primary">{recentActivity.filter(a => a.type === "launch_deployed").length}</p>
                      <p className="text-xs text-muted-foreground">Launches</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-primary">{recentActivity.filter(a => a.type === "trend_approved").length}</p>
                      <p className="text-xs text-muted-foreground">Approvals</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Settings & Activity */}
          <Card className="glow-card lg:col-span-2">
            <Tabs defaultValue="settings">
              <CardHeader>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="settings">
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </TabsTrigger>
                  <TabsTrigger value="activity">
                    <History className="mr-2 h-4 w-4" />
                    Activity
                  </TabsTrigger>
                </TabsList>
              </CardHeader>
              <CardContent>
                <TabsContent value="settings" className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="displayName">Display Name</Label>
                      <Input
                        id="displayName"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="Enter your display name"
                        className="bg-secondary border-border"
                      />
                    </div>

                    <div className="space-y-4 pt-4 border-t border-border">
                      <h3 className="text-sm font-medium">Preferences</h3>
                      
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label>Notifications</Label>
                          <p className="text-sm text-muted-foreground">Receive alerts for new trends and launches</p>
                        </div>
                        <Switch
                          checked={preferences.notifications}
                          onCheckedChange={(checked) => setPreferences({ ...preferences, notifications: checked })}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label>Dark Mode</Label>
                          <p className="text-sm text-muted-foreground">Use dark theme (recommended)</p>
                        </div>
                        <Switch
                          checked={preferences.darkMode}
                          onCheckedChange={(checked) => setPreferences({ ...preferences, darkMode: checked })}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <Label>Auto-Approve Low Risk</Label>
                          <p className="text-sm text-muted-foreground">Automatically approve low-risk trends</p>
                        </div>
                        <Switch
                          checked={preferences.autoApprove}
                          onCheckedChange={(checked) => setPreferences({ ...preferences, autoApprove: checked })}
                        />
                      </div>
                    </div>

                    <Button 
                      onClick={handleSaveProfile} 
                      disabled={saving}
                      className="w-full"
                    >
                      {saving ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="mr-2 h-4 w-4" />
                          Save Changes
                        </>
                      )}
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="activity" className="space-y-4">
                  <CardDescription>Your recent actions in the ecosystem</CardDescription>
                  {recentActivity.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Activity className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No recent activity</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {recentActivity.map((activity) => (
                        <div
                          key={activity.id}
                          className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
                        >
                          <div className={`p-2 rounded-lg bg-background ${getActivityColor(activity.type)}`}>
                            {getActivityIcon(activity.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{activity.description}</p>
                            <p className="text-xs text-muted-foreground">{formatTimeAgo(activity.timestamp)}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>
              </CardContent>
            </Tabs>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
