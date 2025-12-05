import { 
  users, 
  emergencyContacts,
  channels,
  channelMessages,
  safetyTips,
  supportLocations,
  sosAlerts,
  type User, 
  type InsertUser,
  type EmergencyContact,
  type InsertEmergencyContact,
  type Channel,
  type ChannelMessage,
  type InsertChannelMessage,
  type SafetyTip,
  type SupportLocation,
  type SosAlert,
  type InsertSosAlert,
} from "@shared/schema";
import { db } from "./db";
import { eq } from "drizzle-orm";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getEmergencyContacts(userId: string): Promise<EmergencyContact[]>;
  createEmergencyContact(contact: InsertEmergencyContact): Promise<EmergencyContact>;
  deleteEmergencyContact(id: string): Promise<void>;
  getChannels(): Promise<Channel[]>;
  getChannelMessages(channelId: string): Promise<ChannelMessage[]>;
  createChannelMessage(message: InsertChannelMessage): Promise<ChannelMessage>;
  getSafetyTips(): Promise<SafetyTip[]>;
  getSupportLocations(): Promise<SupportLocation[]>;
  createSosAlert(alert: InsertSosAlert): Promise<SosAlert>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getEmergencyContacts(userId: string): Promise<EmergencyContact[]> {
    return db.select().from(emergencyContacts).where(eq(emergencyContacts.userId, userId));
  }

  async createEmergencyContact(contact: InsertEmergencyContact): Promise<EmergencyContact> {
    const [newContact] = await db
      .insert(emergencyContacts)
      .values(contact)
      .returning();
    return newContact;
  }

  async deleteEmergencyContact(id: string): Promise<void> {
    await db.delete(emergencyContacts).where(eq(emergencyContacts.id, id));
  }

  async getChannels(): Promise<Channel[]> {
    return db.select().from(channels);
  }

  async getChannelMessages(channelId: string): Promise<ChannelMessage[]> {
    return db.select().from(channelMessages).where(eq(channelMessages.channelId, channelId));
  }

  async createChannelMessage(message: InsertChannelMessage): Promise<ChannelMessage> {
    const [newMessage] = await db
      .insert(channelMessages)
      .values(message)
      .returning();
    return newMessage;
  }

  async getSafetyTips(): Promise<SafetyTip[]> {
    return db.select().from(safetyTips);
  }

  async getSupportLocations(): Promise<SupportLocation[]> {
    return db.select().from(supportLocations);
  }

  async createSosAlert(alert: InsertSosAlert): Promise<SosAlert> {
    const [newAlert] = await db
      .insert(sosAlerts)
      .values(alert)
      .returning();
    return newAlert;
  }
}

export const storage = new DatabaseStorage();
