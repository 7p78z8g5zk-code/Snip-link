import { useQuery, useMutation } from "@tanstack/react-query";
import { api, type Link } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

// POST /api/links - Create short link
export function useCreateLink() {
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (originalUrl: string) => {
      // Validate with schema first
      const validated = api.links.create.input.parse({ originalUrl });
      
      const res = await fetch(api.links.create.path, {
        method: api.links.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });

      if (!res.ok) {
        if (res.status === 400) {
          const error = await res.json();
          throw new Error(error.message || "Invalid URL");
        }
        throw new Error("Failed to shorten link");
      }

      return api.links.create.responses[201].parse(await res.json());
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

// GET /api/links/:code - Get original URL
export function useGetLink(code: string) {
  return useQuery({
    queryKey: [api.links.get.path, code],
    queryFn: async () => {
      const url = api.links.get.path.replace(":code", code);
      const res = await fetch(url);
      
      if (!res.ok) {
        if (res.status === 404) return null; // Handle 404 gracefully
        throw new Error("Failed to fetch link");
      }
      
      return api.links.get.responses[200].parse(await res.json());
    },
    retry: false, // Don't retry on 404s
  });
}
