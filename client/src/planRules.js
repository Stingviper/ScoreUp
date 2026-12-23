const rupees = (value) =>
  `₹${Math.ceil(value).toLocaleString("en-IN")}`;

const todayString = () => {
  const now = new Date();

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0")
  ].join("-");
};

export function buildPlan({
  score,
  limit,
  outstanding,
  accounts,
  payments
}) {
  const plan = [];

  const pending = payments.filter(
    (p) => p.status === "Pending"
  );

  const overdue = pending.filter(
    (p) => String(p.dueDate).slice(0, 10) < todayString()
  );

  if (overdue.length) {
    const total = overdue.reduce(
      (sum, p) => sum + Number(p.amount),
      0
    );

    plan.push({
      priority: 1,
      title: "Clear your overdue bills",
      page: "payments",
      why: "Missed payments are among the most damaging things for a credit score.",
      steps: [
        `Pay ${rupees(total)} overdue: ${overdue.map((p) => p.title).join(", ")}.`,
        "If you can't pay in full, contact the lender now and ask about your options.",
        "Keep the payment receipt, then mark the bill as paid."
      ]
    });
  } else {
    plan.push({
      priority: 4,
      title: "Never miss a payment",
      why: "A steady record of on-time payments helps build your score.",
      steps: [
        pending.length
          ? `You have ${pending.length} upcoming bill(s). Keep the money ready.`
          : "Add your regular bills and EMIs to the Payment Tracker.",
        "Set up auto-pay with your bank for at least the minimum due.",
        "Pay the full card bill where you can, to avoid interest."
      ]
    });
  }

  // Bills due from today to seven days ahead
  const end = new Date();
  end.setDate(end.getDate() + 7);

  const weekEnd = [
    end.getFullYear(),
    String(end.getMonth() + 1).padStart(2, "0"),
    String(end.getDate()).padStart(2, "0")
  ].join("-");

  const soon = pending.filter((p) => {
    const due = String(p.dueDate).slice(0, 10);

    return due >= todayString() && due <= weekEnd;
  });

  if (soon.length) {
    const total = soon.reduce(
      (sum, p) => sum + Number(p.amount),
      0
    );

    plan.push({
      priority: 1.5,
      title: "Pay this week's bills on time",
      page: "payments",
      why: "Paying before the due date avoids a new missed payment.",
      steps: [
        `Keep ${rupees(total)} ready for: ${soon.map((p) => p.title).join(", ")}.`
      ]
    });
  }

  // Check individual credit cards
  const cards = accounts.filter(
    (a) =>
      a.type === "Credit card" &&
      Number(a.limit) > 0 &&
      Number.isFinite(Number(a.outstanding)) &&
      Number(a.outstanding) >= 0
  );

  const cardLimit = cards.length
    ? cards.reduce(
        (sum, a) => sum + Number(a.limit),
        0
      )
    : Number(limit);

  const cardBalance = cards.length
    ? cards.reduce(
        (sum, a) => sum + Number(a.outstanding),
        0
      )
    : Number(outstanding);

  // Find cards with usage above 30%
  const highest = cards
    .filter(
      (a) => Number(a.outstanding) > Number(a.limit) * 0.3
    )
    .sort(
      (a, b) =>
        Number(b.outstanding) / Number(b.limit) -
        Number(a.outstanding) / Number(a.limit)
    );

  if (
    cardLimit > 0 &&
    Number.isFinite(cardBalance) &&
    cardBalance >= 0
  ) {
    const used = (cardBalance / cardLimit) * 100;

    const excess = Math.max(
      0,
      cardBalance - cardLimit * 0.3
    );

    if (highest.length || excess > 0) {
      const first = highest[0];

      const firstNeed = first
        ? Math.max(
            0,
            Number(first.outstanding) -
              Number(first.limit) * 0.3
          )
        : excess;

      plan.push({
        priority: 2,
        title: first
          ? `Reduce usage on ${first.name}`
          : `Reduce card usage from ${used.toFixed(0)}% to 30%`,
        page: "accounts",
        why: "A high share of a card's limit in use can be a sign of credit dependence.",
        steps: [
          first
            ? `Start with ${first.name}: about ${rupees(firstNeed)} would bring that card to 30% usage, before interest or new spending.`
            : `About ${rupees(excess)} would bring total usage to 30%, before interest or new spending.`,
          "Prioritise overdue and required payments first. Check your budget and lender terms.",
          "Avoid new card spending while you repay."
        ]
      });
    } else {
      plan.push({
        priority: 5,
        title: `Keep card usage low (now ${used.toFixed(0)}%)`,
        why: "Your recorded card usage is within the common 30% guideline.",
        steps: [
          "Keep monitoring your balances and pay bills on time."
        ]
      });
    }
  }

  // Credit score improvement
  if (
    score !== "" &&
    score != null &&
    Number(score) >= 300 &&
    Number(score) < 750
  ) {
    plan.push({
      priority: 3,
      title: "Protect your score while it recovers",
      why: `At ${score}, you are below the 750 level that is often considered good.`,
      steps: [
        "Avoid applying for new loans or cards unless necessary.",
        "Check your bureau report and dispute anything that is wrong.",
        "Review your score every month. Changes can take a few months to appear."
      ]
    });
  }

  return plan.sort((a, b) => a.priority - b.priority);
}