# i18n Meta Messages

Define messages once, generate the Inlang/Paraglide messages for the web app.

## Quick Start

Commands run from the repo root.

```bash
# Generate the web platform
pnpm i18n:web
```

## Message Format

```json
{
  "meta": {
    "locale": "en",
    "direction": "ltr",
    "generator": {
      "inlang": {
        "enabled": true,
        "outputPath": "./messages/{locale}.json"
      }
    }
  },
  "messages": {
    "hello": { "default": "Hello World" },
    "greeting": {
      "default": "Hello, {name}!",
      "variables": {
        "name": { "type": "string" }
      }
    },
    "user_count": {
      "default": "You have {count} messages",
      "variables": {
        "count": { "type": "number" }
      }
    }
  }
}
```

## Commands

```bash
pnpm i18n:web                   # Generate the web platform
pnpm test:unit i18n/            # Run tests
```
