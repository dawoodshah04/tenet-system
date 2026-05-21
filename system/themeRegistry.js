/**
 * ADAGDS Theme Registry
 * ─────────────────────
 * Each app slot maps to a category. Each category has 3 completely different
 * visual variants (palette, fonts, brand, data). At generation time the system
 * picks ONE variant at random so every run produces a different look.
 *
 * Structure per variant:
 *   id          – stable identifier used for template folder lookup
 *   variant     – human-readable variant name
 *   appName     – displayed app name
 *   appDescription
 *   branding    – { logoText, tagline }
 *   theme       – { primaryColor, secondaryColor, accentColor,
 *                   backgroundColor, cardColor, headingColor,
 *                   fontFamily, borderRadius }
 *   iconSet     – matches the template folder name under templates/themes/
 *   data        – seed data injected into themeData.js
 */

'use strict';

/* ── Shopping ───────────────────────────────────────────────────────────── */
const SHOPPING_VARIANTS = [
  {
    id: 'shopping', variant: 'emerald',
    appName: 'GreenCart',
    appDescription: 'Modern shopping catalog with curated essentials and fast checkout.',
    branding: { logoText: 'GreenCart', tagline: 'Smart picks, fast checkout' },
    theme: {
      primaryColor: '#10b981', secondaryColor: '#064e3b', accentColor: '#f59e0b',
      backgroundColor: '#0b1210', cardColor: '#111c17', headingColor: '#d1fae5',
      fontFamily: 'Inter', borderRadius: 14,
    },
    iconSet: 'shopping',
    data: {
      categories: ['Fresh', 'Home', 'Electronics', 'Beauty', 'Fitness'],
      products: [
        { id: 'p01', name: 'Organic Olive Oil',   price: 12.5,  rating: 4.6, tag: 'Best Seller' },
        { id: 'p02', name: 'Ceramic Mug Set',      price: 18.0,  rating: 4.4, tag: 'New'         },
        { id: 'p03', name: 'Wireless Earbuds',     price: 59.0,  rating: 4.8, tag: 'Top Rated'   },
        { id: 'p04', name: 'Vitamin C Serum',      price: 22.0,  rating: 4.5, tag: 'Glow'        },
        { id: 'p05', name: 'Yoga Mat Pro',         price: 35.0,  rating: 4.7, tag: 'Eco'         },
      ],
    },
  },
  {
    id: 'shopping', variant: 'violet',
    appName: 'LuxeShop',
    appDescription: 'Premium curated marketplace for elevated everyday living.',
    branding: { logoText: 'LuxeShop', tagline: 'Elevated everyday' },
    theme: {
      primaryColor: '#8b5cf6', secondaryColor: '#3b0764', accentColor: '#f472b6',
      backgroundColor: '#0c0a14', cardColor: '#16132a', headingColor: '#e9d5ff',
      fontFamily: 'Space Grotesk', borderRadius: 18,
    },
    iconSet: 'shopping',
    data: {
      categories: ['Fashion', 'Jewellery', 'Fragrance', 'Art', 'Books'],
      products: [
        { id: 'p01', name: 'Cashmere Scarf',        price: 89.0,  rating: 4.9, tag: 'Exclusive'   },
        { id: 'p02', name: 'Silver Ring',            price: 42.0,  rating: 4.6, tag: 'Bestseller'  },
        { id: 'p03', name: 'Oud Perfume 50ml',       price: 120.0, rating: 4.8, tag: 'Limited'     },
        { id: 'p04', name: 'Watercolour Set',        price: 34.0,  rating: 4.5, tag: 'Art Pick'    },
        { id: 'p05', name: 'Design Classics Vol 2',  price: 55.0,  rating: 4.7, tag: 'Staff Pick'  },
      ],
    },
  },
  {
    id: 'shopping', variant: 'coral',
    appName: 'DailyDrop',
    appDescription: 'Flash sales and daily deals on lifestyle essentials.',
    branding: { logoText: 'DailyDrop', tagline: 'New deals every day' },
    theme: {
      primaryColor: '#f43f5e', secondaryColor: '#881337', accentColor: '#fb923c',
      backgroundColor: '#110608', cardColor: '#1e0d0f', headingColor: '#ffe4e6',
      fontFamily: 'Outfit', borderRadius: 10,
    },
    iconSet: 'shopping',
    data: {
      categories: ['Today\'s Deal', 'Tech', 'Kitchen', 'Sports', 'Outdoor'],
      products: [
        { id: 'p01', name: 'Air Fryer Mini',         price: 45.0,  rating: 4.5, tag: '🔥 Flash'   },
        { id: 'p02', name: 'Smart LED Strip',         price: 18.0,  rating: 4.3, tag: '⚡ Deal'    },
        { id: 'p03', name: 'Protein Shaker',          price: 12.0,  rating: 4.6, tag: '💪 Sport'   },
        { id: 'p04', name: 'Hiking Socks 3-Pack',     price: 9.0,   rating: 4.4, tag: '🏕 Outdoor' },
        { id: 'p05', name: 'Bamboo Cutting Board',    price: 22.0,  rating: 4.7, tag: '🌿 Eco'     },
      ],
    },
  },
];

/* ── Cargo ──────────────────────────────────────────────────────────────── */
const CARGO_VARIANTS = [
  {
    id: 'cargo', variant: 'amber',
    appName: 'CargoPulse',
    appDescription: 'Real-time logistics board for shipments, routes, and delivery status.',
    branding: { logoText: 'CargoPulse', tagline: 'Track every mile' },
    theme: {
      primaryColor: '#f59e0b', secondaryColor: '#7c2d12', accentColor: '#f97316',
      backgroundColor: '#0f0c08', cardColor: '#17120b', headingColor: '#fde68a',
      fontFamily: 'Inter', borderRadius: 12,
    },
    iconSet: 'cargo',
    data: {
      shipments: [
        { id: 'C-701', origin: 'Karachi',    destination: 'Lahore',     status: 'In Transit', eta: '5h',  progress: 62  },
        { id: 'C-728', origin: 'Multan',     destination: 'Islamabad',  status: 'At Hub',     eta: '1d',  progress: 35  },
        { id: 'C-741', origin: 'Peshawar',   destination: 'Quetta',     status: 'Delayed',    eta: '2d',  progress: 18  },
        { id: 'C-780', origin: 'Faisalabad', destination: 'Rawalpindi', status: 'Delivered',  eta: '0h',  progress: 100 },
      ],
    },
  },
  {
    id: 'cargo', variant: 'ocean',
    appName: 'FreightWave',
    appDescription: 'Global sea and air freight tracking with live ETA updates.',
    branding: { logoText: 'FreightWave', tagline: 'Across every ocean' },
    theme: {
      primaryColor: '#0ea5e9', secondaryColor: '#0c4a6e', accentColor: '#38bdf8',
      backgroundColor: '#050e14', cardColor: '#091520', headingColor: '#bae6fd',
      fontFamily: 'Space Grotesk', borderRadius: 14,
    },
    iconSet: 'cargo',
    data: {
      shipments: [
        { id: 'FW-101', origin: 'Shanghai',  destination: 'Dubai',    status: 'In Transit', eta: '6d',  progress: 44  },
        { id: 'FW-209', origin: 'Rotterdam', destination: 'Karachi',  status: 'At Hub',     eta: '2d',  progress: 70  },
        { id: 'FW-314', origin: 'Singapore', destination: 'Jeddah',   status: 'Delivered',  eta: '0h',  progress: 100 },
        { id: 'FW-422', origin: 'Istanbul',  destination: 'Lahore',   status: 'Delayed',    eta: '4d',  progress: 22  },
      ],
    },
  },
  {
    id: 'cargo', variant: 'night',
    appName: 'SwiftRoute',
    appDescription: 'Last-mile delivery dashboard for urban courier networks.',
    branding: { logoText: 'SwiftRoute', tagline: 'Delivered in minutes' },
    theme: {
      primaryColor: '#a3e635', secondaryColor: '#365314', accentColor: '#facc15',
      backgroundColor: '#080c03', cardColor: '#0f1408', headingColor: '#d9f99d',
      fontFamily: 'Inter', borderRadius: 8,
    },
    iconSet: 'cargo',
    data: {
      shipments: [
        { id: 'SR-01', origin: 'DHA Depot',    destination: 'Gulshan',     status: 'In Transit', eta: '18min', progress: 55  },
        { id: 'SR-02', origin: 'Blue Area Hub', destination: 'F-7 Sector',  status: 'Delivered',  eta: '0min',  progress: 100 },
        { id: 'SR-03', origin: 'Johar Town',   destination: 'Model Town',  status: 'At Hub',     eta: '30min', progress: 10  },
        { id: 'SR-04', origin: 'Cantt Depot',  destination: 'Saddar',      status: 'Delayed',    eta: '1h',    progress: 5   },
      ],
    },
  },
];

/* ── Recipe ─────────────────────────────────────────────────────────────── */
const RECIPE_VARIANTS = [
  {
    id: 'recipe', variant: 'terracotta',
    appName: 'WarmPlate',
    appDescription: 'Comforting recipes from around the world, cooked with love.',
    branding: { logoText: 'WarmPlate', tagline: 'Cook simple. Eat well.' },
    theme: {
      primaryColor: '#c2714f', secondaryColor: '#7c2d12', accentColor: '#fbbf24',
      backgroundColor: '#14100d', cardColor: '#1b1511', headingColor: '#f7d7c2',
      fontFamily: 'Playfair Display', borderRadius: 14,
    },
    iconSet: 'recipe',
    data: {
      recipes: [
        { id: 'r01', name: 'Roasted Tomato Pasta',    time: '25 min', tags: ['vegan', 'quick'],   ingredients: ['pasta', 'tomatoes', 'garlic', 'basil', 'olive oil'] },
        { id: 'r02', name: 'Creamy Lentil Soup',       time: '35 min', tags: ['comfort'],           ingredients: ['red lentils', 'onion', 'cumin', 'coconut milk'] },
        { id: 'r03', name: 'Honey Citrus Salad',       time: '10 min', tags: ['fresh', 'quick'],    ingredients: ['oranges', 'arugula', 'honey', 'feta', 'walnuts'] },
        { id: 'r04', name: 'Spiced Chickpea Bowl',     time: '20 min', tags: ['vegan'],             ingredients: ['chickpeas', 'paprika', 'spinach', 'tahini'] },
      ],
    },
  },
  {
    id: 'recipe', variant: 'slate',
    appName: 'ChefNote',
    appDescription: 'Professional recipe cards with chef tips and plating guides.',
    branding: { logoText: 'ChefNote', tagline: 'Cook like a pro' },
    theme: {
      primaryColor: '#64748b', secondaryColor: '#1e293b', accentColor: '#38bdf8',
      backgroundColor: '#080b0d', cardColor: '#0f1419', headingColor: '#f1f5f9',
      fontFamily: 'Space Grotesk', borderRadius: 10,
    },
    iconSet: 'recipe',
    data: {
      recipes: [
        { id: 'r01', name: 'Pan-Seared Duck Breast',  time: '40 min', tags: ['comfort', 'chef'],   ingredients: ['duck breast', 'thyme', 'garlic butter', 'port wine'] },
        { id: 'r02', name: 'Saffron Risotto',          time: '30 min', tags: ['fresh'],             ingredients: ['arborio rice', 'saffron', 'parmesan', 'white wine'] },
        { id: 'r03', name: 'Miso-Glazed Salmon',       time: '20 min', tags: ['quick'],             ingredients: ['salmon', 'white miso', 'mirin', 'sesame'] },
        { id: 'r04', name: 'Soufflé au Chocolat',      time: '35 min', tags: ['comfort', 'chef'],   ingredients: ['dark chocolate', 'eggs', 'cream', 'vanilla'] },
      ],
    },
  },
  {
    id: 'recipe', variant: 'sage',
    appName: 'RootKitchen',
    appDescription: 'Plant-based and whole food recipes for everyday wellness.',
    branding: { logoText: 'RootKitchen', tagline: 'Nourish your roots' },
    theme: {
      primaryColor: '#4ade80', secondaryColor: '#14532d', accentColor: '#a3e635',
      backgroundColor: '#060d08', cardColor: '#0c1a0f', headingColor: '#bbf7d0',
      fontFamily: 'Inter', borderRadius: 16,
    },
    iconSet: 'recipe',
    data: {
      recipes: [
        { id: 'r01', name: 'Rainbow Buddha Bowl',      time: '15 min', tags: ['vegan', 'fresh'],    ingredients: ['quinoa', 'sweet potato', 'kale', 'tahini', 'beetroot'] },
        { id: 'r02', name: 'Green Detox Smoothie',     time: '5 min',  tags: ['quick', 'vegan'],    ingredients: ['spinach', 'banana', 'ginger', 'flax seeds'] },
        { id: 'r03', name: 'Walnut Lentil Patties',    time: '30 min', tags: ['vegan', 'comfort'],  ingredients: ['lentils', 'walnuts', 'oats', 'cumin', 'coriander'] },
        { id: 'r04', name: 'Avocado Toast Deluxe',     time: '10 min', tags: ['quick', 'fresh'],    ingredients: ['sourdough', 'avocado', 'cherry tomatoes', 'chilli flakes'] },
      ],
    },
  },
];

/* ── Habit ──────────────────────────────────────────────────────────────── */
const HABIT_VARIANTS = [
  {
    id: 'habit', variant: 'indigo',
    appName: 'StreakLab',
    appDescription: 'Build powerful daily habits through streaks and micro-goals.',
    branding: { logoText: 'StreakLab', tagline: 'Small steps, big wins' },
    theme: {
      primaryColor: '#6366f1', secondaryColor: '#312e81', accentColor: '#22c55e',
      backgroundColor: '#0b0b12', cardColor: '#12131d', headingColor: '#c7d2fe',
      fontFamily: 'Inter', borderRadius: 12,
    },
    iconSet: 'habit',
    data: {
      habits: [
        { id: 'h01', name: 'Read 20 min',    streak: 12, goal: 30, checkedToday: false, weekly: [true,true,false,true,true,false,false] },
        { id: 'h02', name: 'Drink water',    streak: 7,  goal: 21, checkedToday: true,  weekly: [true,true,true,true,false,true,false] },
        { id: 'h03', name: 'Stretch',        streak: 3,  goal: 14, checkedToday: false, weekly: [false,true,true,false,false,false,false] },
        { id: 'h04', name: 'Journal',        streak: 21, goal: 30, checkedToday: true,  weekly: [true,true,true,true,true,true,false] },
      ],
    },
  },
  {
    id: 'habit', variant: 'rose',
    appName: 'BloomRoutine',
    appDescription: 'Self-care habit tracker with mood-based insights and affirmations.',
    branding: { logoText: 'BloomRoutine', tagline: 'Grow a little every day' },
    theme: {
      primaryColor: '#f472b6', secondaryColor: '#831843', accentColor: '#a78bfa',
      backgroundColor: '#110810', cardColor: '#1c0f1a', headingColor: '#fce7f3',
      fontFamily: 'Space Grotesk', borderRadius: 18,
    },
    iconSet: 'habit',
    data: {
      habits: [
        { id: 'h01', name: 'Morning skincare', streak: 8,  goal: 21, checkedToday: true,  weekly: [true,true,true,false,true,true,false] },
        { id: 'h02', name: 'Gratitude list',   streak: 5,  goal: 14, checkedToday: false, weekly: [true,false,true,true,false,false,false] },
        { id: 'h03', name: 'Evening walk',     streak: 14, goal: 30, checkedToday: true,  weekly: [true,true,true,true,true,false,false] },
        { id: 'h04', name: 'No screen 9pm',   streak: 2,  goal: 7,  checkedToday: false, weekly: [false,false,true,true,false,false,false] },
      ],
    },
  },
  {
    id: 'habit', variant: 'steel',
    appName: 'IronDiscipline',
    appDescription: 'High-performance habit system for athletes and peak performers.',
    branding: { logoText: 'IronDiscipline', tagline: 'Forge your best self' },
    theme: {
      primaryColor: '#94a3b8', secondaryColor: '#1e293b', accentColor: '#ef4444',
      backgroundColor: '#070a0d', cardColor: '#0d1117', headingColor: '#f1f5f9',
      fontFamily: 'Inter', borderRadius: 6,
    },
    iconSet: 'habit',
    data: {
      habits: [
        { id: 'h01', name: 'Cold shower',     streak: 30, goal: 30, checkedToday: true,  weekly: [true,true,true,true,true,true,false] },
        { id: 'h02', name: 'Lift weights',    streak: 18, goal: 30, checkedToday: false, weekly: [true,false,true,true,false,true,false] },
        { id: 'h03', name: 'Track macros',    streak: 11, goal: 21, checkedToday: true,  weekly: [true,true,false,true,true,false,false] },
        { id: 'h04', name: 'Sleep by 10pm',  streak: 5,  goal: 14, checkedToday: false, weekly: [false,true,true,false,false,true,false] },
      ],
    },
  },
];

/* ── Theme registry ─────────────────────────────────────────────────────── */
const THEME_VARIANTS = {
  shopping: SHOPPING_VARIANTS,
  cargo:    CARGO_VARIANTS,
  recipe:   RECIPE_VARIANTS,
  habit:    HABIT_VARIANTS,
};

/**
 * Pick a random variant for the given theme category.
 * Optionally pass a seed (e.g. appNum) to get deterministic picks.
 * @param {string} category  – e.g. 'shopping'
 * @param {number|null} seed – if provided, picks deterministically
 * @returns {object} theme variant
 */
function pickVariant(category, seed = null) {
  const variants = THEME_VARIANTS[category];
  if (!variants || variants.length === 0) return null;
  const idx = seed !== null
    ? seed % variants.length        // deterministic per-app but different each category
    : Math.floor(Math.random() * variants.length);
  return variants[idx];
}

/**
 * Pick a RANDOM variant — guarantees a different look every generation.
 * @param {string} category
 * @returns {object} theme variant
 */
function pickRandom(category) {
  return pickVariant(category, null);
}

/**
 * Get all variant names for a category (for the dashboard preview).
 * @param {string} category
 * @returns {string[]}
 */
function listVariants(category) {
  return (THEME_VARIANTS[category] || []).map(v => v.variant);
}

/**
 * Get a specific variant by category + variant name.
 * @param {string} category
 * @param {string} variant
 * @returns {object|null}
 */
function getVariant(category, variant) {
  return (THEME_VARIANTS[category] || []).find(v => v.variant === variant) || null;
}

module.exports = {
  THEME_VARIANTS,
  pickVariant,
  pickRandom,
  listVariants,
  getVariant,
};
