import { useState } from "react";
import { makeMoneyPlan } from "./planLogic.js";

const rupees = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

const css = `
.mp { margin-bottom: 16px; }
.mp h3, .mp p { margin: 0; }
.mp-sub { color: #65758a; font-size: 14px; margin-top: 4px !important; }
.mp form { display: flex; flex-wrap: wrap; gap: 10px; margin: 16px 0 0; }
.mp input { flex: 1 1 200px; padding: 12px 14px; border: 1px solid #d9e1ec; border-radius: 8px; font: inherit; }
.mp form button { padding: 12px 22px; border: 0; border-radius: 8px; background: #2861bd; color: #fff; font: inherit; font-weight: 600; cursor: pointer; }
.mp-totals { display: flex; flex-wrap: wrap; gap: 12px 40px; margin: 20px 0 8px; padding: 16px; background: #f3f7fd; border-radius: 10px; }
.mp-totals span { display: block; color: #65758a; font-size: 13px; }
.mp-totals strong { font-size: 24px; color: #1f2d44; }
.mp ol { list-style: none; margin: 0; padding: 0; }
.mp li { display: flex; gap: 14px; padding: 16px 0; border-bottom: 1px solid #edf0f4; }
.mp-step { flex: none; width: 28px; height: 28px; border-radius: 50%; background: #2861bd; color: #fff; display: grid; place-items: center; font-size: 13px; font-weight: 700; }
.mp-body { flex: 1; min-width: 0; }
.mp-row { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 4px 12px; color: #26364b; }
.mp-tag { display: inline-block; margin: 6px 0; padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; background: #e5efff; color: #1d4f9e; }
.mp-tag.late { background: #fde8e8; color: #b91c1c; }
.mp-tag.soon { background: #fef3c7; color: #92600a; }
.mp-bar { height: 6px; background: #e8edf3; border-radius: 6px; overflow: hidden; }
.mp-bar div { height: 100%; background: #2861bd; }
.mp-note { display: block; color: #65758a; font-size: 12px; margin-top: 12px; }
`;

function MoneyPlan({ payments, accounts, limit, outstanding }) {
  const [input, setInput] = useState("");
  const [money, setMoney] = useState(0);

  // Today's date in the user's own time zone, as YYYY-MM-DD
  const today = new Date().toLocaleDateString("en-CA");
  const plan = makeMoneyPlan({ money, payments, accounts, limit, outstanding, today });

  let short = 0;
  for (let i = 0; i < plan.items.length; i++) {
    short += plan.items[i].need - plan.items[i].pay;
  }

  return (
    <section className="dashboard-panel mp">
      <style>{css}</style>
      <h3>My Money Plan</h3>
      <p className="mp-sub">Enter what you can spare and see what to pay first.</p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setMoney(Number(input));
        }}
      >
        <input
          type="number"
          min="1"
          aria-label="Money you can spare now in rupees"
          placeholder="Money you can spare (₹), e.g. 15000"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          required
        />
        <button type="submit">Show my plan</button>
      </form>

      {money > 0 && (
        <>
          <div className="mp-totals">
            <div><span>Put to dues</span><strong>{rupees(money - plan.left)}</strong></div>
            <div><span>Money left</span><strong>{rupees(plan.left)}</strong></div>
            <div><span>Still short</span><strong>{rupees(short)}</strong></div>
          </div>

          {plan.items.length === 0 && <p className="mp-sub">Nothing needs paying from your saved details.</p>}

          <ol>
            {plan.items.map((item, index) => (
              <li key={index}>
                <span className="mp-step">{index + 1}</span>
                <div className="mp-body">
                  <div className="mp-row">
                    <strong>{item.name}</strong>
                    <strong>Pay {rupees(item.pay)}</strong>
                  </div>
                  <span className={`mp-tag ${item.reason === "Overdue" ? "late" : item.reason === "Due soon" ? "soon" : ""}`}>
                    {item.reason}
                  </span>
                  <div className="mp-bar">
                    <div style={{ width: `${(item.pay / item.need) * 100}%` }} />
                  </div>
                  <p className="mp-sub">
                    {item.pay >= item.need
                      ? "Fully covered"
                      : `${rupees(item.pay)} of ${rupees(item.need)}, short by ${rupees(item.need - item.pay)}`}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <small className="mp-note">
            A suggestion only; no payment is made. A part payment may not prevent a late mark. Link a card bill to its card
            in the Payment Tracker, so it isn't counted twice.
          </small>
        </>
      )}
    </section>
  );
}

export default MoneyPlan;