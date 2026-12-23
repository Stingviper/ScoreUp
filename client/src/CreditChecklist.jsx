import { useState } from "react";

const questions = [
  {
    id: "applications",
    text: "Have you applied for more than one loan or card in the last 6 months?",
    risk: "yes",
    advice: "Pause new applications unless you need them. Several lender checks close together can lower your score."
  },
  {
    id: "report",
    text: "Have you checked your credit report for errors in the last 12 months?",
    risk: "no",
    advice: "Get your report from a credit bureau and dispute any account or late payment that is wrong."
  },
  {
    id: "oldest",
    text: "Are you planning to close your oldest credit card?",
    risk: "yes",
    advice: "Think before closing it. It can shorten your credit history and raise your utilisation."
  }
];

function CreditChecklist({ userKey }) {
  const storageKey = `scoreupChecklist:${userKey}`;
  const [answers, setAnswers] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey)) || {};
    } catch {
      return {};
    }
  });

  const answer = (id, value) => {
    const next = { ...answers, [id]: value };
    setAnswers(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
  };

  const answered = questions.filter((q) => answers[q.id]).length;
  const toFix = questions.filter((q) => answers[q.id] === q.risk).length;

  return (
    <section className="dashboard-panel" style={{ marginTop: "24px" }}>
      <div className="panel-heading">
        <div>
          <h3>Credit Health Checklist</h3>
          <p>
            {answered < questions.length
              ? `${answered} of ${questions.length} answered`
              : toFix
                ? `${toFix} ${toFix === 1 ? "area needs" : "areas need"} attention`
                : "No concerns from your answers"}
          </p>
        </div>
      </div>

      {questions.map((q) => (
        <div className="recommendation" key={q.id}>
          <div style={{ flex: 1 }}>
            <strong>{q.text}</strong>
            {answers[q.id] && (
              <p>{answers[q.id] === q.risk ? q.advice : "Good. Keep it that way."}</p>
            )}
          </div>
          {["yes", "no"].map((value) => (
            <button
              key={value}
              type="button"
              className="account-action"
              aria-pressed={answers[q.id] === value}
              style={answers[q.id] === value ? { background: "#2861bd", color: "#fff" } : undefined}
              onClick={() => answer(q.id, value)}
            >
              {value === "yes" ? "Yes" : "No"}
            </button>
          ))}
        </div>
      ))}
    </section>
  );
}

export default CreditChecklist;