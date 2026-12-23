
import { useState } from "react";
import MoneyPlan from "./MoneyPlan.jsx";
import { buildPlan } from "./planRules.js";

const rupees = (value) =>
  `₹${Math.ceil(Math.max(0, value)).toLocaleString("en-IN")}`;

const labels = {
  1: "Do now",
  1.5: "This week",
  2: "This month",
  3: "Ongoing",
  4: "Good habit",
  5: "Good habit"
};

function priorityClass(priority) {
  if (priority <= 1) return "p1";
  if (priority <= 1.5) return "p15";
  if (priority <= 2) return "p2";
  return "p3";
}

const planCss = `
.ap h3,
.ap h4,
.ap p {
  margin: 0;
}

.ap .ap-steps-heading {
  margin: 0 0 22px 0;
  padding: 0;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.5;
  color: #26364b;
}

.ap ol {
  list-style: none;
  margin: 0;
  padding: 0;
}

.ap ol > li {
  display: flex;
  gap: 14px;
  padding: 18px 0;
  border-bottom: 1px solid #edf0f4;
  align-items: flex-start;
  --tone: #2861bd;
  --soft: #e5efff;
}

.ap ol > li:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.ap ol > li.p1 {
  --tone: #b91c1c;
  --soft: #fde8e8;
}

.ap ol > li.p15 {
  --tone: #c2410c;
  --soft: #ffedd5;
}

.ap ol > li.p2 {
  --tone: #92600a;
  --soft: #fef3c7;
}

.ap ol > li.p3 {
  --tone: #2861bd;
  --soft: #e5efff;
}

.ap ol > li.focus {
  background: #fff8f1;
  margin: 0 0 8px 0;
  padding: 20px 16px;
  border-radius: 12px;
  border: 1px solid #fed7aa;
  box-sizing: border-box;
}

.ap ol > li.focus:last-child {
  padding-bottom: 20px;
  border-bottom: 1px solid #fed7aa;
}

.ap ol > li > div {
  flex: 1;
  min-width: 0;
}

.ap-step {
  flex: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--tone);
  color: #ffffff;
  display: grid;
  place-items: center;
  font-size: 15px;
  font-weight: 700;
  margin-top: 0;
}

.ap-tag {
  display: inline-block;
  padding: 5px 11px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  background: var(--soft);
  color: var(--tone);
  line-height: 1.5;
  vertical-align: middle;
}

.ap-focus-label {
  display: block;
  font-size: 12px;
  font-weight: 700;
  color: #c2410c;
  margin-bottom: 7px;
  letter-spacing: 0.05em;
  text-transform: uppercase;
}

.ap h4 {
  margin: 10px 0 7px;
  font-size: 19px;
  font-weight: 700;
  color: #26364b;
  line-height: 1.5;
}

.ap p {
  color: #65758a;
  font-size: 15px;
  line-height: 1.65;
}

.ap ul {
  margin: 12px 0 0;
  padding: 12px 16px 12px 32px;
  background: #f7f9fc;
  border-radius: 8px;
  color: #35445a;
  font-size: 14.5px;
  line-height: 1.7;
}

.ap ul > li {
  padding: 3px 0;
}

.utilisation-result span {
  font-size: 16px;
  line-height: 1.6;
}

.utilisation-result strong {
  font-size: 19px;
  font-weight: 700;
}

.utilisation-result small {
  display: block;
  font-size: 13.5px;
  line-height: 1.7;
  margin-top: 8px;
}

@media (max-width: 600px) {
  .ap .ap-steps-heading {
    margin-bottom: 18px;
    font-size: 20px;
  }

  .ap ol > li {
    gap: 10px;
  }

  .ap ol > li.focus {
    padding: 14px 10px;
  }

  .ap-step {
    width: 28px;
    height: 28px;
    font-size: 12px;
  }

  .ap h4 {
    font-size: 16px;
  }

  .ap p {
    font-size: 14px;
  }

  .ap ul {
    padding-left: 22px;
    font-size: 13.5px;
  }

  .utilisation-result span {
    font-size: 14px;
  }

  .utilisation-result strong {
    font-size: 17px;
  }

  .utilisation-result small {
    font-size: 12.5px;
  }
}
`;

function Simulator({ limit, outstanding }) {
  const [amount, setAmount] = useState("");

  const total = Number(limit);
  const balance = Number(outstanding);

  if (!(total > 0) || !(balance > 0)) return null;

  const repay = Math.min(
    Math.max(Number(amount) || 0, 0),
    balance
  );

  const before = (balance / total) * 100;
  const after = ((balance - repay) / total) * 100;

  const remainingToThirty =
    Math.max(0, balance - repay - total * 0.3);

  return (
    <section
      className="dashboard-panel"
      style={{ marginBottom: "16px" }}
    >
      <h3>Try a repayment</h3>

      <form
        className="credit-form"
        onSubmit={(e) => e.preventDefault()}
      >
        <label>
          Amount you could repay (₹)

          <input
            type="number"
            min="0"
            max={balance}
            placeholder="Example: 10000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </label>
      </form>

      <div className="utilisation-result">
        <div>
          <span>Card usage: {before.toFixed(1)}% now</span>
          <strong>{after.toFixed(1)}% after</strong>
        </div>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{
              width: `${Math.min(after, 100)}%`
            }}
          />
        </div>

        <small>
          {after <= 30
            ? "This brings you within the common 30% guideline."
            : `Repay ${rupees(remainingToThirty)} more to reach 30%.`}

          {" "}
          This is a calculation only. It doesn’t predict
          your score or change your saved data.
        </small>
      </div>
    </section>
  );
}

function ActionPlan(props) {
  const supported = "Notification" in window;

  const [permission, setPermission] = useState(
    supported ? Notification.permission : "unsupported"
  );

  const plan = buildPlan(props);

  const actionable = plan.filter(
    (item) => item.priority <= 3
  );

  const toFix = actionable.length;

  const noData =
    props.score === "" &&
    !(Number(props.limit) > 0) &&
    props.accounts.length === 0 &&
    props.payments.length === 0;

  const topItem = actionable[0] || null;

  const enable = async () => {
    const result = await Notification.requestPermission();

    setPermission(result);

    if (result === "granted") {
      window.dispatchEvent(
        new Event("scoreup-reminders-on")
      );
    }
  };

  return (
    <>
      <div className="plan-hero">
        <div>
          <h1>My Action Plan</h1>

          <p>
            {noData
              ? "Add your score, a card or a bill to get a plan based on your details."
              : toFix
                ? `${toFix} ${
                    toFix === 1 ? "thing" : "things"
                  } to work on. Start at the top.`
                : "You're on track. Keep these habits."}
          </p>

          <small>
            These steps guide you but don’t guarantee a
            score increase.
          </small>
        </div>

        {permission === "default" && (
          <button type="button" onClick={enable}>
            Turn on bill reminders
          </button>
        )}

        {permission === "granted" && (
          <span>Reminders on while ScoreUp is open</span>
        )}

        {permission === "denied" && (
          <span>
            Reminders are blocked in your browser settings
          </span>
        )}
      </div>

      {!noData && (
        <MoneyPlan
          payments={props.payments}
          accounts={props.accounts}
          limit={props.limit}
          outstanding={props.outstanding}
        />
      )}

      {!noData && (
        <Simulator
          limit={props.limit}
          outstanding={props.outstanding}
        />
      )}

      <section className="dashboard-panel ap">
        <style>{planCss}</style>

        <h3 className="ap-steps-heading">
          {noData ? "What to add first" : "Your steps, in order"}
        </h3>

        {noData ? (
          <ol>
            <li className="p15 focus">
              <span className="ap-step">1</span>

              <div>
                <span className="ap-focus-label">
                  START HERE
                </span>

                <span className="ap-tag">
                  This week
                </span>

                <h4>Add the details ScoreUp needs</h4>

                <p>
                  The plan is only useful once it has your
                  numbers. Three short steps unlock
                  prioritised advice.
                </p>

                <ul>
                  <li>
                    Add your current credit score under
                    Your Credit Details.
                  </li>

                  <li>
                    Add at least one card or loan (or enter
                    total limit and balance).
                  </li>

                  <li>
                    Add your regular bills and EMIs in the
                    Payment Tracker.
                  </li>
                </ul>
              </div>
            </li>
          </ol>
        ) : (
          <ol>
            {plan.map((item, index) => {
              const isFocus =
                topItem && item.title === topItem.title;

              return (
                <li
                  className={`${priorityClass(
                    item.priority
                  )}${isFocus ? " focus" : ""}`}
                  key={item.title}
                >
                  <span className="ap-step">
                    {index + 1}
                  </span>

                  <div>
                    {isFocus && (
                      <span className="ap-focus-label">
                        FOCUS NEXT
                      </span>
                    )}

                    <span className="ap-tag">
                      {labels[item.priority] || "Step"}
                    </span>

                    <h4>{item.title}</h4>

                    <p>{item.why}</p>

                    <ul>
                      {item.steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ul>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </>
  );
}

export default ActionPlan;
