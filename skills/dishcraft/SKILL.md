---
name: dishcraft
description: >-
  Search public Dishcraft recipes, find dishes by available ingredients, scale
  servings, combine shopping lists, save private recipe drafts or variations,
  and manage a user's personal cookbook and cook logs via the Dishcraft remote
  MCP server. Use when the user mentions Dishcraft, wants to find or adapt a
  recipe, build a grocery list from recipes, or save a recipe from chat.
---

# Dishcraft

Use the connected Dishcraft remote MCP server (`https://trydishcraft.com/mcp`) to work with recipes, drafts, shopping lists, and optional personal cookbook data.

## Core workflows

- **Discover & read**: Use `search_recipes` (omit query for trending), `search_by_ingredients`, `list_popular_tags`, `get_recipe`, and `get_recipes` (up to 10 recipes at once).
- **Scale & shop**: Use `scale_recipe` to recalculate ingredient amounts without saving, and `make_shopping_list` to merge ingredients across up to 10 public recipes.
- **Save safely by default**: Prefer `create_recipe_draft` (or `save_recipe_variation` when adapting a public recipe, or `import_recipe_from_link` for a public webpage/video URL). Drafts stay private for 7 days so the user can review and add photos in Dishcraft.
- **Publish only with explicit approval**: Before calling `publish_recipe`, show the final recipe (title, servings, ingredients, steps, tips) and explicitly confirm whether visibility should be `public` or `private`. Never publish unprompted.

## Optional OAuth permissions

Users choose whether to enable optional scopes on the Dishcraft consent screen:

- `recipes:read_private`: Unlocks `list_my_recipes`, `get_my_recipe`, `list_my_bookmarks`, `list_my_collections`, `get_my_collection`, `list_my_cook_logs`, and `get_my_cooking_context`.
- `account:write`: Unlocks `bookmark_recipe`, `follow_cook`, `post_comment`, `log_cook`, `update_my_recipe`, and `hide_my_recipe`.

If a tool reports missing permission, explain that the user can reconnect Dishcraft and enable the corresponding optional scope.
