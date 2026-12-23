// Splits the spare money: bills first (oldest due date first), then card balances
export function makeMoneyPlan({ money, payments, accounts, limit, outstanding, today }) {
  const end = new Date(today);
  end.setDate(end.getDate() + 30);
  const lastDay = end.toISOString().slice(0, 10);
  const items = [];

  const bills = payments
    .filter((p) => p.status === "Pending" && p.dueDate.slice(0, 10) <= lastDay)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  for (let i = 0; i < bills.length; i++) {
    items.push({
      name: bills[i].title,
      need: Number(bills[i].amount),
      reason: bills[i].dueDate.slice(0, 10) < today ? "Overdue" : "Due soon"
    });
  }

  let cards = accounts.filter((a) => a.type === "Credit card");

  if (cards.length === 0 && Number(limit) > 0) {
    cards = [{ name: "Card balance", limit: Number(limit), outstanding: Number(outstanding) }];
  }

  cards.sort((a, b) => b.outstanding / b.limit - a.outstanding / a.limit);

  for (let i = 0; i < cards.length; i++) {
    // Bills linked to this card are already in the list, so don't count them twice
    let billed = 0;
    for (let j = 0; j < bills.length; j++) {
      if (cards[i]._id && bills[j].cardId === cards[i]._id) billed += Number(bills[j].amount);
    }

    const need = Math.ceil(cards[i].outstanding - billed - cards[i].limit * 0.3);
    if (need > 0) {
      items.push({ name: cards[i].name, need, reason: "Lower card usage to 30%" });
    }
  }

  let left = money;

  for (let i = 0; i < items.length; i++) {
    items[i].pay = Math.min(left, items[i].need);
    left -= items[i].pay;
  }

  return { items, left };
}