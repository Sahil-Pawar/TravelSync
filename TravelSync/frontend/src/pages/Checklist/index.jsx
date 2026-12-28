import { useState, useEffect, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import { useTranslation } from "react-i18next";
import {
  FaTasks,
  FaPlus,
  FaCheckCircle,
  FaPassport,
  FaTshirt,
  FaPumpSoap,
  FaLaptop,
  FaFirstAid,
  FaTrash,
  FaUndo,
  FaPlaneDeparture,
  FaMagic,
  FaEdit,
  FaUserCheck,
  FaWhatsapp,
  FaSuitcase,
  FaCar,
  FaSearch,
  FaExclamationTriangle,
  FaShareAlt,
  FaCheck,
  FaTimes,
  FaSpinner,
  FaSun,
  FaHeart,
  FaUsers,
  FaShoppingBag,
} from "react-icons/fa";
import {
  getChecklist,
  addChecklistItem,
  updateChecklistItem,
  toggleChecklistItem,
  resetChecklist,
  seedDefaultChecklist,
  deleteChecklistItem,
} from "../../api/checklistApi";
import { getTrips, getTripMembers } from "../../api/tripApi";
import toast from "react-hot-toast";
import AIPackingModal from "../../components/checklist/AIPackingModal";

// Category Icons & Colors
const categoryIcons = {
  All: <FaTasks />,
  Documents: <FaPassport />,
  Clothing: <FaTshirt />,
  Electronics: <FaLaptop />,
  Toiletries: <FaPumpSoap />,
  Health: <FaFirstAid />,
  Kids: <FaHeart />,
  Snacks: <FaShoppingBag />,
};

// Curated Family Smart Packs Templates
const familyPresetPacks = [
  {
    id: "baby_toddler",
    title: "Baby & Toddler Kit",
    emoji: "👶",
    badge: "For Little Ones",
    color: "from-pink-500 to-rose-400",
    items: [
      { text: "Diapers & Wet Wipes Pack", category: "Kids", priority: "CRITICAL", bag: "Handbag", assignee: "Kids / Baby" },
      { text: "Baby Formula & Milk Bottles", category: "Kids", priority: "CRITICAL", bag: "Handbag", assignee: "Kids / Baby" },
      { text: "Baby Fever / Colic Drops & Thermometer", category: "Health", priority: "CRITICAL", bag: "Handbag", assignee: "Kids / Baby" },
      { text: "3x Extra Pairs of Clothes & Bibs", category: "Clothing", priority: "IMPORTANT", bag: "Kids Bag", assignee: "Kids / Baby" },
      { text: "Foldable Stroller or Baby Carrier", category: "Kids", priority: "IMPORTANT", bag: "Main Trunk", assignee: "Shared" },
      { text: "Favorite Teething Toy / Pacifier", category: "Kids", priority: "OPTIONAL", bag: "Handbag", assignee: "Kids / Baby" },
    ],
  },
  {
    id: "seniors_medical",
    title: "Elders & Senior Care",
    emoji: "👵",
    badge: "Health & Comfort",
    color: "from-purple-600 to-indigo-500",
    items: [
      { text: "Daily BP / Diabetes / Thyroid Tablets", category: "Health", priority: "CRITICAL", bag: "Handbag", assignee: "Grandparents" },
      { text: "Doctor Prescriptions & Medical File Copies", category: "Documents", priority: "CRITICAL", bag: "Handbag", assignee: "Grandparents" },
      { text: "Pain Relief Spray & Heating Balm", category: "Health", priority: "IMPORTANT", bag: "Cabin Bag", assignee: "Grandparents" },
      { text: "Warm Shawl / Woolen Cardigan", category: "Clothing", priority: "IMPORTANT", bag: "Cabin Bag", assignee: "Grandparents" },
      { text: "Walking Stick / Knee Support Band", category: "Health", priority: "IMPORTANT", bag: "Cabin Bag", assignee: "Grandparents" },
      { text: "Electrolyte / ORS Energy Sachets", category: "Health", priority: "OPTIONAL", bag: "Handbag", assignee: "Shared" },
    ],
  },
  {
    id: "road_trip",
    title: "Car & Road Trip Pack",
    emoji: "🚗",
    badge: "In-Vehicle Comfort",
    color: "from-blue-600 to-cyan-500",
    items: [
      { text: "Car Fast Charger & Dual USB Cables", category: "Electronics", priority: "CRITICAL", bag: "Glovebox", assignee: "Dad" },
      { text: "Dry Snacks, Biscuits & Foxnuts", category: "Snacks", priority: "IMPORTANT", bag: "Cabin Bag", assignee: "Shared" },
      { text: "Insulated Stainless Steel Water Bottles", category: "Snacks", priority: "IMPORTANT", bag: "Cabin Bag", assignee: "Shared" },
      { text: "Motion Sickness / Vomistop Tablets", category: "Health", priority: "CRITICAL", bag: "Glovebox", assignee: "Shared" },
      { text: "Emergency LED Flashlight & Toolkit", category: "Electronics", priority: "IMPORTANT", bag: "Glovebox", assignee: "Dad" },
      { text: "Wet Tissue Box & Car Trash Bags", category: "Toiletries", priority: "OPTIONAL", bag: "Glovebox", assignee: "Shared" },
    ],
  },
  {
    id: "beach_swimming",
    title: "Beach & Swimming Kit",
    emoji: "🏖️",
    badge: "Sun & Fun",
    color: "from-amber-500 to-orange-400",
    items: [
      { text: "Swimwear / Swim Costumes for All", category: "Clothing", priority: "IMPORTANT", bag: "Main Trunk", assignee: "Shared" },
      { text: "High SPF 50+ Sunscreen Lotion", category: "Toiletries", priority: "CRITICAL", bag: "Cabin Bag", assignee: "Mom" },
      { text: "UV Polarized Sunglasses & Hats", category: "Clothing", priority: "IMPORTANT", bag: "Handbag", assignee: "Shared" },
      { text: "Quick-Dry Microfiber Towels", category: "Clothing", priority: "IMPORTANT", bag: "Main Trunk", assignee: "Shared" },
      { text: "Waterproof Mobile Phone Pouch", category: "Electronics", priority: "CRITICAL", bag: "Handbag", assignee: "Dad" },
      { text: "Extra Pair of Flip Flops / Slides", category: "Clothing", priority: "OPTIONAL", bag: "Main Trunk", assignee: "Shared" },
    ],
  },
  {
    id: "hill_station",
    title: "Hill Station & Monsoon",
    emoji: "🏔️",
    badge: "Cold & Weather",
    color: "from-emerald-600 to-teal-500",
    items: [
      { text: "Warm Fleece Jackets & Thermals", category: "Clothing", priority: "CRITICAL", bag: "Main Trunk", assignee: "Shared" },
      { text: "Compact Windproof Umbrellas", category: "Clothing", priority: "CRITICAL", bag: "Cabin Bag", assignee: "Shared" },
      { text: "Moisturizing Lip Balm & Cold Cream", category: "Toiletries", priority: "IMPORTANT", bag: "Handbag", assignee: "Mom" },
      { text: "Comfortable Walking Shoes with Grip", category: "Clothing", priority: "IMPORTANT", bag: "Main Trunk", assignee: "Shared" },
      { text: "Hot Tea / Coffee Thermos Flask", category: "Snacks", priority: "OPTIONAL", bag: "Cabin Bag", assignee: "Dad" },
    ],
  },
];

function ChecklistPage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const targetTripId = searchParams.get("tripId");

  const currentUserName =
    localStorage.getItem("userName") ||
    localStorage.getItem("userEmail")?.split("@")[0] ||
    "You";

  const [items, setItems] = useState([]);
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState("");
  const [tripMembers, setTripMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Filters & Search
  const [activeCategory, setActiveCategory] = useState("All");
  const [assigneeFilter, setAssigneeFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Add Item Modal & Form
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isPresetModalOpen, setIsPresetModalOpen] = useState(false);
  const [isAIPackModalOpen, setIsAIPackModalOpen] = useState(false);
  const [newItemText, setNewItemText] = useState("");
  const [newItemCategory, setNewItemCategory] = useState("Documents");
  const [newItemAssignee, setNewItemAssignee] = useState("Shared");
  const [newItemPriority, setNewItemPriority] = useState("IMPORTANT");
  const [newItemBag, setNewItemBag] = useState("Main Trunk");

  // Editing state
  const [editingItem, setEditingItem] = useState(null);
  const [editText, setEditText] = useState("");
  const [editCategory, setEditCategory] = useState("Documents");
  const [editAssignee, setEditAssignee] = useState("Shared");
  const [editPriority, setEditPriority] = useState("IMPORTANT");
  const [editBag, setEditBag] = useState("Main Trunk");

  // Metadata storage for client enrichments (assignee, priority, bag)
  const [itemMeta, setItemMeta] = useState({});

  const categories = ["All", "Documents", "Clothing", "Electronics", "Toiletries", "Health", "Kids", "Snacks"];
  const bagOptions = ["Handbag", "Kids Bag", "Cabin Bag", "Main Trunk", "Glovebox"];
  const priorityOptions = [
    { id: "CRITICAL", label: "Must-Have", color: "bg-rose-100 text-rose-700 border-rose-200" },
    { id: "IMPORTANT", label: "Important", color: "bg-amber-100 text-amber-700 border-amber-200" },
    { id: "OPTIONAL", label: "Optional", color: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  ];

  // 1. Load Trips & auto-select
  useEffect(() => {
    const loadTrips = async () => {
      try {
        const res = await getTrips();
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          setTrips(res.data);
          let found = null;
          if (targetTripId) {
            found = res.data.find((t) => String(t.id) === String(targetTripId));
          }
          const activeTrip = found || res.data[res.data.length - 1] || res.data[0];
          setSelectedTripId(String(activeTrip.id));
        } else {
          setTrips([]);
          loadChecklist(null);
        }
      } catch (err) {
        console.warn("Failed to load trips for checklist:", err);
        loadChecklist(null);
      }
    };
    loadTrips();
  }, [targetTripId]);

  // 2. Load Trip Members & Local Metadata
  useEffect(() => {
    if (!selectedTripId) {
      setTripMembers([currentUserName, "Dad", "Mom", "Kids / Baby", "Grandparents", "Shared"]);
      return;
    }

    // Load persisted meta
    const savedMeta = localStorage.getItem(`travelsync_checklist_meta_${selectedTripId}`);
    if (savedMeta) {
      try {
        setItemMeta(JSON.parse(savedMeta));
      } catch (e) {}
    } else {
      setItemMeta({});
    }

    getTripMembers(selectedTripId)
      .then((res) => {
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          const names = res.data.map((m) => m.fullName || m.email?.split("@")[0]).filter(Boolean);
          const combined = Array.from(new Set([...names, "Dad", "Mom", "Kids / Baby", "Grandparents", "Shared"]));
          setTripMembers(combined);
        } else {
          setTripMembers([currentUserName, "Dad", "Mom", "Kids / Baby", "Grandparents", "Shared"]);
        }
      })
      .catch(() => {
        setTripMembers([currentUserName, "Dad", "Mom", "Kids / Baby", "Grandparents", "Shared"]);
      });

    loadChecklist(selectedTripId);
  }, [selectedTripId, currentUserName]);

  // Save metadata
  const saveMeta = (updatedMeta) => {
    setItemMeta(updatedMeta);
    if (selectedTripId) {
      localStorage.setItem(`travelsync_checklist_meta_${selectedTripId}`, JSON.stringify(updatedMeta));
    }
  };

  // Fetch Checklist Items from Database
  const loadChecklist = async (tripId) => {
    try {
      setLoading(true);
      const res = await getChecklist(tripId ? Number(tripId) : null);
      if (res.data && Array.isArray(res.data)) {
        setItems(res.data);
      } else {
        setItems([]);
      }
    } catch (err) {
      console.warn("Backend load checklist error:", err);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const activeTrip = useMemo(() => {
    return trips.find((t) => String(t.id) === String(selectedTripId)) || trips[0];
  }, [trips, selectedTripId]);

  // Enriched Items with Meta
  const enrichedItems = useMemo(() => {
    return items.map((item) => {
      const meta = itemMeta[item.id] || {};
      return {
        ...item,
        assignee: meta.assignee || (item.text.includes("[") ? item.text.match(/\[(.*?)\]/)?.[1] : "Shared") || "Shared",
        priority: meta.priority || "IMPORTANT",
        bag: meta.bag || "Main Trunk",
      };
    });
  }, [items, itemMeta]);

  // Overall Stats
  const totalItems = enrichedItems.length;
  const completedItems = enrichedItems.filter((i) => i.completed).length;
  const progress = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  // Member Readiness Breakdown
  const memberReadiness = useMemo(() => {
    const map = {};
    enrichedItems.forEach((item) => {
      const person = item.assignee || "Shared";
      if (!map[person]) map[person] = { total: 0, completed: 0 };
      map[person].total += 1;
      if (item.completed) map[person].completed += 1;
    });
    return map;
  }, [enrichedItems]);

  // Filtered Items
  const filteredItems = useMemo(() => {
    return enrichedItems.filter((item) => {
      const matchesCat = activeCategory === "All" || item.category === activeCategory;
      const matchesAssignee =
        assigneeFilter === "ALL"
          ? true
          : assigneeFilter === "MY"
          ? item.assignee?.toLowerCase() === currentUserName.toLowerCase() || item.assignee === "Shared"
          : item.assignee === assigneeFilter;
      const matchesPriority = priorityFilter === "ALL" || item.priority === priorityFilter;
      const matchesSearch =
        !searchQuery ||
        item.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.assignee.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.bag.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesAssignee && matchesPriority && matchesSearch;
    });
  }, [enrichedItems, activeCategory, assigneeFilter, priorityFilter, searchQuery, currentUserName]);

  // Toggle item
  const handleToggle = async (id) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    );

    try {
      await toggleChecklistItem(id);
    } catch (err) {
      console.error("Failed to toggle checklist item:", err);
      loadChecklist(selectedTripId);
    }
  };

  // Add Item
  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!newItemText.trim()) return;

    const payload = {
      text: newItemText.trim(),
      category: newItemCategory,
      tripId: selectedTripId ? Number(selectedTripId) : null,
      completed: false,
    };

    const toastId = toast.loading("Adding to checklist...");

    try {
      const res = await addChecklistItem(payload);
      if (res.data) {
        setItems((prev) => [...prev, res.data]);
        const updatedMeta = {
          ...itemMeta,
          [res.data.id]: {
            assignee: newItemAssignee,
            priority: newItemPriority,
            bag: newItemBag,
          },
        };
        saveMeta(updatedMeta);
      } else {
        loadChecklist(selectedTripId);
      }
      setNewItemText("");
      setIsAddModalOpen(false);
      toast.success("Item added! 🎒", { id: toastId });
    } catch (err) {
      console.error("Failed to add checklist item:", err);
      toast.error("Could not add item to database.", { id: toastId });
    }
  };

  // Open Edit Modal
  const openEditModal = (item) => {
    setEditingItem(item);
    setEditText(item.text);
    setEditCategory(item.category || "Documents");
    setEditAssignee(item.assignee || "Shared");
    setEditPriority(item.priority || "IMPORTANT");
    setEditBag(item.bag || "Main Trunk");
  };

  // Save Edit
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editText.trim() || !editingItem) return;

    const payload = {
      text: editText.trim(),
      category: editCategory,
      completed: editingItem.completed,
    };

    setItems((prev) =>
      prev.map((item) => (item.id === editingItem.id ? { ...item, ...payload } : item))
    );

    const updatedMeta = {
      ...itemMeta,
      [editingItem.id]: {
        assignee: editAssignee,
        priority: editPriority,
        bag: editBag,
      },
    };
    saveMeta(updatedMeta);
    setEditingItem(null);

    try {
      await updateChecklistItem(editingItem.id, payload);
      toast.success("Item updated!");
    } catch (err) {
      console.error("Failed to update checklist item:", err);
      loadChecklist(selectedTripId);
    }
  };

  // Delete Item
  const handleDeleteItem = async (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    const newMeta = { ...itemMeta };
    delete newMeta[id];
    saveMeta(newMeta);

    try {
      await deleteChecklistItem(id);
      toast.success("Item removed");
    } catch (err) {
      console.error("Failed to delete checklist item:", err);
      loadChecklist(selectedTripId);
    }
  };

  // Reset Progress
  const handleResetChecklist = async () => {
    if (window.confirm("Uncheck all packed items for this trip?")) {
      setItems((prev) => prev.map((i) => ({ ...i, completed: false })));
      try {
        await resetChecklist(selectedTripId ? Number(selectedTripId) : null);
        toast.success("Checklist reset to unpacked state!");
      } catch (err) {
        console.error("Failed to reset checklist progress:", err);
        loadChecklist(selectedTripId);
      }
    }
  };

  // Add Smart Preset Pack into Checklist
  const handleApplyPresetPack = async (pack) => {
    if (!selectedTripId) {
      toast.error("Please select a trip first from the dropdown.");
      return;
    }

    const toastId = toast.loading(`Adding ${pack.title} items to checklist...`);
    setIsPresetModalOpen(false);

    try {
      let currentMeta = { ...itemMeta };
      for (const itm of pack.items) {
        const payload = {
          text: itm.text,
          category: itm.category,
          tripId: Number(selectedTripId),
          completed: false,
        };
        const res = await addChecklistItem(payload);
        if (res.data) {
          currentMeta[res.data.id] = {
            assignee: itm.assignee,
            priority: itm.priority,
            bag: itm.bag,
          };
        }
      }
      saveMeta(currentMeta);
      await loadChecklist(selectedTripId);
      toast.success(`🎉 Added ${pack.items.length} items from ${pack.title}!`, { id: toastId });
    } catch (err) {
      console.error("Failed to add preset pack items:", err);
      toast.error("Failed to add some pack items. Please retry.", { id: toastId });
      loadChecklist(selectedTripId);
    }
  };

  // 1-Click WhatsApp Share Generator
  const handleShareWhatsApp = () => {
    if (enrichedItems.length === 0) {
      toast.error("No items in checklist to share.");
      return;
    }

    const tripName = activeTrip?.destination || activeTrip?.title || "Family Vacation";
    let message = `🎒 *TravelSync Packing Checklist for ${tripName}*\n`;
    message += `📊 *Readiness: ${progress}% Packed (${completedItems}/${totalItems} items)*\n\n`;

    const criticalItems = enrichedItems.filter((i) => i.priority === "CRITICAL");
    if (criticalItems.length > 0) {
      message += `🔴 *MUST-HAVE / DO NOT FORGET:*\n`;
      criticalItems.forEach((i) => {
        message += `${i.completed ? "✅" : "⬜"} ${i.text} _(${i.assignee} • ${i.bag})_\n`;
      });
      message += `\n`;
    }

    const otherItems = enrichedItems.filter((i) => i.priority !== "CRITICAL");
    if (otherItems.length > 0) {
      message += `🧳 *OTHER ESSENTIALS:*\n`;
      otherItems.forEach((i) => {
        message += `${i.completed ? "✅" : "⬜"} ${i.text} _(${i.assignee})_\n`;
      });
      message += `\n`;
    }

    message += `📲 *Live Packing Status:* http://localhost:5173/checklist?tripId=${selectedTripId || ""}`;

    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
    toast.success("Opening WhatsApp share preview! 📲");
  };

  const handleAddAIItems = async (aiItems) => {
    if (!selectedTripId) {
      toast.error("Please select a trip first from the dropdown.");
      return;
    }

    const toastId = toast.loading(`Adding ${aiItems.length} curated items to checklist...`);
    try {
      let currentMeta = { ...itemMeta };
      for (const itm of aiItems) {
        const payload = {
          text: itm.title,
          category: itm.category || "Clothing",
          tripId: Number(selectedTripId),
          completed: false,
        };
        const res = await addChecklistItem(payload);
        if (res.data) {
          currentMeta[res.data.id] = {
            assignee: "Shared",
            priority: itm.priority || "IMPORTANT",
            bag: itm.bag || "Main Trunk",
          };
        }
      }
      saveMeta(currentMeta);
      toast.success(`Added ${aiItems.length} items to your trip! 🎒`, { id: toastId });
      loadChecklist(selectedTripId);
    } catch (err) {
      toast.error("Failed to add items", { id: toastId });
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-7xl mx-auto pb-16">
        {/* =================================================================== */}
        {/* TOP HEADER & CONTROLS */}
        {/* =================================================================== */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-100 flex items-center gap-1.5">
                <FaUsers /> Family &amp; Group Packing
              </span>
              <span className="text-xs font-bold text-slate-400">
                {activeTrip?.destination ? `📍 ${activeTrip.destination}` : ""}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight mt-2">
              {t("checklist.title", "Shared Family Packing Checklist")}
            </h1>
            <p className="text-gray-500 text-xs sm:text-sm mt-1">
              {t("checklist.subtitle", "Assign luggage to family members, load smart packs, and share live on WhatsApp.")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
            {/* Trip Selector Dropdown */}
            {trips.length > 0 && (
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2 shadow-sm">
                <FaPlaneDeparture className="text-blue-600 text-sm" />
                <select
                  value={selectedTripId}
                  onChange={(e) => {
                    setSelectedTripId(e.target.value);
                    setSearchParams({ tripId: e.target.value });
                  }}
                  className="text-xs sm:text-sm font-bold text-slate-700 bg-transparent outline-none cursor-pointer pr-2"
                >
                  {trips.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.destination || t.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Smart Presets Button */}
            <button
              onClick={() => setIsPresetModalOpen(true)}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-md shadow-purple-500/20 transition"
              title="Load Pre-made Family Packing Packs"
            >
              <FaMagic className="text-amber-300" /> Smart Packs
            </button>

            {/* Smart Pack Button */}
            <button
              onClick={() => setIsAIPackModalOpen(true)}
              className="inline-flex items-center gap-2 bg-[#FF8A65] hover:bg-[#F2744D] text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-sm shadow-[#FF8A65]/25 transition active:scale-[0.98] cursor-pointer"
              title="Generate Smart Packing Checklist for Destination"
            >
              <FaMagic className="text-white" />
              <span>Smart Pack</span>
            </button>

            {/* WhatsApp Share Button */}
            <button
              onClick={handleShareWhatsApp}
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl font-bold text-xs shadow-md shadow-emerald-500/20 transition"
              title="Share checklist on WhatsApp family group"
            >
              <FaWhatsapp className="text-sm" /> Share
            </button>

            {/* Add Custom Item Button */}
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-2 bg-[#176B87] hover:bg-[#12566D] text-white px-4.5 py-2.5 rounded-xl font-bold text-xs shadow-sm shadow-[#176B87]/20 transition cursor-pointer"
            >
              <FaPlus /> Add Item
            </button>

            {/* Reset Button */}
            <button
              onClick={handleResetChecklist}
              disabled={totalItems === 0}
              className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold text-xs transition disabled:opacity-40"
              title="Uncheck all items"
            >
              <FaUndo />
            </button>
          </div>
        </div>

        {/* =================================================================== */}
        {/* READINESS HERO CARD & MEMBER STATUS BARS */}
        {/* =================================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Progress Card (2 Cols) */}
          <div className="lg:col-span-2 ts-hero-gradient rounded-3xl p-6 sm:p-8 text-white shadow-[0_14px_32px_-12px_rgba(23,107,135,0.35)] flex flex-col justify-between relative overflow-hidden">
            <div className="relative z-10">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs uppercase font-extrabold tracking-widest text-blue-200 bg-white/10 px-3 py-1 rounded-full backdrop-blur-md">
                    Family Departure Readiness
                  </span>
                  <h2 className="text-2xl sm:text-4xl font-black mt-3 tracking-tight">
                    {completedItems} of {totalItems} Items Packed
                  </h2>
                </div>
                <div className="text-4xl sm:text-5xl font-black tracking-tight">{progress}%</div>
              </div>

              <p className="text-blue-100 text-xs sm:text-sm mt-3 max-w-xl leading-relaxed">
                {totalItems === 0
                  ? "Your family packing checklist is currently empty. Tap 'Smart Packs' to load Baby, Senior, or Road Trip kits in 1 click!"
                  : progress === 100
                  ? "🎉 Amazing! All family bags are packed and ready to roll!"
                  : `Keep going! ${totalItems - completedItems} items still need to be placed into suitcases.`}
              </p>
            </div>

            <div className="mt-6 relative z-10">
              <div className="w-full h-3.5 bg-black/25 rounded-full overflow-hidden p-0.5 border border-white/20">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-teal-300 rounded-full transition-all duration-500 shadow-sm"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          {/* Member Readiness Breakdown (1 Col) */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-extrabold text-slate-800 text-sm flex items-center gap-1.5">
                  <FaUserCheck className="text-blue-600" /> Member Readiness
                </h3>
                <span className="text-[11px] font-bold text-slate-400">Packed / Total</span>
              </div>

              <div className="space-y-3">
                {Object.keys(memberReadiness).length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No assigned items yet.</p>
                ) : (
                  Object.entries(memberReadiness).map(([person, stat]) => {
                    const pct = stat.total > 0 ? Math.round((stat.completed / stat.total) * 100) : 0;
                    return (
                      <div key={person} className="space-y-1">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold text-slate-700">{person}</span>
                          <span className="font-mono text-slate-500 text-[11px]">
                            {stat.completed}/{stat.total} ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              pct === 100 ? "bg-emerald-500" : "bg-blue-600"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Must-Have Items:</span>
              <span className="font-bold text-rose-600">
                {enrichedItems.filter((i) => i.priority === "CRITICAL" && !i.completed).length} Unpacked
              </span>
            </div>
          </div>
        </div>

        {/* =================================================================== */}
        {/* SEARCH, CATEGORIES & PERSON FILTER BAR */}
        {/* =================================================================== */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-5">
          {/* Top Row: Search & Assignee Filter */}
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
              <input
                type="text"
                placeholder="Search items, bags, or assignees..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-xs sm:text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Assignee / Person Filter Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 no-scrollbar">
              <span className="text-xs font-bold text-slate-400 mr-1 shrink-0">Person:</span>
              {["ALL", "MY", "Dad", "Mom", "Kids / Baby", "Grandparents", "Shared"].map((person) => (
                <button
                  key={person}
                  onClick={() => setAssigneeFilter(person)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                    assigneeFilter === person
                      ? "bg-slate-800 text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {person === "ALL" ? "All Family" : person === "MY" ? "My Items" : person}
                </button>
              ))}
            </div>

            {/* Priority Filter Chips */}
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-xs font-bold text-slate-400 mr-1">Urgency:</span>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700 outline-none cursor-pointer"
              >
                <option value="ALL">All Priorities</option>
                <option value="CRITICAL">🔴 Must-Have</option>
                <option value="IMPORTANT">🟡 Important</option>
                <option value="OPTIONAL">🟢 Optional</option>
              </select>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
                  activeCategory === cat
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-500/20"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                <span>{categoryIcons[cat] || <FaTasks />}</span>
                <span>{cat}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    activeCategory === cat ? "bg-white/20 text-white" : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {cat === "All"
                    ? enrichedItems.length
                    : enrichedItems.filter((i) => i.category === cat).length}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* =================================================================== */}
        {/* CHECKLIST ITEMS LIST */}
        {/* =================================================================== */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm space-y-3">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
              <span>{activeCategory} Checklist Items</span>
              <span className="text-xs font-bold text-slate-400 font-mono">({filteredItems.length})</span>
            </h2>

            {filteredItems.length > 0 && (
              <span className="text-xs text-slate-400">
                Click any item to check/uncheck as packed
              </span>
            )}
          </div>

          {loading ? (
            <div className="py-16 text-center space-y-3">
              <FaSpinner className="text-3xl text-blue-600 animate-spin mx-auto" />
              <p className="text-slate-400 text-xs font-bold">Syncing family items with database...</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-2xl flex items-center justify-center text-xl mx-auto">
                <FaTasks />
              </div>
              <h3 className="font-bold text-slate-700 text-sm">No packing items match your filters</h3>
              <p className="text-slate-400 text-xs max-w-sm mx-auto">
                Add your own item or tap &quot;Smart Packs&quot; to auto-generate recommended family packing lists.
              </p>
              <button
                onClick={() => setIsPresetModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-purple-50 text-purple-700 border border-purple-200 rounded-xl text-xs font-bold hover:bg-purple-100 transition mt-2"
              >
                <FaMagic /> Explore Smart Packs
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredItems.map((item) => {
                const isCritical = item.priority === "CRITICAL";
                return (
                  <div
                    key={item.id}
                    onClick={() => handleToggle(item.id)}
                    className={`flex items-center justify-between p-4 rounded-2xl border transition-all cursor-pointer select-none group ${
                      item.completed
                        ? "bg-slate-50/80 border-slate-100 text-slate-400"
                        : isCritical
                        ? "bg-rose-50/30 border-rose-200 hover:border-rose-300 shadow-sm"
                        : "bg-white border-slate-200/80 hover:border-blue-300 shadow-sm hover:shadow"
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {/* Checkbox */}
                      <div
                        className={`w-6 h-6 rounded-xl flex items-center justify-center border transition-all shrink-0 ${
                          item.completed
                            ? "bg-emerald-500 border-emerald-500 text-white shadow-sm"
                            : isCritical
                            ? "border-rose-400 bg-white"
                            : "border-slate-300 bg-white group-hover:border-blue-500"
                        }`}
                      >
                        {item.completed && <FaCheck className="text-xs" />}
                      </div>

                      {/* Text & Meta Badges */}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`font-bold text-sm transition-all truncate ${
                              item.completed ? "line-through text-slate-400 font-normal" : "text-slate-800"
                            }`}
                          >
                            {item.text}
                          </span>

                          {/* Priority Badge */}
                          {item.priority === "CRITICAL" && (
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-rose-100 text-rose-700 border border-rose-200 flex items-center gap-1">
                              <FaExclamationTriangle className="text-[9px]" /> Must-Have
                            </span>
                          )}

                          {/* Category Badge */}
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-bold">
                            {item.category}
                          </span>

                          {/* Bag Location Badge */}
                          {item.bag && (
                            <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md font-semibold flex items-center gap-1">
                              <FaSuitcase className="text-[9px]" /> {item.bag}
                            </span>
                          )}

                          {/* Assignee Badge */}
                          {item.assignee && (
                            <span className="text-[10px] bg-purple-50 text-purple-700 px-2 py-0.5 rounded-md font-semibold flex items-center gap-1">
                              <FaUserCheck className="text-[9px]" /> {item.assignee}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1 shrink-0 ml-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditModal(item);
                        }}
                        aria-label="Edit item"
                        className="text-slate-300 hover:text-blue-600 p-2 transition rounded-xl hover:bg-blue-50"
                      >
                        <FaEdit className="text-sm" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteItem(item.id);
                        }}
                        aria-label="Delete item"
                        className="text-slate-300 hover:text-rose-500 p-2 transition rounded-xl hover:bg-rose-50"
                      >
                        <FaTrash className="text-sm" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* =================================================================== */}
        {/* SMART PACKS PRESET MODAL */}
        {/* =================================================================== */}
        {isPresetModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
              <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-black uppercase tracking-wider text-purple-600 bg-purple-50 px-3 py-1 rounded-full">
                    Family Trip Templates
                  </span>
                  <h3 className="text-2xl font-black text-slate-800 mt-2">
                    Curated Smart Packing Packs
                  </h3>
                  <p className="text-slate-500 text-xs mt-1">
                    Select any specialized kit to automatically load items, bags, and assignees into this trip.
                  </p>
                </div>
                <button
                  onClick={() => setIsPresetModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 text-lg font-bold p-1 rounded-lg hover:bg-slate-100"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {familyPresetPacks.map((pack) => (
                  <div
                    key={pack.id}
                    className="p-5 rounded-2xl border border-slate-200 hover:border-purple-300 bg-slate-50/50 hover:bg-purple-50/20 transition space-y-3 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-3xl">{pack.emoji}</span>
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-200/80 text-slate-700">
                          {pack.badge}
                        </span>
                      </div>
                      <h4 className="font-extrabold text-slate-900 text-base mt-2">{pack.title}</h4>
                      <p className="text-xs text-slate-500 mt-1">
                        Includes {pack.items.length} curated essentials ({pack.items[0]?.text.split(" ")[0]}... etc.)
                      </p>
                    </div>

                    <button
                      onClick={() => handleApplyPresetPack(pack)}
                      className="w-full py-2 bg-slate-900 hover:bg-purple-700 text-white rounded-xl text-xs font-bold shadow transition flex items-center justify-center gap-1.5"
                    >
                      <FaPlus className="text-[10px]" /> Add Pack ({pack.items.length} Items)
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setIsPresetModalOpen(false)}
                  className="px-5 py-2.5 bg-slate-100 text-slate-600 font-bold text-xs rounded-xl hover:bg-slate-200 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* ADD ITEM MODAL */}
        {/* =================================================================== */}
        {isAddModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-xl font-black text-slate-800">Add Packing Item</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Assign luggage and urgency level</p>
                </div>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleAddItem} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Item Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Aadhaar cards, Swimming goggles, Stroller"
                    value={newItemText}
                    onChange={(e) => setNewItemText(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none font-medium"
                    autoFocus
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Category
                    </label>
                    <select
                      value={newItemCategory}
                      onChange={(e) => setNewItemCategory(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-bold bg-white outline-none"
                    >
                      {categories.filter((c) => c !== "All").map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Assigned Person
                    </label>
                    <select
                      value={newItemAssignee}
                      onChange={(e) => setNewItemAssignee(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-bold bg-white outline-none"
                    >
                      {tripMembers.map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Priority / Urgency
                    </label>
                    <select
                      value={newItemPriority}
                      onChange={(e) => setNewItemPriority(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-bold bg-white outline-none"
                    >
                      <option value="CRITICAL">🔴 Must-Have</option>
                      <option value="IMPORTANT">🟡 Important</option>
                      <option value="OPTIONAL">🟢 Optional</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Luggage Bag
                    </label>
                    <select
                      value={newItemBag}
                      onChange={(e) => setNewItemBag(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-bold bg-white outline-none"
                    >
                      {bagOptions.map((b) => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition shadow-md shadow-blue-500/20"
                  >
                    Add to Checklist
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* =================================================================== */}
        {/* EDIT ITEM MODAL */}
        {/* =================================================================== */}
        {editingItem && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-5">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h3 className="text-xl font-black text-slate-800">Edit Packing Item</h3>
                <button
                  onClick={() => setEditingItem(null)}
                  className="text-slate-400 hover:text-slate-600 font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveEdit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Item Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Category
                    </label>
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-bold bg-white outline-none"
                    >
                      {categories.filter((c) => c !== "All").map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Assigned Person
                    </label>
                    <select
                      value={editAssignee}
                      onChange={(e) => setEditAssignee(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-bold bg-white outline-none"
                    >
                      {tripMembers.map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Priority / Urgency
                    </label>
                    <select
                      value={editPriority}
                      onChange={(e) => setEditPriority(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-bold bg-white outline-none"
                    >
                      <option value="CRITICAL">🔴 Must-Have</option>
                      <option value="IMPORTANT">🟡 Important</option>
                      <option value="OPTIONAL">🟢 Optional</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Luggage Bag
                    </label>
                    <select
                      value={editBag}
                      onChange={(e) => setEditBag(e.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-2.5 text-xs font-bold bg-white outline-none"
                    >
                      {bagOptions.map((b) => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => setEditingItem(null)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition shadow-sm"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ── AI SMART PACKING MODAL ── */}
        <AIPackingModal
          isOpen={isAIPackModalOpen}
          onClose={() => setIsAIPackModalOpen(false)}
          onAddItems={handleAddAIItems}
        />
      </div>
    </DashboardLayout>
  );
}

export default ChecklistPage;
