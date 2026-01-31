
import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { nanoid } from "nanoid";

const API_KEY = process.env.SHORTENER_API_KEY || "your-secret-api-key-here";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.post(api.links.create.path, async (req, res) => {
    try {
      const input = api.links.create.input.parse(req.body);
      const code = nanoid(6);
      
      const link = await storage.createLink({
        originalUrl: input.originalUrl,
        code: code,
      });
      
      res.status(201).json(link);
    } catch (err) {
       if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
        return;
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.links.get.path, async (req, res) => {
    const code = req.params.code;
    const link = await storage.getLinkByCode(code);
    
    if (!link) {
      res.status(404).json({ message: "Link not found" });
      return;
    }

    storage.incrementVisit(link.id).catch(console.error);

    res.json(link);
  });

  // Bot API endpoint with API key authentication
  app.post(api.links.apiCreate.path, async (req, res) => {
    try {
      const input = api.links.apiCreate.input.parse(req.body);
      
      // Validate API key
      if (input.api_key !== API_KEY) {
        res.status(401).json({ success: false, error: "Invalid API key" });
        return;
      }

      const code = nanoid(6);
      
      const link = await storage.createLink({
        originalUrl: input.url,
        code: code,
      });

      // Get host from request for full URL
      const host = req.get("host") || "localhost:5000";
      const protocol = req.protocol;
      const shortUrl = `${protocol}://${host}/s/${code}`;
      
      res.json({
        success: true,
        short_url: shortUrl,
        code: code,
        original_url: input.url,
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ success: false, error: err.errors[0].message });
        return;
      }
      res.status(500).json({ success: false, error: "Internal server error" });
    }
  });

  return httpServer;
}
