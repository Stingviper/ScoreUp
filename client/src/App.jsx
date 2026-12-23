import { useState, useEffect } from "react";
import axios from "axios";
import {
  ShieldCheck,
  LogOut,
  LayoutDashboard,
  CreditCard,
  TrendingUp,
  Wallet,
  CalendarCheck,
  ArrowUpRight,
  CircleCheck,
  AlertCircle,
  Plus,
  Gauge,
  Target,
  Trash2,
  CheckCircle2,
  Clock,
  Undo2
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from "recharts";
import "./App.css";
import CardsAndLoans from "./CardsAndLoans.jsx";
import ActionPlan from "./ActionPlan.jsx";
import { buildPlan } from "./planRules.js";
import GettingStarted from "./GettingStarted.jsx";
import CreditChecklist from "./CreditChecklist.jsx";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const allowedPages = ["dashboard", "accounts", "insights", "payments", "plan"];

function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [notice, setNotice] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [reload, setReload] = useState(0);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const notify = (text, ok = false) => setNotice({ text, ok });

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 5000);
    return () => clearTimeout(timer);
  }, [notice]);

  const [score, setScore] = useState("");
  const [limit, setLimit] = useState("");
  const [target, setTarget] = useState("");
  const [accounts, setAccounts] = useState([]);
  const hasCards = accounts.some((item) => item.type === "Credit card");
  const [outstanding, setOutstanding] = useState("");
  const [scoreHistory, setScoreHistory] = useState([]);
  const [creditLoaded, setCreditLoaded] = useState(false);

  const [activePage, setActivePage] = useState(() => {
    const savedPage = localStorage.getItem("scoreupActivePage");
    return allowedPages.includes(savedPage) ? savedPage : "dashboard";
  });

  const [payments, setPayments] = useState([]);
  const [paymentForm, setPaymentForm] = useState({
    title: "",
    amount: "",
    dueDate: ""
  });

  const utilisation =
    Number(limit) > 0
      ? (Number(outstanding) / Number(limit)) * 100
      : null;

  const navigateTo = (page) => {
    if (!allowedPages.includes(page)) return;
    setActivePage(page);
    localStorage.setItem("scoreupActivePage", page);
  };

  useEffect(() => {
    localStorage.setItem("scoreupActivePage", activePage);
  }, [activePage]);

  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem("scoreupToken");

      if (!token) return;

      try {
        const response = await axios.get(`${API}/users/profile`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        setUser(response.data.user || response.data);
      } catch (error) {
        const status = error.response?.status;

        // Log out only if the server rejects the login or the user no longer exists
        if (status === 401 || status === 404) {
          localStorage.removeItem("scoreupToken");
          localStorage.removeItem("scoreupActivePage");
          setActivePage("dashboard");
        } else {
          setMessage(
            "Can't reach the server. Your login is saved, so refresh the page in a moment."
          );
        }
      }
    };

    restoreSession();
  }, []);

  useEffect(() => {
    const fetchCreditDetails = async () => {
      if (!user) return;

      setCreditLoaded(false);

      try {
        const token = localStorage.getItem("scoreupToken");

        const response = await axios.get(`${API}/credit`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const credit = response.data.credit;

        if (credit) {
          setScore(credit.creditScore ?? "");
          // A limit of 0 means "not entered", so leave both boxes empty
          setLimit(credit.totalLimit || "");
          setTarget(credit.targetScore ?? "");
          setAccounts(credit.accounts || []);
          setOutstanding(credit.totalLimit ? credit.outstandingBalance : "");
          setScoreHistory(credit.scoreHistory || []);
        } else {
          setScoreHistory([]);
        }
      } catch {
        setLoadError(true);
      } finally {
        setCreditLoaded(true);
      }
    };

    fetchCreditDetails();
  }, [user, reload]);

  useEffect(() => {
    const fetchPayments = async () => {
      if (!user) return;

      try {
        const token = localStorage.getItem("scoreupToken");

        const response = await axios.get(`${API}/payments`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        setPayments(response.data.payments || []);
      } catch {
        setLoadError(true);
      }
    };

    fetchPayments();
  }, [user, reload]);

  // Browser reminders for bills that are due today or overdue, once a day while the app is open
  useEffect(() => {
    if (!user) return;

    const remind = () => {
      if (!("Notification" in window) || Notification.permission !== "granted") return;

      const now = new Date();
      const today = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
      ].join("-");

      payments
        .filter((p) => p.status === "Pending" && String(p.dueDate).slice(0, 10) <= today)
        .forEach((p) => {
          const key = `scoreupReminder:${p._id}`;
          if (localStorage.getItem(key) === today) return;

          try {
            new Notification("ScoreUp payment reminder", {
              body: `${p.title}: ₹${Number(p.amount).toLocaleString("en-IN")} is due or overdue.`
            });
            localStorage.setItem(key, today);
          } catch {
            // Some mobile browsers don't support this kind of notification
          }
        });
    };

    remind();
    window.addEventListener("scoreup-reminders-on", remind);
    const timer = setInterval(remind, 60 * 60 * 1000);

    return () => {
      window.removeEventListener("scoreup-reminders-on", remind);
      clearInterval(timer);
    };
  }, [user, payments]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const endpoint = isLogin ? "/auth/login" : "/auth/register";
      const response = await axios.post(`${API}${endpoint}`, form);

      localStorage.setItem("scoreupToken", response.data.token);
      setUser(response.data.user);

      setForm({
        name: "",
        email: "",
        password: ""
      });
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setEditingId(null);
    setPaymentForm({ title: "", amount: "", dueDate: "" });
    setNotice(null);
    setLoadError(false);
    localStorage.removeItem("scoreupToken");
    localStorage.removeItem("scoreupActivePage");

    setUser(null);
    setScore("");
    setLimit("");
    setTarget("");
    setAccounts([]);
    setOutstanding("");
    setScoreHistory([]);
    setCreditLoaded(false);
    setPayments([]);
    setActivePage("dashboard");
    setMessage("");
  };

  const handleSaveCredit = async () => {
    if (score !== "" && (Number(score) < 300 || Number(score) > 900)) {
      notify("Credit score must be between 300 and 900.");
      return;
    }

    if (target !== "" && (Number(target) < 300 || Number(target) > 900)) {
      notify("Target score must be between 300 and 900.");
      return;
    }

    if (loadError) {
      notify("Your saved details didn't load. Press Retry before saving.");
      return;
    }

    if (
      (limit === "") !== (outstanding === "") ||
      Number(limit) < 0 ||
      Number(outstanding) < 0 ||
      (!hasCards && Number(outstanding) > Number(limit))
    ) {
      notify(
        "Enter valid credit amounts. Outstanding balance cannot exceed the total limit."
      );
      return;
    }

    try {
      setSaving(true);

      const token = localStorage.getItem("scoreupToken");

      const response = await axios.put(
        `${API}/credit`,
        {
          creditScore: score === "" ? null : Number(score),
          targetScore: target === "" ? null : Number(target),
          totalLimit: Number(limit),
          outstandingBalance: Number(outstanding)
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const updatedCredit = response.data.credit;

      setScoreHistory(updatedCredit.scoreHistory || []);

      notify(response.data.message || "Credit details saved successfully!", true);
    } catch (error) {
      notify(
        error.response?.data?.message ||
        "Unable to save credit details."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAddPayment = async (e) => {
    e.preventDefault();

    if (
      !paymentForm.title.trim() ||
      !paymentForm.amount ||
      Number(paymentForm.amount) <= 0 ||
      !paymentForm.dueDate
    ) {
      notify("Please enter valid payment details.");
      return;
    }

    setAdding(true);

    try {
      const token = localStorage.getItem("scoreupToken");

      const response = await axios({
        method: editingId ? "put" : "post",
        url: `${API}/payments${editingId ? `/${editingId}` : ""}`,
        data:
        {
          title: paymentForm.title.trim(),
          amount: Number(paymentForm.amount),
          dueDate: paymentForm.dueDate,
          cardId: paymentForm.cardId || ""
        },
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const saved = response.data.payment;

      setPayments((previous) =>
        [...previous.filter((item) => item._id !== saved._id), saved].sort(
          (a, b) => String(a.dueDate).localeCompare(String(b.dueDate))
        )
      );
      setEditingId(null);

      setPaymentForm({
        title: "",
        amount: "",
        dueDate: ""
      });

      notify(response.data.message || "Payment saved.", true);
    } catch (error) {
      notify(
        error.response?.data?.message ||
        "Unable to add payment."
      );
    } finally {
      setAdding(false);
    }
  };

  const handleSetStatus = async (id, status) => {
    try {
      const token = localStorage.getItem("scoreupToken");

      const response = await axios.put(
        `${API}/payments/${id}`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setPayments((previous) =>
        previous.map((payment) =>
          payment._id === id ? response.data.payment : payment
        )
      );
    } catch (error) {
      notify(
        error.response?.data?.message ||
        "Unable to update payment status."
      );
    }
  };

  const handleDeletePayment = async (id) => {
    if (!window.confirm("Are you sure you want to delete this payment?")) {
      return;
    }

    if (id === editingId) {
      setEditingId(null);
      setPaymentForm({ title: "", amount: "", dueDate: "" });
    }

    try {
      const token = localStorage.getItem("scoreupToken");

      await axios.delete(`${API}/payments/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setPayments((previous) =>
        previous.filter((payment) => payment._id !== id)
      );
    } catch (error) {
      notify(
        error.response?.data?.message ||
        "Unable to delete payment."
      );
    }
  };

  const pendingPayments = payments.filter(
    (payment) => payment.status === "Pending"
  );

  const paidPayments = payments.filter(
    (payment) => payment.status === "Paid"
  );

  const isOverdue = (payment) => {
    const now = new Date();
    const today = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0")
    ].join("-");

    return payment.status === "Pending" && String(payment.dueDate).slice(0, 10) < today;
  };

  const paidOnTime = (payment) => {
    const paid = new Date(payment.paidAt);
    const paidDay = [
      paid.getFullYear(),
      String(paid.getMonth() + 1).padStart(2, "0"),
      String(paid.getDate()).padStart(2, "0")
    ].join("-");

    return paidDay <= String(payment.dueDate).slice(0, 10);
  };

  // Payments marked paid before dates were recorded are left out
  const datedPayments = paidPayments.filter((payment) => payment.paidAt);
  const onTimeCount = datedPayments.filter(paidOnTime).length;
  // Unpaid overdue bills count against the rate too
  const countedBills = datedPayments.length + payments.filter(isOverdue).length;
  const onTimeRate = countedBills
    ? Math.round((onTimeCount / countedBills) * 100)
    : null;

  const chartData = [...scoreHistory]
    .sort(
      (a, b) =>
        new Date(a.recordedAt).getTime() -
        new Date(b.recordedAt).getTime()
    )
    .map((entry) => ({
      score: entry.score,
      date: new Date(entry.recordedAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "2-digit"
      })
    }));

  const latestScore = chartData.length
    ? chartData[chartData.length - 1].score
    : null;

  const previousScore = chartData.length > 1
    ? chartData[chartData.length - 2].score
    : null;

  const scoreDifference =
    latestScore !== null && previousScore !== null
      ? latestScore - previousScore
      : null;

  // Same rules as My Action Plan, so the two screens always agree
  const getNextActions = () => {
    const actions = buildPlan({ score, limit, outstanding, accounts, payments })
      .filter((item) => item.priority <= 3)
      .map((item) => ({
        id: item.title,
        title: item.title,
        description: item.steps[0],
        page: item.page || "plan",
        icon: item.priority === 1 ? AlertCircle : item.priority === 1.5 ? Clock : item.priority === 2 ? Wallet : Gauge
      }));

    return actions;
  };

  const nextActions = getNextActions();

  const setupSteps = [
    { title: "Add your credit score", hint: "Use Your Credit Details below.", done: score !== "" },
    { title: "Add a card or loan", hint: "Needed to check card usage.", page: "accounts", done: accounts.length > 0 || Number(limit) > 0 },
    { title: "Add a bill or EMI", hint: "So due dates can be prioritised.", page: "payments", done: payments.length > 0 }
  ];
  const setupDone = setupSteps.every((step) => step.done);

  const navItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: LayoutDashboard
    },
    {
      id: "plan",
      label: "My action plan",
      icon: Target
    },
    {
      id: "accounts",
      label: "Credit accounts",
      icon: CreditCard
    },
    {
      id: "insights",
      label: "Score insights",
      icon: TrendingUp
    },
    {
      id: "payments",
      label: "Payment tracker",
      icon: CalendarCheck
    }
  ];

  if (!user) {
    return (
      <div className="app-shell">
        <nav className="navbar">
          <div className="brand">
            <ShieldCheck size={25} />
            ScoreUp
          </div>
          <span className="nav-caption">
            Your credit journey starts here
          </span>
        </nav>

        <main className="auth-layout">
          <section className="hero-section">
            <span className="eyebrow">
              SMARTER CREDIT. STRONGER FUTURE.
            </span>

            <h1>
              Take control of your <span>credit health.</span>
            </h1>

            <p>
              Understand your credit habits, build better financial routines,
              and take practical steps towards a healthier credit profile.
            </p>

            <div className="feature-list">
              <div>
                <ShieldCheck size={19} />
                Understand your credit health
              </div>
              <div>
                <CreditCard size={19} />
                Monitor credit utilisation
              </div>
              <div>
                <TrendingUp size={19} />
                Build better financial habits
              </div>
            </div>
          </section>

          <section className="auth-card">
            <div className="auth-heading">
              <span className="card-eyebrow">
                WELCOME TO SCOREUP
              </span>

              <h2>
                {isLogin ? "Welcome back" : "Create your account"}
              </h2>

              <p>
                {isLogin
                  ? "Log in to continue your credit improvement journey."
                  : "Join ScoreUp and start building healthier credit habits."}
              </p>
            </div>

            <div className="auth-tabs">
              <button
                type="button"
                className={isLogin ? "active" : ""}
                onClick={() => {
                  setIsLogin(true);
                  setMessage("");
                }}
              >
                Login
              </button>

              <button
                type="button"
                className={!isLogin ? "active" : ""}
                onClick={() => {
                  setIsLogin(false);
                  setMessage("");
                }}
              >
                Register
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {!isLogin && (
                <label className="form-field">
                  Full name
                  <input
                    name="name"
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </label>
              )}

              <label className="form-field">
                Email address
                <input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className="form-field">
                Password
                <input
                  type="password"
                  name="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  minLength={8}
                  required
                />
              </label>

              {message && (
                <div className="form-message">{message}</div>
              )}

              <button
                className="submit-button"
                type="submit"
                disabled={loading}
              >
                {loading
                  ? "Please wait..."
                  : isLogin
                    ? "Login to ScoreUp"
                    : "Create account"}

                {!loading && <ArrowUpRight size={19} />}
              </button>
            </form>

            <p className="security-note">
              <ShieldCheck size={14} />
              Your account information is protected.
            </p>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="dashboard-shell">
      <aside
        className="sidebar"
      >
        <div className="brand">
          <ShieldCheck size={27} />
          ScoreUp
        </div>

        <div className="sidebar-label">MENU</div>

        <nav
          aria-label="Dashboard navigation"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;

            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? "page" : undefined}
                className={`side-link ${isActive ? "active" : ""}`}
                onClick={() => navigateTo(item.id)}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile-mini">
            <div className="avatar">
              {user.name?.charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{user.name}</strong>
              <span>ScoreUp Member</span>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        {notice && (
          <div className={`notice ${notice.ok ? "success" : ""}`} role="alert">
            <span>{notice.text}</span>
            <button type="button" onClick={() => setNotice(null)} aria-label="Close message">
              ×
            </button>
          </div>
        )}

        {loadError && (
          <div className="load-error" role="alert">
            <span>Some of your data couldn’t be loaded.</span>
            <button
              type="button"
              className="account-action"
              onClick={() => {
                setLoadError(false);
                setReload((count) => count + 1);
              }}
            >
              Retry
            </button>
          </div>
        )}

        {activePage !== "plan" && (
          <header className="dashboard-header">
            <div>
              <span className="header-caption">
                {activePage === "dashboard"
                  ? "OVERVIEW"
                  : activePage === "payments"
                    ? "PAYMENT MANAGEMENT"
                    : activePage === "accounts"
                      ? "CREDIT MANAGEMENT"
                      : "CREDIT ANALYSIS"}
              </span>

              <h1>
                {activePage === "dashboard"
                  ? "Credit Health Dashboard"
                  : activePage === "payments"
                    ? "Payment Tracker"
                    : activePage === "accounts"
                      ? "Credit Accounts"
                      : "Score Insights"}
              </h1>

              <p>
                {activePage === "payments"
                  ? "Manage your upcoming payments and payment history."
                  : activePage === "accounts"
                    ? "Review your credit limits, balances and available credit."
                    : activePage === "insights"
                      ? "Understand your credit profile and discover ways to improve it."
                      : "Track your credit health and build better financial habits."}
              </p>
            </div>

            <div className="header-user">
              <div className="avatar">
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <span>{user.name}</span>
            </div>
          </header>
        )}

        {activePage === "dashboard" && (
          <>
            <section className="welcome-banner">
              <div>
                <span>YOUR FINANCIAL JOURNEY</span>
                <h2>Welcome, {user.name}!</h2>
                <p>
                  Small financial habits today can build a stronger credit profile tomorrow.
                </p>
              </div>

              <div className="banner-icon">
                <ShieldCheck size={54} />
              </div>
            </section>

            {creditLoaded && !loadError && !setupDone && (
              <GettingStarted steps={setupSteps} onOpen={navigateTo} />
            )}

            {(setupDone || nextActions.length > 0) && (
            <section className="dashboard-panel next-actions">
              <div className="panel-heading">
                <div>
                  <h3>Your Next Actions</h3>
                  <p>Most urgent first, based on the details you entered.</p>
                </div>
                <div className="panel-icon">
                  <Target size={21} />
                </div>
              </div>

              {!creditLoaded ? (
                <div className="recommendation">
                  <p>Loading your actions...</p>
                </div>
              ) : nextActions.length === 0 ? (
                <div className="recommendation">
                  <div className="recommendation-icon">
                    <CircleCheck size={19} />
                  </div>
                  <div>
                    <strong>No urgent actions</strong>
                    <p>Nothing in your recorded details needs attention right now.</p>
                  </div>
                </div>
              ) : (
                nextActions.slice(0, 5).map((action) => {
                  const Icon = action.icon;

                  return (
                    <div
                      className={`recommendation action-card ${
                        action.icon === AlertCircle ? "urgent" : action.icon === Clock ? "soon" : ""
                      }`}
                      key={action.id}
                    >
                      <div className="recommendation-icon">
                        <Icon size={19} />
                      </div>
                      <div>
                        <strong>{action.title}</strong>
                        <p>{action.description}</p>
                        {action.page && (
                          <button
                            type="button"
                            onClick={() => navigateTo(action.page)}
                            className="action-button"
                          >
                            {action.page === "payments" ? "View payments" : action.page === "plan" ? "View plan" : "View account"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}

              {creditLoaded && nextActions.length > 5 && (
                <p className="score-history-note">
                  {nextActions.length - 5} more will appear as you complete these.
                </p>
              )}
            </section>
            )}

            <section className="metric-grid">
              <div className="metric-card">
                <div className="metric-top">
                  <span>Credit Score</span>
                  <Gauge size={21} />
                </div>
                <h2>{score || "—"}</h2>
                <p>
                  {score ? "User-entered score" : "Add your current score below"}
                </p>
              </div>

              <div className="metric-card">
                <div className="metric-top">
                  <span>Credit Utilisation</span>
                  <CreditCard size={21} />
                </div>
                <h2>
                  {utilisation === null
                    ? "—"
                    : `${utilisation.toFixed(1)}%`}
                </h2>
                <p>
                  {utilisation === null
                    ? "Add your credit account details"
                    : utilisation <= 30
                      ? "Within the commonly recommended range"
                      : "Consider reducing outstanding balances"}
                </p>
              </div>

              <div className="metric-card">
                <div className="metric-top">
                  <span>Payment History</span>
                  <CalendarCheck size={21} />
                </div>
                <h2>{paidPayments.length}</h2>
                <p>{pendingPayments.length} pending payments</p>
              </div>

              <div className="metric-card">
                <div className="metric-top">
                  <span>Credit Accounts</span>
                  <Wallet size={21} />
                </div>
                <h2>{accounts.length || (Number(limit) > 0 ? 1 : 0)}</h2>
                <p>
                  {accounts.length || Number(limit) > 0 ? "Credit profile recorded" : "No accounts added yet"}
                </p>
              </div>
            </section>

            <section className="dashboard-grid">
              <div className="dashboard-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Your Credit Details</h3>
                    <p>
                      Enter your information to calculate your utilisation.
                    </p>
                  </div>

                  <div className="panel-icon">
                    <Target size={21} />
                  </div>
                </div>

                <form
                  className="credit-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSaveCredit();
                  }}
                >
                  <label>
                    Current credit score
                    <input
                      type="number"
                      min="300"
                      max="900"
                      placeholder="Example: 750"
                      value={score}
                      onChange={(e) => setScore(e.target.value)}
                    />
                  </label>

                  <label>
                    Target score (optional)
                    <input
                      type="number"
                      min="300"
                      max="900"
                      placeholder="Example: 800"
                      value={target}
                      onChange={(e) => setTarget(e.target.value)}
                    />
                  </label>

                  {hasCards && (
                    <p className="locked-note">
                      Total limit and balance are calculated from your cards. Edit them in Credit accounts.
                    </p>
                  )}

                  <label>
                    Total credit limit (₹)
                    <input
                      type="number"
                      min="0"
                      placeholder="Example: 100000"
                      value={limit}
                      onChange={(e) => setLimit(e.target.value)}
                      disabled={hasCards}
                    />
                  </label>

                  <label>
                    Outstanding balance (₹)
                    <input
                      type="number"
                      min="0"
                      placeholder="Example: 25000"
                      value={outstanding}
                      onChange={(e) => setOutstanding(e.target.value)}
                      disabled={hasCards}
                    />
                  </label>

                  <div className="utilisation-result">
                    <div>
                      <span>Calculated utilisation</span>
                      <strong>
                        {utilisation === null
                          ? "Not available"
                          : `${utilisation.toFixed(1)}%`}
                      </strong>
                    </div>

                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.min(utilisation ?? 0, 100)}%`
                        }}
                      />
                    </div>

                    <small>
                      A lower utilisation is generally better. Aim to keep it below 30%.
                    </small>
                  </div>

                  <button
                    className="save-button"
                    type="submit"
                    disabled={saving || !creditLoaded || loadError}
                  >
                    <Plus size={18} />
                    {saving
                      ? "Saving..."
                      : !creditLoaded
                        ? "Loading..."
                        : "Update details"}
                  </button>
                </form>
              </div>

              <div className="dashboard-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Your Action Plan</h3>
                    <p>
                      Personalised steps for your credit health.
                    </p>
                  </div>

                  <div className="panel-icon">
                    <TrendingUp size={21} />
                  </div>
                </div>

                <p className="plan-intro">
                  See what to fix first, why it matters and the steps to take, based on your own details.
                </p>
                <button
                  type="button"
                  className="save-button"
                  onClick={() => navigateTo("plan")}
                >
                  View my action plan
                  <ArrowUpRight size={18} />
                </button>
              </div>
            </section>

            <div className="dashboard-disclaimer">
              <ShieldCheck size={17} />
              Your credit score and account details are user-entered. ScoreUp does not currently connect to a credit bureau.
            </div>
          </>
        )}

        {activePage === "accounts" && (
          <>
            <section className="metric-grid">
              <div className="metric-card">
                <div className="metric-top">
                  <span>Total Credit Limit</span>
                  <CreditCard size={21} />
                </div>
                <h2>₹{Number(limit || 0).toLocaleString("en-IN")}</h2>
                <p>Your recorded credit limit</p>
              </div>

              <div className="metric-card">
                <div className="metric-top">
                  <span>Outstanding Balance</span>
                  <Wallet size={21} />
                </div>
                <h2>₹{Number(outstanding || 0).toLocaleString("en-IN")}</h2>
                <p>Your recorded outstanding balance</p>
              </div>

              <div className="metric-card">
                <div className="metric-top">
                  <span>Available Credit</span>
                  <Gauge size={21} />
                </div>
                <h2>
                  ₹{Math.max(
                    Number(limit || 0) - Number(outstanding || 0),
                    0
                  ).toLocaleString("en-IN")}
                </h2>
                <p>Remaining available credit</p>
              </div>
            </section>

            <section className="dashboard-panel" style={{ marginTop: "24px" }}>
              <div className="panel-heading">
                <div>
                  <h3>Credit Account Overview</h3>
                  <p>
                    Review the credit information saved in your profile.
                  </p>
                </div>
                <div className="panel-icon">
                  <CreditCard size={21} />
                </div>
              </div>

              <div className="recommendation">
                <div className="recommendation-icon">
                  <Gauge size={19} />
                </div>
                <div>
                  <strong>Credit score</strong>
                  <p>
                    {score
                      ? `Your entered credit score is ${score}.`
                      : "You have not entered a credit score yet."}
                  </p>
                </div>
              </div>

              <div className="recommendation">
                <div className="recommendation-icon">
                  <Wallet size={19} />
                </div>
                <div>
                  <strong>Credit utilisation</strong>
                  <p>
                    {utilisation === null
                      ? "Enter your credit limit and outstanding balance on the dashboard."
                      : `Your current credit utilisation is ${utilisation.toFixed(1)}%.`}
                  </p>
                </div>
              </div>

              <div className="recommendation">
                <div className="recommendation-icon">
                  <CircleCheck size={19} />
                </div>
                <div>
                  <strong>Manage your credit profile</strong>
                  <p>
                    Update your credit details from the main dashboard to keep these figures current.
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="save-button"
                style={{ marginTop: "20px" }}
                onClick={() => navigateTo("dashboard")}
              >
                <ArrowUpRight size={18} />
                Update credit details
              </button>
            </section>
              <CardsAndLoans
                api={API}
                accounts={accounts}
                onChange={(credit) => {
                  setAccounts(credit.accounts);
                  setLimit(credit.totalLimit);
                  setOutstanding(credit.outstandingBalance);
                }}
              />
          </>
        )}

        {activePage === "insights" && (
          <>
            <section className="metric-grid">
              <div className="metric-card">
                <div className="metric-top">
                  <span>Your Credit Score</span>
                  <Gauge size={21} />
                </div>
                <h2>{score || "—"}</h2>
                <p>User-entered score</p>
              </div>

              <div className="metric-card">
                <div className="metric-top">
                  <span>Credit Utilisation</span>
                  <CreditCard size={21} />
                </div>
                <h2>
                  {utilisation === null
                    ? "—"
                    : `${utilisation.toFixed(1)}%`}
                </h2>
                <p>
                  {utilisation === null
                    ? "Enter your credit details"
                    : utilisation <= 30
                      ? "Within the commonly recommended range"
                      : "Consider reducing outstanding balances"}
                </p>
              </div>

              <div className="metric-card">
                <div className="metric-top">
                  <span>On-time Payments</span>
                  <CheckCircle2 size={21} />
                </div>
                <h2>{onTimeRate === null ? "—" : `${onTimeRate}%`}</h2>
                <p>
                  {onTimeRate === null
                    ? "Mark a payment as paid to start"
                    : `${onTimeCount} of ${countedBills} paid or overdue bills were on time`}
                </p>
              </div>

              <div className="metric-card">
                <div className="metric-top">
                  <span>Pending Payments</span>
                  <Clock size={21} />
                </div>
                <h2>{pendingPayments.length}</h2>
                <p>Payments awaiting completion</p>
              </div>
            </section>

            <section className="dashboard-panel" style={{ marginTop: "24px" }}>
              <div className="panel-heading">
                <div>
                  <h3>Credit Score Progress</h3>
                  <p>
                    Track the history of your recorded credit scores.
                  </p>
                </div>
                <div className="panel-icon">
                  <TrendingUp size={21} />
                </div>
              </div>

              {chartData.length > 0 ? (
                <>
                  <div className="score-progress-summary">
                    <div>
                      <span>Latest recorded score</span>
                      <strong>{latestScore}</strong>
                    </div>

                    <div>
                      <span>Change from previous entry</span>
                      <strong
                        style={{
                          color:
                            scoreDifference === null
                              ? "#26364b"
                              : scoreDifference >= 0
                                ? "#15803d"
                                : "#dc2626"
                        }}
                      >
                        {scoreDifference === null
                          ? "First entry"
                          : `${scoreDifference > 0 ? "+" : ""}${scoreDifference}`}
                      </strong>
                    </div>
                  </div>

                  <div style={{ width: "100%", height: "280px", marginTop: "20px" }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={chartData}
                        margin={{
                          top: 10,
                          right: 20,
                          left: 0,
                          bottom: 10
                        }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="date"
                          tick={{ fontSize: 12 }}
                          tickMargin={10}
                        />
                        <YAxis
                          domain={[300, 900]}
                          tick={{ fontSize: 12 }}
                          width={40}
                        />
                        <Tooltip
                          formatter={(value) => [
                            value,
                            "Credit score"
                          ]}
                        />
                        <Line
                          type="monotone"
                          dataKey="score"
                          stroke="#2861bd"
                          strokeWidth={3}
                          dot={{
                            r: 5,
                            fill: "#2861bd"
                          }}
                          activeDot={{ r: 7 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </>
              ) : (
                <div className="score-history-empty">
                  <TrendingUp size={38} />
                  <h3>No score history yet</h3>
                  <p>
                    Save your credit score from the Dashboard to start tracking your progress here.
                  </p>
                  <button
                    type="button"
                    className="save-button"
                    onClick={() => navigateTo("dashboard")}
                  >
                    Enter credit score
                    <ArrowUpRight size={18} />
                  </button>
                </div>
              )}

              {target !== "" && latestScore !== null && (
                <div className="utilisation-result">
                  <div>
                    <span>Target score: {target}</span>
                    <strong>
                      {latestScore >= Number(target)
                        ? "Target reached"
                        : `${Number(target) - latestScore} points to go`}
                    </strong>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${Math.max(0, Math.min(((latestScore - 300) / (Number(target) - 300 || 1)) * 100, 100))}%`
                      }}
                    />
                  </div>
                  <small>Progress from 300 towards your target, using your latest saved score.</small>
                </div>
              )}

              <p className="score-history-note">
                Score history is based on the values you enter and save. It is not a live credit bureau feed.
              </p>
            </section>

            <div style={{ marginTop: "24px" }}>
              <button
                type="button"
                className="save-button"
                onClick={() => navigateTo("plan")}
              >
                View my action plan
                <ArrowUpRight size={18} />
              </button>
            </div>

            <div className="dashboard-disclaimer">
              <ShieldCheck size={17} />
              These insights are educational guidance based on information you enter. They are not a credit score prediction or a guarantee of improvement.
            </div>
              <CreditChecklist userKey={user.email} />
          </>
        )}

        {activePage === "plan" && (
          <ActionPlan
            score={score}
            limit={limit}
            outstanding={outstanding}
            accounts={accounts}
            payments={payments}
          />
        )}

        {activePage === "payments" && (
          <>
            <section className="metric-grid">
              <div className="metric-card">
                <div className="metric-top">
                  <span>Total Payments</span>
                  <Wallet size={21} />
                </div>
                <h2>{payments.length}</h2>
                <p>Payments recorded</p>
              </div>

              <div className="metric-card">
                <div className="metric-top">
                  <span>Pending Payments</span>
                  <Clock size={21} />
                </div>
                <h2>{pendingPayments.length}</h2>
                <p>Awaiting payment</p>
              </div>

              <div className="metric-card">
                <div className="metric-top">
                  <span>Completed Payments</span>
                  <CheckCircle2 size={21} />
                </div>
                <h2>{paidPayments.length}</h2>
                <p>Marked as paid</p>
              </div>

              <div className="metric-card">
                <div className="metric-top">
                  <span>Pending Amount</span>
                  <CreditCard size={21} />
                </div>
                <h2>
                  ₹{pendingPayments
                    .reduce((total, payment) => total + payment.amount, 0)
                    .toLocaleString("en-IN")}
                </h2>
                <p>Total outstanding payments entered</p>
              </div>
            </section>

            <section className="dashboard-grid">
              <div className="dashboard-panel">
                <div className="panel-heading">
                  <div>
                    <h3>{editingId ? "Edit Payment" : "Add a Payment"}</h3>
                    <p>
                      Record a bill, loan EMI or credit card payment.
                    </p>
                  </div>

                  <div className="panel-icon">
                    <CalendarCheck size={21} />
                  </div>
                </div>

                <form className="credit-form" onSubmit={handleAddPayment}>
                  <label>
                    Payment name
                    <input
                      type="text"
                      placeholder="Example: Credit card bill"
                      value={paymentForm.title}
                      onChange={(e) =>
                        setPaymentForm({
                          ...paymentForm,
                          title: e.target.value
                        })
                      }
                      required
                    />
                  </label>

                  <label>
                    Amount (₹)
                    <input
                      type="number"
                      min="1"
                      placeholder="Example: 5000"
                      value={paymentForm.amount}
                      onChange={(e) =>
                        setPaymentForm({
                          ...paymentForm,
                          amount: e.target.value
                        })
                      }
                      required
                    />
                  </label>

                  <label>
                    Due date
                    <input
                      type="date"
                      value={paymentForm.dueDate}
                      onChange={(e) =>
                        setPaymentForm({
                          ...paymentForm,
                          dueDate: e.target.value
                        })
                      }
                      required
                    />
                  </label>

                  {hasCards && (
                    <label>
                      Is this a card bill? (optional)
                      <select
                        className="account-select"
                        value={paymentForm.cardId || ""}
                        onChange={(e) =>
                          setPaymentForm({ ...paymentForm, cardId: e.target.value })
                        }
                      >
                        <option value="">No</option>
                        {accounts
                          .filter((item) => item.type === "Credit card")
                          .map((item) => (
                            <option key={item._id} value={item._id}>{item.name}</option>
                          ))}
                      </select>
                    </label>
                  )}

                  <button className="save-button" type="submit" disabled={adding}>
                    <Plus size={18} />
                    {adding ? "Saving..." : editingId ? "Save changes" : "Add payment"}
                  </button>

                  {editingId && (
                    <button
                      type="button"
                      className="account-action"
                      onClick={() => {
                        setEditingId(null);
                        setPaymentForm({ title: "", amount: "", dueDate: "" });
                      }}
                    >
                      Cancel
                    </button>
                  )}
                </form>
              </div>

              <div className="dashboard-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Payment Tips</h3>
                    <p>
                      Build healthy payment habits.
                    </p>
                  </div>

                  <div className="panel-icon">
                    <ShieldCheck size={21} />
                  </div>
                </div>

                <div className="recommendation">
                  <div className="recommendation-icon">
                    <CircleCheck size={19} />
                  </div>
                  <div>
                    <strong>Pay before the due date</strong>
                    <p>
                      Avoid last-minute payments and possible delays.
                    </p>
                  </div>
                </div>

                <div className="recommendation">
                  <div className="recommendation-icon">
                    <CalendarCheck size={19} />
                  </div>
                  <div>
                    <strong>Track every bill</strong>
                    <p>
                      Keep your recurring obligations organised.
                    </p>
                  </div>
                </div>

                <div className="recommendation">
                  <div className="recommendation-icon">
                    <AlertCircle size={19} />
                  </div>
                  <div>
                    <strong>Verify payment completion</strong>
                    <p>
                      Mark a payment paid only after completing it.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="dashboard-panel" style={{ marginTop: "24px" }}>
              <div className="panel-heading">
                <div>
                  <h3>Your Payment Records</h3>
                  <p>
                    Review and manage your recorded payments.
                  </p>
                </div>

                <div className="panel-icon">
                  <CalendarCheck size={21} />
                </div>
              </div>

              {payments.length === 0 ? (
                <div
                  style={{
                    padding: "35px 10px",
                    textAlign: "center",
                    color: "#8792a2"
                  }}
                >
                  <CalendarCheck size={38} />
                  <h3 style={{ color: "#26364b" }}>
                    No payments added yet
                  </h3>
                  <p>
                    Add your first payment using the form above.
                  </p>
                </div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table
                    style={{
                      width: "100%",
                      borderCollapse: "collapse",
                      textAlign: "left",
                      minWidth: "550px"
                    }}
                  >
                    <thead>
                      <tr>
                        <th style={tableHeading}>Payment</th>
                        <th style={tableHeading}>Amount</th>
                        <th style={tableHeading}>Due Date</th>
                        <th style={tableHeading}>Status</th>
                        <th style={tableHeading}>Actions</th>
                      </tr>
                    </thead>

                    <tbody>
                      {[...payments]
                        .sort((a, b) =>
                          String(a.dueDate).localeCompare(String(b.dueDate))
                        )
                        .map((payment) => (
                          <tr key={payment._id} style={isOverdue(payment) ? { background: "rgba(220, 38, 38, 0.08)" } : undefined}>
                            <td style={tableCell}>
                              <strong>{payment.title}</strong>
                            </td>

                            <td style={tableCell}>
                              ₹{Number(payment.amount).toLocaleString("en-IN")}
                            </td>

                            <td style={tableCell}>
                              {new Date(
                                `${String(payment.dueDate).slice(0, 10)}T00:00:00`
                              ).toLocaleDateString("en-IN")}
                            </td>

                            <td style={tableCell}>
<div style={{ display: "flex", alignItems: "center", gap: "10px", whiteSpace: "nowrap" }}>
                              <span
                                style={{
                                  color: payment.status === "Paid"
                                    ? "#15803d"
                                    : "#b7791f",
                                  background: payment.status === "Paid"
                                    ? "#dcfce7"
                                    : "#fef3c7",
                                  padding: "6px 10px",
                                  borderRadius: "20px",
                                  fontSize: "12px",
                                  fontWeight: 600
                                }}
                              >
                                {payment.status}
                              </span>
                              {isOverdue(payment) && (
                              <small style={{ color: "#dc2626", fontWeight: 700 }}>
                                Overdue
                              </small>
                            )}
                            {payment.status === "Paid" && payment.paidAt && (
                                <small>
                                  {paidOnTime(payment) ? "On time" : "Late"}
                                </small>
                              )}
</div>
</td>

                            <td style={tableCell}>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "8px"
                                }}
                              >
                                {payment.status === "Pending" ? (
                                  <button
                                    type="button"
                                    onClick={() => handleSetStatus(payment._id, "Paid")}
                                    title="Mark as paid"
                                    style={actionButton}
                                  >
                                    <CheckCircle2 size={17} />
                                  </button>
) : (
<button
  type="button"
  onClick={() => handleSetStatus(payment._id, "Pending")}
  title="Undo: mark as pending"
  aria-label="Undo: mark as pending"
  style={actionButton}
>
  <Undo2 size={17} />
</button>
)}

                                <button
                              type="button"
                              className="account-action"
                              style={{ height: "36px", padding: "0 14px" }}
                              onClick={() => {
                                setEditingId(payment._id);
                                setPaymentForm({
                                  title: payment.title,
                                  amount: String(payment.amount),
                                  dueDate: String(payment.dueDate).slice(0, 10),
                                  cardId: payment.cardId || ""
                                });
                                window.scrollTo({ top: 0, behavior: "smooth" });
                              }}
                            >
                              Edit
                            </button>

                            <button
                                  type="button"
                                  onClick={() => handleDeletePayment(payment._id)}
                                  title="Delete payment"
                                  style={{
                                    ...actionButton,
                                    color: "#dc2626"
                                  }}
                                >
                                  <Trash2 size={17} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <div className="dashboard-disclaimer">
              <ShieldCheck size={17} />
              Payment records are stored in your ScoreUp account. They are not verified with your bank or lender.
            </div>
          </>
        )}
      </main>
    </div>
  );
}

const tableHeading = {
  padding: "14px 12px",
  borderBottom: "1px solid #e8edf3",
  color: "#65758a",
  fontSize: "13px"
};

const tableCell = {
  padding: "16px 12px",
  borderBottom: "1px solid #edf0f4",
  color: "#35445a",
  fontSize: "14px"
};

const actionButton = {
  border: "1px solid #e3e9f0",
  borderRadius: "8px",
  background: "#fff",
  color: "#2563b9",
  padding: "7px",
  display: "inline-flex",
  cursor: "pointer"
};

export default App;