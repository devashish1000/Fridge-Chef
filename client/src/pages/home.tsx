import { useState, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { 
  ChefHat, 
  Plus, 
  X, 
  Sparkles, 
  Clock, 
  Users, 
  Flame,
  Loader2,
  UtensilsCrossed,
  BookOpen
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { Recipe } from "@shared/schema";

function MenuDivider() {
  return (
    <div className="flex items-center gap-4 py-4">
      <div className="flex-1 h-px bg-border" />
      <UtensilsCrossed className="w-5 h-5 text-muted-foreground" />
      <div className="flex-1 h-px bg-border" />
    </div>
  );
}

function RecipeCard({ recipe }: { recipe: Recipe }) {
  const difficultyColors = {
    Easy: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
    Medium: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
    Hard: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
  };

  return (
    <Card className="border-2 border-dashed border-primary/20 bg-card/80 backdrop-blur-sm">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <CardTitle className="font-serif text-2xl tracking-wide text-primary">
            {recipe.name}
          </CardTitle>
          <Badge className={difficultyColors[recipe.difficulty]} data-testid={`badge-difficulty-${recipe.name}`}>
            {recipe.difficulty}
          </Badge>
        </div>
        <p className="text-muted-foreground font-serif italic text-sm mt-1">
          {recipe.description}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            <span>{recipe.cookTime}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4" />
            <span>{recipe.servings}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Flame className="w-4 h-4" />
            <span>{recipe.difficulty}</span>
          </div>
        </div>

        <Separator className="bg-primary/10" />

        <div>
          <h4 className="font-serif font-semibold text-foreground mb-2 flex items-center gap-2">
            <span className="text-primary">*</span> Ingredients
          </h4>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-sm">
            {recipe.ingredients.map((ingredient, idx) => (
              <li key={idx} className="flex items-start gap-2 text-muted-foreground">
                <span className="text-primary mt-0.5">-</span>
                <span>{ingredient}</span>
              </li>
            ))}
          </ul>
        </div>

        <Separator className="bg-primary/10" />

        <div>
          <h4 className="font-serif font-semibold text-foreground mb-2 flex items-center gap-2">
            <span className="text-primary">*</span> Instructions
          </h4>
          <ol className="space-y-2 text-sm">
            {recipe.instructions.map((instruction, idx) => (
              <li key={idx} className="flex gap-3 text-muted-foreground">
                <span className="font-serif font-bold text-primary shrink-0">{idx + 1}.</span>
                <span>{instruction}</span>
              </li>
            ))}
          </ol>
        </div>

        {recipe.tips && (
          <>
            <Separator className="bg-primary/10" />
            <div className="bg-accent/20 rounded-md p-3 border border-accent/30">
              <h4 className="font-serif font-semibold text-foreground mb-1 flex items-center gap-2 text-sm">
                <BookOpen className="w-4 h-4 text-accent" />
                Chef's Tip
              </h4>
              <p className="text-sm text-muted-foreground italic">{recipe.tips}</p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default function Home() {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const { toast } = useToast();

  const addIngredient = useCallback(() => {
    const trimmed = inputValue.trim().toLowerCase();
    if (trimmed && !ingredients.includes(trimmed)) {
      setIngredients((prev) => [...prev, trimmed]);
      setInputValue("");
    }
  }, [inputValue, ingredients]);

  const removeIngredient = useCallback((ingredient: string) => {
    setIngredients((prev) => prev.filter((i) => i !== ingredient));
  }, []);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addIngredient();
      }
    },
    [addIngredient]
  );

  const generateRecipes = useMutation({
    mutationFn: async (ingredientList: string[]) => {
      const response = await apiRequest("POST", "/api/recipes/generate", {
        ingredients: ingredientList,
      });
      return response.json();
    },
    onSuccess: (data) => {
      if (data.recipes && data.recipes.length > 0) {
        setRecipes(data.recipes);
        toast({
          title: "Recipes Ready!",
          description: `Found ${data.recipes.length} delicious recipes for you.`,
        });
      } else {
        toast({
          title: "No recipes found",
          description: "Try adding different ingredients.",
          variant: "destructive",
        });
      }
    },
    onError: () => {
      toast({
        title: "Something went wrong",
        description: "Could not generate recipes. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleGenerate = () => {
    if (ingredients.length > 0) {
      generateRecipes.mutate(ingredients);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
        {/* Header */}
        <header className="text-center mb-8 sm:mb-12">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 mb-4">
            <ChefHat className="w-10 h-10 text-primary" />
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-foreground tracking-tight mb-2" data-testid="text-title">
            The Fridge Chef
          </h1>
          <p className="text-muted-foreground font-serif italic text-lg">
            Tell us what's in your fridge, and we'll craft the perfect recipe
          </p>
          <div className="flex items-center justify-center gap-3 mt-4">
            <div className="w-12 h-0.5 bg-primary/30" />
            <Sparkles className="w-5 h-5 text-primary" />
            <div className="w-12 h-0.5 bg-primary/30" />
          </div>
        </header>

        {/* Ingredient Input Section */}
        <Card className="border-2 border-primary/20 mb-8">
          <CardHeader className="pb-3">
            <CardTitle className="font-serif text-xl flex items-center gap-2">
              <span className="text-2xl">*</span> What's In Your Fridge?
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Enter an ingredient (e.g., chicken, tomatoes, rice)"
                className="flex-1 font-serif"
                data-testid="input-ingredient"
              />
              <Button
                onClick={addIngredient}
                disabled={!inputValue.trim()}
                size="icon"
                variant="secondary"
                data-testid="button-add-ingredient"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            {ingredients.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {ingredients.map((ingredient) => (
                  <Badge
                    key={ingredient}
                    variant="secondary"
                    className="pl-3 pr-1.5 py-1.5 text-sm font-serif capitalize flex items-center gap-1.5"
                    data-testid={`badge-ingredient-${ingredient}`}
                  >
                    {ingredient}
                    <X 
                      className="w-3.5 h-3.5 cursor-pointer opacity-60 hover:opacity-100 transition-opacity" 
                      onClick={() => removeIngredient(ingredient)}
                      data-testid={`button-remove-${ingredient}`}
                    />
                  </Badge>
                ))}
              </div>
            )}

            <Button
              onClick={handleGenerate}
              disabled={ingredients.length === 0 || generateRecipes.isPending}
              className="w-full font-serif text-base"
              size="lg"
              data-testid="button-generate-recipes"
            >
              {generateRecipes.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Our chef is thinking...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-2" />
                  Get Recipe Recommendations
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Empty State */}
        {recipes.length === 0 && !generateRecipes.isPending && (
          <div className="text-center py-12 px-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted/50 mb-4">
              <UtensilsCrossed className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-serif text-xl text-muted-foreground mb-2" data-testid="text-empty-title">
              Your Menu Awaits
            </h3>
            <p className="text-muted-foreground text-sm max-w-md mx-auto" data-testid="text-empty-description">
              Add the ingredients you have available, and our AI chef will recommend 
              delicious recipes tailored just for you.
            </p>
          </div>
        )}

        {/* Loading State */}
        {generateRecipes.isPending && (
          <div className="text-center py-12 px-4">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4 animate-pulse">
              <ChefHat className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-serif text-xl text-foreground mb-2" data-testid="text-loading-title">
              Preparing Your Menu...
            </h3>
            <p className="text-muted-foreground text-sm" data-testid="text-loading-description">
              Our chef is browsing the recipe collection
            </p>
          </div>
        )}

        {/* Recipe Results */}
        {recipes.length > 0 && !generateRecipes.isPending && (
          <div>
            <div className="text-center mb-6">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-foreground" data-testid="text-results-title">
                Today's Specials
              </h2>
              <p className="text-muted-foreground font-serif italic text-sm mt-1">
                Curated recipes based on your ingredients
              </p>
            </div>

            <MenuDivider />

            <ScrollArea className="w-full">
              <div className="space-y-6">
                {recipes.map((recipe, idx) => (
                  <RecipeCard key={idx} recipe={recipe} />
                ))}
              </div>
            </ScrollArea>

            <MenuDivider />

            <div className="text-center">
              <Button
                onClick={() => {
                  setRecipes([]);
                  setIngredients([]);
                }}
                variant="outline"
                className="font-serif"
                data-testid="button-start-over"
              >
                Start Over
              </Button>
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="text-center mt-12 pt-8 border-t border-border">
          <p className="text-muted-foreground text-sm font-serif italic">
            Crafted with love by The Fridge Chef AI
          </p>
        </footer>
      </div>
    </div>
  );
}
