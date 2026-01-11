// Dummy product data for development
import hero_img from '../assets/hero_img.jpg'

export const data = [
  {
    _id: '1',
    name: 'Red Rose Bouquet',
    description: 'Beautiful red roses perfect for any occasion',
    flowerType: 'Rose',
    category: 'bouquet',
    sizes: [
      { size: 'Small', retailPrice: 45, wholesalePrice: 30, stock: 15 },
      { size: 'Medium', retailPrice: 75, wholesalePrice: 50, stock: 10 },
      { size: 'Large', retailPrice: 120, wholesalePrice: 80, stock: 5 }
    ],
    retailPrice: null,
    wholesalePrice: null,
    availabilityType: 'both',
    stockQuantity: 30,
    images: [
      hero_img
    ],
    bestseller: true,
    isAvailable: true
  },
  {
    _id: '2',
    name: 'Sunflower Stems',
    description: 'Fresh sunflower stems, sold individually',
    flowerType: 'Sunflower',
    category: 'stems',
    sizes: [],
    retailPrice: 5.50,
    wholesalePrice: 3.50,
    availabilityType: 'both',
    stockQuantity: 100,
    images: [
      hero_img
    ],
    bestseller: true,
    isAvailable: true
  },
  {
    _id: '3',
    name: 'Tulip Bunch',
    description: 'Colorful tulip bunch with 10 stems',
    flowerType: 'Tulip',
    category: 'bunches',
    sizes: [],
    retailPrice: 35,
    wholesalePrice: 22,
    availabilityType: 'both',
    stockQuantity: 25,
    images: [
      hero_img
    ],
    bestseller: false,
    isAvailable: true
  },
  {
    _id: '4',
    name: 'Lily Arrangement',
    description: 'Elegant lily arrangement in a vase',
    flowerType: 'Lily',
    category: 'arrangement',
    sizes: [
      { size: 'Small', retailPrice: 55, wholesalePrice: 35, stock: 8 },
      { size: 'Medium', retailPrice: 85, wholesalePrice: 55, stock: 6 }
    ],
    retailPrice: null,
    wholesalePrice: null,
    availabilityType: 'retail',
    stockQuantity: 14,
    images: [
      hero_img
    ],
    bestseller: false,
    isAvailable: true
  },
  {
    _id: '5',
    name: 'Carnation Stems',
    description: 'Fresh carnation stems in various colors',
    flowerType: 'Carnation',
    category: 'stems',
    sizes: [],
    retailPrice: 4,
    wholesalePrice: 2.50,
    availabilityType: 'both',
    stockQuantity: 150,
    images: [
      hero_img
    ],
    bestseller: true,
    isAvailable: true
  },
  {
    _id: '6',
    name: 'Mixed Flower Bouquet',
    description: 'Beautiful mix of seasonal flowers',
    flowerType: 'Mixed',
    category: 'bouquet',
    sizes: [
      { size: 'Small', retailPrice: 50, wholesalePrice: 32, stock: 12 },
      { size: 'Medium', retailPrice: 80, wholesalePrice: 52, stock: 8 },
      { size: 'Large', retailPrice: 130, wholesalePrice: 85, stock: 4 }
    ],
    retailPrice: null,
    wholesalePrice: null,
    availabilityType: 'both',
    stockQuantity: 24,
    images: [
      hero_img
    ],
    bestseller: false,
    isAvailable: true
  },
  {
    _id: '7',
    name: 'Orchid Stems',
    description: 'Exotic orchid stems for wholesale',
    flowerType: 'Orchid',
    category: 'stems',
    sizes: [],
    retailPrice: 12,
    wholesalePrice: 7,
    availabilityType: 'wholesale',
    stockQuantity: 80,
    images: [
      hero_img
    ],
    bestseller: true,
    isAvailable: true
  },
  {
    _id: '8',
    name: 'Daisy Bunch',
    description: 'Fresh daisy bunch with 15 stems',
    flowerType: 'Daisy',
    category: 'bunches',
    sizes: [],
    retailPrice: 28,
    wholesalePrice: 18,
    availabilityType: 'both',
    stockQuantity: 30,
    images: [
      hero_img
    ],
    bestseller: false,
    isAvailable: true
  },
  {
    _id: '9',
    name: 'Peony Bouquet',
    description: 'Luxurious peony bouquet',
    flowerType: 'Peony',
    category: 'bouquet',
    sizes: [
      { size: 'Small', retailPrice: 65, wholesalePrice: 42, stock: 6 },
      { size: 'Medium', retailPrice: 95, wholesalePrice: 62, stock: 4 }
    ],
    retailPrice: null,
    wholesalePrice: null,
    availabilityType: 'retail',
    stockQuantity: 10,
    images: [
      hero_img
    ],
    bestseller: true,
    isAvailable: true
  },
  {
    _id: '10',
    name: 'Wholesale Rose Stems',
    description: 'Bulk rose stems for wholesale customers',
    flowerType: 'Rose',
    category: 'stems',
    sizes: [],
    retailPrice: 6,
    wholesalePrice: 3.50,
    availabilityType: 'wholesale',
    stockQuantity: 200,
    images: [
      hero_img
    ],
    bestseller: false,
    isAvailable: true
  },
  {
    _id: '11',
    name: 'Hydrangea Arrangement',
    description: 'Stunning hydrangea floral arrangement',
    flowerType: 'Hydrangea',
    category: 'arrangement',
    sizes: [
      { size: 'Small', retailPrice: 60, wholesalePrice: 38, stock: 7 },
      { size: 'Medium', retailPrice: 90, wholesalePrice: 58, stock: 5 }
    ],
    retailPrice: null,
    wholesalePrice: null,
    availabilityType: 'retail',
    stockQuantity: 12,
    images: [
      hero_img
    ],
    bestseller: false,
    isAvailable: true
  },
  {
    _id: '12',
    name: 'Lavender Bunch',
    description: 'Fragrant lavender bunch',
    flowerType: 'Lavender',
    category: 'bunches',
    sizes: [],
    retailPrice: 32,
    wholesalePrice: 20,
    availabilityType: 'both',
    stockQuantity: 40,
    images: [
      hero_img
    ],
    bestseller: false,
    isAvailable: true
  }
];

