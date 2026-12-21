# Dishcraft

[![Dishcraft MCP connector](https://glama.ai/mcp/connectors/com.trydishcraft/dishcraft/badges/score.svg)](https://glama.ai/mcp/connectors/com.trydishcraft/dishcraft)

Official remote MCP plugin for [Dishcraft](https://trydishcraft.com) — search community recipes, scale servings, merge shopping lists, and save or publish recipes directly from your AI assistant.

- **Remote MCP URL:** `https://trydishcraft.com/mcp`
- **Transport:** Streamable HTTP (`MCP 2025-11-25`)
- **Authentication:** OAuth 2.1 with PKCE (`S256`), RFC 7591 Dynamic Client Registration (DCR), and Client ID Metadata Documents (CIMD)
- **Docs:** https://trydishcraft.com/ai
- **Privacy Policy:** https://trydishcraft.com/privacy
- **Terms of Service:** https://trydishcraft.com/terms
- **Support:** support@trydishcraft.com

## Install

### Antigravity

```bash
agy plugin install https://github.com/lukiyh12/dishcraft-plugin
```

### Cursor & Claude Code

Clone or add this repository as a plugin, or connect directly to `https://trydishcraft.com/mcp` in your client's MCP settings.

### Claude / ChatGPT / Custom MCP Connectors

Add a remote custom connector with:

- **Name:** `Dishcraft`
- **URL:** `https://trydishcraft.com/mcp`

Sign in with your Dishcraft account (Google, Apple, or email) on the consent screen and choose any optional permissions you want to grant. Disconnect anytime in **Dishcraft → Profile → Settings → Connected AI tools**.

## Included Tools

- **Public read (no extra scope):** `search_recipes`, `search_by_ingredients`, `get_recipe`, `get_recipes`, `scale_recipe`, `make_shopping_list`, `list_popular_tags`
- **Draft & publish (`recipes:write`):** `create_recipe_draft`, `save_recipe_variation`, `import_recipe_from_link`, `publish_recipe`
- **Optional private read (`recipes:read_private`):** `list_my_recipes`, `get_my_recipe`, `list_my_bookmarks`, `list_my_collections`, `get_my_collection`, `list_my_cook_logs`, `get_my_cooking_context`
- **Optional account actions (`account:write`):** `bookmark_recipe`, `follow_cook`, `post_comment`, `log_cook`, `update_my_recipe`, `hide_my_recipe`

## Example Prompts

- "Find a quick kimchi fried rice recipe on Dishcraft"
- "Scale this recipe to 6 servings and build a combined shopping list"
- "Save the recipe from our conversation as a private Dishcraft draft"

Operated by LegAI Assistant, Inc.
