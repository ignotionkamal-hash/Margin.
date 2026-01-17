import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
export * from "./models/auth";

export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), // Links to auth users
  name: text("name").notNull(),
  
  // Core inputs for calculation
  clientType: text("client_type").notNull(), // startup, corporate, nonprofit, personal
  projectType: text("project_type").notNull(), // web, mobile, design, writing, strategy, other
  scopeClarity: integer("scope_clarity").notNull(), // 1-100 scale
  urgency: text("urgency").notNull(), // low, medium, high
  experienceLevel: text("experience_level").notNull(), // junior, mid, senior
  
  // Financials
  safetyMargin: integer("safety_margin").notNull().default(20), // Percentage
  baseRate: integer("base_rate").notNull(), // Hourly rate or base fee
  estimatedHours: integer("estimated_hours").notNull(),
  
  // Outputs
  recommendedPrice: integer("recommended_price").notNull(),
  confidenceLow: integer("confidence_low"),
  confidenceHigh: integer("confidence_high"),
  
  // Tags for filtering and analytics
  tags: text("tags").array().default([]),
  
  // Outcome tracking ("Did You Win It?")
  outcome: text("outcome").default("pending"), // pending, won, lost
  finalPrice: integer("final_price"), // Actual price project was won at
  outcomeDate: timestamp("outcome_date"),
  
  status: text("status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Base schemas
export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  userId: true,
  createdAt: true,
  outcomeDate: true,
}).extend({
  scopeClarity: z.coerce.number().min(1).max(100),
  safetyMargin: z.coerce.number().min(0),
  baseRate: z.coerce.number().positive(),
  estimatedHours: z.coerce.number().positive(),
  // Validation for enums
  clientType: z.enum(["startup", "corporate", "nonprofit", "personal"]),
  projectType: z.enum(["web", "mobile", "design", "writing", "strategy", "other"]),
  urgency: z.enum(["low", "medium", "high"]),
  experienceLevel: z.enum(["junior", "mid", "senior"]),
  // New fields
  tags: z.array(z.string()).optional().default([]),
  outcome: z.enum(["pending", "won", "lost"]).optional().default("pending"),
  finalPrice: z.coerce.number().positive().optional().nullable(),
});

// Schema for updating project outcome
export const updateOutcomeSchema = z.object({
  outcome: z.enum(["pending", "won", "lost"]),
  finalPrice: z.coerce.number().positive().optional().nullable(),
});

export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type UpdateOutcome = z.infer<typeof updateOutcomeSchema>;

// Market rate data collection (anonymized)
export const marketRates = pgTable("market_rates", {
  id: serial("id").primaryKey(),
  projectType: text("project_type").notNull(),
  clientType: text("client_type").notNull(),
  experienceLevel: text("experience_level").notNull(),
  region: text("region").default("global"),
  price: integer("price").notNull(),
  hours: integer("hours").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// User settings including data sharing consent
export const userSettings = pgTable("user_settings", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  shareDataForBenchmarks: boolean("share_data_for_benchmarks").default(false),
  referralCode: text("referral_code").unique(),
  referredBy: text("referred_by"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Shareable wins
export const shareableWins = pgTable("shareable_wins", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  projectId: integer("project_id").notNull(),
  shareCode: text("share_code").notNull().unique(),
  oldPrice: integer("old_price").notNull(),
  newPrice: integer("new_price").notNull(),
  percentageIncrease: integer("percentage_increase").notNull(),
  isPublic: boolean("is_public").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Referrals tracking
export const referrals = pgTable("referrals", {
  id: serial("id").primaryKey(),
  referrerId: text("referrer_id").notNull(),
  referredId: text("referred_id").notNull(),
  status: text("status").default("pending"), // pending, completed
  createdAt: timestamp("created_at").defaultNow(),
});

export type MarketRate = typeof marketRates.$inferSelect;
export type UserSettings = typeof userSettings.$inferSelect;
export type ShareableWin = typeof shareableWins.$inferSelect;
export type Referral = typeof referrals.$inferSelect;
