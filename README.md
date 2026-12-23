# Ops Workflow Automation Platform

One screen where an operations team sees new suppliers, customer complaints and invoice problems, gets a suggestion for each, and records who decided what.

[Live demo](https://ops-workflow-automation-platform.vercel.app). This is a demonstration with invented data.

## How it works

1. A request enters the queue: a new supplier, a customer escalation or an invoice that does not match.
2. Fixed rules look at it, for example the amount, missing documents or the customer's tone.
3. The program suggests what to do and explains why.
4. A person approves, edits, escalates, rejects or asks for changes.
5. Every step is written to a log, with the status before and after.

## Try it

Open the [live demo](https://ops-workflow-automation-platform.vercel.app), or run it on your computer:

```bash
cp .env.example .env
docker compose up -d postgres redis worker
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Then open `http://localhost:3000`.

## Built with

Next.js, TypeScript, Prisma, PostgreSQL, Redis Streams, Python and FastAPI.

## What works and what doesn't

- Works: the queue with 15 sample requests, search and filters, suggestions, human decisions, the log.
- No AI model is used. Every suggestion, score and confidence value comes from fixed rules. The confidence value is a formula, not a measured probability.
- The live demo has the web app, the database and the queue. The Python worker that evaluates new requests is in the Docker setup.
- No login. Anyone who opens it can record a decision, and the reviewer's name is not verified.
- If the worker stops in the middle of a request, that request is not picked up again automatically.
- The whole system can also run in Docker. CI builds it, loads the sample data and checks that the home page answers.

More: [technical details](docs/DETAILS.md).
