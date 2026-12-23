import { useState } from "react";
import axios from "axios";

const empty = { name: "", type: "Credit card", limit: "", outstanding: "" };
const rupees = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

function CardsAndLoans({ api, accounts, onChange }) {
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const isCard = form.type === "Credit card";
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const reset = () => {
    setForm(empty);
    setEditing(null);
  };

  const send = async (method, id, data) => {
    setBusy(true);
    setError("");

    try {
      const response = await axios({
        method,
        url: `${api}/credit/accounts${id ? `/${id}` : ""}`,
        data,
        headers: {
          Authorization: `Bearer ${localStorage.getItem("scoreupToken")}`
        }
      });
      onChange(response.data.credit);
      reset();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save the account.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="dashboard-panel" style={{ marginTop: "24px" }}>
      <div className="panel-heading">
        <div>
          <h3>Your Cards and Loans</h3>
          <p>Once you add a card, your total limit and balance come from your cards.</p>
        </div>
      </div>

      <form
        className="credit-form"
        onSubmit={(e) => {
          e.preventDefault();
          send(editing ? "put" : "post", editing, form);
        }}
      >
        <label>
          Name
          <input value={form.name} onChange={set("name")} placeholder="Example: HDFC card" required />
        </label>
        <label>
          Type
          <select className="account-select" value={form.type} onChange={set("type")}>
            <option>Credit card</option>
            <option>Loan</option>
          </select>
        </label>
        {isCard && (
          <label>
            Card limit (₹)
            <input type="number" min="1" value={form.limit} onChange={set("limit")} required />
          </label>
        )}
        <label>
          Outstanding balance (₹)
          <input type="number" min="0" value={form.outstanding} onChange={set("outstanding")} required />
        </label>
        {error && <div className="form-message">{error}</div>}
        <button className="save-button" type="submit" disabled={busy}>
          {busy ? "Saving..." : editing ? "Save changes" : "Add account"}
        </button>
        {editing && (
          <button className="save-button" type="button" onClick={reset}>
            Cancel
          </button>
        )}
      </form>

      {accounts.length === 0 && <p className="score-history-note">No cards or loans added yet.</p>}

      {accounts.map((item) => {
        const used = item.type === "Credit card" ? (item.outstanding / item.limit) * 100 : null;

        return (
          <div className="recommendation" key={item._id}>
            <div style={{ flex: 1 }}>
              <strong>{item.name} ({item.type})</strong>
              <p>
                {used === null
                  ? `${rupees(item.outstanding)} outstanding`
                  : `${rupees(item.outstanding)} of ${rupees(item.limit)} used (${used.toFixed(1)}%)`}
                {used > 30 && `. Repay ${rupees(Math.ceil(item.outstanding - item.limit * 0.3))} to reach 30%.`}
              </p>
            </div>
            <button
              type="button"
              className="account-action"
              disabled={busy}
              onClick={() => {
                setEditing(item._id);
                setForm({ name: item.name, type: item.type, limit: item.limit || "", outstanding: item.outstanding });
              }}
            >
              Edit
            </button>
            <button
              type="button"
              className="account-action danger"
              disabled={busy}
              onClick={() => window.confirm(`Delete ${item.name}?`) && send("delete", item._id)}
            >
              Delete
            </button>
          </div>
        );
      })}
    </section>
  );
}

export default CardsAndLoans;