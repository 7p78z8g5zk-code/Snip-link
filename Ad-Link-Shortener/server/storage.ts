
import { db } from "./db";
import { links, type Link, type InsertLink } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  createLink(link: InsertLink): Promise<Link>;
  getLinkByCode(code: string): Promise<Link | undefined>;
  incrementVisit(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async createLink(insertLink: InsertLink): Promise<Link> {
    const [link] = await db.insert(links).values(insertLink).returning();
    return link;
  }

  async getLinkByCode(code: string): Promise<Link | undefined> {
    return await db.query.links.findFirst({
      where: eq(links.code, code),
    });
  }

  async incrementVisit(id: number): Promise<void> {
    const link = await db.query.links.findFirst({
      where: eq(links.id, id),
    });
    if (link) {
        await db.update(links)
        .set({ visitCount: (link.visitCount || 0) + 1 })
        .where(eq(links.id, id));
    }
  }
}

export const storage = new DatabaseStorage();
