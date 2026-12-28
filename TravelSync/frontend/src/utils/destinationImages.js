// Curated high-resolution travel photography mapped to popular destinations
// Used purely as visual cover imagery for trip cards, banners, and previews

const DESTINATION_PHOTOS = [
  {
    keywords: ["goa", "baga", "calangute", "panaji", "beach", "alibaug", "konkan", "tarkarli", "malvan", "gokarna", "pondicherry", "andaman"],
    url: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
  },
  {
    keywords: ["manali", "shimla", "himachal", "kullu", "kasol", "dharamshala", "spiti", "ladakh", "leh", "kashmir", "gulmarg", "mountain", "himalaya"],
    url: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=1200&q=80",
  },
  {
    keywords: ["lonavala", "khandala", "mahabaleshwar", "panchgani", "matheran", "ooty", "coorg", "munnar", "hill", "valley", "western ghats", "kodaikanal"],
    url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
  },
  {
    keywords: ["jaipur", "udaipur", "jodhpur", "jaisalmer", "rajasthan", "palace", "fort", "pushkar", "mount abu", "heritage", "hampi"],
    url: "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=1200&q=80",
  },
  {
    keywords: ["kerala", "alleppey", "backwater", "kochi", "wayanad", "thekkady", "kumarakom"],
    url: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
  },
  {
    keywords: ["rishikesh", "haridwar", "varanasi", "nainital", "mussoorie", "dehradun", "uttarakhand", "ganga"],
    url: "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=80",
  },
  {
    keywords: ["tadoba", "jim corbett", "ranthambore", "kaziranga", "safari", "jungle", "wildlife", "forest", "gir"],
    url: "https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=1200&q=80",
  },
  {
    keywords: ["dubai", "abu dhabi", "uae", "city", "singapore", "bangkok", "tokyo", "london", "paris", "new york"],
    url: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80",
  },
  {
    keywords: ["bali", "maldives", "thailand", "phuket", "island", "tropical", "krabi", "sri lanka"],
    url: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80",
  },
  {
    keywords: ["pune", "mumbai", "nashik", "shirdi", "kolhapur", "aurangabad", "ajanta", "ellora"],
    url: "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=1200&q=80",
  },
];

const FALLBACK_PHOTOS = [
  "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1530789253388-582c481c54b0?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
];

export function getDestinationImage(name = "", seed = 0) {
  const query = String(name || "").toLowerCase();
  if (query) {
    const match = DESTINATION_PHOTOS.find((entry) =>
      entry.keywords.some((kw) => query.includes(kw))
    );
    if (match) return match.url;
  }
  const idx = Math.abs(
    typeof seed === "number"
      ? seed
      : String(name || seed)
          .split("")
          .reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  );
  return FALLBACK_PHOTOS[idx % FALLBACK_PHOTOS.length];
}

