// TravelSync AI Intelligence Service
// Powered by Google Gemini API with smart intelligent fallback engine for zero-setup, zero-downtime execution!

const DEFAULT_DESTINATIONS_DATA = {
  goa: {
    title: "Goa Beach & Coastal Getaway",
    highlights: ["Baga & Anjuna Beach Shacks", "Dudhsagar Waterfalls Trek", "Old Goa Portuguese Cathedrals", "Chapora Fort Sunset"],
    foods: ["Goan Fish Curry Thali", "Prawn Balchão", "Bebinca Dessert", "Poi Bread & Chorizo"],
    budgetDaily: { budget: 2200, moderate: 4800, luxury: 12000 },
    bestSeason: "November to March (Pleasant breeze and open shacks)",
    etiquette: "Respect local dress codes outside beach areas. Rent scooters from licensed yellow-black plate vendors.",
  },
  manali: {
    title: "Manali & Solang Valley Mountain Odyssey",
    highlights: ["Solang Valley Paragliding", "Rohtang / Atal Tunnel Snow Point", "Old Manali Hippie Cafes", "Jogini Waterfall Hike"],
    foods: ["Siddu with Ghee", "Himachali Trout Fish", "Tudkiya Bhat", "Hot Tibetan Thukpa"],
    budgetDaily: { budget: 2500, moderate: 5500, luxury: 14000 },
    bestSeason: "October to June (Snow in winter, pleasant in summer)",
    etiquette: "Carry thermal layers. Strictly avoid littering plastic in fragile Himalayan ecosystems.",
  },
  kerala: {
    title: "Kerala Backwaters & Misty Hills",
    highlights: ["Alleppey Houseboat Cruise", "Munnar Tea Garden Treks", "Varkala Cliff Sunset", "Periyar Wildlife Sanctuary"],
    foods: ["Kerala Sadya on Banana Leaf", "Appam with Ishtu", "Karimeen Pollichathu", "Malabar Parotta"],
    budgetDaily: { budget: 2400, moderate: 5200, luxury: 13500 },
    bestSeason: "September to March (Lush green post-monsoon)",
    etiquette: "Remove footwear before entering temples. Keep backwaters pristine during houseboat stays.",
  },
  jaipur: {
    title: "Jaipur & Royal Rajasthan Circuit",
    highlights: ["Amer Fort Elephant / Jeep Ride", "Hawa Mahal & City Palace", "Nahargarh Sunset Fort View", "Chokhi Dhani Cultural Village"],
    foods: ["Dal Baati Churma", "Pyaaz Kachori at Rawat", "Laal Maas", "Ghevar Sweets"],
    budgetDaily: { budget: 2000, moderate: 4500, luxury: 11000 },
    bestSeason: "October to March (Pleasant desert winter)",
    etiquette: "Dress modestly when touring historic forts. Bargain respectfully at Johari & Bapu Bazaars.",
  },
  ladakh: {
    title: "Leh Ladakh High Altitude Expedition",
    highlights: ["Pangong Tso Blue Lake", "Nubra Valley Double Hump Camels", "Khardung La Pass (17,982 ft)", "Magnetic Hill & Hall of Fame"],
    foods: ["Thukpa & Momos", "Butter Tea (Gur Gur Chai)", "Skyu Vegetable Stew", "Khambir Bread"],
    budgetDaily: { budget: 3200, moderate: 6800, luxury: 16000 },
    bestSeason: "May to September (Road passes open and snow clears)",
    etiquette: "Mandatory 48-hour acclimatization in Leh. Carry Diamox and valid Inner Line Permits (ILP).",
  },
};

class AIService {
  constructor() {
    this.apiKey = import.meta.env.VITE_GEMINI_API_KEY || localStorage.getItem("travelsync_gemini_key") || "";
  }

  setApiKey(key) {
    this.apiKey = key;
    localStorage.setItem("travelsync_gemini_key", key);
  }

  getApiKey() {
    return this.apiKey;
  }

  // Universal Chat with SyncAI Copilot
  async chatWithSyncAI(prompt, conversationHistory = []) {
    // If Gemini API Key exists, call Gemini REST API
    if (this.apiKey) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this.apiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts: [
                    {
                      text: `You are 'TravelSync Concierge', the smart travel planner and group trip companion for TravelSync. 
                      Assist the traveler with actionable, structured, encouraging, and friendly travel advice. 
                      Use emojis, bullet points, budget calculations, and clear step-by-step guidance.
                      User question: "${prompt}"`,
                    },
                  ],
                },
              ],
            }),
          }
        );
        const data = await response.json();
        if (data.candidates && data.candidates[0]?.content?.parts[0]?.text) {
          return data.candidates[0].content.parts[0].text;
        }
      } catch (err) {
        console.warn("Gemini API call failed, falling back to smart engine:", err);
      }
    }

    // Smart Fallback Engine: High quality instant contextual response
    await new Promise((resolve) => setTimeout(resolve, 600)); // Natural simulated thinking
    return this.generateSmartChatResponse(prompt);
  }

  // 1-Click Complete Day-by-Day Itinerary Planner
  async generateItinerary({
    destination = "Goa",
    days = 3,
    budgetTier = "Moderate",
    travelStyle = "Friends & Adventure",
    interests = ["Beaches", "Food", "Sightseeing"],
  }) {
    const key = destination.toLowerCase().trim();
    const matched = Object.keys(DEFAULT_DESTINATIONS_DATA).find((k) => key.includes(k));
    const destInfo = matched
      ? DEFAULT_DESTINATIONS_DATA[matched]
      : {
          title: `${destination} Explorer Journey`,
          highlights: [`Top Iconic Landmarks in ${destination}`, `Scenic viewpoints & photography`, `Local cultural exploration`, `Sunset & culinary night`],
          foods: [`Traditional local platter of ${destination}`, `Popular street food delicacies`, `Signature desserts & beverages`],
          budgetDaily: { budget: 2200, moderate: 4800, luxury: 12000 },
          bestSeason: "September to April (Ideal exploration climate)",
          etiquette: `Respect local customs and check opening hours of monuments in ${destination}.`,
        };

    const costPerDay =
      budgetTier.toLowerCase().includes("budget")
        ? destInfo.budgetDaily.budget
        : budgetTier.toLowerCase().includes("luxury")
        ? destInfo.budgetDaily.luxury
        : destInfo.budgetDaily.moderate;

    const totalEstimatedBudget = costPerDay * Number(days);

    const daySchedules = [];
    for (let i = 1; i <= Math.min(Number(days), 7); i++) {
      let title = "";
      let morning = "";
      let afternoon = "";
      let evening = "";
      let dinner = "";

      if (i === 1) {
        title = `Arrival & Settling into ${destination}`;
        morning = `Check-in, freshen up, and enjoy welcome breakfast at a nearby cafe.`;
        afternoon = `Orientation walk and visit to ${destInfo.highlights[0] || "central district"}.`;
        evening = `Golden hour sunset at top viewpoint, photography, and light street snacks.`;
        dinner = `Dinner feasting on authentic ${destInfo.foods[0] || "local specialty"}.`;
      } else if (i === 2) {
        title = `Deep Heritage, Adventure & Thrills`;
        morning = `Early morning excursion to ${destInfo.highlights[1] || "nature scenic reserve"} with cool morning breeze.`;
        afternoon = `Local craft market shopping, museum/monument tour, and lunch with ${destInfo.foods[1] || "regional dishes"}.`;
        evening = `Adventure activity or leisure stroll around ${destInfo.highlights[2] || "historic quarter"}.`;
        dinner = `Vibrant night market dining and live acoustic music.`;
      } else if (i === 3) {
        title = `Offbeat Hidden Gems & Panoramic Views`;
        morning = `Trek or scenic drive to secluded lookout point away from typical crowds.`;
        afternoon = `Relaxing lunch with ${destInfo.foods[2] || "desserts and treats"}, souvenir shopping.`;
        evening = `Farewell sunset celebration with group photos & memory capture.`;
        dinner = `Celebratory rooftop dinner overlooking the illuminated city skyline.`;
      } else {
        title = `Day ${i}: Coastal Escapes & Leisure`;
        morning = `Morning bicycle or walking trail around lush surroundings.`;
        afternoon = `Water sports, museum visits, or wellness spa relaxation.`;
        evening = `Cozy sunset cafe crawl and group conversations.`;
        dinner = `Fine-dining fusion dinner with regional drinks.`;
      }

      daySchedules.push({
        dayNumber: i,
        title,
        slots: [
          { time: "08:30 AM", period: "Morning", title: "Morning Kickoff", desc: morning, cost: `₹${Math.round(costPerDay * 0.15)}` },
          { time: "01:00 PM", period: "Afternoon", title: "Afternoon Sightseeing & Lunch", desc: afternoon, cost: `₹${Math.round(costPerDay * 0.35)}` },
          { time: "05:30 PM", period: "Evening", title: "Sunset Leisure & Vibe", desc: evening, cost: `₹${Math.round(costPerDay * 0.2)}` },
          { time: "08:30 PM", period: "Night", title: "Group Dinner & Nightlife", desc: dinner, cost: `₹${Math.round(costPerDay * 0.3)}` },
        ],
      });
    }

    return {
      destination,
      durationDays: Number(days),
      budgetTier,
      travelStyle,
      estimatedTotalCost: totalEstimatedBudget,
      currency: "INR",
      summary: `A customized ${days}-day ${budgetTier.toLowerCase()} trip designed for ${travelStyle.toLowerCase()} featuring ${interests.join(", ")}.`,
      bestSeason: destInfo.bestSeason,
      localEtiquette: destInfo.etiquette,
      mustTryFoods: destInfo.foods,
      costBreakdown: {
        stay: Math.round(totalEstimatedBudget * 0.4),
        food: Math.round(totalEstimatedBudget * 0.28),
        transport: Math.round(totalEstimatedBudget * 0.18),
        activities: Math.round(totalEstimatedBudget * 0.14),
      },
      days: daySchedules,
    };
  }

  // AI Packing Checklist Generator
  generatePackingChecklist({ destination = "Goa", days = 3, season = "Sunny / Summer", companions = "Friends" }) {
    const isCold = season.toLowerCase().includes("cold") || season.toLowerCase().includes("snow") || destination.toLowerCase().includes("manali") || destination.toLowerCase().includes("ladakh");
    const isRainy = season.toLowerCase().includes("rain") || season.toLowerCase().includes("monsoon");

    return [
      {
        category: "Documents & Essentials",
        items: [
          { text: "Government Photo ID (Aadhaar / Passport / Voter ID)", priority: "CRITICAL", bag: "Handbag" },
          { text: "Vehicle Driving License (Original & Digilocker)", priority: "CRITICAL", bag: "Handbag" },
          { text: "Trip Bookings & Hotel Confirmation PDFs", priority: "CRITICAL", bag: "Handbag" },
          { text: "Emergency Cash (₹3,000 in small denominations)", priority: "IMPORTANT", bag: "Handbag" },
        ],
      },
      {
        category: "Clothing & Footwear",
        items: isCold
          ? [
              { text: "Windproof & Water-resistant Heavy Jacket", priority: "CRITICAL", bag: "Main Bag" },
              { text: "2x Thermal Inner Tops & Bottoms", priority: "CRITICAL", bag: "Main Bag" },
              { text: "Warm Woolen Beanie & Neck Warmer", priority: "IMPORTANT", bag: "Main Bag" },
              { text: "Waterproof Grippy Trekking Boots", priority: "CRITICAL", bag: "Footwear" },
              { text: "Woolen Socks (4 pairs) & Fleece Gloves", priority: "IMPORTANT", bag: "Main Bag" },
            ]
          : isRainy
          ? [
              { text: "Quick-Dry Breathable T-Shirts (3-4x)", priority: "CRITICAL", bag: "Main Bag" },
              { text: "Waterproof Rain Poncho or Windbreaker", priority: "CRITICAL", bag: "Handbag" },
              { text: "Water-resistant Trekking Sandals / Crocs", priority: "CRITICAL", bag: "Footwear" },
              { text: "Dry Bags / Zip Locks for Mobile & Electronics", priority: "CRITICAL", bag: "Handbag" },
              { text: "Lightweight Quick-Dry Cargo Pants", priority: "IMPORTANT", bag: "Main Bag" },
            ]
          : [
              { text: "Light Cotton / Linen Breathable Shirts & Tees", priority: "IMPORTANT", bag: "Main Bag" },
              { text: "Swimwear / Board Shorts & UV Rashguard", priority: "IMPORTANT", bag: "Main Bag" },
              { text: "Comfortable Walking Sneakers & Flip-Flops", priority: "CRITICAL", bag: "Footwear" },
              { text: "Polarized UV Sunglasses & Sun Hat", priority: "IMPORTANT", bag: "Handbag" },
              { text: "Light Evening Cardigan or Cotton Stole", priority: "OPTIONAL", bag: "Main Bag" },
            ],
      },
      {
        category: "Electronics & Gadgets",
        items: [
          { text: "High Capacity Power Bank (20,000mAh) + Cables", priority: "CRITICAL", bag: "Handbag" },
          { text: "Multi-Port Fast Wall Charger", priority: "CRITICAL", bag: "Handbag" },
          { text: "Noise-Cancelling Earbuds / Headphones", priority: "IMPORTANT", bag: "Handbag" },
          { text: "Car Mobile Holder & 12V Fast Charger", priority: "IMPORTANT", bag: "Car / Bag" },
          { text: "Waterproof Phone Pouch (for beach/waterfalls)", priority: "IMPORTANT", bag: "Handbag" },
        ],
      },
      {
        category: "Health & First-Aid Kit",
        items: [
          { text: "Motion Sickness Tablets (Ondansetron / Avomine)", priority: "CRITICAL", bag: "Handbag" },
          { text: "ORS Electrolyte Sachets & Paracetamol", priority: "CRITICAL", bag: "Handbag" },
          { text: "Band-Aids, Antiseptic Cream & Pain Relief Spray", priority: "IMPORTANT", bag: "Handbag" },
          { text: "Mosquito Repellent Cream (Odomos)", priority: "IMPORTANT", bag: "Handbag" },
          { text: "High SPF 50+ Sunscreen Lotion", priority: "IMPORTANT", bag: "Handbag" },
        ],
      },
    ];
  }

  // Smart Budget Settlement Optimizer
  optimizeBudget({ totalBudget = 30000, currentSpent = 18000, members = ["You", "Rahul", "Priya", "Amit"] }) {
    const remaining = totalBudget - currentSpent;
    const spentPercent = Math.round((currentSpent / totalBudget) * 100);
    const perPersonShare = Math.round(currentSpent / members.length);

    let status = "HEALTHY";
    let message = "Your trip budget is well balanced! You are pacing comfortably within limits.";
    if (spentPercent > 85) {
      status = "CRITICAL";
      message = "You have utilized over 85% of total budget! Recommended: Prioritize shared meals and free sunset viewpoints.";
    } else if (spentPercent > 65) {
      status = "MODERATE";
      message = "Spending is pacing slightly higher than planned. Watch out for miscellaneous private cab costs.";
    }

    return {
      status,
      message,
      totalBudget,
      currentSpent,
      remaining,
      spentPercent,
      perPersonShare,
      aiTips: [
        "Fuel & Toll Sharing: Always pay Fastag and highway tolls from a unified UPI kitty to simplify tracking.",
        "Meal Buffers: Family restaurants often offer unlimited thalis at 40% lower cost than boutique tourist shacks.",
        "Pre-book Adventure Tickets: Paragliding and boat rides are up to 25% cheaper when reserved at official counters.",
      ],
      suggestedSettlement: [
        { from: members[1] || "Rahul", to: members[0] || "You", amount: Math.round(perPersonShare * 0.4), reason: "Hotel Room Advance" },
        { from: members[2] || "Priya", to: members[0] || "You", amount: Math.round(perPersonShare * 0.3), reason: "Highway Fuel & Tolls" },
      ],
    };
  }

  // Internal smart reply generator
  generateSmartChatResponse(prompt) {
    const query = prompt.toLowerCase();

    if (query.includes("pack") || query.includes("checklist") || query.includes("luggage")) {
      return `🎒 **Smart Packing Recommendations:**\n\n1. **Essential Documents:** Aadhaar/Passport, Digilocker driving license, hotel PDFs, ₹3,000 cash for tolls.\n2. **Electronics:** 20,000mAh Power bank, multi-pin travel adapter, car dash mount.\n3. **Medical:** ORS electrolytes, motion sickness pills (Avomine), Paracetamol, Band-aids, Mosquito spray.\n4. **Attire:** Quick-dry garments, slip-resistant shoes, polarized sunglasses.\n\n💡 *Tip:* Check our **Checklist** page for full 1-click packing lists!`;
    }

    if (query.includes("split") || query.includes("budget") || query.includes("expense") || query.includes("money")) {
      return `💰 **Expense & Split Advice:**\n\n- **Fair Group Formula:** Set up a common kitty where each member deposits an upfront ₹2,000 for incidental snacks, toll booths, and tea breaks.\n- **Uneven Meals:** Log individual alcohol/dessert orders separately on the TravelSync **Budget** page to avoid friction.\n- **Fuel Strategy:** Fill tank to full at starting point and calculate split at final drop-off.\n\n✨ Head to the **Budget & Split** tab to calculate exact settlement paths!`;
    }

    if (query.includes("goa") || query.includes("beach")) {
      return `🌊 **Goa Insider Guide:**\n\n- **Best Sunsets:** Chapora Fort ramparts, Thalassa Siolim, or Cabo de Rama cliff in South Goa.\n- **Must-Eats:** Fish Thali at Anand Seafood (Anjuna), Pork Sorpotel, and Bebinca at Martin's Corner.\n- **Hidden Gem:** Butterfly Beach boat ride from Palolem & Divar Island heritage cycling tour.\n- **Route Tip:** Take the Atal Setu bridge to bypass Panaji traffic!`;
    }

    if (query.includes("manali") || query.includes("himachal") || query.includes("mountain") || query.includes("ladakh")) {
      return `🏔️ **Mountain Expedition Tips:**\n\n- **Acclimatization:** Drink 3+ liters of water daily; avoid rapid ascents above 10,000 ft.\n- **Packing:** 3-layer system (Thermal base + Fleece mid-layer + Windproof outer jacket).\n- **Must-visit:** Jogini Waterfalls hike (takes ~45 mins from Vashisht), Atal Tunnel North Portal view.\n- **Local Cuisine:** Try hot Siddu dipped in pure ghee and trout fish in Old Manali.`;
    }

    return `✨ **Travel Concierge Companion:**\n\nI'm ready to assist your travel plans! Here are a few ways I can help:\n\n1. 🗺️ **Full Itinerary:** Tell me *"Plan 4 days in Kerala for 4 friends under ₹25k"*\n2. 🎒 **Packing Guide:** Ask *"What should I pack for monsoon trekking?"*\n3. 💸 **Fair Expense Split:** Ask *"How to split hotel and fuel bills fairly?"*\n4. 📢 **Group Update:** Ask *"Draft a departure reminder message for WhatsApp"*`;
  }
}

export const aiService = new AIService();
