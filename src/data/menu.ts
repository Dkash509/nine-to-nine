export type Category = 'shawarma' | 'platter' | 'sides' | 'drinks' | 'combos';

export type MenuItem = {
  id: string;
  name: string;
  category: Category;
  description: string;
  price: number;
  image: string;
  prepMinutes: number;
  tags?: string[];
  spice?: 1 | 2 | 3;
  inStock?: boolean;
};

// Stable Unsplash photo IDs. URLs include sizing so React Native loads optimized JPEGs.
const u = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=70`;

export const MENU: MenuItem[] = [
  {
    id: 'shw-classic',
    name: 'Classic Chicken Shawarma',
    category: 'shawarma',
    description:
      'Marinated chicken, lettuce, tomato, pickles, garlic sauce in soft pita. The original.',
    price: 65,
    image: u('photo-1633321702518-7feccafb94d5'),
    prepMinutes: 8,
    tags: ['bestseller'],
    spice: 1,
    inStock: true,
  },
  {
    id: 'shw-beef',
    name: 'Spicy Beef Shawarma',
    category: 'shawarma',
    description: 'Slow-roasted beef, harissa mayo, red onion, parsley, crisp lettuce.',
    price: 80,
    image: u('photo-1561651823-34feb02250e4'),
    prepMinutes: 9,
    spice: 3,
    inStock: true,
  },
  {
    id: 'shw-mixed',
    name: 'Mixed Meat Shawarma',
    category: 'shawarma',
    description: 'Chicken + beef combo, double meat, double sauce. For the truly hungry.',
    price: 95,
    image: u('photo-1599487488170-d11ec9c172f0'),
    prepMinutes: 10,
    tags: ['XL'],
    spice: 2,
    inStock: true,
  },
  {
    id: 'shw-falafel',
    name: 'Veggie Falafel Shawarma',
    category: 'shawarma',
    description: 'Crispy falafel, hummus, tahini, cucumber, tomato, pickled cabbage.',
    price: 55,
    image: u('photo-1529006557810-274b9b2fc783'),
    prepMinutes: 7,
    tags: ['veg'],
    spice: 1,
    inStock: true,
  },
  {
    id: 'plt-chicken',
    name: 'Chicken Shawarma Platter',
    category: 'platter',
    description:
      'Grilled chicken over rice with hummus, salad, pita, two sauces. Feeds one big appetite.',
    price: 130,
    image: u('photo-1544025162-d76694265947'),
    prepMinutes: 12,
    tags: ['bestseller'],
    spice: 1,
    inStock: true,
  },
  {
    id: 'plt-beef',
    name: 'Beef Shawarma Platter',
    category: 'platter',
    description: 'Marinated beef, saffron rice, tahini, fattoush salad, warm pita.',
    price: 160,
    image: u('photo-1606756790138-261d2b21cd75'),
    prepMinutes: 14,
    spice: 2,
    inStock: true,
  },
  {
    id: 'plt-mixed-grill',
    name: 'Mixed Grill Platter',
    category: 'platter',
    description:
      'Chicken, beef, kofta over basmati. Garlic sauce, harissa, pickles, grilled tomato.',
    price: 220,
    image: u('photo-1574484184081-afea8a62f9c9'),
    prepMinutes: 18,
    tags: ['XL', 'shareable'],
    spice: 2,
    inStock: true,
  },
  {
    id: 'plt-family',
    name: 'Family Feast Platter',
    category: 'platter',
    description:
      'Serves 3–4. Mixed meats, two rices, four pitas, full salad, six sauces. Bring the crew.',
    price: 420,
    image: u('photo-1555939594-58d7cb561ad1'),
    prepMinutes: 22,
    tags: ['shareable'],
    spice: 1,
    inStock: true,
  },
  {
    id: 'sid-fries',
    name: 'Loaded Fries',
    category: 'sides',
    description: 'Crispy fries, shawarma meat, garlic sauce, harissa drizzle.',
    price: 45,
    image: u('photo-1573080496219-bb080dd4f877'),
    prepMinutes: 6,
    spice: 2,
    inStock: true,
  },
  {
    id: 'sid-hummus',
    name: 'Hummus & Pita',
    category: 'sides',
    description: 'House-made hummus, warm pita, olive oil, paprika.',
    price: 35,
    image: u('photo-1577805947697-89e18249d767'),
    prepMinutes: 4,
    tags: ['veg'],
    spice: 1,
    inStock: true,
  },
  {
    id: 'sid-salad',
    name: 'Fattoush Salad',
    category: 'sides',
    description: 'Crisp greens, sumac, pomegranate, crunchy pita chips.',
    price: 40,
    image: u('photo-1540420773420-3366772f4999'),
    prepMinutes: 4,
    tags: ['veg'],
    spice: 1,
    inStock: true,
  },
  {
    id: 'drk-mango',
    name: 'Fresh Mango Juice',
    category: 'drinks',
    description: 'Cold-pressed mango. No sugar added.',
    price: 25,
    image: u('photo-1546173159-315724a31696'),
    prepMinutes: 2,
    inStock: true,
  },
  {
    id: 'drk-mint',
    name: 'Mint Lemonade',
    category: 'drinks',
    description: 'Fresh lemon, mint leaves, light honey.',
    price: 22,
    image: u('photo-1556679343-c7306c1976bc'),
    prepMinutes: 2,
    inStock: true,
  },
  {
    id: 'drk-soda',
    name: 'Soft Drink (500ml)',
    category: 'drinks',
    description: 'Coke, Sprite, or Fanta, chilled.',
    price: 18,
    image: u('photo-1581636625402-29b2a704ef13'),
    prepMinutes: 1,
    inStock: true,
  },
  {
    id: 'cmb-solo',
    name: 'Solo Combo',
    category: 'combos',
    description: '1 Classic Shawarma + Loaded Fries + Soft Drink. Save K15.',
    price: 113,
    image: u('photo-1565299543923-37dd37887442'),
    prepMinutes: 9,
    tags: ['combo'],
    spice: 1,
    inStock: true,
  },
  {
    id: 'cmb-duo',
    name: 'Duo Combo',
    category: 'combos',
    description: '2 Shawarmas + Loaded Fries + 2 Drinks. Date night, sorted.',
    price: 195,
    image: u('photo-1565299507177-b0ac66763828'),
    prepMinutes: 11,
    tags: ['combo'],
    spice: 1,
    inStock: true,
  },
];

export const CATEGORIES: { id: Category; label: string; icon: string }[] = [
  { id: 'shawarma', label: 'Shawarma', icon: 'wrap' },
  { id: 'platter', label: 'Platters', icon: 'platter' },
  { id: 'combos', label: 'Combos', icon: 'combo' },
  { id: 'sides', label: 'Sides', icon: 'sides' },
  { id: 'drinks', label: 'Drinks', icon: 'drink' },
];
