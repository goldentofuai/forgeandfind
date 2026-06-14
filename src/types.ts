export interface Maker {
  id: string;
  name: string;
  location: string; // e.g., "Bristol, Avon", "Bath, Somerset", etc.
  category: 'ceramics' | 'leather goods' | 'woodwork' | 'jewellery' | 'glasswork' | 'textiles';
  isVerified: boolean;
  bio: string; // Must be exactly 2 sentences in italic in the visual render
  featuredProduct: {
    name: string;
    price: number;
    priceTier: 'Entry' | 'Mid' | 'Premium';
    description: string;
  };
  imageAvailable: boolean; // if false, fallback to beautiful textured card
}

export interface CraftCategory {
  id: string;
  name: string;
  priceRange: string; // e.g. "Entry £15–£40 | Mid £40–£150 | Premium £150+"
  description: string;
  makersCount: number;
  featuredMakerName: string;
  imageAvailable?: boolean;
  imageUrl?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface ChatHistoryPayload {
  messages: { role: 'user' | 'assistant'; text: string }[];
}
