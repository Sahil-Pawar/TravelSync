import { useState } from "react";
import { aiService } from "../../services/aiService";
import { soundFx } from "../../utils/soundEffects";
import { FaMagic, FaTimes, FaCheck, FaSuitcase, FaCloudSun, FaPlus } from "react-icons/fa";
import toast from "react-hot-toast";

export default function AIPackingModal({ isOpen, onClose, onAddItems }) {
  const [destination, setDestination] = useState("Goa");
  const [season, setSeason] = useState("Sunny / Beach");
  const [days, setDays] = useState(3);
  const [generatedPack, setGeneratedPack] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  if (!isOpen) return null;

  const handleGenerate = () => {
    soundFx.playEngineRev();
    setIsGenerating(true);
    setTimeout(() => {
      const pack = aiService.generatePackingChecklist({
        destination,
        days,
        season,
      });
      setGeneratedPack(pack);
      setIsGenerating(false);
      soundFx.playLaunchChime();
      toast.success("Smart packing checklist generated! 🎒");
    }, 400);
  };

  const handleApplyAll = () => {
    if (!generatedPack) return;
    const flatItems = [];
    generatedPack.forEach((cat) => {
      cat.items.forEach((item) => {
        flatItems.push({
          title: item.text,
          category: cat.category.split(" ")[0], // e.g. Documents, Clothing
          priority: item.priority,
          bag: item.bag,
          completed: false,
        });
      });
    });

    if (onAddItems) onAddItems(flatItems);
    soundFx.playLaunchChime();
    toast.success(`Added ${flatItems.length} curated items to your checklist! ✅`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in select-none">
      <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-lg">
              <FaMagic className="text-amber-300" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white">Smart Packing Assistant</h3>
              <p className="text-xs text-blue-100">Predicts packing requirements based on destination &amp; weather</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition"
          >
            <FaTimes />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto flex-1 no-scrollbar">
          {/* Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700">Destination</label>
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Goa, Manali, Ladakh"
                className="w-full mt-1 px-3 py-2 text-xs font-bold rounded-xl border border-slate-200 outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700">Weather / Climate</label>
              <select
                value={season}
                onChange={(e) => setSeason(e.target.value)}
                className="w-full mt-1 px-3 py-2 text-xs font-bold rounded-xl border border-slate-200 outline-none focus:border-blue-600 bg-white"
              >
                <option value="Sunny / Beach">Sunny / Beach (Hot)</option>
                <option value="Cold / Mountain / Snow">Cold / Mountain / Snow</option>
                <option value="Rainy / Monsoon">Rainy / Monsoon</option>
                <option value="Mild / City Walking">Mild / City Walking</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700">Trip Length</label>
              <select
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
                className="w-full mt-1 px-3 py-2 text-xs font-bold rounded-xl border border-slate-200 outline-none focus:border-blue-600 bg-white"
              >
                <option value={2}>2 Days (Weekend)</option>
                <option value={3}>3 Days</option>
                <option value={5}>5 Days</option>
                <option value={7}>7+ Days</option>
              </select>
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full py-3 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 font-extrabold text-xs sm:text-sm border border-blue-200 flex items-center justify-center gap-2 transition"
          >
            <FaMagic />
            <span>{isGenerating ? "Analyzing Climate & Gear..." : "Generate Customized Packing List"}</span>
          </button>

          {/* Generated Categories List */}
          {generatedPack && (
            <div className="space-y-4 pt-2">
              {generatedPack.map((cat, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center justify-between">
                    <span>{cat.category}</span>
                    <span className="text-[10px] text-slate-400 font-bold">{cat.items.length} items</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {cat.items.map((item, itemIdx) => (
                      <div
                        key={itemIdx}
                        className="p-2.5 rounded-xl bg-white border border-slate-100 text-xs flex items-center justify-between shadow-xs"
                      >
                        <span className="font-semibold text-slate-700 truncate pr-2">✓ {item.text}</span>
                        <span
                          className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-md ${
                            item.priority === "CRITICAL"
                              ? "bg-rose-100 text-rose-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {item.bag}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-100 flex items-center justify-between shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition"
          >
            Cancel
          </button>

          {generatedPack && (
            <button
              onClick={handleApplyAll}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-xs sm:text-sm flex items-center gap-2 shadow-md shadow-blue-500/25 transition"
            >
              <FaPlus />
              <span>Import to My Checklist</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
