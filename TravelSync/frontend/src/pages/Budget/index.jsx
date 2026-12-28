import { useState, useEffect, useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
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
  FaLock,
  FaWhatsapp,
  FaCopy,
  FaArrowRight,
  FaUserCheck,
  FaMagic,
  FaRobot,
  FaCompass,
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
  Flights: "#176B87",
  Transport: "#2B8CA8",
  Stay: "#64B5D0",
  Food: "#16A34A",
  Activities: "#FF8A65",
  Shopping: "#E0643E",
  Other: "#5B7083",
};

function BudgetPage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const targetTripId = searchParams.get("tripId");
  const { addNotification } = useNotifications();
  const currentUserEmail = (localStorage.getItem("userEmail") || "").toLowerCase().trim();
  const currentUserName =
    localStorage.getItem("userName") ||
    localStorage.getItem("userEmail")?.split("@")[0] ||
    "You";
  const currentUserRole = (localStorage.getItem("userRole") || "").toUpperCase();

  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState("");
  const [realMembers, setRealMembers] = useState([]);
  const [memberEmailMap, setMemberEmailMap] = useState({});
  const [activeViewingUser, setActiveViewingUser] = useState(currentUserName);

  const currentTrip = useMemo(() => {
    return trips.find((t) => String(t.id) === String(selectedTripId)) || trips[0];
  }, [trips, selectedTripId]);

  const isTripOrganizer = useMemo(() => {
    if (!currentTrip) return false;
    if (currentTrip.isOrganizer === true) return true;
    if (currentUserRole === "ORGANIZER" || currentUserRole === "ADMIN") return true;
    if (currentTrip.organizer?.email && currentUserEmail && currentTrip.organizer.email.toLowerCase() === currentUserEmail) return true;
    if (currentTrip.organizerName && currentUserName && currentTrip.organizerName.toLowerCase() === currentUserName.toLowerCase()) return true;
    return false;
  }, [currentTrip, currentUserRole, currentUserEmail, currentUserName]);

  const canDeleteExpense = useCallback((expense) => {
    if (isTripOrganizer) return true;
    if (expense.createdByEmail && currentUserEmail) {
      if (expense.createdByEmail.toLowerCase() === currentUserEmail) return true;
    }
    if (expense.paidBy && currentUserName) {
      if (expense.paidBy.toLowerCase() === currentUserName.toLowerCase()) return true;
    }
    return false;
  }, [isTripOrganizer, currentUserEmail, currentUserName]);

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

  // 1. Load trips from backend API and select targetTripId if provided
  useEffect(() => {
    setLoading(true);
    getTrips()
      .then((res) => {
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          setTrips(res.data);
          let found = null;
          if (targetTripId) {
            found = res.data.find((t) => String(t.id) === String(targetTripId));
          }
          const activeTrip = found || res.data[res.data.length - 1] || res.data[0];
          setSelectedTripId(String(activeTrip.id));
          if (activeTrip.budget) setTotalBudget(Number(activeTrip.budget));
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
  }, [targetTripId]);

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
          const emailMap = {};
          const membersList = [];
          res.data.forEach((m) => {
            const name = m.fullName || m.email?.split("@")[0] || "Member";
            if (!membersList.includes(name)) membersList.push(name);
            if (m.email) {
              emailMap[name.trim().toLowerCase()] = m.email.trim().toLowerCase();
            }
          });
          setMemberEmailMap(emailMap);
          setRealMembers(membersList);
          setActiveViewingUser(currentUserName);
        } else {
          const defaultList = [currentUserName];
          const emailMap = {};
          if (currentUserEmail) {
            emailMap[currentUserName.trim().toLowerCase()] = currentUserEmail;
          }
          if (currentTrip?.organizerName && !defaultList.includes(currentTrip.organizerName)) {
            defaultList.push(currentTrip.organizerName);
          }
          setMemberEmailMap(emailMap);
          setRealMembers(Array.from(new Set(defaultList)));
          setActiveViewingUser(currentUserName);
        }
      })
      .catch((err) => {
        console.warn("Could not fetch real trip members:", err);
        setRealMembers([currentUserName]);
        setMemberEmailMap(
          currentUserEmail ? { [currentUserName.trim().toLowerCase()]: currentUserEmail } : {}
        );
      });

    fetchExpenses(selectedTripId);
  }, [selectedTripId, trips, currentUserName, currentUserEmail]);

  // Load settlement verification statuses from MySQL backend (single source of truth)
  const fetchSettlements = useCallback(async (tripId) => {
    if (!tripId) {
      setSettlementStatuses({});
      return;
    }
    try {
      const res = await expenseApi.getPaymentsByTrip(tripId);
      const next = {};
      if (Array.isArray(res.data)) {
        res.data.forEach((rec) => {
          if (
            String(rec.paymentType || "").toUpperCase() === "SETTLEMENT" &&
            String(rec.status || "").toUpperCase() === "CONFIRMED"
          ) {
            const rawNote = String(rec.notes || "");
            const key = rawNote.startsWith("SETTLEMENT|")
              ? rawNote.slice("SETTLEMENT|".length).trim()
              : `${rec.payerName}->`;
            if (key) {
              next[key] = {
                status: "VERIFIED",
                recordId: rec.id,
                payerName: rec.payerName,
                payerEmail: rec.payerEmail ? rec.payerEmail.toLowerCase() : "",
                refId: rec.referenceId || rec.receiptNumber || "",
                timestamp: rec.createdAt || rec.paymentDate,
              };
            }
          }
        });
      }
      setSettlementStatuses(next);
    } catch (err) {
      console.warn("Could not load settlements from backend:", err);
    }
  }, []);

  useEffect(() => {
    fetchSettlements(selectedTripId);
  }, [selectedTripId, fetchSettlements]);

  const activeMembersList = realMembers.length > 0 ? realMembers : [currentUserName];

  const totalSpent = useMemo(() => {
    return expenses.reduce((acc, curr) => acc + Number(curr.amount || 0), 0);
  }, [expenses]);

  const remaining = Math.max(0, totalBudget - totalSpent);
  const progress = totalBudget > 0 ? Math.min(100, (totalSpent / totalBudget) * 100) : 0;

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

  // Family Member Balances (Paid vs Fair Share vs Net)
  const memberBalances = useMemo(() => {
    if (activeMembersList.length === 0) return [];

    const memberCount = activeMembersList.length;
    const fairShare = memberCount > 0 ? totalSpent / memberCount : 0;

    let memberPaidMap = {};
    activeMembersList.forEach((m) => (memberPaidMap[m] = 0));

    expenses.forEach((expense) => {
      let payer = expense.paidBy || currentUserName;
      const matchedPayer = activeMembersList.find((m) => m.toLowerCase() === payer.toLowerCase());
      const finalPayer = matchedPayer || activeMembersList[0];
      memberPaidMap[finalPayer] = (memberPaidMap[finalPayer] || 0) + Number(expense.amount || 0);
    });

    return activeMembersList.map((m) => {
      const paid = memberPaidMap[m] || 0;
      const net = paid - fairShare;
      const paidPercent = totalSpent > 0 ? Math.round((paid / totalSpent) * 100) : 0;
      return {
        name: m,
        paid: Math.round(paid),
        fairShare: Math.round(fairShare),
        net: Math.round(net),
        paidPercent,
        status: net > 0.5 ? "GETS_BACK" : net < -0.5 ? "OWES" : "SETTLED",
      };
    });
  }, [activeMembersList, expenses, totalSpent, currentUserName]);

  // 1-Click WhatsApp Family Split Share
  const handleShareWhatsAppSplit = () => {
    if (expenses.length === 0) {
      toast.error("No expenses logged yet to share.");
      return;
    }

    const tripName = currentTrip?.destination || currentTrip?.title || "Family Vacation";
    const fairShare = Math.round(totalSpent / (activeMembersList.length || 1));

    let msg = `🏖️ *${tripName} — Group Expense & Split Summary*\n\n`;
    msg += `💰 *Total Trip Spent:* ₹${totalSpent.toLocaleString()}\n`;
    msg += `👥 *Total Members:* ${activeMembersList.length} (Fair Share: ₹${fairShare.toLocaleString()} / person)\n\n`;
    msg += `📊 *Individual Member Balances:*\n`;

    memberBalances.forEach((mb) => {
      if (mb.status === "GETS_BACK") {
        msg += `• *${mb.name}*: Paid ₹${mb.paid.toLocaleString()} → *Gets Back +₹${mb.net.toLocaleString()}* 🟢\n`;
      } else if (mb.status === "OWES") {
        msg += `• *${mb.name}*: Paid ₹${mb.paid.toLocaleString()} → *Owes -₹${Math.abs(mb.net).toLocaleString()}* 🔴\n`;
      } else {
        msg += `• *${mb.name}*: Paid ₹${mb.paid.toLocaleString()} → *Settled (₹0)* ⚪\n`;
      }
    });

    if (debts.length > 0) {
      msg += `\n🤝 *Suggested Settlements:*\n`;
      debts.forEach((debt) => {
        const key = `${debt.from}->${debt.to}`;
        const isVerified = settlementStatuses[key]?.status === "VERIFIED";
        msg += `👉 *${debt.from}* pays *${debt.to}*: ₹${debt.amount.toLocaleString()} ${isVerified ? "*(Cleared ✓)*" : ""}\n`;
      });
    }

    msg += `\n✨ _Calculated seamlessly via TravelSync Family Co-Pilot_`;

    navigator.clipboard?.writeText(msg);
    toast.success("Split summary copied to clipboard! 📋 Opening WhatsApp...");

    const encoded = encodeURIComponent(msg);
    window.open(`https://api.whatsapp.com/send?text=${encoded}`, "_blank");
  };

  // Copy text summary to clipboard
  const handleCopySplitSummary = () => {
    if (expenses.length === 0) {
      toast.error("No expenses logged yet.");
      return;
    }
    const tripName = currentTrip?.destination || currentTrip?.title || "Family Vacation";
    const fairShare = Math.round(totalSpent / (activeMembersList.length || 1));

    let text = `${tripName} — Expense & Split Summary\n\n`;
    text += `Total Trip Spent: ₹${totalSpent.toLocaleString()}\n`;
    text += `Total Members: ${activeMembersList.length} (Fair Share: ₹${fairShare.toLocaleString()} / person)\n\n`;
    text += `Individual Member Balances:\n`;

    memberBalances.forEach((mb) => {
      if (mb.status === "GETS_BACK") {
        text += `• ${mb.name}: Paid ₹${mb.paid.toLocaleString()} | Gets Back +₹${mb.net.toLocaleString()}\n`;
      } else if (mb.status === "OWES") {
        text += `• ${mb.name}: Paid ₹${mb.paid.toLocaleString()} | Owes -₹${Math.abs(mb.net).toLocaleString()}\n`;
      } else {
        text += `• ${mb.name}: Paid ₹${mb.paid.toLocaleString()} | Settled (₹0)\n`;
      }
    });

    if (debts.length > 0) {
      text += `\nSuggested Settlements:\n`;
      debts.forEach((debt) => {
        const key = `${debt.from}->${debt.to}`;
        const isVerified = settlementStatuses[key]?.status === "VERIFIED";
        text += `• ${debt.from} pays ${debt.to}: ₹${debt.amount.toLocaleString()} ${isVerified ? "(Cleared ✓)" : ""}\n`;
      });
    }

    navigator.clipboard?.writeText(text);
    toast.success("Split summary copied to clipboard! 📋");
  };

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
      setExpenses((prev) => {
        const updated = prev.filter((e) => e.id !== id);
        localStorage.setItem(`travelsync_expenses_${selectedTripId || "global"}`, JSON.stringify(updated));
        return updated;
      });
      notifyExpenseChange();
      toast.success("Expense removed");
    } catch (err) {
      const errMsg = err?.response?.data?.message || err?.message || "Unauthorized: Only the creator or Trip Lead can delete this expense";
      toast.error(errMsg);
    }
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

  // Strictly match against the CURRENT LOGGED-IN USER (never another member)
  const checkIsYou = (name) => {
    if (!name) return false;
    const n = name.trim().toLowerCase();
    const mappedEmail = memberEmailMap[n];
    if (mappedEmail && currentUserEmail) {
      return mappedEmail === currentUserEmail;
    }
    const loggedName = (currentUserName || "").trim().toLowerCase();
    const emailPrefix = currentUserEmail && currentUserEmail.includes("@")
      ? currentUserEmail.split("@")[0]
      : currentUserEmail;
    return n === loggedName || (Boolean(emailPrefix) && n === emailPrefix);
  };

  // Settle up submit — persisted in MySQL and strictly limited to the logged-in debtor
  const handleSettlePayment = async () => {
    if (!activeSettlement) return;
    if (!checkIsYou(activeSettlement.from)) {
      toast.error(`Only ${activeSettlement.from} can settle their own payment.`);
      return;
    }
    const key = `${activeSettlement.from}->${activeSettlement.to}`;
    const refId = paymentRefId.trim() || `UPI-${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      await expenseApi.addPaymentRecord({
        tripId: selectedTripId ? Number(selectedTripId) : null,
        payerName: currentUserName,
        amount: Number(activeSettlement.amount),
        paymentType: "SETTLEMENT",
        paymentMode: "UPI",
        referenceId: refId,
        paymentDate: new Date().toISOString().split("T")[0],
        notes: `SETTLEMENT|${key}`,
      });

      await fetchSettlements(selectedTripId);
      try {
        const channel = new BroadcastChannel("travelsync_expenses_channel");
        channel.postMessage({ type: "SETTLEMENT_STATUS_SYNC", tripId: selectedTripId });
        channel.close();
      } catch (e) {}

      addNotification({
        title: "Debt Settled",
        message: `${activeSettlement.from} settled ₹${activeSettlement.amount.toLocaleString()} with ${activeSettlement.to}.`,
        icon: "✅",
      });

      setIsSettleModalOpen(false);
      setPaymentRefId("");
      toast.success(`Your payment of ₹${activeSettlement.amount.toLocaleString()} is settled!`);
    } catch (err) {
      console.error("Failed to settle payment:", err);
      toast.error(
        err.response?.data?.message || "Could not record your settlement. Please try again."
      );
    }
  };

  const handleUndoSettlement = async (key, debt) => {
    if (!checkIsYou(debt.from)) {
      toast.error(`Only ${debt.from} can undo their own settlement.`);
      return;
    }
    const state = settlementStatuses[key];
    if (!state?.recordId) {
      toast.error("Settlement record not found.");
      return;
    }
    try {
      await expenseApi.deletePaymentRecord(state.recordId);
      await fetchSettlements(selectedTripId);
      toast("Your settlement was marked pending again.", { icon: "↩️" });
    } catch (err) {
      console.error("Failed to undo settlement:", err);
      toast.error(err.response?.data?.message || "Could not undo this settlement.");
    }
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
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ts-card p-6 sm:p-7">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#176B87] bg-[#E6F2F6] px-3 py-1 rounded-full">
              {t('common.app_tagline', 'Family & Group Expenses')}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#172B3A] tracking-tight mt-2">
              {t('budget.title', 'Budget & Splitwise')}
            </h1>
            <p className="text-[#5B7083] text-xs sm:text-sm mt-1">
              {t('budget.subtitle', 'Real-time expense tracking, fair group splits, and 1-click UPI settle-up.')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            {/* Trip Selector Dropdown */}
            {trips.length > 0 && (
              <div className="flex items-center gap-2 bg-[#F8FAFC] border border-slate-200 rounded-xl px-3.5 py-2.5">
                <FaSuitcase className="text-[#176B87] text-sm" />
                <select
                  value={selectedTripId}
                  onChange={(e) => {
                    setSelectedTripId(e.target.value);
                    setSearchParams({ tripId: e.target.value });
                  }}
                  aria-label="Select Trip"
                  className="bg-transparent text-xs sm:text-sm font-bold text-[#172B3A] outline-none cursor-pointer pr-2"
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
              className="inline-flex items-center gap-2 bg-[#172B3A] hover:bg-[#10202C] text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-sm transition cursor-pointer"
              title="Export CSV"
            >
              <FaFileCsv className="text-emerald-400" /> {t('common.download', 'Export CSV')}
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-2 bg-[#176B87] hover:bg-[#12566D] text-white px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-sm shadow-[#176B87]/20 transition active:scale-[0.98] cursor-pointer"
            >
              <FaPlus /> {t('budget.add_expense_btn', 'Add Expense')}
            </button>
          </div>
        </div>

        {/* =================================================================== */}
        {/* FINANCIAL METRICS ROW */}
        {/* =================================================================== */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Total Budget Card */}
          <div className="ts-card p-5 sm:p-6 flex items-center gap-4">
            <div className="w-13 h-13 rounded-2xl bg-[#E6F2F6] text-[#176B87] flex items-center justify-center text-xl shrink-0">
              <FaWallet />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5B7083] tracking-wider">
                {t('budget.total_budget_card', 'Total Allocated Budget')}
              </p>
              <h2 className="text-2xl font-extrabold text-[#172B3A] mt-0.5">₹{totalBudget.toLocaleString()}</h2>
              <span className="text-[11px] text-[#176B87] font-semibold">{t('common.total', 'Allocated limit')}</span>
            </div>
          </div>

          {/* Amount Spent Card */}
          <div className="ts-card p-5 sm:p-6 flex items-center gap-4">
            <div className="w-13 h-13 rounded-2xl bg-[#FFF1EC] text-[#D95B34] flex items-center justify-center text-xl shrink-0">
              <FaReceipt />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5B7083] tracking-wider">{t('budget.total_spent_card', 'Total Spent')}</p>
              <h2 className="text-2xl font-extrabold text-[#D95B34] mt-0.5">₹{totalSpent.toLocaleString()}</h2>
              <span className="text-[11px] text-[#D95B34] font-semibold">{progress.toFixed(1)}% {t('dashboard.total_budget', 'of budget')}</span>
            </div>
          </div>

          {/* Remaining Balance Card */}
          <div className="ts-card p-5 sm:p-6 flex items-center gap-4">
            <div className="w-13 h-13 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center text-xl shrink-0">
              <FaPlane />
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5B7083] tracking-wider">{t('budget.remaining_budget_card', 'Remaining Buffer')}</p>
              <h2 className="text-2xl font-extrabold text-emerald-700 mt-0.5">₹{remaining.toLocaleString()}</h2>
              <span className="text-[11px] text-emerald-700 font-semibold">Safe spending balance</span>
            </div>
          </div>
        </div>

        {/* =================================================================== */}
        {/* SMART EXPENSE & RUNWAY ADVISOR */}
        {/* =================================================================== */}
        <div className="ts-hero-gradient rounded-3xl p-6 sm:p-7 text-white shadow-[0_14px_32px_-12px_rgba(23,107,135,0.35)] flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-white/15 text-white border border-white/20 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5">
                <FaMagic className="text-[#FFD1C2]" />
                <span>Spend Health: {progress > 85 ? "Over-Pacing" : progress > 65 ? "Moderate Pace" : "Optimized"}</span>
              </span>
              <span className="text-xs text-white/75 font-semibold">
                Trip: {selectedTrip?.destination || "Active Vacation"}
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-extrabold text-white">
              {progress > 85
                ? "Budget is pacing above 85% — consider pausing non-essential spending."
                : "Your trip spending is healthy. Safe remaining runway: ₹" + remaining.toLocaleString()}
            </h3>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              Pooling fuel and toll fees into an upfront unified UPI kitty cuts group transaction disputes dramatically.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="/ai-planner"
              className="px-5 py-3 rounded-xl bg-[#FF8A65] hover:bg-[#F2744D] text-white font-bold text-xs sm:text-sm shadow-md transition flex items-center gap-2"
            >
              <FaCompass />
              <span>AI Trip Planner</span>
            </a>
          </div>
        </div>

        {/* =================================================================== */}
        {/* FAMILY EXPENSE SPLIT & MEMBER BALANCES */}
        {/* =================================================================== */}
        {expenses.length > 0 && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-6">
            {/* Header & Quick Action Buttons */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-gray-100">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-widest bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">
                  ✨ Family Group Split &amp; Balances
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-800 mt-2 flex items-center gap-2">
                  <FaUsers className="text-emerald-600" /> Member Balances &amp; Fair Share
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Individual payments, fair contribution calculation, and net balances for {selectedTrip?.destination || "Active Trip"}.
                </p>
              </div>

              {/* Share & Copy Buttons */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  onClick={handleShareWhatsAppSplit}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md shadow-emerald-600/20 transition flex items-center gap-2"
                  title="Share breakdown on WhatsApp"
                >
                  <FaWhatsapp className="text-base" /> Share on WhatsApp
                </button>
                <button
                  onClick={handleCopySplitSummary}
                  className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                  title="Copy formatted summary"
                >
                  <FaCopy /> Copy Summary
                </button>
              </div>
            </div>

            {/* Quick Metrics Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase block">Total Trip Spent</span>
                <span className="text-xl font-black text-slate-800">₹{totalSpent.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase block">Equal Fair Share / Person</span>
                <span className="text-xl font-black text-blue-600">
                  ₹{Math.round(totalSpent / (activeMembersList.length || 1)).toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase block">Family Members Count</span>
                <span className="text-xl font-black text-slate-800">{activeMembersList.length} Members</span>
              </div>
            </div>

            {/* Member Cards Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {memberBalances.map((mb, idx) => {
                const isCurrent = mb.name.toLowerCase() === currentUserName.toLowerCase();
                const getsBack = mb.status === "GETS_BACK";
                const owes = mb.status === "OWES";

                return (
                  <div
                    key={`${mb.name}-${idx}`}
                    className={`p-5 rounded-2xl border transition shadow-sm flex flex-col justify-between space-y-4 ${
                      getsBack
                        ? "bg-emerald-50/40 border-emerald-200/70"
                        : owes
                        ? "bg-rose-50/40 border-rose-200/70"
                        : "bg-slate-50/60 border-slate-200/60"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-slate-800 to-slate-700 text-white font-bold flex items-center justify-center text-sm shadow-sm">
                            {mb.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                              {mb.name} {isCurrent && <span className="text-[10px] font-bold px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded-md">You</span>}
                            </h4>
                            <span className="text-[11px] text-slate-400">
                              Paid {mb.paidPercent}% of total
                            </span>
                          </div>
                        </div>

                        {/* Status Tag */}
                        {getsBack ? (
                          <span className="text-[11px] font-black px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-800 flex items-center gap-1">
                            +₹{mb.net.toLocaleString()} Gets Back
                          </span>
                        ) : owes ? (
                          <span className="text-[11px] font-black px-2.5 py-1 rounded-xl bg-rose-100 text-rose-800 flex items-center gap-1">
                            -₹{Math.abs(mb.net).toLocaleString()} Owes
                          </span>
                        ) : (
                          <span className="text-[11px] font-black px-2.5 py-1 rounded-xl bg-slate-200 text-slate-700">
                            Settled ✓
                          </span>
                        )}
                      </div>

                      {/* Contribution Numbers */}
                      <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-200/60 text-xs">
                        <div>
                          <span className="text-slate-400 block font-medium">Total Paid:</span>
                          <strong className="text-slate-800 text-sm font-black">₹{mb.paid.toLocaleString()}</strong>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-medium">Fair Share:</span>
                          <strong className="text-slate-600 text-sm font-black">₹{mb.fairShare.toLocaleString()}</strong>
                        </div>
                      </div>
                    </div>

                    {/* Visual Progress Ratio */}
                    <div>
                      <div className="w-full bg-slate-200/80 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-1.5 rounded-full transition-all duration-500 ${
                            getsBack ? "bg-emerald-500" : owes ? "bg-rose-400" : "bg-slate-400"
                          }`}
                          style={{ width: `${Math.min(100, Math.max(8, mb.paidPercent))}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Direct 1-to-1 Settlement Recommendations */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-3">
              {(() => {
                const pendingDebts = debts.filter(
                  (d) => settlementStatuses[`${d.from}->${d.to}`]?.status !== "VERIFIED"
                );
                const allCleared = debts.length > 0 && pendingDebts.length === 0;

                return (
                  <>
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                        <FaExchangeAlt className="text-blue-600" /> Simplified Settlement Plan
                      </h4>
                      <div>
                        {debts.length === 0 ? (
                          <span className="text-xs text-slate-400">All members settled</span>
                        ) : allCleared ? (
                          <span className="text-xs font-extrabold text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200 flex items-center gap-1.5 shadow-xs">
                            <FaCheckCircle className="text-emerald-600" /> All transfers cleared (0 pending)
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full border border-amber-200">
                            {pendingDebts.length} pending transfer{pendingDebts.length === 1 ? "" : "s"}
                          </span>
                        )}
                      </div>
                    </div>

                    {debts.length === 0 ? (
                      <div className="py-4 text-center">
                        <p className="text-emerald-600 font-bold text-sm">🎉 All members are settled up! No transfers needed.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                        {debts.map((debt, index) => {
                          const isYouOwing = checkIsYou(debt.from);
                          const isOwedToYou = checkIsYou(debt.to);
                          const key = `${debt.from}->${debt.to}`;
                          const settlementState = settlementStatuses[key];
                          const isVerified = settlementState?.status === "VERIFIED";

                          return (
                            <div
                              key={index}
                              className={`p-3.5 rounded-xl border bg-white flex items-center justify-between gap-3 shadow-sm transition ${
                                isVerified
                                  ? "bg-emerald-50/70 border-emerald-300 ring-1 ring-emerald-400/30"
                                  : "border-slate-200 hover:border-slate-300"
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                                  <span className={isYouOwing ? "text-rose-600 font-black" : ""}>{debt.from}</span>
                                  <FaArrowRight className="text-[10px] text-slate-400" />
                                  <span className={isOwedToYou ? "text-emerald-600 font-black" : ""}>{debt.to}</span>
                                </div>
                                <span
                                  className={`text-sm font-black block mt-0.5 ${
                                    isVerified ? "text-emerald-800 line-through opacity-70" : "text-slate-900"
                                  }`}
                                >
                                  ₹{debt.amount.toLocaleString()}
                                </span>
                              </div>

                              <div className="flex items-center gap-1.5">
                                {isVerified ? (
                                  isYouOwing ? (
                                    <button
                                      onClick={() => handleUndoSettlement(key, debt)}
                                      className="text-[10px] font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 px-2.5 py-1.5 rounded-lg flex items-center gap-1 transition cursor-pointer"
                                      title="Click to undo your own settlement"
                                    >
                                      <FaCheckCircle className="text-emerald-600" /> Cleared (Undo)
                                    </button>
                                  ) : (
                                    <span
                                      className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1.5 rounded-lg flex items-center gap-1"
                                      title="Settled individually by this member"
                                    >
                                      <FaCheckCircle className="text-emerald-600" /> Cleared ✓
                                    </span>
                                  )
                                ) : isYouOwing ? (
                                  <button
                                    onClick={() => {
                                      setActiveSettlement(debt);
                                      setIsSettleModalOpen(true);
                                    }}
                                    className="px-3 py-1.5 bg-[#176B87] hover:bg-[#12566D] text-white rounded-lg text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer"
                                  >
                                    <FaQrcode className="text-[10px]" /> Pay My Share
                                  </button>
                                ) : (
                                  <span
                                    className="text-[10px] font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2.5 py-1.5 rounded-lg flex items-center gap-1"
                                    title={`Only ${debt.from} can settle this payment`}
                                  >
                                    <FaLock className="text-[9px] text-slate-400" /> Pending ({debt.from})
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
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

              {expenses.length > 0 && isTripOrganizer && (
                <button
                  onClick={handleClearAllExpenses}
                  className="text-xs font-bold text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-2 rounded-xl transition"
                  title="Clear all trip expenses (Organizer only)"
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
              {filteredExpenses.map((expense, index) => {
                const isAllowedToDelete = canDeleteExpense(expense);
                return (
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
                      {isAllowedToDelete ? (
                        <button
                          onClick={() => handleDeleteExpense(expense.id)}
                          className="p-2 text-gray-300 hover:text-red-500 rounded-xl hover:bg-red-50 transition"
                          title="Delete Expense (You or Trip Lead)"
                        >
                          <FaTrash className="text-sm" />
                        </button>
                      ) : (
                        <span
                          className="p-2 text-slate-300 cursor-not-allowed"
                          title={`Added by ${expense.createdByName || expense.paidBy || 'another member'}. Only they or the Trip Lead can delete.`}
                        >
                          <FaLock className="text-xs" />
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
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
              <div className="bg-[#176B87] p-6 text-white">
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
                    className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 text-xs transition cursor-pointer"
                  >
                    Close
                  </button>

                  {checkIsYou(activeSettlement.from) ? (
                    <button
                      type="button"
                      onClick={handleSettlePayment}
                      className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <FaCheckCircle /> Confirm My Payment
                    </button>
                  ) : (
                    <span className="flex-1 py-3 rounded-xl bg-slate-100 text-slate-500 font-bold text-xs flex items-center justify-center gap-1.5">
                      <FaLock className="text-[10px]" /> Only {activeSettlement.from}
                    </span>
                  )}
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
