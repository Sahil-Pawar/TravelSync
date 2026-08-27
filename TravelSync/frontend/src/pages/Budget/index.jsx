import { useState, useEffect, useCallback, useMemo } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useTranslation } from "react-i18next";
import expenseApi from "../../api/expenseApi";
import { getTrips, getTripMembers } from "../../api/tripApi";
import { useNotifications } from "../../context/NotificationContext";
import toast from "react-hot-toast";
import {
  FaWallet,
  FaPlus,
  FaReceipt,
  FaPlane,
  FaHotel,
  FaUtensils,
  FaShoppingBag,
  FaTicketAlt,
  FaTrash,
  FaSpinner,
  FaCar,
  FaUsers,
  FaCheckCircle,
  FaExchangeAlt,
  FaInfoCircle,
  FaClock,
  FaCheck,
  FaTimes,
  FaQrcode,
  FaSuitcase,
  FaUserFriends,
  FaSearch,
  FaFilter,
  FaFileCsv,
} from "react-icons/fa";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from "recharts";

const categoryIcons = {
  Flights: <FaPlane />,
  Transport: <FaCar />,
  Stay: <FaHotel />,
  Food: <FaUtensils />,
  Activities: <FaTicketAlt />,
  Shopping: <FaShoppingBag />,
  Other: <FaReceipt />,
};

const categoryColors = {
  Flights: "#2563eb",
  Transport: "#0284c7",
  Stay: "#06b6d4",
  Food: "#10b981",
  Activities: "#f59e0b",
  Shopping: "#ec4899",
  Other: "#8b5cf6",
};

function BudgetPage() {
  const { t } = useTranslation();
  const { addNotification } = useNotifications();
  const currentUserName =
    localStorage.getItem("userName") ||
    localStorage.getItem("userEmail")?.split("@")[0] ||
    "You";

  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState("");
  const [realMembers, setRealMembers] = useState([]);
  const [activeViewingUser, setActiveViewingUser] = useState(currentUserName);

  const [totalBudget, setTotalBudget] = useState(45000);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  // Settlement verification statuses
  const [settlementStatuses, setSettlementStatuses] = useState({});

  const [formData, setFormData] = useState({
    title: "",
    category: "Transport",
    amount: "",
    date: new Date().toISOString().split("T")[0],
    paidBy: currentUserName,
  });

  const [isSettleModalOpen, setIsSettleModalOpen] = useState(false);
  const [activeSettlement, setActiveSettlement] = useState(null);
  const [paymentRefId, setPaymentRefId] = useState("");

  // 1. Load trips from backend API
  useEffect(() => {
    getTrips()
      .then((res) => {
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          setTrips(res.data);
          setSelectedTripId(String(res.data[0].id));
          if (res.data[0].budget) setTotalBudget(Number(res.data[0].budget));
        } else {
          setTrips([]);
          setExpenses([]);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.warn("Could not load trips from backend:", err);
        setLoading(false);
      });
  }, []);

  // 2. Load members & expenses when selected trip changes
  useEffect(() => {
    if (!selectedTripId) {
      setExpenses([]);
      setLoading(false);
      return;
    }

    const currentTrip = trips.find((t) => String(t.id) === String(selectedTripId));
    if (currentTrip && currentTrip.budget) {
      setTotalBudget(Number(currentTrip.budget));
    }

    // Fetch Real Members
    getTripMembers(selectedTripId)
      .then((res) => {
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          const membersList = Array.from(
            new Set(res.data.map((m) => m.fullName || m.email?.split("@")[0] || "Member").filter(Boolean))
          );
          setRealMembers(membersList);
          setActiveViewingUser(membersList[0] || currentUserName);
        } else {
          const defaultList = [currentUserName];
          if (currentTrip?.organizerName && !defaultList.includes(currentTrip.organizerName)) {
            defaultList.push(currentTrip.organizerName);
          }
          setRealMembers(Array.from(new Set(defaultList)));
          setActiveViewingUser(currentUserName);
        }
      })
      .catch((err) => {
        console.warn("Could not fetch real trip members:", err);
        setRealMembers([currentUserName]);
      });

    fetchExpenses(selectedTripId);
  }, [selectedTripId, trips, currentUserName]);

  // Load settlement verification statuses
  useEffect(() => {
    const saved = localStorage.getItem(`travelsync_settlements_${selectedTripId || "global"}`);
    if (saved) {
      try {
        setSettlementStatuses(JSON.parse(saved));
      } catch (e) {}
    } else {
      setSettlementStatuses({});
    }
  }, [selectedTripId]);

  const activeMembersList = realMembers.length > 0 ? realMembers : [currentUserName];

  // Splitwise Debts Calculation Algorithm
  const calculateDebts = () => {
    if (expenses.length === 0 || activeMembersList.length === 0) return [];

    let balances = {};
    activeMembersList.forEach((m) => (balances[m] = 0));

    expenses.forEach((expense) => {
      let payer = expense.paidBy || currentUserName;
      const matchedPayer = activeMembersList.find((m) => m.toLowerCase() === payer.toLowerCase());
      payer = matchedPayer || activeMembersList[0];

      if (balances[payer] === undefined) balances[payer] = 0;
      balances[payer] += Number(expense.amount);

      const splitAmount = Number(expense.amount) / activeMembersList.length;
      activeMembersList.forEach((m) => {
        balances[m] -= splitAmount;
      });
    });

    let debtors = [];
    let creditors = [];
    for (let person in balances) {
      if (balances[person] < -0.01) debtors.push({ person, amount: Math.abs(balances[person]) });
      else if (balances[person] > 0.01) creditors.push({ person, amount: balances[person] });
    }

    let settlements = [];
    let i = 0,
      j = 0;
    while (i < debtors.length && j < creditors.length) {
      let debtor = debtors[i];
      let creditor = creditors[j];
      let amount = Math.min(debtor.amount, creditor.amount);

      settlements.push({
        from: debtor.person,
        to: creditor.person,
        amount: Math.round(amount),
      });

      debtor.amount -= amount;
      creditor.amount -= amount;

      if (debtor.amount < 0.01) i++;
      if (creditor.amount < 0.01) j++;
    }

    return settlements;
  };

  const debts = calculateDebts();

  // Fetch expenses without any fake fallbacks
  const fetchExpenses = useCallback(async (tripId) => {
    if (!tripId) {
      setExpenses([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await expenseApi.getExpensesByTrip(tripId);
      if (res.data && Array.isArray(res.data)) {
        setExpenses(res.data);
        localStorage.setItem(`travelsync_expenses_${tripId}`, JSON.stringify(res.data));
      } else {
        const saved = localStorage.getItem(`travelsync_expenses_${tripId}`);
        setExpenses(saved ? JSON.parse(saved) : []);
      }
    } catch (err) {
      const saved = localStorage.getItem(`travelsync_expenses_${tripId}`);
      setExpenses(saved ? JSON.parse(saved) : []);
    } finally {
      setLoading(false);
    }
  }, []);

  const notifyExpenseChange = () => {
    try {
      const channel = new BroadcastChannel("travelsync_expenses_channel");
      channel.postMessage({ type: "EXPENSE_SYNC", tripId: selectedTripId });
      channel.close();
    } catch (e) {}
  };

  const updateSettlementStatuses = (newStatuses) => {
    setSettlementStatuses(newStatuses);
    localStorage.setItem(`travelsync_settlements_${selectedTripId || "global"}`, JSON.stringify(newStatuses));
    try {
      const channel = new BroadcastChannel("travelsync_expenses_channel");
      channel.postMessage({ type: "SETTLEMENT_STATUS_SYNC", statuses: newStatuses, tripId: selectedTripId });
      channel.close();
    } catch (e) {}
  };

  const totalSpent = expenses.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
  const remaining = Math.max(0, totalBudget - totalSpent);
  const progress = totalBudget > 0 ? Math.min(100, (totalSpent / totalBudget) * 100) : 0;

  // Filtered Expenses
  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      const matchesSearch =
        !searchQuery ||
        e.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.category?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCat = categoryFilter === "ALL" || e.category === categoryFilter;
      return matchesSearch && matchesCat;
    });
  }, [expenses, searchQuery, categoryFilter]);

  // Category aggregations for charts
  const categorySummary = Object.keys(categoryColors)
    .map((cat) => {
      const sum = expenses
        .filter((e) => e.category === cat)
        .reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
      return { name: cat, value: sum, color: categoryColors[cat] };
    })
    .filter((c) => c.value > 0);

  // Add Expense Submit
  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.amount) return;
    setSubmitting(true);

    const payer = formData.paidBy || currentUserName;
    const membersCount = activeMembersList.length || 1;
    const splitPerPerson = Math.round(Number(formData.amount) / membersCount);

    const newExpense = {
      id: Date.now(),
      tripId: selectedTripId ? Number(selectedTripId) : null,
      title: formData.title,
      category: formData.category,
      amount: Number(formData.amount),
      date: formData.date,
      paidBy: payer,
    };

    try {
      await expenseApi.addExpense({
        tripId: selectedTripId ? Number(selectedTripId) : null,
        title: formData.title,
        category: formData.category,
        amount: Number(formData.amount),
        date: formData.date,
        paidBy: payer,
      });
      await fetchExpenses(selectedTripId);
    } catch (err) {
      setExpenses((prev) => {
        const updated = [newExpense, ...prev];
        localStorage.setItem(`travelsync_expenses_${selectedTripId}`, JSON.stringify(updated));
        return updated;
      });
    } finally {
      notifyExpenseChange();

      addNotification({
        title: "New Trip Expense Logged",
        message: `🚗 "${formData.title}" (₹${Number(formData.amount).toLocaleString()}) paid by ${payer}. Fair share: ₹${splitPerPerson.toLocaleString()} each.`,
        icon: "💳",
      });

      setFormData({
        title: "",
        category: "Transport",
        amount: "",
        date: new Date().toISOString().split("T")[0],
        paidBy: currentUserName,
      });
      setIsAddModalOpen(false);
      setSubmitting(false);
      toast.success(`Expense of ₹${Number(newExpense.amount).toLocaleString()} logged! 🔔`);
    }
  };

  // Delete Single Expense
  const handleDeleteExpense = async (id) => {
    try {
      await expenseApi.deleteExpense(id);
    } catch (err) {}
    setExpenses((prev) => {
      const updated = prev.filter((e) => e.id !== id);
      localStorage.setItem(`travelsync_expenses_${selectedTripId}`, JSON.stringify(updated));
      return updated;
    });
    notifyExpenseChange();
    toast.success("Expense removed");
  };

  // Clear All Expenses
  const handleClearAllExpenses = async () => {
    try {
      await Promise.allSettled(expenses.map((e) => expenseApi.deleteExpense(e.id)));
    } catch (err) {}
    localStorage.removeItem(`travelsync_expenses_${selectedTripId || "global"}`);
    localStorage.setItem(`travelsync_expenses_${selectedTripId || "global"}`, JSON.stringify([]));
    localStorage.removeItem(`travelsync_settlements_${selectedTripId || "global"}`);
    setExpenses([]);
    setSettlementStatuses({});
    notifyExpenseChange();
    toast.success("All expenses cleared! Spent money reset to ₹0.");
  };

  const checkIsYou = (name) => {
    if (!name) return false;
    const n = name.trim().toLowerCase();
    const cur = (activeViewingUser || currentUserName).trim().toLowerCase();
    return n === "you" || n === cur || cur.includes(n) || n.includes(cur);
  };

  // Settle up submit
  const handleSettlePayment = () => {
    if (!activeSettlement) return;
    const key = `${activeSettlement.from}->${activeSettlement.to}`;
    const newStatuses = {
      ...settlementStatuses,
      [key]: {
        status: "VERIFIED",
        refId: paymentRefId.trim() || `UPI-${Math.floor(100000 + Math.random() * 900000)}`,
        timestamp: Date.now(),
      },
    };
    updateSettlementStatuses(newStatuses);

    addNotification({
      title: "Debt Settled",
      message: `🎉 ${activeSettlement.from} settled ₹${activeSettlement.amount.toLocaleString()} with ${activeSettlement.to}!`,
      icon: "✅",
    });

    setIsSettleModalOpen(false);
    setPaymentRefId("");
    toast.success(`Payment of ₹${activeSettlement.amount.toLocaleString()} settled! ✅`);
  };

  // Export CSV
  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += `TRAVELSYNC FAMILY EXPENSE LEDGER\n`;
    csvContent += `Trip: ${trips.find((t) => String(t.id) === String(selectedTripId))?.destination || "Active Trip"}\n`;
    csvContent += `Total Budget: Rs.${totalBudget}\n`;
    csvContent += `Total Spent: Rs.${totalSpent}\n`;
    csvContent += `Remaining Buffer: Rs.${remaining}\n\n`;

    csvContent += `--- EXPENSE TRANSACTIONS ---\n`;
    csvContent += `Date,Title,Category,Amount,Paid By\n`;
    expenses.forEach((e) => {
      csvContent += `"${e.date}","${e.title}","${e.category}",${e.amount},"${e.paidBy || currentUserName}"\n`;
    });

    csvContent += `\n--- WHO OWES WHOM ---\n`;
    csvContent += `From,To,Amount\n`;
    debts.forEach((d) => {
      csvContent += `"${d.from}","${d.to}",${d.amount}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `TravelSync_Expenses_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Expense ledger exported to CSV! 📊");
  };

  const selectedTrip = trips.find((t) => String(t.id) === String(selectedTripId)) || trips[0];

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-7xl mx-auto pb-16">
        {/* =================================================================== */}
        {/* HEADER & TRIP SELECTOR */}
        {/* =================================================================== */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-blue-600 bg-blue-50 px-3.5 py-1 rounded-full border border-blue-100">
              {t('common.app_tagline', 'Family & Group Expenses')}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight mt-2">
              {t('budget.title', 'Budget & Splitwise')}
            </h1>
            <p className="text-gray-500 text-xs sm:text-sm mt-1">
              {t('budget.subtitle', 'Real-time expense tracking, fair group splits, and 1-click UPI settle-up.')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Trip Selector Dropdown */}
            {trips.length > 0 && (
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5 shadow-sm">
                <FaSuitcase className="text-blue-500 text-sm" />
                <select
                  value={selectedTripId}
                  onChange={(e) => setSelectedTripId(e.target.value)}
                  aria-label="Select Trip"
                  className="bg-transparent text-xs sm:text-sm font-bold text-slate-700 outline-none cursor-pointer pr-2"
                >
                  {trips.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.destination || t.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-900 text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-sm transition"
              title="Export CSV"
            >
              <FaFileCsv className="text-emerald-400" /> {t('common.download', 'Export CSV')}
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-md shadow-blue-500/20 transition transform hover:-translate-y-0.5"
            >
              <FaPlus /> {t('budget.add_expense_btn', 'Add Expense')}
            </button>
          </div>
        </div>

        {/* =================================================================== */}
        {/* FINANCIAL METRICS ROW */}
        {/* =================================================================== */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Total Budget Card */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl shadow-inner">
              <FaWallet />
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                {t('budget.total_budget_card', 'Total Allocated Budget')}
              </p>
              <h2 className="text-2xl font-black text-slate-800 mt-1">₹{totalBudget.toLocaleString()}</h2>
              <span className="text-xs text-blue-600 font-semibold">{t('common.total', 'Allocated limit')}</span>
            </div>
          </div>

          {/* Amount Spent Card */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center text-2xl shadow-inner">
              <FaReceipt />
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">{t('budget.total_spent_card', 'Total Spent')}</p>
              <h2 className="text-2xl font-black text-rose-600 mt-1">₹{totalSpent.toLocaleString()}</h2>
              <span className="text-xs text-rose-500 font-semibold">{progress.toFixed(1)}% {t('dashboard.total_budget', 'of budget')}</span>
            </div>
          </div>

          {/* Remaining Balance Card */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-2xl shadow-inner">
              <FaPlane />
            </div>
            <div>
              <p className="text-xs font-bold uppercase text-slate-400 tracking-wider">{t('budget.remaining_budget_card', 'Remaining Buffer')}</p>
              <h2 className="text-2xl font-black text-emerald-600 mt-1">₹{remaining.toLocaleString()}</h2>
              <span className="text-xs text-emerald-600 font-semibold">Safe spending balance</span>
            </div>
          </div>
        </div>

        {/* =================================================================== */}
        {/* WHO OWES WHOM & GROUP EXPENSE SETTLEMENT */}
        {/* =================================================================== */}
        {expenses.length > 0 && (
          <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest bg-blue-500/30 text-blue-300 border border-blue-400/30 px-3 py-1 rounded-full">
                  Splitwise for {selectedTrip?.destination || "Active Trip"}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-white mt-2 flex items-center gap-2">
                  <FaExchangeAlt className="text-blue-400 text-base" /> Who Owes Whom (Group Split)
                </h2>
              </div>
              <div className="text-right">
                <span className="text-xs text-slate-300">
                  Fair Share ({activeMembersList.length} Members):
                </span>
                <p className="text-lg font-black text-emerald-400">
                  ₹{Math.round(totalSpent / (activeMembersList.length || 1)).toLocaleString()} / member
                </p>
              </div>
            </div>

            {/* Perspective Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white/10 p-3 rounded-2xl border border-white/10 backdrop-blur-sm">
              <div className="flex items-center gap-2">
                <FaUserFriends className="text-blue-300" />
                <span className="text-xs font-bold text-blue-200">Trip Members:</span>
                <span className="text-[11px] text-slate-300 hidden sm:inline">
                  Click a member to simulate their exact screen &amp; UPI actions
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activeMembersList.map((m, idx) => (
                  <button
                    key={`${m}-${idx}`}
                    onClick={() => {
                      setActiveViewingUser(m);
                      toast(`Switched perspective to ${m}`, { icon: "👤" });
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                      activeViewingUser === m
                        ? "bg-white text-slate-900 shadow-md font-black ring-2 ring-blue-400"
                        : "bg-white/10 text-white hover:bg-white/20"
                    }`}
                  >
                    <span>👤</span>
                    <span>{m}</span>
                  </button>
                ))}
              </div>
            </div>

            {debts.length === 0 ? (
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10 text-center">
                <p className="text-emerald-400 font-bold text-base">🎉 All settled up! No one owes anything.</p>
                <p className="text-slate-400 text-xs mt-1">Every member's expense share is balanced.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {debts.map((debt, index) => {
                  const isYouOwing = checkIsYou(debt.from);
                  const isOwedToYou = checkIsYou(debt.to);
                  const key = `${debt.from}->${debt.to}`;
                  const settlementState = settlementStatuses[key];
                  const isVerified = settlementState?.status === "VERIFIED";

                  return (
                    <div
                      key={index}
                      className={`p-5 rounded-2xl border transition shadow-sm flex flex-col justify-between space-y-4 ${
                        isVerified
                          ? "bg-emerald-900/30 border-emerald-500/40"
                          : isYouOwing
                          ? "bg-rose-500/10 border-rose-500/40 hover:border-rose-400/60"
                          : isOwedToYou
                          ? "bg-emerald-500/10 border-emerald-500/40 hover:border-emerald-400/60"
                          : "bg-white/5 border-white/10"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          {isVerified ? (
                            <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1 w-max">
                              <FaCheckCircle /> Settled &amp; Verified
                            </span>
                          ) : isYouOwing ? (
                            <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                              ⚠️ You Need to Pay
                            </span>
                          ) : isOwedToYou ? (
                            <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                              💰 You Will Receive
                            </span>
                          ) : (
                            <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-slate-500/20 text-slate-300 border border-slate-500/30">
                              👥 Member Split
                            </span>
                          )}

                          <p className="text-sm text-slate-200 font-medium mt-2">
                            {isYouOwing ? (
                              <>
                                You owe <strong className="text-white font-bold">{debt.to}</strong>
                              </>
                            ) : isOwedToYou ? (
                              <>
                                <strong className="text-white font-bold">{debt.from}</strong> owes you
                              </>
                            ) : (
                              <>
                                <strong className="text-white font-bold">{debt.from}</strong> owes{" "}
                                <strong className="text-white font-bold">{debt.to}</strong>
                              </>
                            )}
                          </p>
                        </div>

                        <p
                          className={`text-2xl font-black ${
                            isVerified
                              ? "text-emerald-400 line-through opacity-70"
                              : isYouOwing
                              ? "text-rose-400"
                              : isOwedToYou
                              ? "text-emerald-400"
                              : "text-slate-200"
                          }`}
                        >
                          ₹{debt.amount.toLocaleString()}
                        </p>
                      </div>

                      {/* Action Bar */}
                      <div className="pt-2 border-t border-white/10 flex justify-between items-center gap-2">
                        <span className="text-[11px] text-slate-400">
                          {isVerified
                            ? "Payment confirmed"
                            : isYouOwing
                            ? `Scan ${debt.to}'s UPI QR`
                            : `Awaiting UPI from ${debt.from}`}
                        </span>

                        <button
                          onClick={() => {
                            setActiveSettlement(debt);
                            setIsSettleModalOpen(true);
                          }}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm ${
                            isYouOwing
                              ? "bg-rose-600 hover:bg-rose-700 text-white"
                              : isOwedToYou
                              ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                              : "bg-white/10 hover:bg-white/20 text-white"
                          }`}
                        >
                          <FaQrcode /> Settle Up
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* =================================================================== */}
        {/* EXPENSE TRANSACTIONS LIST */}
        {/* =================================================================== */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                {selectedTrip?.destination ? `${selectedTrip.destination} Expenses` : "Trip Expenses"}
              </h2>
              <p className="text-xs text-gray-500 mt-1">Logged transaction list for this journey</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:flex-none">
                <FaSearch className="absolute left-3.5 top-3 text-gray-400 text-xs" />
                <input
                  type="text"
                  placeholder="Search expenses..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-3 py-2 border rounded-xl text-xs font-semibold focus:ring-2 focus:ring-blue-500 outline-none w-full md:w-44"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="border rounded-xl px-3 py-2 text-xs font-bold text-slate-700 bg-white outline-none cursor-pointer"
              >
                <option value="ALL">All Categories</option>
                {Object.keys(categoryColors).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              {expenses.length > 0 && (
                <button
                  onClick={handleClearAllExpenses}
                  className="text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-2 rounded-xl transition"
                >
                  Clear All
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-16 text-blue-500">
              <FaSpinner className="animate-spin text-3xl" />
            </div>
          ) : filteredExpenses.length === 0 ? (
            <div className="text-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              <FaReceipt className="text-5xl text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-bold text-sm">No expenses logged for this trip yet.</p>
              <p className="text-gray-400 text-xs mt-1">
                Click "Add Expense" above to record your first transaction.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredExpenses.map((expense, index) => (
                <div
                  key={`${expense.id}-${index}`}
                  className="py-4 flex items-center justify-between gap-4 hover:bg-slate-50/70 px-3 rounded-2xl transition"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-white text-lg shadow-sm shrink-0"
                      style={{ backgroundColor: categoryColors[expense.category] || "#3b82f6" }}
                    >
                      {categoryIcons[expense.category] || <FaReceipt />}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-base">{expense.title}</h4>
                      <div className="flex items-center gap-3 text-xs text-gray-400 mt-1">
                        <span className="font-semibold text-slate-600">{expense.category}</span>
                        <span>•</span>
                        <span>{expense.date}</span>
                        <span>•</span>
                        <span className="text-blue-600 font-semibold">
                          Paid by: {expense.paidBy || currentUserName}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-lg font-black text-slate-800">
                      ₹{Number(expense.amount).toLocaleString()}
                    </span>
                    <button
                      onClick={() => handleDeleteExpense(expense.id)}
                      className="p-2 text-gray-300 hover:text-red-500 rounded-xl hover:bg-red-50 transition"
                      title="Delete Expense"
                    >
                      <FaTrash className="text-sm" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* =================================================================== */}
        {/* VISUAL ANALYTICS */}
        {/* =================================================================== */}
        {expenses.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-800 text-lg">Expense Distribution</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categorySummary}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    >
                      {categorySummary.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-800 text-lg">Category Breakdown (₹)</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categorySummary}>
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip formatter={(value) => `₹${value.toLocaleString()}`} />
                    <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]}>
                      {categorySummary.map((entry, index) => (
                        <Cell key={`bar-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* ADD EXPENSE MODAL */}
        {/* =================================================================== */}
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 border border-slate-100">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
                <h3 className="text-xl font-bold">Add Group Expense</h3>
                <p className="text-blue-100 text-xs mt-1">
                  Split equally among members of {selectedTrip?.destination || "active trip"}.
                </p>
              </div>

              <form onSubmit={handleAddExpense} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Expense Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Car Rental / Resort Booking"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full border rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                      Category
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full border rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white font-semibold"
                    >
                      {Object.keys(categoryColors).map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                      Amount (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      placeholder="e.g. 6000"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      className="w-full border rounded-xl p-3 text-sm font-black text-slate-800 focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full border rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                      Paid By
                    </label>
                    <select
                      value={formData.paidBy}
                      onChange={(e) => setFormData({ ...formData, paidBy: e.target.value })}
                      className="w-full border rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none bg-white font-bold"
                    >
                      {activeMembersList.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {Number(formData.amount) > 0 && (
                  <div className="p-3.5 bg-blue-50/70 border border-blue-100 rounded-2xl text-xs space-y-1">
                    <p className="font-bold text-blue-900 flex items-center gap-1.5">
                      <FaUsers className="text-blue-600" /> Fair Split Breakdown:
                    </p>
                    <p className="text-blue-700">
                      Total <strong>₹{Number(formData.amount).toLocaleString()}</strong> split equally among {activeMembersList.length} members ={" "}
                      <strong className="text-emerald-700 font-bold">
                        ₹{Math.round(Number(formData.amount) / (activeMembersList.length || 1)).toLocaleString()}
                      </strong>{" "}
                      per person.
                    </p>
                  </div>
                )}

                <div className="pt-4 flex justify-end gap-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl border text-gray-600 font-semibold text-sm hover:bg-slate-50"
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-sm hover:bg-blue-700 shadow-md shadow-blue-500/20 flex items-center gap-2 disabled:opacity-70"
                    disabled={submitting}
                  >
                    {submitting && <FaSpinner className="animate-spin" />}
                    {submitting ? "Saving..." : "Add & Split Expense"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* SETTLEMENT MODAL (UPI QR CODE) */}
        {/* =================================================================== */}
        {isSettleModalOpen && activeSettlement && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in">
            <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl border border-slate-100">
              <div
                className={`p-6 text-center ${
                  checkIsYou(activeSettlement.from)
                    ? "bg-gradient-to-r from-rose-600 to-indigo-600"
                    : checkIsYou(activeSettlement.to)
                    ? "bg-gradient-to-r from-emerald-600 to-teal-600"
                    : "bg-gradient-to-r from-blue-600 to-indigo-600"
                }`}
              >
                <h2 className="text-xl font-bold text-white">
                  {checkIsYou(activeSettlement.from)
                    ? "💸 Pay Your Share"
                    : checkIsYou(activeSettlement.to)
                    ? `📲 Receive ₹${activeSettlement.amount.toLocaleString()}`
                    : "Settle Up"}
                </h2>
                <p className="text-white/80 text-xs mt-1">
                  Scan via Google Pay / PhonePe / Paytm
                </p>
              </div>

              <div className="p-6 text-center space-y-4">
                <div className="flex justify-between items-center text-sm px-4 bg-slate-50 py-3 rounded-xl border border-slate-100">
                  <div className="text-left">
                    <span className="text-xs text-slate-400 block">From</span>
                    <strong className="text-slate-800">{activeSettlement.from}</strong>
                  </div>
                  <FaExchangeAlt className="text-blue-500" />
                  <div className="text-right">
                    <span className="text-xs text-slate-400 block">To</span>
                    <strong className="text-slate-800">{activeSettlement.to}</strong>
                  </div>
                </div>

                <div className="py-1">
                  <span className="text-xs font-semibold text-slate-400 block mb-1">Settlement Amount</span>
                  <span className="text-4xl font-black text-emerald-600">
                    ₹{activeSettlement.amount.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-center border-2 border-dashed border-blue-200 p-3 rounded-3xl mx-auto w-44 h-44 bg-white shadow-inner">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(
                      `upi://pay?pa=${activeSettlement.to.toLowerCase().replace(/[^a-z0-9]/g, "")}@upi&pn=${encodeURIComponent(
                        activeSettlement.to
                      )}&am=${activeSettlement.amount}&cu=INR`
                    )}`}
                    alt="UPI QR Code"
                    className="w-full h-full object-contain"
                  />
                </div>
                <p className="text-xs text-slate-400">
                  UPI ID: {activeSettlement.to.toLowerCase().replace(/[^a-z0-9]/g, "")}@upi
                </p>

                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsSettleModalOpen(false)}
                    className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 text-xs transition"
                  >
                    Close
                  </button>

                  <button
                    type="button"
                    onClick={handleSettlePayment}
                    className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-md transition flex items-center justify-center gap-1.5"
                  >
                    <FaCheckCircle /> Mark Settled
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default BudgetPage;
