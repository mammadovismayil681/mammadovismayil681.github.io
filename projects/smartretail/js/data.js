/*
 * SmartRetail sample data (fictional).
 * Every number on the dashboard and products screens is calculated from this file.
 * Change a value here and the totals, charts and percentages update by themselves.
 */
const SR_DATA = {
  // Reporting period shown in the header
  period: {
    label: "Nov 1 – Nov 30, 2026",
    monthName: "November 2026",
    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"],
    year: 2026,
  },

  // Whole catalogue (one product can be sold in several stores)
  catalog: { totalProducts: 1286, newThisMonth: 36 },

  // Product categories with their fixed colors (see design/design-system.md)
  categories: [
    { key: "electronics", name: "Electronics", color: "#2DD4BF", pill: "" },
    { key: "groceries", name: "Groceries", color: "#8B5CF6", pill: "pill-violet" },
    { key: "home", name: "Home & Living", color: "#38BDF8", pill: "pill-sky" },
    { key: "apparel", name: "Apparel", color: "#F59E0B", pill: "pill-amber" },
    { key: "beauty", name: "Beauty", color: "#F472B6", pill: "pill-pink" },
  ],

  stores: [
    {
      id: "downtown",
      name: "Downtown",
      initial: "D",
      color: "#2DD4BF",
      chip: "c-teal",
      // Monthly revenue in US dollars, January to November
      revenue2026: [36690, 35280, 40820, 42600, 44870, 47040, 47930, 45890, 49720, 55610, 65890],
      revenue2025: [34730, 32210, 36450, 38340, 39450, 42290, 43140, 41990, 44170, 48206, 56470],
      orders2026: [517, 497, 575, 600, 632, 662, 675, 646, 700, 782, 928],
      orders2025Total: 6688,
      products: 1148,
      newProducts: 14,
      lowStockItems: 12,
      monthlyTarget: 70000,
      // Share of this store's revenue by category, in percent
      categoryShare: { electronics: 42, groceries: 20, home: 18, apparel: 12, beauty: 8 },
    },
    {
      id: "riverside",
      name: "Riverside Mall",
      initial: "R",
      color: "#8B5CF6",
      chip: "c-violet",
      revenue2026: [31320, 29830, 34880, 36780, 37940, 40820, 42070, 39520, 42620, 46770, 56360],
      revenue2025: [28770, 26890, 30150, 32350, 33500, 35280, 35880, 34100, 36120, 39351, 45980],
      orders2026: [457, 435, 509, 536, 553, 595, 614, 576, 622, 683, 822],
      orders2025Total: 5765,
      products: 1032,
      newProducts: 12,
      lowStockItems: 7,
      monthlyTarget: 64000,
      categoryShare: { electronics: 36, groceries: 22, home: 18, apparel: 15, beauty: 9 },
    },
    {
      id: "northgate",
      name: "Northgate Plaza",
      initial: "N",
      color: "#38BDF8",
      chip: "c-sky",
      revenue2026: [24130, 23200, 25360, 27540, 29670, 29790, 31330, 29622, 31843, 35835, 44990],
      revenue2025: [21710, 21040, 23730, 24180, 25310, 26370, 27100, 25960, 28100, 30303, 36200],
      orders2026: [371, 357, 390, 424, 456, 458, 482, 456, 490, 550, 692],
      orders2025Total: 4616,
      products: 894,
      newProducts: 10,
      lowStockItems: 19,
      monthlyTarget: 59000,
      categoryShare: { electronics: 34, groceries: 32, home: 18, apparel: 9, beauty: 7 },
    },
  ],

  // Sample of the catalogue shown on the Products screen.
  // stock = units per store, in the same order as `stores`: [Downtown, Riverside Mall, Northgate Plaza]
  products: [
    { sku: "EL-1042", name: "Wireless Noise-Cancelling Headphones", category: "electronics", price: 189.0, stock: [58, 49, 35], image: "headphones" },
    { sku: "EL-2210", name: "Nova X2 Smartphone 128GB", category: "electronics", price: 649.0, stock: [9, 6, 3], image: "phone" },
    { sku: "EL-1876", name: "Pulse Smart Fitness Watch", category: "electronics", price: 129.99, stock: [31, 27, 18], image: "watch" },
    { sku: "GR-0315", name: "Organic Arabica Coffee Beans 1kg", category: "groceries", price: 18.49, stock: [118, 96, 110], image: "coffee" },
    { sku: "GR-0482", name: "Extra Virgin Olive Oil 750ml", category: "groceries", price: 12.99, stock: [0, 0, 0], image: "oil" },
    { sku: "HL-0907", name: "Ceramic Table Lamp", category: "home", price: 54.0, stock: [15, 13, 9], image: "lamp" },
    { sku: "HL-1133", name: "5-Speed Countertop Blender", category: "home", price: 79.95, stock: [4, 3, 2], image: "blender" },
    { sku: "AP-0021", name: "Classic Cotton T-Shirt", category: "apparel", price: 19.99, stock: [190, 168, 128], image: "tshirt" },
    { sku: "AP-0744", name: "AirLite Running Sneakers", category: "apparel", price: 94.5, stock: [10, 8, 4], image: "sneaker" },
    { sku: "BE-0158", name: "Vitamin C Brightening Serum 30ml", category: "beauty", price: 26.0, stock: [64, 55, 39], image: "serum" },
    { sku: "EL-1320", name: "Boom Mini Bluetooth Speaker", category: "electronics", price: 59.99, stock: [26, 22, 16], image: "speaker" },
    { sku: "EL-2045", name: "Slate 10″ Tablet 64GB", category: "electronics", price: 329.0, stock: [5, 4, 2], image: "tablet" },
    { sku: "GR-0527", name: "Wildflower Honey 500g", category: "groceries", price: 9.75, stock: [84, 72, 55], image: "honey" },
    { sku: "GR-0190", name: "Durum Wheat Spaghetti 500g", category: "groceries", price: 2.49, stock: [256, 218, 166], image: "pasta" },
    { sku: "HL-0612", name: "Linen Throw Cushion 45cm", category: "home", price: 24.9, stock: [35, 30, 23], image: "cushion" },
    { sku: "HL-0458", name: "Scented Soy Candle – Cedar", category: "home", price: 16.5, stock: [0, 0, 0], image: "candle" },
    { sku: "AP-0389", name: "Everyday Fleece Hoodie", category: "apparel", price: 44.0, stock: [23, 19, 15], image: "hoodie" },
    { sku: "BE-0233", name: "Velvet Matte Lipstick – Rose", category: "beauty", price: 14.9, stock: [29, 25, 19], image: "lipstick" },
    { sku: "BE-0310", name: "Shea Butter Hand Cream 75ml", category: "beauty", price: 8.95, stock: [8, 6, 5], image: "cream" },
  ],

  rules: {
    lowStockAllStores: 25, // under this many units in total = "Low stock"
    lowStockOneStore: 10, // under this many units in one store = "Low stock"
    criticalStoreAlerts: 15, // stores with this many low-stock items or more are shown in red
    productsPerPage: 8,
  },
};
