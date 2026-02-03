import { ReactNode, useState, useEffect } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface DashboardLayoutProps {
  children: ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [systemStatus, setSystemStatus] = useState("paused");

  useEffect(() => {
    fetchSystemStatus();
  }, []);

  const fetchSystemStatus = async () => {
    const { data, error } = await supabase
      .from("system_settings")
      .select("system_status")
      .single();
    
    if (data && !error) {
      setSystemStatus(data.system_status);
    }
  };

  const handleStatusChange = async (status: string) => {
    const { error } = await supabase
      .from("system_settings")
      .update({ system_status: status, updated_at: new Date().toISOString() })
      .eq("id", (await supabase.from("system_settings").select("id").single()).data?.id);

    if (error) {
      toast.error("Failed to update system status");
      return;
    }

    setSystemStatus(status);
    toast.success(`System status changed to ${status}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="ml-64">
        <Header systemStatus={systemStatus} onStatusChange={handleStatusChange} />
        <main className="p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
