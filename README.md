# Deal Handoff Snapshot Widget

Zoho CRM widget for reviewing whether a closed-won deal is ready for operational handoff. The widget runs inside the Zoho CRM iframe, receives the current Deal context through the Zoho Embedded App SDK, invokes a CRM Function, and renders a normalized snapshot across CRM, Zoho Books, Zoho Projects, and Monday.com.

## Professional Workflow

```bash
npm install
npm run check
npm run dev
npm run validate
npm run pack
```

- `npm run dev` delegates to `zet run` for local Zoho widget development.
- `npm run check` validates server syntax and catches common widget-quality issues before packaging.
- `npm run validate` and `npm run pack` use Zoho CLI validation and packaging.
- Use Git for history, branches, and reviewable changes.

## Runtime Flow

1. `ZOHO.embeddedApp.on("PageLoad", ...)` receives the current CRM record context.
2. The widget extracts the Deal ID from `EntityId`.
3. `ZOHO.CRM.FUNCTIONS.execute("get_deal_handoff_snapshot", ...)` calls the Deluge function.
4. The returned payload is normalized into CRM, Books, Projects, Monday, and handoff sections.
5. The UI renders status badges, recommendations, and a raw JSON debug view.

## Secrets Policy

Do not hardcode API tokens in the widget or Deluge source. Store external-service credentials as Zoho CRM org variables.

Example Deluge pattern:

```javascript
mondayToken = zoho.crm.getOrgVariable("MONDAY_API_TOKEN").get("Content");
```

Recommended setup:

1. Go to Zoho CRM Setup -> Developer Hub -> Variables.
2. Create `MONDAY_API_TOKEN`.
3. Read it from the Deluge function instead of embedding it in code.

## Recording Preview

When the widget is opened outside Zoho CRM, it shows a safe no-context state instead of crashing. For a static preview while recording, append `?demo=1` to the widget URL.

Example:

```text
https://127.0.0.1:5000/app/widget.html?demo=1
```

## Notes

This version intentionally keeps the widget as vanilla HTML/CSS/JavaScript because Zoho only requires the final packaged `widget.html`. For a larger team or a multi-widget codebase, the next step would be React or Vue + TypeScript + Vite, with the same final ZIP output for Zoho.
