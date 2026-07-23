# Nexius CRM Pipeline Intelligence Starter

A local-first Codex starter that identifies stale deals, missing next steps, and pipeline risk without modifying a CRM.

This is a small, zero-dependency starter for Codex Desktop and Codex CLI. It is not a CRM, ERP, automation platform, or hosted service.

## Try it in five minutes

1. Download this repository or clone it:

   ```bash
   git clone https://github.com/nexiuslabspublic/nexius-crm-pipeline-intelligence-starter.git
   cd nexius-crm-pipeline-intelligence-starter
   ```

2. Open this folder in Codex.
3. Run the transparent fictional-data demo:

   ```bash
   npm test
   npm run demo
   ```

4. Prompt Codex:

   ```text
   Use $crm-pipeline-intelligence to analyse the sample pipeline, flag risk, and propose owner-reviewed next actions.
   ```

Codex automatically discovers the repo-scoped `$crm-pipeline-intelligence` skill in `.agents/skills/crm-pipeline-intelligence`.

## Use your own data safely

Create a separate private workspace:

```bash
npm run setup:private
```

Open the new private folder in Codex, replace the fictional sample in `data/sample-pipeline.csv`, then run `npm test` and prompt the skill again.

Never put customer, employee, financial, security, legal, or other confidential information into a public repository.

## What is automated

- A deterministic sample-data assessment using visible rules.
- A Markdown review queue in `output/starter-report.md`.
- A reusable Codex skill with a defined output contract.

## What remains human-controlled

- The account owner confirms stage, probability, forecast, and next action.
- A human approves all customer-facing follow-up.
- Never change deal data or forecasts without explicit approval.

## Licence

MIT. Fictional sample data only. See [SECURITY.md](SECURITY.md).
