import { db } from "./db";
import { projects, type Project, type InsertProject, type UpdateOutcome } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Projects
  createProject(project: InsertProject & { 
    userId: string, 
    recommendedPrice: number,
    confidenceLow: number,
    confidenceHigh: number 
  }): Promise<Project>;
  getProjects(userId: string): Promise<Project[]>;
  getProject(id: number): Promise<Project | undefined>;
  deleteProject(id: number): Promise<void>;
  updateProjectOutcome(id: number, outcome: UpdateOutcome): Promise<Project | undefined>;
  updateProjectTags(id: number, tags: string[]): Promise<Project | undefined>;
}

export class DatabaseStorage implements IStorage {
  async createProject(project: InsertProject & { 
    userId: string, 
    recommendedPrice: number,
    confidenceLow: number,
    confidenceHigh: number 
  }): Promise<Project> {
    const [newProject] = await db.insert(projects).values(project).returning();
    return newProject;
  }

  async getProjects(userId: string): Promise<Project[]> {
    return await db.select()
      .from(projects)
      .where(eq(projects.userId, userId))
      .orderBy(desc(projects.createdAt));
  }

  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async deleteProject(id: number): Promise<void> {
    await db.delete(projects).where(eq(projects.id, id));
  }

  async updateProjectOutcome(id: number, outcome: UpdateOutcome): Promise<Project | undefined> {
    const [updated] = await db.update(projects)
      .set({
        outcome: outcome.outcome,
        finalPrice: outcome.finalPrice ?? null,
        outcomeDate: new Date(),
      })
      .where(eq(projects.id, id))
      .returning();
    return updated;
  }

  async updateProjectTags(id: number, tags: string[]): Promise<Project | undefined> {
    const [updated] = await db.update(projects)
      .set({ tags })
      .where(eq(projects.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
