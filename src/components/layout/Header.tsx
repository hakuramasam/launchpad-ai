import { Bell, Search, Power, Pause, AlertTriangle, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

interface HeaderProps {
  systemStatus: string;
  onStatusChange: (status: string) => void;
}

export function Header({ systemStatus, onStatusChange }: HeaderProps) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const statusConfig = {
    running: { color: "bg-success", label: "Running", icon: Power },
    paused: { color: "bg-warning", label: "Paused", icon: Pause },
    emergency: { color: "bg-destructive", label: "Emergency Stop", icon: AlertTriangle },
  };

  const currentStatus = statusConfig[systemStatus as keyof typeof statusConfig] || statusConfig.paused;
  const StatusIcon = currentStatus.icon;

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out successfully");
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/80 backdrop-blur-sm px-6">
      {/* Search */}
      <div className="relative w-80">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search trends, tokens, agents..."
          className="pl-10 bg-secondary border-border focus:border-primary"
        />
      </div>

      {/* Status & Actions */}
      <div className="flex items-center gap-4">
        {/* System Status */}
        <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5">
          <div className={cn("h-2 w-2 rounded-full animate-pulse", currentStatus.color)} />
          <span className="text-sm font-medium">{currentStatus.label}</span>
        </div>

        {/* Control Buttons */}
        <div className="flex items-center gap-2">
          <Button
            variant={systemStatus === "running" ? "default" : "secondary"}
            size="sm"
            onClick={() => onStatusChange("running")}
            className={cn(
              systemStatus === "running" && "bg-success hover:bg-success/90"
            )}
          >
            <Power className="h-4 w-4 mr-1" />
            Run
          </Button>
          <Button
            variant={systemStatus === "paused" ? "default" : "secondary"}
            size="sm"
            onClick={() => onStatusChange("paused")}
            className={cn(
              systemStatus === "paused" && "bg-warning hover:bg-warning/90"
            )}
          >
            <Pause className="h-4 w-4 mr-1" />
            Pause
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => onStatusChange("emergency")}
          >
            <AlertTriangle className="h-4 w-4 mr-1" />
            Stop
          </Button>
        </div>

        {/* Notifications */}
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs bg-destructive">
            3
          </Badge>
        </Button>

        {/* User & Logout */}
        <div className="flex items-center gap-3 pl-3 border-l border-border">
          <span className="text-sm text-muted-foreground truncate max-w-32">
            {user?.email}
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleSignOut}
            className="text-muted-foreground hover:text-destructive"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
