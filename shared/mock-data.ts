import type { User, Chat, ChatMessage, Product } from './types';
export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'User A' },
  { id: 'u2', name: 'User B' }
];
export const MOCK_CHATS: Chat[] = [
  { id: 'c1', title: 'General' },
];
export const MOCK_CHAT_MESSAGES: ChatMessage[] = [
  { id: 'm1', chatId: 'c1', userId: 'u1', text: 'Hello', ts: Date.now() },
];
export const MOCK_PRODUCTS: Product[] = [
  {
    id: 'prod_1',
    name: 'Cloud Comfort Tee',
    slug: 'cloud-comfort-tee',
    description: 'A tee as light as a cloud, perfect for everyday wear. Made with 100% premium combed cotton.',
    price: 2999,
    images: ['https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=800&auto=format&fit=crop', 'https://images.unsplash.com/photo-1622445275463-afa2ab738c34?q=80&w=800&auto=format&fit=crop'],
    colors: [
      { name: 'Charcoal', hex: '#36454F' },
      { name: 'White', hex: '#FFFFFF' },
      { name: 'Indigo', hex: '#4B0082' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    rating: 4.8,
  },
  {
    id: 'prod_2',
    name: 'Gradient Sky Tee',
    slug: 'gradient-sky-tee',
    description: 'Inspired by the beautiful gradients of the sky. This tee is a statement piece.',
    price: 3499,
    images: ['https://images.unsplash.com/photo-1576566588028-4147f3842f27?q=80&w=800&auto=format&fit=crop', 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?q=80&w=800&auto=format&fit=crop'],
    colors: [
      { name: 'Sky Blue', hex: '#87CEEB' },
      { name: 'Sunset Orange', hex: '#FD5E53' },
    ],
    sizes: ['S', 'M', 'L'],
    rating: 4.9,
  },
  {
    id: 'prod_3',
    name: 'Minimalist Pocket Tee',
    slug: 'minimalist-pocket-tee',
    description: 'Simplicity at its best. A classic pocket tee for a clean, modern look.',
    price: 2499,
    images: ['https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=800&auto=format&fit=crop', 'https://images.unsplash.com/photo-1620799140188-3b2a02fd9a77?q=80&w=800&auto=format&fit=crop'],
    colors: [
      { name: 'Heather Grey', hex: '#B2BEB5' },
      { name: 'Olive Green', hex: '#556B2F' },
    ],
    sizes: ['M', 'L', 'XL'],
    rating: 4.7,
  },
  {
    id: 'prod_4',
    name: 'Urban Explorer Tee',
    slug: 'urban-explorer-tee',
    description: 'Built for the city. Durable, comfortable, and stylish for your daily adventures.',
    price: 3999,
    images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800&auto=format&fit=crop', 'https://images.unsplash.com/photo-1529374255404-311a2a4f1fd9?q=80&w=800&auto=format&fit=crop'],
    colors: [
      { name: 'Black', hex: '#000000' },
      { name: 'Khaki', hex: '#F0E68C' },
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    rating: 4.6,
  },
  {
    id: 'prod_5',
    name: 'Vintage Wash Tee',
    slug: 'vintage-wash-tee',
    description: 'A soft, vintage-feel tee that seems like it\'s been your favorite for years.',
    price: 3299,
    images: ['https://images.unsplash.com/photo-1503341504253-dff481648536?q=80&w=800&auto=format&fit=crop', 'https://images.unsplash.com/photo-1503341338985-c0477be52513?q=80&w=800&auto=format&fit=crop'],
    colors: [
      { name: 'Faded Red', hex: '#D9534F' },
      { name: 'Washed Blue', hex: '#5A9BD5' },
    ],
    sizes: ['S', 'M', 'L'],
    rating: 4.9,
  },
  {
    id: 'prod_6',
    name: 'Eco-Friendly Hemp Tee',
    slug: 'eco-friendly-hemp-tee',
    description: 'Feel good in and about this tee, made from a sustainable hemp-cotton blend.',
    price: 4500,
    images: ['https://images.unsplash.com/photo-1627225793924-7585d3085488?q=80&w=800&auto=format&fit=crop', 'https://images.unsplash.com/photo-1627225793923-35756b70a952?q=80&w=800&auto=format&fit=crop'],
    colors: [
      { name: 'Natural', hex: '#F5F5DC' },
      { name: 'Earth Brown', hex: '#A52A2A' },
    ],
    sizes: ['M', 'L', 'XL'],
    rating: 4.8,
  },
];