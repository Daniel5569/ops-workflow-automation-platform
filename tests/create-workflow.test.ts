import { beforeEach, describe, expect, it, vi } from "vitest";

// A stand-in for the WorkflowStep table: like PostgreSQL, it rejects a primary key it already holds.
const stepIds = vi.hoisted(() => new Set<string>());

vi.mock("@/lib/prisma", () => ({
  prisma: {
    workflowRun: {
      create: async ({ data }: { data: { id: string; steps: { create: { id: string }[] } } }) => {
        for (const step of data.steps.create) {
          if (stepIds.has(step.id)) throw new Error(`Unique constraint failed: WorkflowStep.id ${step.id}`);
          stepIds.add(step.id);
        }
        return { ...data, steps: data.steps.create };
      }
    }
  }
}));
vi.mock("@/lib/streams", () => ({ publishWorkflowEvent: async () => "1-0" }));

import { POST } from "../app/api/workflows/route";
import { initialRuns } from "../lib/demo-data";
import { applyHumanReview } from "../lib/workflow-engine";

const invoice = {
  type: "invoice_exception",
  input: {
    vendor: "Summit Events Group",
    invoiceAmount: 18500,
    poAmount: 12000,
    varianceReason: "Late venue fee.",
    dueDate: "2026-06-18"
  }
};

function create(body: unknown) {
  return POST(new Request("http://localhost/api/workflows", { method: "POST", body: JSON.stringify(body) }) as never);
}

describe("creating workflow runs", () => {
  beforeEach(() => stepIds.clear());

  it("creates a run when the database already holds the demo runs", async () => {
    for (const run of initialRuns) for (const step of run.steps) stepIds.add(step.id);
    expect((await create(invoice)).status).toBe(201);
  });

  it("creates two runs of the same type", async () => {
    expect((await create(invoice)).status).toBe(201);
    expect((await create(invoice)).status).toBe(201);
  });

  it("gives every demo run its own step ids", () => {
    const ids = initialRuns.flatMap((run) => run.steps.map((step) => step.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("keeps the step ids of a run after a review", () => {
    const run = initialRuns[0];
    const reviewed = applyHumanReview(run, "approve", "ok").run;
    expect(reviewed.steps.map((step) => step.id)).toEqual(run.steps.map((step) => step.id));
  });
});
