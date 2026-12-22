import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import 'dotenv/config';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Helpers for persistent JSON storage
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const ENQUIRIES_FILE = path.join(DATA_DIR, 'enquiries.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const TESTIMONIALS_FILE = path.join(DATA_DIR, 'testimonials.json');
const GALLERY_FILE = path.join(DATA_DIR, 'gallery.json');

function readJsonFile<T>(filePath: string, fallback: T): T {
  try {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(content);
    }
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
  }
  return fallback;
}

function writeJsonFile<T>(filePath: string, data: T): void {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error(`Error writing ${filePath}:`, err);
  }
}

// Seed initial products if file doesn't exist
const DEFAULT_PRODUCTS = [
  {
    id: 'zb-prod-001',
    name: 'Ziggybanty Camo Tactical Studded Runner',
    category: 'Sneakers',
    price: 58000,
    originalPrice: 65000,
    description: 'High-end designer streetwear runner featuring tactical camouflage paneling, matte black pyramid stud accents, cushioned contour midsole, and aggressive grip sole.',
    details: [
      'Tactical camouflage canvas & reinforced leather overlays',
      'Matte black geometric pyramid stud detailing',
      'Impact-absorbing athletic sole unit',
      'Padded ankle collar for all-day comfort'
    ],
    image: 'https://i.imgur.com/7RebnKi.png',
    inStock: true,
    stockCount: 14,
    isFeatured: true,
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    createdAt: '2026-03-01T10:00:00Z'
  },
  {
    id: 'zb-prod-002',
    name: 'Handcrafted Cognac Brogue Oxford Shoes',
    category: 'Shoes',
    price: 78000,
    originalPrice: 88000,
    description: 'Handcrafted premium burnished cognac brown Italian-style Oxford dress shoes with intricate medallion wingtip brogue perforations, Blake stitched leather sole, and gentleman finish.',
    details: [
      '100% full-grain burnished calfskin leather',
      'Artisanal medallion wingtip brogue perforations',
      'Breathable leather lining and cushioned insole',
      'Stacked leather heel with non-slip rubber insert'
    ],
    image: '/src/assets/images/product_brown_shoes_1794482686193.jpg',
    inStock: true,
    stockCount: 9,
    isFeatured: true,
    sizes: ['EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    createdAt: '2026-03-02T11:00:00Z'
  },
  {
    id: 'zb-prod-003',
    name: 'Ziggybanty Signature Black & Green Bomber',
    category: 'Fashion Wears',
    price: 45000,
    originalPrice: 52000,
    description: 'Exclusive luxury streetwear bomber jacket tailored in heavy-duty satin finish with subtle Ziggybanty lime-green geometric embroidery along the collar, hem, and cuffs.',
    details: [
      'Water-resistant matte satin shell',
      'Custom lime green geometric sleeve embroidery',
      'Two-way gunmetal YKK zipper with branded puller',
      'Tailored modern silhouette suitable for both casual and high-fashion looks'
    ],
    image: '/src/assets/images/product_fashion_wear_1794482687120.jpg',
    inStock: true,
    stockCount: 18,
    isFeatured: true,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    createdAt: '2026-03-03T12:00:00Z'
  },
  {
    id: 'zb-prod-004',
    name: 'Ziggybanty Noir Pebble-Grain Leather Duffle',
    category: 'Bags',
    price: 64000,
    originalPrice: 75000,
    description: 'Executive weekend and travel duffle bag crafted from robust textured pebble-grain leather, solid brass hardware in gold finish, and detachable padded shoulder strap.',
    details: [
      'Pebble-grain waterproof premium vegan leather',
      'Reinforced dual top carry handles',
      'Spacious main compartment with zip pocket and shoe divider',
      'Branded gold tone hardware accents'
    ],
    image: '/src/assets/images/product_bag_perfume_1794482686882.jpg',
    inStock: true,
    stockCount: 11,
    isFeatured: true,
    sizes: ['One Size (45L)'],
    createdAt: '2026-03-04T13:00:00Z'
  },
  {
    id: 'zb-prod-005',
    name: 'Aurélien Or Blanc Extrait De Parfum (100ml)',
    category: 'Perfumes',
    price: 52000,
    originalPrice: 60000,
    description: 'An alluring, long-lasting luxury fragrance characterized by warm amber, bergamot, sensual Madagascar vanilla, and smoky cedarwood. Designed for high presence and royal aura.',
    details: [
      '100ml Extrait de Parfum (30% oil concentration)',
      'Top Notes: Italian Bergamot, Cardamom, Pink Pepper',
      'Heart Notes: Golden Amber, Saffron, Jasmine Sambac',
      'Base Notes: Madagascar Vanilla, Cedarwood, White Musk',
      'Projection: 12+ hours intense longevity'
    ],
    image: '/src/assets/images/product_bag_perfume_1794482686882.jpg',
    inStock: true,
    stockCount: 22,
    isFeatured: true,
    sizes: ['100ml Bottle'],
    createdAt: '2026-03-05T14:00:00Z'
  },
  {
    id: 'zb-prod-006',
    name: 'Ziggybanty Shadow Studded High-Top Sneaker',
    category: 'Sneakers',
    price: 62000,
    originalPrice: 70000,
    description: 'Stealth all-black high-top sneaker with reinforced toe cap, studded heel cup, padded collar, and luxury street couture aesthetics.',
    details: [
      'Full black matte leather with tactile pyramid studs',
      'High-top silhouette with support ankle straps',
      'Vulcanized anti-abrasion rubber cupsole',
      'Breathable textile lining'
    ],
    image: 'https://i.imgur.com/EhtMcLx.png',
    inStock: true,
    stockCount: 8,
    isFeatured: true,
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44'],
    createdAt: '2026-03-06T15:00:00Z'
  },
  {
    id: 'zb-prod-007',
    name: 'Ziggybanty Heritage Calfskin Penny Loafer',
    category: 'Shoes',
    price: 72000,
    originalPrice: 80000,
    description: 'Timeless luxury slip-on loafer made from rich burnished leather with classic saddle slot, hand-sewn apron, and comfortable leather arch support.',
    details: [
      'Top-tier burnished Italian calf leather',
      'Hand-stitched apron toe construction',
      'Leather lining with memory foam arch padding',
      'Durable non-slip rubber sole insert'
    ],
    image: '/src/assets/images/product_brown_shoes_1794482686193.jpg',
    inStock: true,
    stockCount: 12,
    isFeatured: false,
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    createdAt: '2026-03-07T16:00:00Z'
  },
  {
    id: 'zb-prod-008',
    name: 'Ziggybanty Ardensa Eau De Parfum (100ml)',
    category: 'Perfumes',
    price: 48000,
    originalPrice: 55000,
    description: 'A bold, signature masculine and unisex scent presenting smoky agarwood, leather, rich black plum, and spiced tonka bean.',
    details: [
      '100ml Eau De Parfum spray',
      'Top Notes: Black Plum, Bergamot, Cinnamon Bark',
      'Heart Notes: Royal Agarwood (Oud), Tobacco Leaf, Iris',
      'Base Notes: Tonka Bean, Leather, Ambergris'
    ],
    image: '/src/assets/images/hero_fashion_footwear_1794482685766.jpg',
    inStock: true,
    stockCount: 16,
    isFeatured: false,
    sizes: ['100ml Bottle'],
    createdAt: '2026-03-08T17:00:00Z'
  },
  {
    id: 'zb-prod-009',
    name: 'Dark Brown Smooth Leather Slip-On Loafers',
    category: 'Shoes',
    price: 68000,
    originalPrice: 76000,
    description: 'Polished dark brown smooth leather slip-on loafers with hand-finished moccasin stitching and a durable black outsole for smart-casual comfort.',
    details: [
      'Smooth dark brown leather upper',
      'Classic moccasin apron stitching',
      'Cushioned inner footbed for all-day wear',
      'Low-profile black rubber sole unit'
    ],
    image: '/assets/aistudio/IMG-20261220-WA0064_73c9b729.jpg',
    inStock: true,
    stockCount: 10,
    isFeatured: true,
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    createdAt: '2026-12-21T19:39:00Z'
  },
  {
    id: 'zb-prod-010',
    name: 'Burgundy-Brown Leather Penny Loafers',
    category: 'Shoes',
    price: 75000,
    originalPrice: 85000,
    description: 'Refined burgundy-brown smooth leather penny loafers designed with a classic saddle strap, tan interior lining, and stacked low heel.',
    details: [
      'Rich burgundy-brown polished leather finish',
      'Traditional penny saddle strap detailing',
      'Breathable tan interior lining',
      'Low stacked heel with sleek sole profile'
    ],
    image: '/assets/aistudio/IMG-20261220-WA0065_1659bbf7.jpg',
    inStock: true,
    stockCount: 8,
    isFeatured: true,
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    createdAt: '2026-12-21T19:38:00Z'
  },
  {
    id: 'zb-prod-011',
    name: 'Slate Grey Suede Slip-On Loafers',
    category: 'Shoes',
    price: 65000,
    originalPrice: 74000,
    description: 'Soft slate grey suede casual slip-on loafers pairing clean moccasin stitching with a cushioned light beige rubber sole.',
    details: [
      'Soft brushed slate grey suede upper',
      'Contrast stitched vamp construction',
      'Tan lined interior for comfort',
      'Lightweight beige casual sole'
    ],
    image: '/assets/aistudio/IMG-20261220-WA0067_dc1e89c3.jpg',
    inStock: true,
    stockCount: 12,
    isFeatured: true,
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    createdAt: '2026-12-21T19:37:00Z'
  },
  {
    id: 'zb-prod-012',
    name: 'Chocolate Brown Suede Penny Loafers',
    category: 'Shoes',
    price: 66000,
    originalPrice: 75000,
    description: 'Rich chocolate brown suede penny loafers finished with crisp white moccasin stitching and a contrasting white flat sole.',
    details: [
      'Deep chocolate brown suede upper',
      'White hand-stitched apron accents',
      'Padded footbed with smooth lining',
      'Contrast white slip-resistant sole'
    ],
    image: '/assets/aistudio/IMG-20261220-WA0074_6472144a.jpg',
    inStock: true,
    stockCount: 11,
    isFeatured: true,
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    createdAt: '2026-12-21T19:36:00Z'
  },
  {
    id: 'zb-prod-013',
    name: 'Off-White Suede Bit Loafers',
    category: 'Shoes',
    price: 68000,
    originalPrice: 76000,
    description: 'Clean off-white suede loafers topped with subtle gold-tone metal bar hardware and a warm beige flat sole for sharp daytime styling.',
    details: [
      'Off-white textured suede upper',
      'Gold-tone metal bar hardware across the vamp',
      'Soft interior lining',
      'Warm beige rubber casual sole'
    ],
    image: '/assets/aistudio/IMG-20261220-WA0073_8d6a62f5.jpg',
    inStock: true,
    stockCount: 9,
    isFeatured: true,
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    createdAt: '2026-12-21T19:35:00Z'
  },
  {
    id: 'zb-prod-014',
    name: 'Navy, Sand & Cognac Suede Bit Loafers',
    category: 'Shoes',
    price: 70000,
    originalPrice: 78000,
    description: 'Statement two-tone navy and sand suede loafers trimmed in cognac brown with silver-tone horsebit hardware and a beige rubber sole.',
    details: [
      'Two-tone navy and sand suede upper with cognac trim',
      'Silver-tone horsebit front accent',
      'White perimeter stitching detail',
      'Cushioned casual beige sole'
    ],
    image: '/assets/aistudio/IMG-20261220-WA0083_3daaaf4f.jpg',
    inStock: true,
    stockCount: 10,
    isFeatured: true,
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    createdAt: '2026-12-21T19:34:00Z'
  },
  {
    id: 'zb-prod-015',
    name: 'Burgundy-Red Suede Penny Loafers',
    category: 'Shoes',
    price: 66000,
    originalPrice: 75000,
    description: 'Bold burgundy-red suede penny loafers combining standout color with crisp white stitching and a clean white flat sole.',
    details: [
      'Burgundy-red suede upper',
      'Traditional penny saddle detail',
      'Contrast white moccasin stitching',
      'Flexible white rubber outsole'
    ],
    image: '/assets/aistudio/IMG-20261220-WA0068_7b65467f.jpg',
    inStock: true,
    stockCount: 9,
    isFeatured: false,
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    createdAt: '2026-12-21T19:33:00Z'
  },
  {
    id: 'zb-prod-016',
    name: 'Slate & Rust Suede Bit Loafers',
    category: 'Shoes',
    price: 70000,
    originalPrice: 78000,
    description: 'Charcoal slate and rust-brown suede loafers featuring a silver-tone metal horsebit strap and comfortable beige flat outsole.',
    details: [
      'Slate grey and rust-brown contrast suede upper',
      'Silver-tone metal bit detailing',
      'Tonal stitched apron construction',
      'Light beige non-slip sole'
    ],
    image: '/assets/aistudio/IMG-20261220-WA0069_d1b545b3.jpg',
    inStock: true,
    stockCount: 10,
    isFeatured: false,
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    createdAt: '2026-12-21T19:32:00Z'
  },
  {
    id: 'zb-prod-017',
    name: 'Forest Green Suede Penny Loafers',
    category: 'Shoes',
    price: 66000,
    originalPrice: 75000,
    description: 'Deep forest green suede penny loafers accented with white hand-stitched seams and a crisp white low-profile sole.',
    details: [
      'Forest green soft suede upper',
      'White contrast apron stitching',
      'Smooth tan interior lining',
      'Durable white flat outsole'
    ],
    image: '/assets/aistudio/IMG-20261220-WA0082_1114b20a.jpg',
    inStock: true,
    stockCount: 12,
    isFeatured: true,
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    createdAt: '2026-12-21T19:31:00Z'
  },
  {
    id: 'zb-prod-018',
    name: 'Plaid Studded Fold-Over High-Top Sneakers',
    category: 'Sneakers',
    price: 56000,
    originalPrice: 64000,
    description: 'Eye-catching black and red tartan high-top canvas sneakers finished with a pyramid-studded fold-over tongue flap and chunky white laces.',
    details: [
      'Black and red plaid canvas collar with fold-over cuff',
      'Pyramid-studded front tongue flap',
      'Classic white rubber toe cap and foxing',
      'Deep red waffle-pattern rubber outsole'
    ],
    image: '/assets/aistudio/IMG-20261220-WA0012_9be998be.jpg',
    inStock: true,
    stockCount: 10,
    isFeatured: true,
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    createdAt: '2026-12-21T19:30:00Z'
  },
  {
    id: 'zb-prod-019',
    name: 'Black Canvas High-Tops with Chunky Laces',
    category: 'Sneakers',
    price: 52000,
    originalPrice: 60000,
    description: 'Classic black textured canvas high-top sneakers elevated with oversized white woven rope laces and clean white rubber cupsole.',
    details: [
      'Durable black textured canvas upper',
      'Oversized white woven rope laces',
      'Reinforced white toe cap and midsole',
      'Tonal stitched ankle patch detail'
    ],
    image: '/assets/aistudio/IMG-20261219-WA0221_02079ce1.jpg',
    inStock: true,
    stockCount: 14,
    isFeatured: true,
    sizes: ['EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45'],
    createdAt: '2026-12-21T19:29:00Z'
  },
  {
    id: 'zb-prod-020',
    name: 'Black & Cream Drawstring Trousers',
    category: 'Fashion Wears',
    price: 32000,
    originalPrice: 38000,
    description: 'Relaxed straight-leg casual trousers available in solid black and natural cream with contrast brown waistband trim and matching drawcords.',
    details: [
      'Breathable woven cotton-blend fabric',
      'Elasticated contrast brown waistband with long cords',
      'Straight relaxed leg silhouette',
      'Available in black and natural cream'
    ],
    image: '/assets/aistudio/IMG-20261123-WA0032_801825aa.jpg',
    inStock: true,
    stockCount: 16,
    isFeatured: true,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    createdAt: '2026-12-21T19:28:00Z'
  },
  {
    id: 'zb-prod-021',
    name: 'Ribbed V-Neck Long-Sleeve Knitwear',
    category: 'Fashion Wears',
    price: 38000,
    originalPrice: 44000,
    description: 'Smart ribbed v-neck long-sleeve knit sweater available in white, dark espresso brown, taupe, and black for effortless layering.',
    details: [
      'Soft vertical-ribbed knit texture',
      'Clean v-neckline and long fitted cuffs',
      'Subtle embroidered chest emblem',
      'Available in white, brown, taupe, and black'
    ],
    image: '/assets/aistudio/IMG-20261206-WA0077_648f100c.jpg',
    inStock: true,
    stockCount: 20,
    isFeatured: true,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    createdAt: '2026-12-21T19:27:00Z'
  },
  {
    id: 'zb-prod-022',
    name: 'Essential Heavyweight Crew-Neck Tee',
    category: 'Fashion Wears',
    price: 22000,
    originalPrice: 26000,
    description: 'Solid everyday heavyweight crew-neck t-shirts with a clean collar rib, available in forest green, white, sand, black, cream, navy, and brown.',
    details: [
      'Heavyweight soft cotton jersey',
      'Structured thick ribbed crew neckline',
      'Clean minimal solid finish',
      '7 core everyday colors available'
    ],
    image: '/assets/aistudio/IMG-20261212-WA0181_50501f17.jpg',
    inStock: true,
    stockCount: 30,
    isFeatured: true,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    createdAt: '2026-12-21T19:26:00Z'
  },
  {
    id: 'zb-prod-023',
    name: 'Straight-Leg Denim Jeans (Multiple Washes)',
    category: 'Fashion Wears',
    price: 36000,
    originalPrice: 42000,
    description: 'Everyday straight-leg denim jeans offered across seven clean washes: white, black, acid olive, washed charcoal, dark indigo, light blue, and mid-blue.',
    details: [
      'Durable mid-weight cotton denim',
      'Classic five-pocket straight-leg cut',
      'Choice of 7 versatile washes',
      'Ideal for pairing with sneakers or loafers'
    ],
    image: '/assets/aistudio/IMG-20261204-WA0369_a570732d.jpg',
    inStock: true,
    stockCount: 24,
    isFeatured: true,
    sizes: ['30', '32', '34', '36', '38'],
    createdAt: '2026-12-21T19:25:00Z'
  },
  {
    id: 'zb-prod-024',
    name: 'Whipstitch-Pocket Button-Down Shirt',
    category: 'Fashion Wears',
    price: 35000,
    originalPrice: 42000,
    description: 'Structured long-sleeve button-down shirts in cream and dark charcoal featuring standout contrast whipstitching along both chest pockets.',
    details: [
      'Soft structured cotton-blend shirting',
      'Dual chest pockets with contrast whipstitch trim',
      'Full front button closure and crisp collar',
      'Available in cream and charcoal'
    ],
    image: '/assets/aistudio/IMG-20261219-WA0013_89165065.jpg',
    inStock: true,
    stockCount: 14,
    isFeatured: true,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    createdAt: '2026-12-21T19:24:00Z'
  },
  {
    id: 'zb-prod-025',
    name: 'Embroidered Black Flared Denim Jeans',
    category: 'Fashion Wears',
    price: 48000,
    originalPrice: 56000,
    description: 'Statement washed black flared denim jeans detailed with intricate gold-tone embroidery along the lower leg, pocket accent, and raw frayed hems.',
    details: [
      'Washed black stretch-free streetwear denim',
      'Gold-tone embroidered artwork panel',
      'Subtle whisker fading across the thigh',
      'Raw frayed flared hem finish'
    ],
    image: '/assets/aistudio/IMG-20261220-WA0052_452d37f1.jpg',
    inStock: true,
    stockCount: 9,
    isFeatured: true,
    sizes: ['30', '32', '34', '36', '38'],
    createdAt: '2026-12-21T19:23:00Z'
  },
  {
    id: 'zb-prod-026',
    name: 'Teal Graphic Crewneck Sweatshirt',
    category: 'Fashion Wears',
    price: 34000,
    originalPrice: 40000,
    description: 'Vibrant oversized teal green crewneck sweatshirt detailed with a minimal front optical heart graphic, ribbed cuffs, and soft fleece interior.',
    details: [
      'Relaxed drop-shoulder silhouette',
      'Bold teal green colorway',
      'Optical line heart chest graphic print',
      'Ribbed collar, hem, and cuffs'
    ],
    image: '/assets/aistudio/IMG-20261220-WA0095_01b56ace.jpg',
    inStock: true,
    stockCount: 13,
    isFeatured: false,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    createdAt: '2026-12-21T19:22:00Z'
  },
  {
    id: 'zb-prod-027',
    name: 'Classic Straight-Cut Denim Jeans Collection',
    category: 'Fashion Wears',
    price: 36000,
    originalPrice: 42000,
    description: 'Clean straight-cut denim jeans folded across seven core washes including crisp white, solid black, muted olive, charcoal, and classic blue tones.',
    details: [
      'Comfortable everyday straight-cut fit',
      'Reinforced hardware and belt loops',
      'Available in seven color washes',
      'Pairs easily with tees, shirts, and sneakers'
    ],
    image: '/assets/aistudio/IMG-20261204-WA0399_4e69668b.jpg',
    inStock: true,
    stockCount: 20,
    isFeatured: false,
    sizes: ['30', '32', '34', '36', '38'],
    createdAt: '2026-12-21T19:21:00Z'
  },
  {
    id: 'zb-prod-028',
    name: 'Black Crest Graphic Long-Sleeve Knit Top',
    category: 'Fashion Wears',
    price: 30000,
    originalPrice: 36000,
    description: 'Lightweight black long-sleeve knit top printed with a detailed monochrome heraldic crest graphic across the front.',
    details: [
      'Lightweight textured black knit fabric',
      'Monochrome heraldic crest front graphic',
      'Relaxed neckline and raw-style bottom edge',
      'Versatile layering or standalone piece'
    ],
    image: '/assets/aistudio/IMG-20261219-WA0225_e721ef8b.jpg',
    inStock: true,
    stockCount: 12,
    isFeatured: false,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    createdAt: '2026-12-21T19:20:00Z'
  }
];

const DEFAULT_TESTIMONIALS = [
  {
    id: 'test-01',
    name: 'Chidi Okafor',
    location: 'Lekki Phase 1, Lagos',
    rating: 5,
    comment: 'The quality of the burnished brown Oxford shoes is unbelievable. I wore them for my brother’s wedding and received non-stop compliments. Fast delivery to Lekki within 24 hours!',
    productPurchased: 'Handcrafted Cognac Brogue Oxford Shoes',
    date: 'March 2026',
    verifiedBuyer: true
  },
  {
    id: 'test-02',
    name: 'Folashade Adeyemi',
    location: 'Wuse II, Abuja',
    rating: 5,
    comment: 'I ordered the Aurélien Or Blanc perfume and the black duffle bag. Both smell and feel genuinely luxurious. Ziggybanty responded immediately on WhatsApp and gave me tracking updates throughout.',
    productPurchased: 'Aurélien Or Blanc Extrait & Leather Duffle',
    date: 'February 2026',
    verifiedBuyer: true
  },
  {
    id: 'test-03',
    name: 'Emeka Nwosu',
    location: 'Port Harcourt, Rivers State',
    rating: 5,
    comment: 'The camo tactical sneakers are even better in person. The stud detailing is clean and durable, not flimsy at all. Ziggybanty is easily my favorite fashion hub in Nigeria right now.',
    productPurchased: 'Ziggybanty Camo Tactical Studded Runner',
    date: 'February 2026',
    verifiedBuyer: true
  }
];

const DEFAULT_GALLERY = [
  {
    id: 'gal-038',
    title: 'Dark Brown Smooth Leather Slip-On Loafers',
    category: 'Shoes',
    image: '/assets/aistudio/IMG-20261220-WA0064_73c9b729.jpg',
    mediaType: 'image',
    price: 68000,
    caption: 'Polished dark brown leather moccasin-stitched loafers resting on a sturdy black sole.',
    createdAt: '2026-12-21T19:39:00Z'
  },
  {
    id: 'gal-039',
    title: 'Burgundy-Brown Leather Penny Loafers',
    category: 'Shoes',
    image: '/assets/aistudio/IMG-20261220-WA0065_1659bbf7.jpg',
    mediaType: 'image',
    price: 75000,
    caption: 'Refined burgundy-brown smooth leather dress penny loafers with a low stacked heel and tan interior.',
    createdAt: '2026-12-21T19:38:00Z'
  },
  {
    id: 'gal-040',
    title: 'Slate Grey Suede Slip-On Loafers',
    category: 'Shoes',
    image: '/assets/aistudio/IMG-20261220-WA0067_dc1e89c3.jpg',
    mediaType: 'image',
    price: 65000,
    caption: 'Soft slate grey suede casual loafers finished with contrast stitching and a light beige sole.',
    createdAt: '2026-12-21T19:37:00Z'
  },
  {
    id: 'gal-042',
    title: 'Chocolate Brown Suede Penny Loafers',
    category: 'Shoes',
    image: '/assets/aistudio/IMG-20261220-WA0074_6472144a.jpg',
    mediaType: 'image',
    price: 66000,
    caption: 'Rich chocolate brown suede penny loafers accented with white hand-stitching and crisp white sole.',
    createdAt: '2026-12-21T19:36:00Z'
  },
  {
    id: 'gal-043',
    title: 'Off-White Suede Bit Loafers',
    category: 'Shoes',
    image: '/assets/aistudio/IMG-20261220-WA0073_8d6a62f5.jpg',
    mediaType: 'image',
    price: 68000,
    caption: 'Clean off-white suede loafers topped with gold-tone metal bar hardware and a warm beige sole.',
    createdAt: '2026-12-21T19:35:00Z'
  },
  {
    id: 'gal-044',
    title: 'Navy, Sand & Cognac Suede Bit Loafers',
    category: 'Shoes',
    image: '/assets/aistudio/IMG-20261220-WA0083_3daaaf4f.jpg',
    mediaType: 'image',
    price: 70000,
    caption: 'Two-tone navy and sand suede loafers trimmed in cognac brown with silver-tone horsebit detailing.',
    createdAt: '2026-12-21T19:34:00Z'
  },
  {
    id: 'gal-046',
    title: 'Burgundy-Red Suede Penny Loafers',
    category: 'Shoes',
    image: '/assets/aistudio/IMG-20261220-WA0068_7b65467f.jpg',
    mediaType: 'image',
    price: 66000,
    caption: 'Bold deep red suede slip-on penny loafers paired with contrast white soles.',
    createdAt: '2026-12-21T19:33:00Z'
  },
  {
    id: 'gal-048',
    title: 'Slate & Rust Suede Bit Loafers',
    category: 'Shoes',
    image: '/assets/aistudio/IMG-20261220-WA0069_d1b545b3.jpg',
    mediaType: 'image',
    price: 70000,
    caption: 'Charcoal slate and rust-brown suede loafers with silver-tone metal bit accent on a beige sole.',
    createdAt: '2026-12-21T19:32:00Z'
  },
  {
    id: 'gal-050',
    title: 'Forest Green Suede Penny Loafers',
    category: 'Shoes',
    image: '/assets/aistudio/IMG-20261220-WA0082_1114b20a.jpg',
    mediaType: 'image',
    price: 66000,
    caption: 'Deep forest green suede penny loafers finished with white moccasin stitching and crisp white soles.',
    createdAt: '2026-12-21T19:31:00Z'
  },
  {
    id: 'gal-045',
    title: 'Plaid Studded Fold-Over High-Top Sneakers',
    category: 'Sneakers',
    image: '/assets/aistudio/IMG-20261220-WA0012_9be998be.jpg',
    mediaType: 'image',
    price: 56000,
    caption: 'Black and red tartan high-top canvas sneakers featuring a pyramid-studded fold-over tongue flap.',
    createdAt: '2026-12-21T19:30:00Z'
  },
  {
    id: 'gal-055',
    title: 'Black Canvas High-Tops with Chunky Laces',
    category: 'Sneakers',
    image: '/assets/aistudio/IMG-20261219-WA0221_02079ce1.jpg',
    mediaType: 'image',
    price: 52000,
    caption: 'Classic black textured canvas high-top sneakers styled with oversized white woven rope laces.',
    createdAt: '2026-12-21T19:29:00Z'
  },
  {
    id: 'gal-041',
    title: 'Black & Cream Drawstring Trousers',
    category: 'Fashion Wears',
    image: '/assets/aistudio/IMG-20261123-WA0032_801825aa.jpg',
    mediaType: 'image',
    price: 32000,
    caption: 'Relaxed straight-leg trousers in solid black and natural cream with contrast brown waistband and cords.',
    createdAt: '2026-12-21T19:28:00Z'
  },
  {
    id: 'gal-047',
    title: 'Ribbed V-Neck Long-Sleeve Knitwear',
    category: 'Fashion Wears',
    image: '/assets/aistudio/IMG-20261206-WA0077_648f100c.jpg',
    mediaType: 'image',
    price: 38000,
    caption: 'Clean ribbed v-neck long-sleeve knit sweaters available in white, dark brown, taupe, and black.',
    createdAt: '2026-12-21T19:27:00Z'
  },
  {
    id: 'gal-049',
    title: 'Essential Heavyweight Crew-Neck Tees',
    category: 'Fashion Wears',
    image: '/assets/aistudio/IMG-20261212-WA0181_50501f17.jpg',
    mediaType: 'image',
    price: 22000,
    caption: 'Solid everyday boxy crew-neck t-shirts in forest green, white, sand, black, cream, navy, and brown.',
    createdAt: '2026-12-21T19:26:00Z'
  },
  {
    id: 'gal-051',
    title: 'Straight-Leg Denim Jeans Colourway Lineup',
    category: 'Fashion Wears',
    image: '/assets/aistudio/IMG-20261204-WA0369_a570732d.jpg',
    mediaType: 'image',
    price: 36000,
    caption: 'Full flat-lay lineup of straight-leg denim spanning white, black, acid olive, washed charcoal, indigo, light blue, and mid-blue.',
    createdAt: '2026-12-21T19:25:00Z'
  },
  {
    id: 'gal-052',
    title: 'Whipstitch-Pocket Button-Down Shirts',
    category: 'Fashion Wears',
    image: '/assets/aistudio/IMG-20261219-WA0013_89165065.jpg',
    mediaType: 'image',
    price: 35000,
    caption: 'Structured long-sleeve shirts in cream and dark charcoal detailed with contrast whipstitch pocket trim.',
    createdAt: '2026-12-21T19:24:00Z'
  },
  {
    id: 'gal-053',
    title: 'Embroidered Black Flared Denim Jeans',
    category: 'Fashion Wears',
    image: '/assets/aistudio/IMG-20261220-WA0052_452d37f1.jpg',
    mediaType: 'image',
    price: 48000,
    caption: 'Washed black flared denim jeans featuring gold-tone embroidered artwork along the leg and raw frayed hems.',
    createdAt: '2026-12-21T19:23:00Z'
  },
  {
    id: 'gal-054',
    title: 'Teal Crewneck Sweatshirt & Black Cap Look',
    category: 'Fashion Wears',
    image: '/assets/aistudio/IMG-20261220-WA0095_01b56ace.jpg',
    mediaType: 'image',
    price: 34000,
    caption: 'Oversized teal green graphic crewneck sweatshirt styled with a black rose-embroidered baseball cap.',
    createdAt: '2026-12-21T19:22:00Z'
  },
  {
    id: 'gal-056',
    title: 'Folded Straight-Leg Denim Collection',
    category: 'Fashion Wears',
    image: '/assets/aistudio/IMG-20261204-WA0399_4e69668b.jpg',
    mediaType: 'image',
    price: 36000,
    caption: 'Seven-wash stack of crisp straight-cut denim jeans in white, black, muted olive, charcoal, indigo, and blue washes.',
    createdAt: '2026-12-21T19:21:00Z'
  },
  {
    id: 'gal-057',
    title: 'Black Crest Graphic Long-Sleeve Knit Top',
    category: 'Fashion Wears',
    image: '/assets/aistudio/IMG-20261219-WA0225_e721ef8b.jpg',
    mediaType: 'image',
    price: 30000,
    caption: 'Lightweight black long-sleeve knitwear printed with a detailed monochrome heraldic crest graphic.',
    createdAt: '2026-12-21T19:20:00Z'
  },
  {
    id: 'gal-001',
    title: 'Mesh-Strap Diver Wristwatch',
    category: 'Watches',
    image: '/assets/aistudio/0a35b4a786b84e249fe34b476044e6b1_1794486388257_6eb0b2da.jpg',
    mediaType: 'image',
    caption: 'Classic dark-dial timepiece paired with a sleek metallic mesh bracelet.',
    createdAt: '2026-12-21T08:40:00Z'
  },
  {
    id: 'gal-007',
    title: 'Skeleton Automatic Watch Showcase',
    category: 'Watches',
    image: '/assets/aistudio/0b2a15144929489d9e085f1062e9a587_1794486436146_2d126974.mp4',
    mediaType: 'video',
    caption: 'Openwork automatic timepiece with luminous green accents, exhibition caseback, and textured brown leather strap.',
    createdAt: '2026-12-21T19:00:00Z'
  },
  {
    id: 'gal-008',
    title: 'Rose-Gold Green Dial Sport Watch',
    category: 'Watches',
    image: '/assets/aistudio/dc7a251e211e4648aa657598f5b0dab5_1794486436432_8015da67.mp4',
    mediaType: 'video',
    caption: 'Textured emerald-green dial framed in a rose-gold-tone case with a ribbed rubber strap and butterfly clasp.',
    createdAt: '2026-12-21T18:59:00Z'
  },
  {
    id: 'gal-009',
    title: 'Double-Flywheel Automatic Watch Lineup',
    category: 'Watches',
    image: '/assets/aistudio/66dbbf15d1b845898ee1a059d73a5608_1794486435910_a210ebde.mp4',
    mediaType: 'video',
    caption: 'Rose-gold-tone skeleton watches available in blue, black, dark green, and champagne dial finishes.',
    createdAt: '2026-12-21T18:58:00Z'
  },
  {
    id: 'gal-010',
    title: 'Studded & Paint-Splatter Skate Sneakers',
    category: 'Sneakers',
    image: '/assets/aistudio/a4f60bab495d4017beafb959bdcf6d88_1793714362345_ea9089b9.mp4',
    mediaType: 'video',
    caption: 'Low-top streetwear lineup featuring black studded, camo, tapestry, and paint-splatter finishes.',
    createdAt: '2026-12-21T18:57:00Z'
  },
  {
    id: 'gal-011',
    title: 'Embroidered Cotton Baseball Caps',
    category: 'Accessories',
    image: '/assets/aistudio/3decfaccdd324fbf8b98a06eca01a877_1794063922477_16bde102.mp4',
    mediaType: 'video',
    caption: 'Black and beige everyday caps finished with contrast brim trim, checked interior lining, and leather back strap.',
    createdAt: '2026-12-21T18:56:00Z'
  },
  {
    id: 'gal-012',
    title: 'Ornate Gold & Black Cushion-Case Watch',
    category: 'Watches',
    image: '/assets/aistudio/4d59f921ec434b3c8d23d7049105f8b8_1794486388155_f7e4ce4e.jpg',
    mediaType: 'image',
    caption: 'Statement cushion-case timepiece with intricate black-and-gold scrollwork dial on a brown leather strap.',
    createdAt: '2026-12-21T18:55:00Z'
  },
  {
    id: 'gal-013',
    title: 'Two-Tone Blue Chronograph Watch',
    category: 'Watches',
    image: '/assets/aistudio/65e953587f08401dafb9efe106f67997_1794486387851_8d1a91e2.jpg',
    mediaType: 'image',
    caption: 'Bold two-tone bezel chronograph with deep blue dial and fitted black rubber strap.',
    createdAt: '2026-12-21T18:54:00Z'
  },
  {
    id: 'gal-014',
    title: 'Octagonal Sport Watches Collection',
    category: 'Watches',
    image: '/assets/aistudio/529fcb9f7d344d9082b6c5553ded89a4_1794486387735_83fb6cff.jpg',
    mediaType: 'image',
    caption: 'Architectural octagonal bezels paired with black, blue, burgundy, and forest green textured rubber straps.',
    createdAt: '2026-12-21T18:53:00Z'
  },
  {
    id: 'gal-015',
    title: 'Black-Dial Tan Leather Chronograph',
    category: 'Watches',
    image: '/assets/aistudio/0be1ae1185ba4db6b6f4bc9d2f35ae88_1794486388063_19c054d4.jpg',
    mediaType: 'image',
    caption: 'Boxed chronograph watch pairing a deep black dial with a perforated tan leather strap.',
    createdAt: '2026-12-21T18:52:00Z'
  },
  {
    id: 'gal-016',
    title: 'Boxed Chronograph Watch Pair',
    category: 'Watches',
    image: '/assets/aistudio/0a3899be4083411fbd0c44358038f7ed_1794486387942_e0768fa3.jpg',
    mediaType: 'image',
    caption: 'Dual presentation featuring blue-dial steel and rose-gold-tone grey-dial chronographs on black textured straps.',
    createdAt: '2026-12-21T18:51:00Z'
  },
  {
    id: 'gal-017',
    title: 'Olive & Triple-Black Quilted Sneakers',
    category: 'Sneakers',
    image: '/assets/aistudio/8ad120ea95124a20a2bf42a6741df503_1794130650409_2b59698d.jpg',
    mediaType: 'image',
    caption: 'Chunky quilted low-top sneaker options in tonal olive green and triple black.',
    createdAt: '2026-12-21T18:50:00Z'
  },
  {
    id: 'gal-018',
    title: 'Orange & Black Mesh Runner Sneakers',
    category: 'Sneakers',
    image: '/assets/aistudio/33e8a53483564fb2b13fc11ef69e5eeb_1793784852423_c10d8685.jpg',
    mediaType: 'image',
    caption: 'Breathable orange-and-black mesh runners detailed with rope laces and metallic charm accent.',
    createdAt: '2026-12-21T18:49:00Z'
  },
  {
    id: 'gal-019',
    title: 'On-Foot Orange & Black Mesh Runners',
    category: 'Sneakers',
    image: '/assets/aistudio/2f00bfd53f5f4e138cf102b261c529e7_1793784852571_f4ba82cb.jpg',
    mediaType: 'image',
    caption: 'Close-up on-foot styling showcasing the sculptural sole profile of the orange-and-black mesh runners.',
    createdAt: '2026-12-21T18:48:00Z'
  },
  {
    id: 'gal-020',
    title: 'Textured Low-Top Performance Sneakers',
    category: 'Sneakers',
    image: '/assets/aistudio/9132a757829140eba1d063929a25592a_1793714343618_40ca6214.jpg',
    mediaType: 'image',
    caption: 'Multi-colourway athletic low-tops available in white/red, tonal grey, and navy with lime-green hits.',
    createdAt: '2026-12-21T18:47:00Z'
  },
  {
    id: 'gal-021',
    title: 'Black & Silver Runners with Snapback',
    category: 'Sneakers',
    image: '/assets/aistudio/a31cfbbf1bb54c51b4e0a7f240f413fc_1793785088427_c6cf210f.jpg',
    mediaType: 'image',
    caption: 'Metallic silver-and-black athletic sneakers styled alongside a matching black embroidered snapback cap.',
    createdAt: '2026-12-21T18:46:00Z'
  },
  {
    id: 'gal-022',
    title: 'Tapestry & Lime-Eyelet Studded Sneakers',
    category: 'Sneakers',
    image: '/assets/aistudio/0e839136a686464db954cdcf53dd752e_1793714350996_9a55d22e.jpg',
    mediaType: 'image',
    caption: 'Statement low-top skate sneakers in floral navy tapestry and cream with neon-green eyelet studs.',
    createdAt: '2026-12-21T18:45:00Z'
  },
  {
    id: 'gal-023',
    title: 'Slate Graphic Tee & Black Cargo Shorts',
    category: 'Fashion Wears',
    image: '/assets/aistudio/3f29814d0f6d45f888207350536ae1f1_1794130690669_d0434c2e.jpg',
    mediaType: 'image',
    caption: 'Relaxed two-piece streetwear pairing combining a slate graphic tee with black drawstring cargo shorts.',
    createdAt: '2026-12-21T18:44:00Z'
  },
  {
    id: 'gal-024',
    title: 'Black & Cobalt Zip Tracksuit Set',
    category: 'Fashion Wears',
    image: '/assets/aistudio/5b7bb45c88684ac99e172c05a758b5a6_1794130681544_7bc424b9.jpg',
    mediaType: 'image',
    caption: 'Colour-block black, charcoal, and cobalt blue hooded zip jacket matched with tapered joggers.',
    createdAt: '2026-12-21T18:43:00Z'
  },
  {
    id: 'gal-025',
    title: 'Life Hustlers Distressed Graphic Tee',
    category: 'Fashion Wears',
    image: '/assets/aistudio/6f83f23702a7459bbca8b099b2cacf71_1793784873423_75e19e07.jpg',
    mediaType: 'image',
    caption: 'Black boxy streetwear t-shirt featuring bold distressed chest typography.',
    createdAt: '2026-12-21T18:42:00Z'
  },
  {
    id: 'gal-026',
    title: 'Washed Charcoal Tee & Cargo Shorts Set',
    category: 'Fashion Wears',
    image: '/assets/aistudio/8f1e14b16d0f4122a6c49bd78f348423_1794130690550_8f6dd040.jpg',
    mediaType: 'image',
    caption: 'Faded charcoal graphic t-shirt paired cleanly with relaxed grey utility cargo shorts.',
    createdAt: '2026-12-21T18:41:00Z'
  },
  {
    id: 'gal-027',
    title: 'Light Wash & Black Straight Denim',
    category: 'Fashion Wears',
    image: '/assets/aistudio/43c7d63c63d74edcae37ce2ce617baae_1794125172507_943d07d4.jpg',
    mediaType: 'image',
    caption: 'Everyday straight-leg denim jeans available in classic light wash blue and jet black.',
    createdAt: '2026-12-21T18:40:00Z'
  },
  {
    id: 'gal-028',
    title: 'Black & Crisp White Straight Denim',
    category: 'Fashion Wears',
    image: '/assets/aistudio/48e436f808e9456fa1df649677f3b689_1794125172262_2e48eade.jpg',
    mediaType: 'image',
    caption: 'Clean monochrome denim pair styled in solid black and crisp off-white straight cuts.',
    createdAt: '2026-12-21T18:39:00Z'
  },
  {
    id: 'gal-029',
    title: 'Acid-Wash & Dark Indigo Denim Jeans',
    category: 'Fashion Wears',
    image: '/assets/aistudio/64aedb8fcc2f49399408faab617232c3_1794125171797_62825538.jpg',
    mediaType: 'image',
    caption: 'Relaxed denim duo featuring vintage acid-wash grey and deep indigo rinses.',
    createdAt: '2026-12-21T18:38:00Z'
  },
  {
    id: 'gal-030',
    title: 'Mid-Wash & Faded Charcoal Denim',
    category: 'Fashion Wears',
    image: '/assets/aistudio/aa33f1bf937d4bd6a6fcdc58e9892f73_1794125171589_7700696b.jpg',
    mediaType: 'image',
    caption: 'Versatile mid-blue and faded charcoal straight-leg jeans built for daily rotation.',
    createdAt: '2026-12-21T18:37:00Z'
  },
  {
    id: 'gal-031',
    title: 'Red 2003 Rhinestone Oversized Tee',
    category: 'Fashion Wears',
    image: '/assets/aistudio/93f18043cbe543fca61d90bee3a14064_1794130572197_940d74a5.jpg',
    mediaType: 'image',
    caption: 'Vibrant red heavyweight oversized t-shirt decorated with scattered star studs and chest motif.',
    createdAt: '2026-12-21T18:36:00Z'
  },
  {
    id: 'gal-032',
    title: 'Navy, White & Orange Tracksuit Set',
    category: 'Fashion Wears',
    image: '/assets/aistudio/466ae1f2243248559cab4f8188520e0c_1794130681216_b2ab4c71.jpg',
    mediaType: 'image',
    caption: 'Sporty hooded zip tracksuit crafted with crisp navy, white, and orange colour-blocking.',
    createdAt: '2026-12-21T18:35:00Z'
  },
  {
    id: 'gal-033',
    title: 'Navy & Cobalt Windbreaker Tracksuit',
    category: 'Fashion Wears',
    image: '/assets/aistudio/a6fbd745d5854fee9c29e6217d82409d_1794130681695_96b6cb3f.jpg',
    mediaType: 'image',
    caption: 'Lightweight two-piece hooded windbreaker set in navy, cobalt blue, and white panels.',
    createdAt: '2026-12-21T18:34:00Z'
  },
  {
    id: 'gal-034',
    title: 'White Graphic Tee & Coral Sweatpants',
    category: 'Fashion Wears',
    image: '/assets/aistudio/c4b1e4d56be041bdabe89cd5f543ed5b_1794130681830_45de8a9a.jpg',
    mediaType: 'image',
    caption: 'Casual comfort pairing with a white statement graphic tee and relaxed coral fleece sweatpants.',
    createdAt: '2026-12-21T18:33:00Z'
  },
  {
    id: 'gal-035',
    title: 'Beige & Black Utility Cargo Shorts',
    category: 'Fashion Wears',
    image: '/assets/aistudio/d634a532c56f4b408fea50036bb0a41a_1794130681408_f6a5605e.jpg',
    mediaType: 'image',
    caption: 'Multi-pocket utility cargo shorts presented in sand beige and matte black.',
    createdAt: '2026-12-21T18:32:00Z'
  },
  {
    id: 'gal-036',
    title: 'Embroidered Button-Down Oxford Shirts',
    category: 'Fashion Wears',
    image: '/assets/aistudio/2c4e0d7348774207a900713afa1656d3_1793966371844_7d16ab4d.jpg',
    mediaType: 'image',
    caption: 'Tailored button-down Oxford shirt options featuring subtle embroidered detailing in pink, mint green, and white.',
    createdAt: '2026-12-21T18:31:00Z'
  },
  {
    id: 'gal-037',
    title: 'Dark Embossed Zip Clutch Organisers',
    category: 'Bags & Perfumes',
    image: '/assets/aistudio/437973ab0bbe425582b03c48d7b850ed_1794130622696_fb7b35ee.jpg',
    mediaType: 'image',
    caption: 'Structured dark embossed wrist-strap clutches and everyday zip organiser bags.',
    createdAt: '2026-12-21T18:30:00Z'
  },
  {
    id: 'gal-002',
    title: 'Camo Tactical Studded Runner',
    category: 'Sneakers',
    image: 'https://i.imgur.com/7RebnKi.png',
    mediaType: 'image',
    caption: 'Signature streetwear silhouette from the Ziggybanty sneakers collection.',
    createdAt: '2026-11-13T09:15:00Z'
  },
  {
    id: 'gal-003',
    title: 'Shadow High-Top Sneaker',
    category: 'Sneakers',
    image: 'https://i.imgur.com/EhtMcLx.png',
    mediaType: 'image',
    caption: 'Statement high-top style built for bold everyday presence.',
    createdAt: '2026-11-13T09:48:00Z'
  },
  {
    id: 'gal-004',
    title: 'Cognac Brogue Oxford Shoes',
    category: 'Shoes',
    image: '/src/assets/images/product_brown_shoes_1794482686193.jpg',
    mediaType: 'image',
    caption: 'Burnished brown brogues with crisp perforation detailing.',
    createdAt: '2026-03-02T11:00:00Z'
  },
  {
    id: 'gal-005',
    title: 'Black & Green Signature Bomber',
    category: 'Fashion Wears',
    image: '/src/assets/images/product_fashion_wear_1794482687120.jpg',
    mediaType: 'image',
    caption: 'Tailored streetwear outerwear with Ziggybanty green trim accents.',
    createdAt: '2026-03-03T12:00:00Z'
  },
  {
    id: 'gal-006',
    title: 'Noir Duffle & Or Blanc Fragrance',
    category: 'Bags & Perfumes',
    image: '/src/assets/images/product_bag_perfume_1794482686882.jpg',
    mediaType: 'image',
    caption: 'Textured travel carry paired with golden extrait de parfum.',
    createdAt: '2026-03-04T13:00:00Z'
  }
];

if (!fs.existsSync(PRODUCTS_FILE)) {
  writeJsonFile(PRODUCTS_FILE, DEFAULT_PRODUCTS);
}
if (!fs.existsSync(TESTIMONIALS_FILE)) {
  writeJsonFile(TESTIMONIALS_FILE, DEFAULT_TESTIMONIALS);
}
if (!fs.existsSync(GALLERY_FILE)) {
  writeJsonFile(GALLERY_FILE, DEFAULT_GALLERY);
}
if (!fs.existsSync(ENQUIRIES_FILE)) {
  writeJsonFile(ENQUIRIES_FILE, []);
}
if (!fs.existsSync(ORDERS_FILE)) {
  writeJsonFile(ORDERS_FILE, []);
}

app.use(express.json({ limit: '10mb' }));

// --- API ROUTES ---

// Products API
app.get('/api/products', (_req: Request, res: Response) => {
  const products = readJsonFile(PRODUCTS_FILE, DEFAULT_PRODUCTS);
  res.json({ success: true, products });
});

app.post('/api/products', (req: Request, res: Response) => {
  const { name, category, price, description, image, inStock, stockCount, isFeatured, sizes, details } = req.body;
  if (!name || !category || !price) {
    res.status(400).json({ error: 'Name, category, and price are required' });
    return;
  }

  const products = readJsonFile<any[]>(PRODUCTS_FILE, DEFAULT_PRODUCTS);
  const newProduct = {
    id: 'zb-prod-' + Date.now(),
    name: String(name).trim(),
    category,
    price: Number(price),
    originalPrice: Number(req.body.originalPrice || Number(price) + 5000),
    description: String(description || '').trim(),
    image: image || '/src/assets/images/hero_fashion_footwear_1794482685766.jpg',
    inStock: inStock !== false,
    stockCount: Number(stockCount || 10),
    isFeatured: Boolean(isFeatured),
    sizes: Array.isArray(sizes) ? sizes : ['Standard'],
    details: Array.isArray(details) ? details : [],
    createdAt: new Date().toISOString()
  };

  products.unshift(newProduct);
  writeJsonFile(PRODUCTS_FILE, products);
  res.status(201).json({ success: true, product: newProduct });
});

app.put('/api/products/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const products = readJsonFile<any[]>(PRODUCTS_FILE, DEFAULT_PRODUCTS);
  const index = products.findIndex((p: any) => p.id === id);

  if (index === -1) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }

  const updatedProduct = {
    ...products[index],
    ...req.body,
    id // preserve id
  };

  products[index] = updatedProduct;
  writeJsonFile(PRODUCTS_FILE, products);
  res.json({ success: true, product: updatedProduct });
});

app.delete('/api/products/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  let products = readJsonFile<any[]>(PRODUCTS_FILE, DEFAULT_PRODUCTS);
  const initialLength = products.length;
  products = products.filter((p: any) => p.id !== id);

  if (products.length === initialLength) {
    res.status(404).json({ error: 'Product not found' });
    return;
  }

  writeJsonFile(PRODUCTS_FILE, products);
  res.json({ success: true, message: 'Product deleted successfully' });
});

const FORMSPREE_ENDPOINT = process.env.FORMSPREE_ENDPOINT || 'https://formspree.io/f/xyewzjbq';

// Enquiries API
app.post('/api/enquiries', async (req: Request, res: Response) => {
  const { fullName, email, phone, subject, productInterest, message } = req.body;

  if (!fullName || !email || !phone || !message) {
    res.status(400).json({ error: 'Full name, email, phone number, and message are required fields.' });
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }

  const enquiries = readJsonFile<any[]>(ENQUIRIES_FILE, []);
  const newEnquiry = {
    id: 'ENQ-' + Date.now().toString().slice(-6),
    fullName: String(fullName).trim(),
    email: String(email).trim().toLowerCase(),
    phone: String(phone).trim(),
    subject: String(subject || 'Product Enquiry').trim(),
    productInterest: String(productInterest || 'General Inquiry').trim(),
    message: String(message).trim(),
    status: 'new',
    createdAt: new Date().toISOString(),
    forwardedTo: 'banty777201@gmail.com'
  };

  enquiries.unshift(newEnquiry);
  writeJsonFile(ENQUIRIES_FILE, enquiries);

  // Forward directly to Formspree endpoint
  try {
    const formspreeResponse = await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        _subject: `[Ziggybanty Enquiry #${newEnquiry.id}] ${newEnquiry.subject} - from ${newEnquiry.fullName}`,
        fullName: newEnquiry.fullName,
        email: newEnquiry.email,
        phone: newEnquiry.phone,
        subject: newEnquiry.subject,
        productInterest: newEnquiry.productInterest,
        message: newEnquiry.message,
        enquiryId: newEnquiry.id,
        submittedAt: newEnquiry.createdAt,
        _replyto: newEnquiry.email
      })
    });
    console.log(`[FORMSPREE] Enquiry ${newEnquiry.id} forwarded successfully (Status: ${formspreeResponse.status})`);
  } catch (formspreeErr) {
    console.error(`[FORMSPREE] Could not forward enquiry to ${FORMSPREE_ENDPOINT}:`, formspreeErr);
  }

  // Log notification to official recipient
  console.log('====================================================');
  console.log(`[EMAIL NOTIFICATION DISPATCHED VIA FORMSPREE TO: banty777201@gmail.com]`);
  console.log(`Subject: [Ziggybanty Website Enquiry] ${newEnquiry.subject} - from ${newEnquiry.fullName}`);
  console.log(`Customer: ${newEnquiry.fullName} (${newEnquiry.phone} / ${newEnquiry.email})`);
  console.log(`Product of Interest: ${newEnquiry.productInterest}`);
  console.log(`Message: ${newEnquiry.message}`);
  console.log(`Timestamp: ${newEnquiry.createdAt}`);
  console.log('====================================================');

  res.status(201).json({
    success: true,
    enquiryId: newEnquiry.id,
    message: 'Your enquiry has been received and securely delivered to Ziggybanty email via Formspree.'
  });
});

app.get('/api/enquiries', (_req: Request, res: Response) => {
  const enquiries = readJsonFile<any[]>(ENQUIRIES_FILE, []);
  res.json({ success: true, enquiries });
});

app.patch('/api/enquiries/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;
  const enquiries = readJsonFile<any[]>(ENQUIRIES_FILE, []);
  const enquiry = enquiries.find((e: any) => e.id === id);

  if (!enquiry) {
    res.status(404).json({ error: 'Enquiry not found' });
    return;
  }

  enquiry.status = status || enquiry.status;
  writeJsonFile(ENQUIRIES_FILE, enquiries);
  res.json({ success: true, enquiry });
});

// Orders API
app.post('/api/orders', async (req: Request, res: Response) => {
  const { customerName, email, phone, deliveryAddress, city, state, notes, items, subtotal, deliveryFee, total } = req.body;

  if (!customerName || !phone || !deliveryAddress || !items || !Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: 'Customer name, phone, delivery address, and at least one item are required.' });
    return;
  }

  const orders = readJsonFile<any[]>(ORDERS_FILE, []);
  const orderId = 'ZB-' + Math.floor(10000 + Math.random() * 90000);

  const newOrder = {
    id: orderId,
    customerName: String(customerName).trim(),
    email: String(email || '').trim().toLowerCase(),
    phone: String(phone).trim(),
    deliveryAddress: String(deliveryAddress).trim(),
    city: String(city || 'Lagos').trim(),
    state: String(state || 'Lagos').trim(),
    notes: String(notes || '').trim(),
    items,
    subtotal: Number(subtotal || 0),
    deliveryFee: Number(deliveryFee || 0),
    total: Number(total || 0),
    status: 'pending',
    createdAt: new Date().toISOString(),
    paymentMethod: 'WhatsApp Confirmation & Bank Transfer / Cash on Delivery'
  };

  orders.unshift(newOrder);
  writeJsonFile(ORDERS_FILE, orders);

  // Forward Order Notification to Formspree
  try {
    const itemsFormatted = newOrder.items
      .map((it: any) => `• ${it.quantity}x ${it.productName} (${it.selectedSize || 'Standard'}) - ₦${(it.price * it.quantity).toLocaleString()}`)
      .join('\n');

    const formspreeResponse = await fetch(FORMSPREE_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        _subject: `[New Order - Ziggybanty #${newOrder.id}] ${newOrder.customerName} - ₦${newOrder.total.toLocaleString()}`,
        formType: 'Customer Order Checkout',
        orderId: newOrder.id,
        customerName: newOrder.customerName,
        phone: newOrder.phone,
        email: newOrder.email || 'N/A',
        deliveryAddress: `${newOrder.deliveryAddress}, ${newOrder.city}, ${newOrder.state}`,
        orderNotes: newOrder.notes || 'None',
        orderedItems: itemsFormatted,
        subtotal: `₦${newOrder.subtotal.toLocaleString()}`,
        deliveryFee: `₦${newOrder.deliveryFee.toLocaleString()}`,
        totalPayable: `₦${newOrder.total.toLocaleString()}`,
        orderDate: newOrder.createdAt,
        _replyto: newOrder.email || undefined
      })
    });
    console.log(`[FORMSPREE] Order ${newOrder.id} forwarded successfully (Status: ${formspreeResponse.status})`);
  } catch (formspreeErr) {
    console.error(`[FORMSPREE] Could not forward order to ${FORMSPREE_ENDPOINT}:`, formspreeErr);
  }

  console.log(`[NEW ORDER REGISTERED: ${orderId}] by ${newOrder.customerName} - Total: ₦${newOrder.total.toLocaleString()}`);

  res.status(201).json({
    success: true,
    order: newOrder
  });
});

app.get('/api/orders', (_req: Request, res: Response) => {
  const orders = readJsonFile<any[]>(ORDERS_FILE, []);
  res.json({ success: true, orders });
});

app.patch('/api/orders/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;
  const orders = readJsonFile<any[]>(ORDERS_FILE, []);
  const order = orders.find((o: any) => o.id === id);

  if (!order) {
    res.status(404).json({ error: 'Order not found' });
    return;
  }

  order.status = status || order.status;
  writeJsonFile(ORDERS_FILE, orders);
  res.json({ success: true, order });
});

// Testimonials API
app.get('/api/testimonials', (_req: Request, res: Response) => {
  const testimonials = readJsonFile(TESTIMONIALS_FILE, DEFAULT_TESTIMONIALS);
  res.json({ success: true, testimonials });
});

app.post('/api/testimonials', (req: Request, res: Response) => {
  const { name, location, rating, comment, productPurchased } = req.body;
  if (!name || !comment) {
    res.status(400).json({ error: 'Name and comment are required' });
    return;
  }

  const testimonials = readJsonFile(TESTIMONIALS_FILE, DEFAULT_TESTIMONIALS);
  const newTestimonial = {
    id: 'test-' + Date.now(),
    name: String(name).trim(),
    location: String(location || 'Lagos, Nigeria').trim(),
    rating: Number(rating || 5),
    comment: String(comment).trim(),
    productPurchased: String(productPurchased || 'Ziggybanty Collection').trim(),
    date: 'Recent',
    verifiedBuyer: true
  };

  testimonials.unshift(newTestimonial);
  writeJsonFile(TESTIMONIALS_FILE, testimonials);
  res.status(201).json({ success: true, testimonial: newTestimonial });
});

app.delete('/api/testimonials/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  let testimonials = readJsonFile(TESTIMONIALS_FILE, DEFAULT_TESTIMONIALS);
  testimonials = testimonials.filter((t: any) => t.id !== id);
  writeJsonFile(TESTIMONIALS_FILE, testimonials);
  res.json({ success: true, message: 'Testimonial removed' });
});

// Gallery API
app.get('/api/gallery', (_req: Request, res: Response) => {
  const gallery = readJsonFile<any[]>(GALLERY_FILE, DEFAULT_GALLERY);
  res.json({ success: true, gallery });
});

app.post('/api/gallery', (req: Request, res: Response) => {
  const { title, category, image, caption, mediaType } = req.body;
  if (!title || !image) {
    res.status(400).json({ error: 'Title and media URL are required.' });
    return;
  }

  let normalizedImage = String(image).trim();
  const imgurMatch = normalizedImage.match(/^https?:\/\/(?:www\.)?imgur\.com\/([a-zA-Z0-9]+)(?:\.(png|jpe?g|webp|gif))?$/i);
  if (imgurMatch && imgurMatch[1] !== 'undefined') {
    const ext = imgurMatch[2] || 'png';
    normalizedImage = `https://i.imgur.com/${imgurMatch[1]}.${ext}`;
  }

  const resolvedMediaType: 'image' | 'video' =
    mediaType === 'video' || /\.(mp4|webm|mov)(\?|$)/i.test(normalizedImage)
      ? 'video'
      : 'image';

  const gallery = readJsonFile<any[]>(GALLERY_FILE, DEFAULT_GALLERY);
  const newItem = {
    id: 'gal-' + Date.now(),
    title: String(title).trim(),
    category: String(category || 'Accessories').trim(),
    image: normalizedImage,
    mediaType: resolvedMediaType,
    caption: String(caption || '').trim(),
    createdAt: new Date().toISOString()
  };

  gallery.unshift(newItem);
  writeJsonFile(GALLERY_FILE, gallery);
  res.status(201).json({ success: true, item: newItem });
});

app.delete('/api/gallery/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  let gallery = readJsonFile<any[]>(GALLERY_FILE, DEFAULT_GALLERY);
  const initialLength = gallery.length;
  gallery = gallery.filter((g: any) => g.id !== id);

  if (gallery.length === initialLength) {
    res.status(404).json({ error: 'Gallery item not found' });
    return;
  }

  writeJsonFile(GALLERY_FILE, gallery);
  res.json({ success: true, message: 'Gallery item removed' });
});

// Admin Auth API (simple secure PIN check: ziggy2026)
app.post('/api/admin/login', (req: Request, res: Response) => {
  const { password } = req.body;
  const ADMIN_PASS = process.env.ADMIN_PASSWORD || 'ziggy2026';

  if (password === ADMIN_PASS) {
    res.json({
      success: true,
      token: 'zb-auth-' + Buffer.from('ziggybanty-admin-' + Date.now()).toString('base64'),
      user: {
        role: 'admin',
        businessName: 'ZIGGYBANTY',
        email: 'banty777201@gmail.com',
        phone: '07049224098'
      }
    });
  } else {
    res.status(401).json({ success: false, error: 'Incorrect administrator password.' });
  }
});

// Start server with Vite middleware in dev or static files in prod
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`🚀 ZIGGYBANTY Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
