import type { Express } from "express";
import { createServer, type Server } from "http";
import OpenAI from "openai";
import { recipeRequestSchema } from "@shared/schema";
import { z } from "zod";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.post("/api/recipes/generate", async (req, res) => {
    try {
      const parsed = recipeRequestSchema.safeParse(req.body);
      
      if (!parsed.success) {
        return res.status(400).json({ 
          error: "Invalid request", 
          details: parsed.error.errors 
        });
      }

      const { ingredients } = parsed.data;
      const ingredientList = ingredients.join(", ");

      const systemPrompt = `You are a professional chef and recipe expert. When given a list of ingredients, you suggest creative, practical recipes that use those ingredients.

Your responses must be valid JSON in this exact format:
{
  "recipes": [
    {
      "name": "Recipe Name",
      "description": "A brief, appetizing description of the dish",
      "cookTime": "30 minutes",
      "difficulty": "Easy" | "Medium" | "Hard",
      "servings": "4 servings",
      "ingredients": ["1 cup ingredient 1", "2 tbsp ingredient 2"],
      "instructions": ["Step 1 instruction", "Step 2 instruction"],
      "tips": "Optional chef's tip for best results"
    }
  ]
}

Guidelines:
- Suggest 2-3 recipes that make good use of the provided ingredients
- Include measurements in the ingredients list
- Write clear, numbered instructions
- Consider different skill levels and cooking times
- Be creative but practical
- The recipes should primarily use the given ingredients but can suggest common pantry staples`;

      const userPrompt = `I have these ingredients available: ${ingredientList}

Please suggest 2-3 recipes I can make with these ingredients. Include detailed instructions and any helpful tips.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        response_format: { type: "json_object" },
        max_completion_tokens: 4096,
      });

      const content = response.choices[0]?.message?.content;
      
      if (!content) {
        return res.status(500).json({ error: "No response from AI" });
      }

      const recipes = JSON.parse(content);
      return res.json(recipes);
    } catch (error) {
      console.error("Error generating recipes:", error);
      
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Invalid request format", 
          details: error.errors 
        });
      }
      
      return res.status(500).json({ 
        error: "Failed to generate recipes. Please try again." 
      });
    }
  });

  return httpServer;
}
