import { CircleCheck, Circle } from "lucide-react";

function GettingStarted({ steps, onOpen }) {
  let done = 0;
  for (let i = 0; i < steps.length; i++) {
    if (steps[i].done) done++;
  }

  return (
    <section className="dashboard-panel" style={{ marginBottom: "24px" }}>
      <div className="panel-heading">
        <div>
          <h3>Get started</h3>
          <p>{done} of {steps.length} done. Each step makes your action plan more useful.</p>
        </div>
      </div>

      {steps.map((step) => (
        <div className="recommendation" key={step.title}>
          {step.done ? <CircleCheck size={22} color="#15803d" /> : <Circle size={22} color="#94a3b8" />}
          <div style={{ flex: 1 }}>
            <strong>{step.title}</strong>
            <p>{step.done ? "Done" : step.hint}</p>
          </div>
          {!step.done && step.page && (
            <button type="button" className="account-action" onClick={() => onOpen(step.page)}>
              Add
            </button>
          )}
        </div>
      ))}
    </section>
  );
}

export default GettingStarted;