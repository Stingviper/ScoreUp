import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildPlan } from "../src/planRules.js";

const empty = { score: "", limit: "", outstanding: "", accounts: [], payments: [] };

describe("buildPlan", () => {
  it("returns only habit items when there is no data", () => {
    const plan = buildPlan(empty);
    assert.ok(plan.length >= 1);
    // No overdue / utilisation / score-protection items without data
    const urgent = plan.filter((p) => p.priority <= 2);
    assert.equal(urgent.length, 0);
  });

  it("puts overdue bills first as Do now", () => {
    const plan = buildPlan({
      ...empty,
      payments: [
        { title: "Card bill", amount: 5000, dueDate: "2020-01-01", status: "Pending" },
        { title: "EMI", amount: 2000, dueDate: "2099-01-01", status: "Pending" }
      ]
    });
    assert.equal(plan[0].priority, 1);
    assert.match(plan[0].title, /overdue/i);
    assert.match(plan[0].steps[0], /5,000|5000/);
  });

  it("flags high card utilisation", () => {
    const plan = buildPlan({
      ...empty,
      limit: 100000,
      outstanding: 60000,
      accounts: [{ type: "Credit card", name: "HDFC", limit: 100000, outstanding: 60000 }]
    });
    const util = plan.find((p) => p.priority === 2);
    assert.ok(util);
    assert.match(util.title, /60%/);
    assert.match(util.steps[0], /30,000|30000/);
  });

  it("adds score protection when score is below 750", () => {
    const plan = buildPlan({ ...empty, score: 680 });
    const protect = plan.find((p) => p.priority === 3);
    assert.ok(protect);
    assert.match(protect.title, /Protect/);
  });

  it("sorts by priority ascending", () => {
    const plan = buildPlan({
      score: 700,
      limit: 50000,
      outstanding: 40000,
      accounts: [{ type: "Credit card", name: "SBI", limit: 50000, outstanding: 40000 }],
      payments: [{ title: "Late bill", amount: 1000, dueDate: "2020-06-01", status: "Pending" }]
    });
    for (let i = 1; i < plan.length; i++) {
      assert.ok(plan[i].priority >= plan[i - 1].priority);
    }
    assert.equal(plan[0].priority, 1);
  });
});