import { sql } from "drizzle-orm";
import { pgTable, text, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const ingredientSchema = z.object({
  name: z.string().min(1),
});

export const recipeSchema = z.object({
  name: z.string(),
  description: z.string(),
  cookTime: z.string(),
  difficulty: z.enum(["Easy", "Medium", "Hard"]),
  servings: z.string(),
  ingredients: z.array(z.string()),
  instructions: z.array(z.string()),
  tips: z.string().optional(),
});

export const recipeRequestSchema = z.object({
  ingredients: z.array(z.string()).min(1, "Please add at least one ingredient"),
});

export type Ingredient = z.infer<typeof ingredientSchema>;
export type Recipe = z.infer<typeof recipeSchema>;
export type RecipeRequest = z.infer<typeof recipeRequestSchema>;
