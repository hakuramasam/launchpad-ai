import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Image, RefreshCw, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface TokenMedia {
  id: string;
  launch_plan_id: string | null;
  image_url: string;
  image_type: string;
  created_at: string;
}

// Sample placeholder images for demo
const sampleImages = [
  "https://images.unsplash.com/photo-1614680376573-df3480f0c6ff?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?w=400&h=400&fit=crop",
  "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&h=400&fit=crop",
];

export default function MediaGallery() {
  const [media, setMedia] = useState<TokenMedia[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMedia();
  }, []);

  const fetchMedia = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("token_media")
      .select("*")
      .order("created_at", { ascending: false });
    
    if (data && !error) {
      setMedia(data);
    }
    setLoading(false);
  };

  const generateSampleMedia = async () => {
    const randomImage = sampleImages[Math.floor(Math.random() * sampleImages.length)];
    
    const { error } = await supabase
      .from("token_media")
      .insert({
        image_url: randomImage,
        image_type: "mascot",
      });

    if (error) {
      toast.error("Failed to generate sample media");
      return;
    }

    toast.success("Sample mascot generated");
    fetchMedia();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in-up">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Media Gallery</h1>
            <p className="text-muted-foreground">AI-generated token mascots and branding assets</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={fetchMedia}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button onClick={generateSampleMedia}>
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Sample
            </Button>
          </div>
        </div>

        {media.length === 0 ? (
          <div className="glow-card p-12 text-center">
            <Image className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Media Yet</h3>
            <p className="text-muted-foreground mb-4">
              Token mascots and logos will appear here as they are generated for launches.
            </p>
            <Button onClick={generateSampleMedia}>
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Sample Mascot
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {media.map((item) => (
              <div
                key={item.id}
                className="glow-card group overflow-hidden cursor-pointer transition-all duration-300 hover:scale-[1.02]"
              >
                <div className="aspect-square relative">
                  <img
                    src={item.image_url}
                    alt="Token mascot"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-sm font-medium capitalize">{item.image_type}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(item.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
