import {
  MenuItem,
  PizzaCrust,
  PizzaSize,
  PizzaTopping,
  PromoCode,
  SavedAddress,
  TrackedOrder,
} from '../types';

export const BRAND_ASSETS = {
  logoLight:
    'https://lh3.googleusercontent.com/aida/ALJJyrATOozldA9MFPalXlrAmC-_cYwYSvR-taIx5M5vHlK5GIBMy5oWQcH70SGFFsG-GBD8jQ9Jz0dJCq3aN867jS6wKrkDFZdK0ppSckgmtOrFNZ4hiKVD2YnfvmRGVUvR64rrMFhrMRProOaI7-OBgyaXBEwkbYhctcxiDYTAy58NPBP-ak-c-xqmJ6JZzDSHqhnslUnGlLcWlnAC_tDbacELF1TYx21GxzdxOhB70TjD',
  logoDark:
    'https://lh3.googleusercontent.com/aida/ALJJyrAU_u4yEtWk9UNr6OvBMkaFGn0YxsyJvc2Ajhjtri3Gup5P1U0_Bt-zdutnYWHSRtvKYmTsatjGecItvb6JbFmnnzIp66yHmEwh5odMoNHHJElGNs-e6-jqzAorbQ1iHDjiO8H6iwBnj1Jn1IWZhv7jl_RnApa1At4I532o6EpuCmDS16omjfyqt9qYS98WbbVMCxu9wpj1d8hpsfGXjSZOepQ3ZlDw0eXXlLx_bLNQ',
  userAvatar:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuB0j3AaIEXL-18TX4CriD8VZvgRFniODnnNSspcRij2oFMnPpGkkdWuPWopmZnnL8CKxK4CiNLZ_ZXNukpA74p02s2zBWhD7s8ZNf-tH6QJK1yOx65eUR_ORDE2oCdFLs1dmbQeKa32EajMXGfwzc4Tpzjkq45vd5ovj3lXuSLQHO_f1FDNRgnY86g7eY0Ccww1eLtkmAUMapJTCEF71yS4_5dmxyvRdgiaFjRKv6s',
  promoBogoPizza:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuApq2Y2h8OAnoRSteHPds5Sw2ZBzWal0Cb7y_Ji_QPDU3ZMoJf0zjLlR5bbv9SeQVuX--S6kFLSrWOexFuOTi5LRVh5p5G4APwmoqHhAR5cQMqFgguh4ACs78okEaUSnFt78w-lV7Cfdt5DDUxGFmcZ7mBZozh5B7eKKr-dehpGU6J5eOYjtf-qHzaY-6iJ_ATlQqOo9PFBf1biJkNihM27FKvB06WTnRnpOAjrK_s',
  promoDeliveryBox:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAEXOU9ZvALXiVCSrGZypXlrvLRjKpQ-5ioa_6jFhaMuTHXn8GVog1hViHY-ojCvEcz3l3uXy-GVXBYqPT0zZDWK3qApoEHxoB_ebnTDxDpL-5BOo7QBr8P36m_mCZc3-oXba2hJxpUXnXDOF7mzx8FYkIIAB1oBewjmsLFLfLr8juov0KILQfzzg5ipNXv_6LOhsdAR9-aNNLf5i_DiQ1LGczO5hxkxvgNIdzm0lQ',
  chefMarco:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuACtfAg2PPmGkZ2N3hqzSFb9GnGvLzu1ALTqO6LC-SJ2KmaZE7lu6IABi1sYj2xIlQD_nPdBzP-cwtGjg6MwA6CDDBegsyE8C20gR6Ij5HNbZmJc9xrSYiXlA8RW9wuUn3299Fv6QVj5aC2OWKIEevnyMg4OgTzkD8gQ2Cui_6qket-cDl3JrbBiG_d8Kp8o2u1RxaCvDFs6jFLEC6dfJRwap8K-hoD8oiWQAogJBA',
  riderAlex:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDA6DZq8WcTk-vXieTb7-rj9VCghtPKZeZheTuMqHo8mLKXrpsEP3gaxLF3tBy8BiBgRYehPCewdlfcVqP3Sf5_AlI_fBGtpByXbeH5e8Lnm-ZfoCDoBVJxN9nHVDqFV4qrOis4ZXVIWpriBwvzwuOHyfASNnZhuGOGg1xALymhaI9PiLSgckW_5q6Aj8OhgoI2eMCZQfiuWoCNaPU7ZHcAcPcQ8TPlqF3UNFvPEyQ',
};

export const MENU_IMAGES = {
  peppyPaneer:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuAJkZRSAncfAycvYeLr7gkF2UdCU6Flt6NRnp5m20CsTL052tYmSzkOfJsBbsVp_JkCsaRlS_bwsbPhEFmTBlDyKkTtUQbIQiJjGDlLcgpQhzmdH-g9hxdKUaVSlMoLjX0Fey2hwxLEMJ9kqr76uSJ7-LLeSU3aQzudTNG-Txaay9NShRiHvey_l7W56acdcP6xUVdLnc_SCyWzLvbwns0Us_20VbH5nwFYV8FR3TU',
  peppyPaneerDeluxe:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuA8Tn0zeQRIn0IhMkxiMMtb0oYHe8g5B8_A7VH3N0PuopE0HXWw0XqpFZXm8KghueKObFLFWrf97xC042NjBfW9PYQ9XA1VzJCoRpvLmfBDrxLqKorbZz35fbl9ZiHDX4meLoNFGy8CRA2b1qr9jHeQLjNspXGocTK2DPg2Mh5ACnHix_PWo0RhD1647VcKLq0zEObVW0qNqyY5OOpPO2dgAjKJYucZZbl8hoSMIFY',
  pepperoniFeast:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDYc1B2CyyPiP-LBxN0XWI2C4CkTI5z2d1j97LVNdwVabGtUWTQThFOQN9go0yW3sFrFGvDhVwIiIo7wRNE4OcjERXoLM2hZUmaPRAgNQ5Q3-ZaIrw56CN5RpWbNRiWvt14WNl0Y3vdi8sZaRKPagvkovZFSESN0pBI7jdIaHSJX1eQHUmn_7Oq-OwPnczTsAOCkFSU3pzjuYPP6b7jWZ1wSGb1aQtxfiT1NV6Yx4U',
  farmhouseGarden:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCGeS2mbSe7bSwUBrVBrsHFMYxeYJPUY-rAq4zRMt2mHTh_M9ZQ_wgL8hvCc-Ue65hloUtroalDMa-m6L3IJJpWOz6HvM_z355MAPsIvmj5dvCMqwPYGXg1xFABESnyizLgXInt3w6IiForPssVKcxY8YzU2mq97axdyrKQkfQKQ5x0FljifnsF-IvVtEk5RfAhJC5yiPUS-NxdLOv11oy1aVxcKd73QoSjHZa3_S0',
  garlicBread:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCNxv5izFUbko8667RtCPG-DuYzGuU3EsqI0n5bmLAd-1KktoOuKcNEsz3vtvoaeypfBJw6y946Ommnv7cYu64wA6PGnn9u1bwFI4eQYEZzJtHZX-ah5pt4AA9YnAXYTN9OXBkyk6PPxMAAwZSit5nBEY8N55b8ONsnv4zzUTeOGqQ62rUM-MwTUla814PxwcCcIdM0x4bv-IDalPiDe2nrscST2v3X9iEemQ9Eg6g',
  cheesyGarlicBread:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuDWG4FGpPO6XDjLcqJY8aaky8LrTs1cOaz1froxXqTeOEA0SffKiFQptMXCxFycGN36QjjZl0HD8OcaATFzGeFSQJ1WAVg_o6sd-aSrR7q9c3V2Mo2OB5tTVQyYavfCNLNy2i2GhUqPX5anJNle-pe4a2DliN51HT1yATeqh_KJfrSI85KKe65RUUG2OPMS-F-EpWqvM8S8PBJH6mcLiEA1PXUo9Apj_lrEyln40BI',
  chilledPepsi:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCO0r88HXRpLFbzRHjbtbYZlcoIoGRFoSE92VZHJfBqofDoVFutDj4ks3PoZ1LPkSBJe4XNLJQegWSaOVrW69BIq2dJOzbHA_7Dlt7F1BJ-c30gvCsq-_D4zlIb48JBVV1-P0bclZj4pgIU7YxvtnGM1Y6PcZ7rbtLWH2Vr0jeaYdc3hBIr8HDVS_YRsGPEOSucDnwAXhVbJ4hHP1RuP5bVF9kB9RaYS2oH57gvXN8',
  chocoLava:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCYs53kdJnkDTWnGkk2-JiHIMPHhnjXVd2cvI02HG48CaCEn4wqmkUYEX-bJ4KhMVhHp5-RnLpawJ_HURdT7FD5t_5vee8ZpeZM1971MFUzk700zz2T6kXJPyyDGK-cog8fVByrOW9JDfy7_wTyJc8N0AR_B67-KNg7lgDQO1uzSkD9pA2GwPQj5HUFPhn52R4zHxEoIU7tXeoB5z4Zk-t1cQihEYf_5Ry38d1GFMo',
  roastedWings:
    'https://lh3.googleusercontent.com/aida-public/AB6AXuBME4bzLbL4QmPzaj94ApjkkWW3PFv5fduyKLGfr3i004_nY85nKHiOrOj7oKsNhv8ES124GZDMuqwuMbXWWJLxEj2UBWGs90c_2spD4omYv0jDw_NQTwIdADp2b8nuXWybh-3dI_LFDDXE8I-0ZKLuZxKviHKcupUSta_wz8n_pSZ8yPHJikJWxmUuFHhLevYYPWjvklkMorJPee-oZhJtgPpYbAfktbXzpZI1sMc',
};

export const formatINR = (amount: number): string => {
  const rounded = Math.round(amount);
  return `₹${rounded.toLocaleString('en-IN')}`;
};

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'peppy-paneer-burst',
    name: 'Peppy Paneer Burst',
    description:
      'Chunky spiced paneer with crisp capsicum and spicy red paprika, layered with secret herb blend.',
    price: 399,
    category: 'veg-pizzas',
    diet: 'veg',
    image: MENU_IMAGES.peppyPaneer,
    bestseller: true,
    tag: 'Bestseller',
    rating: 4.9,
    customizable: true,
  },
  {
    id: 'pepperoni-feast-supremo',
    name: 'Pepperoni Feast Supremo',
    description:
      'Loaded with double crispy pepperoni slices and 100% real mozzarella cheese on signature tomato sauce.',
    price: 549,
    category: 'nonveg-pizzas',
    diet: 'non-veg',
    image: MENU_IMAGES.pepperoniFeast,
    bestseller: true,
    tag: 'Chef Special',
    rating: 4.9,
    customizable: true,
  },
  {
    id: 'farmhouse-fresh-garden',
    name: 'Farmhouse Fresh Garden',
    description:
      'Crisp bell peppers, sliced button mushrooms, juicy ripe tomatoes, sweet corn, and red onions.',
    price: 449,
    category: 'veg-pizzas',
    diet: 'veg',
    image: MENU_IMAGES.farmhouseGarden,
    bestseller: false,
    tag: 'Popular',
    rating: 4.8,
    customizable: true,
  },
  {
    id: 'margherita-artisan',
    name: 'Classic Margherita Melt',
    description:
      'Hand-stretched crust topped with San Marzano style tomato sauce, fresh basil, and double mozzarella.',
    price: 249,
    category: 'veg-pizzas',
    diet: 'veg',
    image: MENU_IMAGES.peppyPaneerDeluxe,
    isNew: true,
    tag: 'New Launch',
    rating: 4.7,
    customizable: true,
  },
  {
    id: 'smoky-bbq-chicken',
    name: 'Smoky BBQ Chicken Supreme',
    description:
      'Char-grilled chicken, tangy hickory BBQ glaze, caramelized onions, and melted aged cheddar.',
    price: 499,
    category: 'nonveg-pizzas',
    diet: 'non-veg',
    image: BRAND_ASSETS.promoBogoPizza,
    isNew: true,
    tag: 'New Launch',
    rating: 4.8,
    customizable: true,
  },
  {
    id: 'stuffed-garlic-breadsticks',
    name: 'Stuffed Garlic Breadsticks',
    description:
      'Golden brown bread brushed with garlic herb butter, filled with jalapeños and gooey cheese dip.',
    price: 169,
    category: 'sides',
    diet: 'veg',
    image: MENU_IMAGES.garlicBread,
    bestseller: true,
    tag: 'Side Pick',
    rating: 4.9,
    customizable: false,
  },
  {
    id: 'cheesy-garlic-bread',
    name: 'Cheesy Garlic Bread',
    description:
      'Freshly baked pull-apart garlic bread stuffed with cheddar and mozzarella, served with jalapeño dip.',
    price: 159,
    category: 'sides',
    diet: 'veg',
    image: MENU_IMAGES.cheesyGarlicBread,
    tag: 'Fan Favorite',
    rating: 4.8,
    customizable: false,
  },
  {
    id: 'roasted-wings',
    name: 'Roasted Spicy Wings (6 pcs)',
    description:
      'Crispy oven-roasted chicken wings glazed with smoky peppercorn sauce and fresh garden herbs.',
    price: 199,
    category: 'sides',
    diet: 'non-veg',
    image: MENU_IMAGES.roastedWings,
    bestseller: true,
    tag: 'Hot Pick',
    rating: 4.7,
    customizable: false,
  },
  {
    id: 'chilled-pepsi-500',
    name: 'Chilled Pepsi (500ml)',
    description:
      'Ice-cold refreshing cola bottle served chilled straight from our cold storage.',
    price: 60,
    category: 'beverages',
    diet: 'beverage',
    image: MENU_IMAGES.chilledPepsi,
    tag: 'Beverage',
    rating: 4.8,
    customizable: false,
  },
  {
    id: 'choco-lava-cake',
    name: 'Choco Lava Cake',
    description:
      'Warm dark chocolate sponge cake oozing with molten Belgian chocolate ganache inside.',
    price: 109,
    category: 'desserts',
    diet: 'veg',
    image: MENU_IMAGES.chocoLava,
    bestseller: true,
    tag: 'Sweet Finish',
    rating: 4.9,
    customizable: false,
  },
];

export const PIZZA_SIZES: PizzaSize[] = [
  { id: 'regular', label: 'Regular', slices: '4 Slices', multiplierDelta: 0 },
  { id: 'medium', label: 'Medium', slices: '6 Slices', multiplierDelta: 150 },
  { id: 'large', label: 'Large', slices: '8 Slices', multiplierDelta: 320 },
];

export const PIZZA_CRUSTS: PizzaCrust[] = [
  {
    id: 'hand-tossed',
    label: 'New Hand Tossed',
    description: 'Classic crispy outside, soft inside',
    price: 0,
  },
  {
    id: 'cheese-burst',
    label: 'Cheese Burst',
    description: 'Molten liquid cheese inside crust',
    price: 119,
    badge: 'Most Loved',
  },
  {
    id: 'wheat-thin',
    label: '100% Wheat Thin Crust',
    description: 'Crispy, light & guilt-free',
    price: 60,
  },
  {
    id: 'fresh-pan',
    label: 'Fresh Pan Pizza',
    description: 'Thick, buttery & golden crust',
    price: 75,
  },
];

export const PIZZA_TOPPINGS: PizzaTopping[] = [
  {
    id: 'extra-cheese',
    label: 'Extra Cheese',
    description: 'Mozzarella Blend',
    price: 65,
    diet: 'veg',
  },
  {
    id: 'jalapenos',
    label: 'Sliced Jalapeños',
    description: 'Pickled heat kick',
    price: 45,
    diet: 'veg',
  },
  {
    id: 'black-olives',
    label: 'Black Olives',
    description: 'Spanish sliced olives',
    price: 45,
    diet: 'veg',
  },
  {
    id: 'golden-corn',
    label: 'Crisp Golden Corn',
    description: 'Sweet crunchy niblets',
    price: 35,
    diet: 'veg',
  },
  {
    id: 'spicy-paneer',
    label: 'Extra Spicy Paneer',
    description: 'Marinated cottage cheese cubes',
    price: 80,
    diet: 'veg',
  },
  {
    id: 'red-paprika',
    label: 'Red Paprika',
    description: 'Tangy sun-dried chili slices',
    price: 35,
    diet: 'veg',
  },
];

export const COOKING_INSTRUCTIONS = [
  { id: 'less-sauce', label: 'Less Sauce' },
  { id: 'well-done', label: 'Well Done / Extra Crispy' },
  { id: 'square-cut', label: 'Cut into Squares' },
];

export const SAVED_ADDRESSES: SavedAddress[] = [
  {
    id: 'home',
    label: 'Home',
    street: '100 Feet Rd, Indiranagar',
    apt: 'Flat 402, Block B',
    etaMins: '25-30 mins',
    coords: { lat: 12.9716, lng: 77.6412 },
  },
  {
    id: 'work',
    label: 'Work Studio',
    street: 'MG Road, Church Street',
    apt: 'Floor 6, Tech Hub',
    etaMins: '20-25 mins',
    coords: { lat: 12.9756, lng: 77.6066 },
  },
  {
    id: 'park',
    label: 'Koramangala',
    street: '80 Feet Rd, 4th Block',
    apt: 'Villa 14',
    etaMins: '30-35 mins',
    coords: { lat: 12.9352, lng: 77.6245 },
  },
];

export const PROMO_CODES: PromoCode[] = [
  {
    code: 'PIZZA50',
    title: '50% OFF Your Order',
    description: 'Get 50% off up to ₹200 on orders of ₹399 or more.',
    badge: '50% OFF',
    discountType: 'percent_cap',
    value: 0.5,
    maxDiscount: 200,
    minOrder: 399,
  },
  {
    code: 'BOGOPIZZA',
    title: 'Buy 1 Get 1 Free',
    description: 'Instant ₹250 savings on orders of ₹600 or more.',
    badge: 'BOGO DEAL',
    discountType: 'flat',
    value: 250,
    minOrder: 600,
  },
  {
    code: 'FREELAVA',
    title: 'Sweet Treat ₹109 Off',
    description: 'Take ₹109 off when you pair a dessert or side with any pizza.',
    badge: '₹109 OFF',
    discountType: 'flat',
    value: 109,
    minOrder: 350,
  },
];

export const INITIAL_CART_ITEMS = [
  {
    cartItemId: 'seed-1',
    menuItemId: 'peppy-paneer-burst',
    name: 'Peppy Paneer Deluxe',
    image: MENU_IMAGES.peppyPaneerDeluxe,
    diet: 'veg' as const,
    unitPrice: 778,
    quantity: 1,
    customizable: true,
    sizeId: 'medium' as const,
    sizeLabel: 'Medium',
    crustId: 'cheese-burst',
    crustLabel: 'Cheese Burst',
    toppingIds: ['extra-cheese', 'jalapenos'],
    toppingLabels: ['Extra Cheese', 'Sliced Jalapeños'],
    instructions: [],
  },
  {
    cartItemId: 'seed-2',
    menuItemId: 'cheesy-garlic-bread',
    name: 'Cheesy Garlic Bread',
    image: MENU_IMAGES.cheesyGarlicBread,
    diet: 'veg' as const,
    unitPrice: 159,
    quantity: 1,
    customizable: false,
  },
  {
    cartItemId: 'seed-3',
    menuItemId: 'chilled-pepsi-500',
    name: 'Chilled Pepsi (500ml)',
    image: MENU_IMAGES.chilledPepsi,
    diet: 'beverage' as const,
    unitPrice: 60,
    quantity: 2,
    customizable: false,
  },
];

export const INITIAL_TRACKED_ORDER: TrackedOrder = {
  orderId: 'DOM-89421',
  customerName: 'Aarav Sharma',
  placedAt: '6:15 PM',
  estArrival: '6:42 PM',
  remainingSeconds: 20 * 60 + 6,
  stage: 2,
  items: [
    {
      cartItemId: 'track-1',
      menuItemId: 'peppy-paneer-burst',
      name: 'Peppy Paneer Deluxe',
      image: MENU_IMAGES.peppyPaneerDeluxe,
      diet: 'veg',
      unitPrice: 668,
      quantity: 1,
      customizable: true,
      sizeId: 'medium',
      sizeLabel: 'Medium',
      crustId: 'cheese-burst',
      crustLabel: 'Cheese Burst Crust',
    },
    {
      cartItemId: 'track-2',
      menuItemId: 'cheesy-garlic-bread',
      name: 'Stuffed Cheesy Garlic Bread',
      image: MENU_IMAGES.cheesyGarlicBread,
      diet: 'veg',
      unitPrice: 159,
      quantity: 1,
      customizable: false,
    },
    {
      cartItemId: 'track-3',
      menuItemId: 'chilled-pepsi-500',
      name: 'Chilled Pepsi (500ml)',
      image: MENU_IMAGES.chilledPepsi,
      diet: 'beverage',
      unitPrice: 60,
      quantity: 2,
      customizable: false,
    },
  ],
  subtotal: 947,
  discount: 0,
  deliveryFee: 0,
  taxes: 47,
  total: 994,
  tipAmount: 0,
  paymentMethod: 'Pay After Confirm',
  paymentRef: 'ORD-89421-CONF',
  paymentStatus: 'Pending Online',
  address: SAVED_ADDRESSES[0],
  mode: 'delivery',
  noContact: true,
  instructions: ['Leave at door'],
  contactDetails: {
    name: 'Aarav Sharma',
    phone: '+91 98765 43210',
    alternatePhone: '',
    email: 'aarav.sharma@example.in',
    deliveryNote: 'Gate 2, near security cabin',
    preferredMethod: 'call-on-arrival',
  },
  permissions: {
    location: 'prompt',
    camera: 'prompt',
    notifications: 'prompt',
    riderContact: true,
  },
};
