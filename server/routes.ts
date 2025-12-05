import type { Express } from "express";
import { createServer, type Server } from "node:http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/channels", async (req, res) => {
    try {
      const channels = await storage.getChannels();
      res.json(channels);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch channels" });
    }
  });

  app.get("/api/channels/:channelId/messages", async (req, res) => {
    try {
      const messages = await storage.getChannelMessages(req.params.channelId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  app.post("/api/channels/:channelId/messages", async (req, res) => {
    try {
      const message = await storage.createChannelMessage({
        channelId: req.params.channelId,
        userId: req.body.userId,
        content: req.body.content,
      });
      res.json(message);
    } catch (error) {
      res.status(500).json({ error: "Failed to create message" });
    }
  });

  app.get("/api/tips", async (req, res) => {
    try {
      const tips = await storage.getSafetyTips();
      res.json(tips);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch tips" });
    }
  });

  app.get("/api/support-locations", async (req, res) => {
    try {
      const locations = await storage.getSupportLocations();
      res.json(locations);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch support locations" });
    }
  });

  app.post("/api/sos-alerts", async (req, res) => {
    try {
      const alert = await storage.createSosAlert({
        userId: req.body.userId,
        latitude: req.body.latitude,
        longitude: req.body.longitude,
      });
      res.json(alert);
    } catch (error) {
      res.status(500).json({ error: "Failed to create SOS alert" });
    }
  });

  app.get("/api/users/:userId/emergency-contacts", async (req, res) => {
    try {
      const contacts = await storage.getEmergencyContacts(req.params.userId);
      res.json(contacts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch emergency contacts" });
    }
  });

  app.post("/api/users/:userId/emergency-contacts", async (req, res) => {
    try {
      const contact = await storage.createEmergencyContact({
        userId: req.params.userId,
        name: req.body.name,
        phone: req.body.phone,
        relationship: req.body.relationship,
      });
      res.json(contact);
    } catch (error) {
      res.status(500).json({ error: "Failed to create emergency contact" });
    }
  });

  app.delete("/api/emergency-contacts/:id", async (req, res) => {
    try {
      await storage.deleteEmergencyContact(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete emergency contact" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
