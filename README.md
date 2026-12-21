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

## Quick install

**The Dishcraft custom connector is live today and currently free.** Official directory submissions are still in review and have not been approved. You don't need a directory listing to connect.

### Claude Code

Run this in the project where you want to use Dishcraft:

```bash
claude mcp add --transport http dishcraft https://trydishcraft.com/mcp
```

In Claude Code, run `/mcp`, select `dishcraft`, and authenticate in your browser.

### Cursor

Add the configuration below to `.cursor/mcp.json` in your project or `~/.cursor/mcp.json` for all projects. If the file already has an `mcpServers` object, merge the `dishcraft` entry into it instead of replacing your other servers.

```json
{
  "mcpServers": {
    "dishcraft": {
      "url": "https://trydishcraft.com/mcp"
    }
  }
}
```

Open Cursor's MCP settings, find `dishcraft`, and follow its OAuth sign-in prompt.

### Antigravity

Install the plugin directly from GitHub with the Antigravity CLI:

```bash
agy plugin install https://github.com/lukiyh12/dishcraft-plugin
```

Then open `/mcp` in Antigravity and authenticate `dishcraft` in your browser.

To connect directly from the IDE instead, open **MCP Servers → Manage MCP Servers → View raw config** in the agent panel and merge the `mcpServers.dishcraft` entry from [`mcp_config.json`](mcp_config.json) (using `serverUrl`). Return to **MCP Servers** and authenticate the connection.

### Other Streamable HTTP MCP clients

In a client that supports remote Streamable HTTP MCP with OAuth, add a custom connector with:

- **Name:** `Dishcraft`
- **URL:** `https://trydishcraft.com/mcp`
- **Transport:** Streamable HTTP (not stdio or legacy SSE)
- **Authentication:** OAuth; no API key or manually pasted token is needed

For any of these clients, sign in with your Dishcraft account (Google, Apple, or email) on the consent screen and choose any optional permissions you want to grant. To check that you're connected, try asking for a quick kimchi fried rice recipe on Dishcraft. Disconnect anytime in **Dishcraft → Profile → Settings → Connected AI tools**.

## Included Tools

- **Public read (no extra scope):** `search_recipes`, `search_by_ingredients`, `get_recipe`, `get_recipes`, `scale_recipe`, `make_shopping_list`, `list_popular_tags`
- **Draft & publish (`recipes:write`):** `create_recipe_draft`, `save_recipe_variation`, `import_recipe_from_link`, `publish_recipe`
- **Optional private read (`recipes:read_private`):** `list_my_recipes`, `get_my_recipe`, `list_my_bookmarks`, `list_my_collections`, `get_my_collection`, `list_my_cook_logs`, `get_my_cooking_context`
- **Optional account actions (`account:write`):** `bookmark_recipe`, `follow_cook`, `post_comment`, `log_cook`, `update_my_recipe`, `hide_my_recipe`

## Example Prompts

- "Find a quick kimchi fried rice recipe on Dishcraft"
- "Scale this recipe to 6 servings and build a combined shopping list"
- "Save the recipe from our conversation as a private Dishcraft draft"

## Validate manifests

From the repository root, run `node scripts/validate-manifests.mjs`. No dependencies are needed; GitHub Actions runs the same check on pushes and pull requests.

Operated by LegAI Assistant, Inc.
