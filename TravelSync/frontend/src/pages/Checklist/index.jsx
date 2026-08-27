import { useState, useEffect } from "react";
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
import { getTrips } from "../../api/tripApi";

const categoryIcons = {
  All: <FaTasks />,
  Documents: <FaPassport />,
  Clothing: <FaTshirt />,
  Electronics: <FaLaptop />,
  Toiletries: <FaPumpSoap />,
  Health: <FaFirstAid />,
};

function ChecklistPage() {
  const { t } = useTranslation();
  const [items, setItems] = useState([]);
  const [trips, setTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All");
  const [newItemText, setNewItemText] = useState("");
  const [newItemCategory, setNewItemCategory] = useState("Documents");

  // Editing state
  const [editingItem, setEditingItem] = useState(null);
  const [editText, setEditText] = useState("");
  const [editCategory, setEditCategory] = useState("Documents");

  const categories = ["All", "Documents", "Clothing", "Electronics", "Toiletries", "Health"];

  // Fetch Trips
  useEffect(() => {
    const loadTrips = async () => {
      try {
        const res = await getTrips();
        if (res.data && Array.isArray(res.data)) {
          setTrips(res.data);
        }
      } catch (err) {
        console.warn("Failed to load trips for checklist:", err);
      }
    };
    loadTrips();
  }, []);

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

  useEffect(() => {
    loadChecklist(selectedTripId);
  }, [selectedTripId]);

  const totalItems = items.length;
  const completedItems = items.filter((i) => i.completed).length;
  const progress = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const filteredItems =
    activeCategory === "All"
      ? items
      : items.filter((i) => i.category === activeCategory);

  const handleToggle = async (id) => {
    // Optimistic toggle
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );

    try {
      await toggleChecklistItem(id);
    } catch (err) {
      console.error("Failed to toggle checklist item in database:", err);
      loadChecklist(selectedTripId);
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!newItemText.trim()) return;

    const payload = {
      text: newItemText.trim(),
      category: newItemCategory,
      tripId: selectedTripId ? Number(selectedTripId) : null,
      completed: false,
    };

    setNewItemText("");

    try {
      const res = await addChecklistItem(payload);
      if (res.data) {
        setItems((prev) => [...prev, res.data]);
      } else {
        loadChecklist(selectedTripId);
      }
    } catch (err) {
      console.error("Failed to add checklist item to database:", err);
      alert("Error adding item to database. Please make sure you are logged in.");
    }
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setEditText(item.text);
    setEditCategory(item.category || "Documents");
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editText.trim() || !editingItem) return;

    const payload = {
      text: editText.trim(),
      category: editCategory,
      completed: editingItem.completed,
    };

    setItems((prev) =>
      prev.map((item) =>
        item.id === editingItem.id ? { ...item, ...payload } : item
      )
    );

    setEditingItem(null);

    try {
      await updateChecklistItem(editingItem.id, payload);
    } catch (err) {
      console.error("Failed to update checklist item in database:", err);
      loadChecklist(selectedTripId);
    }
  };

  const handleDeleteItem = async (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));

    try {
      await deleteChecklistItem(id);
      console.log(`Checklist item ${id} deleted from database.`);
    } catch (err) {
      console.error(`Failed to delete checklist item ${id} from database:`, err);
      alert("Error deleting item from database. Reloading items...");
      loadChecklist(selectedTripId);
    }
  };

  const handleResetChecklist = async () => {
    if (window.confirm("Uncheck all items in the list?")) {
      setItems((prev) => prev.map((i) => ({ ...i, completed: false })));
      try {
        await resetChecklist(selectedTripId ? Number(selectedTripId) : null);
      } catch (err) {
        console.error("Failed to reset checklist progress in database:", err);
        loadChecklist(selectedTripId);
      }
    }
  };

  const handleSeedDefaults = async () => {
    if (!selectedTripId) {
      alert("Please select a trip first from the dropdown above to load a packing template.");
      return;
    }

    try {
      setActionLoading(true);
      const res = await seedDefaultChecklist(Number(selectedTripId));
      if (res.data && Array.isArray(res.data)) {
        setItems(res.data);
      } else {
        loadChecklist(selectedTripId);
      }
    } catch (err) {
      console.error("Failed to seed default checklist in database:", err);
      alert("Error generating packing template in database.");
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-6xl mx-auto pb-12">
        {/* Header & Trip Filter */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
              {t('checklist.title', 'Shared Packing Checklist')}
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {t('checklist.subtitle', 'Ensure nothing is left behind. Categorized packing checklists for all members.')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Trip Selector Dropdown */}
            <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-gray-200 shadow-sm flex-1 md:flex-initial">
              <FaPlaneDeparture className="text-blue-600 text-sm" />
              <select
                value={selectedTripId}
                onChange={(e) => setSelectedTripId(e.target.value)}
                className="text-xs sm:text-sm font-semibold text-slate-700 bg-transparent outline-none cursor-pointer"
              >
                <option value="">All Packing Lists (Global)</option>
                {trips.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.destination || t.title}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleResetChecklist}
              disabled={totalItems === 0}
              className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition"
            >
              <FaUndo className="text-xs" /> Reset Progress
            </button>
          </div>
        </div>

        {/* Progress Card */}
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 rounded-3xl p-8 text-white shadow-lg shadow-blue-500/10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <p className="text-xs uppercase font-bold tracking-wider text-blue-100">
                Team Packing Readiness
              </p>
              <h2 className="text-3xl font-extrabold mt-1">
                {completedItems} of {totalItems} Items Packed
              </h2>
              <p className="text-blue-100 text-sm mt-2">
                {totalItems === 0
                  ? "Your checklist is currently empty. Add custom items or load the recommended template below!"
                  : progress === 100
                  ? "🎉 Everything is packed! All team members are ready to go!"
                  : `${totalItems - completedItems} items remaining on your checklist.`}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-5xl font-black">{progress}%</div>
            </div>
          </div>

          <div className="w-full h-3 bg-white/20 rounded-full mt-6 overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Empty State / Seed Defaults Banner if 0 items */}
        {totalItems === 0 && !loading && (
          <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-blue-100 rounded-3xl p-8 text-center space-y-4 shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-xl mx-auto shadow-md shadow-blue-500/20">
              <FaMagic />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-lg">
                No items in this shared checklist
              </h3>
              <p className="text-gray-500 text-sm mt-1 max-w-md mx-auto">
                {selectedTripId
                  ? "Trip leaders & admins can generate an essential packing list template for all members with 1 click."
                  : "Select a specific trip from the dropdown above to auto-generate a packing template, or add your own items below."}
              </p>
            </div>
            {selectedTripId && (
              <button
                onClick={handleSeedDefaults}
                disabled={actionLoading}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-semibold text-sm shadow-md transition disabled:opacity-50"
              >
                <FaMagic /> {actionLoading ? "Saving to Database..." : "Set Packing Template for Team"}
              </button>
            )}
          </div>
        )}

        {/* Category Tabs & Add Item Input */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-6">
          {/* Tabs */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-semibold transition ${
                  activeCategory === cat
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-500/20"
                    : "bg-slate-50 text-gray-600 hover:bg-slate-100"
                }`}
              >
                <span>{categoryIcons[cat]}</span>
                <span>{cat}</span>
              </button>
            ))}
          </div>

          {/* Quick Add Form */}
          <form onSubmit={handleAddItem} className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-50">
            <input
              type="text"
              placeholder={`Add new item to ${activeCategory === "All" ? "checklist" : activeCategory}...`}
              value={newItemText}
              onChange={(e) => setNewItemText(e.target.value)}
              className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />

            <select
              value={newItemCategory}
              onChange={(e) => setNewItemCategory(e.target.value)}
              className="border border-gray-200 rounded-xl px-4 py-3 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            >
              <option value="Documents">Documents</option>
              <option value="Clothing">Clothing</option>
              <option value="Electronics">Electronics</option>
              <option value="Toiletries">Toiletries</option>
              <option value="Health">Health</option>
            </select>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold text-sm transition shadow-sm"
            >
              <FaPlus /> Add Item
            </button>
          </form>
        </div>

        {/* Checklist List */}
        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm space-y-3">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-slate-800">
              {activeCategory} Items ({filteredItems.length})
            </h2>
          </div>

          {loading ? (
            <div className="py-12 text-center">
              <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-gray-400 text-sm mt-2">Loading items from database...</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <p className="text-gray-400 text-center py-12">No items in this category.</p>
          ) : (
            filteredItems.map((item) => (
              <div
                key={item.id}
                onClick={() => handleToggle(item.id)}
                className={`flex items-center justify-between p-4 rounded-2xl border transition cursor-pointer ${
                  item.completed
                    ? "bg-slate-50 border-gray-100 text-gray-400"
                    : "bg-white border-gray-200 hover:border-blue-300 shadow-sm"
                }`}
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-6 h-6 rounded-lg flex items-center justify-center border transition ${
                      item.completed
                        ? "bg-emerald-500 border-emerald-500 text-white"
                        : "border-gray-300 bg-white"
                    }`}
                  >
                    {item.completed && <FaCheckCircle className="text-sm" />}
                  </div>

                  <div>
                    <span
                      className={`font-semibold text-sm transition-all ${
                        item.completed ? "line-through text-gray-400" : "text-slate-800"
                      }`}
                    >
                      {item.text}
                    </span>
                    <span className="ml-3 text-xs bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-medium">
                      {item.category}
                    </span>
                    {item.creatorName && (
                      <span className="ml-2 text-xs text-gray-400 font-normal inline-flex items-center gap-1">
                        <FaUserCheck className="text-blue-500 text-[10px]" /> {item.creatorName}
                      </span>
                    )}
                    {item.tripDestination && (
                      <span className="ml-2 text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-medium">
                        📍 {item.tripDestination}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditModal(item);
                    }}
                    aria-label="Edit item"
                    className="text-gray-300 hover:text-blue-600 p-2 transition rounded-lg hover:bg-blue-50"
                  >
                    <FaEdit className="text-sm" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteItem(item.id);
                    }}
                    aria-label="Delete item"
                    className="text-gray-300 hover:text-red-500 p-2 transition rounded-lg hover:bg-red-50"
                  >
                    <FaTrash className="text-sm" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* EDIT ITEM MODAL */}
        {editingItem && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                <h3 className="text-xl font-bold text-slate-800">Edit Checklist Item</h3>
                <button
                  onClick={() => setEditingItem(null)}
                  className="text-gray-400 hover:text-gray-600 text-lg font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveEdit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Item Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Category
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl p-3 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="Documents">Documents</option>
                    <option value="Clothing">Clothing</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Toiletries">Toiletries</option>
                    <option value="Health">Health</option>
                  </select>
                </div>

                <div className="flex justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setEditingItem(null)}
                    className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-semibold text-sm hover:bg-slate-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition shadow-sm"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default ChecklistPage;
