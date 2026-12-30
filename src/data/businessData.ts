export interface BusinessProfile {
  name: string;
  category: string;
  location: string;
  landmark: string;
  rating: number;
  reviewCount: number;
  profileScreenshot: string;
  googleMapsSearchUrl: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  reviewerMeta: string;
  rating: number;
  dateLabel: string;
  text: string | null;
  ownerReply?: {
    author: string;
    dateLabel: string;
    text: string;
  };
  screenshotPath: string;
  initial: string;
  avatarColor: string;
  highlights?: string;
}

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  scope: string[];
  materialPalette: { label: string; hex: string }[];
  iconName: 'ChefHat' | 'PanelsTopLeft' | 'Layers' | 'Sparkles' | 'Building2';
  featured?: boolean;
}

// Strictly extracted from the attached Google Business Profile screenshot (image_0901a54f.png).
// No phone number, email, or street address is fabricated.
export const BUSINESS_PROFILE: BusinessProfile = {
  name: "Sree Interior & Exterior's",
  category: 'Interior designer',
  location: 'Chennai, Tamil Nadu',
  landmark: 'Near Meridian Hospital',
  rating: 4.4,
  reviewCount: 8,
  profileScreenshot: '/assets/aistudio/image_0901a54f.png',
  googleMapsSearchUrl:
    "https://www.google.com/maps/search/?api=1&query=Sree+Interior+%26+Exterior's+Meridian+Hospital+Chennai+Tamil+Nadu",
};

// Exact transcriptions from the 4 attached Google review screenshots.
export const GOOGLE_REVIEWS: ReviewItem[] = [
  {
    id: 'naga-sathish',
    author: 'Naga Sathish',
    reviewerMeta: '3 reviews · 10 photos',
    rating: 5,
    dateLabel: '2 years ago',
    text: 'My experience with Sree interiors and exteriors was very good. The best part is that they clearly understood our requirements and budget and provided the best outcome.High quality products are used overall in the project. Feedbacks and concerns if any were solved immediately. The final outcome is great and suitable to every family member.',
    screenshotPath: '/assets/aistudio/image_ede879c7.png',
    initial: 'N',
    avatarColor: '#8B1E24',
    highlights: 'Full-home interiors & budget alignment',
  },
  {
    id: 'vimal-kumar',
    author: 'vimal kumar',
    reviewerMeta: 'Local Guide · 14 reviews',
    rating: 4,
    dateLabel: 'Edited 2 years ago',
    text: 'Pvc /upvc works was really good',
    ownerReply: {
      author: "Sree Interior & Exterior's (owner)",
      dateLabel: '2 years ago',
      text: 'Thanking u',
    },
    screenshotPath: '/assets/aistudio/image_93cd6cee.png',
    initial: 'V',
    avatarColor: '#4A5568',
    highlights: 'PVC & uPVC works',
  },
  {
    id: 'swathi-sridhar',
    author: 'Swathi Sridhar',
    reviewerMeta: '9 reviews · 1 photo',
    rating: 5,
    dateLabel: '2 years ago',
    text: 'Highly recommended',
    ownerReply: {
      author: "Sree Interior & Exterior's (owner)",
      dateLabel: '2 years ago',
      text: 'Thanking u',
    },
    screenshotPath: '/assets/aistudio/image_a3b4b5f2.png',
    initial: 'S',
    avatarColor: '#0E7490',
    highlights: 'Client recommendation',
  },
  {
    id: 'somu-s',
    author: 'Somu S',
    reviewerMeta: '1 review',
    rating: 5,
    dateLabel: '2 years ago',
    text: null,
    screenshotPath: '/assets/aistudio/image_5736c149.png',
    initial: 'S',
    avatarColor: '#0F766E',
    highlights: '5-star rating',
  },
];

// Core offerings grounded strictly in what is referenced and visible in the attached profile & review screenshots.
export const SERVICES: ServiceItem[] = [
  {
    id: 'modular-kitchens',
    index: '01',
    title: 'Modular Kitchens',
    subtitle: 'Stone counters, high-gloss cabinetry & chimney integration',
    description:
      'Ergonomic L-shaped and straight kitchen layouts built with durable granite countertops, overhead loft storage, and clean ducted chimney installations tailored to everyday family cooking.',
    scope: ['Granite worktops', 'Overhead cabinets', 'Chimney & hob fit-out', 'Drawer hardware'],
    materialPalette: [
      { label: 'Obsidian Granite', hex: '#181A1D' },
      { label: 'Warm Ivory Laminate', hex: '#E4DDD3' },
      { label: 'Brushed Steel', hex: '#8F969E' },
    ],
    iconName: 'ChefHat',
    featured: true,
  },
  {
    id: 'wardrobes-lofts',
    index: '02',
    title: 'Wardrobes & Loft Storage',
    subtitle: 'Floor-to-ceiling sliding systems & wood-grain finishes',
    description:
      'Space-saving sliding wardrobes and flush overhead lofts designed to maximize storage while keeping bedrooms uncluttered with crisp neutral and dark walnut finishes.',
    scope: ['Sliding shutter wardrobes', 'Ceiling-height lofts', 'Soft-close channels', 'Wood & gloss laminates'],
    materialPalette: [
      { label: 'Walnut Veneer', hex: '#523426' },
      { label: 'Dove Grey Gloss', hex: '#9A9B96' },
      { label: 'Satin White', hex: '#EAE7E2' },
    ],
    iconName: 'PanelsTopLeft',
  },
  {
    id: 'pvc-upvc-works',
    index: '03',
    title: 'PVC & uPVC Works',
    subtitle: 'Moisture-resistant panels, doors & framing',
    description:
      'Precision-fitted PVC and uPVC interior and utility installations crafted for Chennai’s coastal climate—resisting humidity, warping, and day-to-day wear with minimal upkeep.',
    scope: ['PVC paneling & shutters', 'uPVC framing', 'Humidity-safe storage', 'Clean edge finishing'],
    materialPalette: [
      { label: 'Matte Graphite', hex: '#2B2E33' },
      { label: 'Stone Alabaster', hex: '#D8D3CA' },
      { label: 'Anodized Trim', hex: '#C9A46E' },
    ],
    iconName: 'Layers',
  },
  {
    id: 'vanity-bath',
    index: '04',
    title: 'Vanity & Bath Interiors',
    subtitle: 'Feature mirror walls, basin counters & focused lighting',
    description:
      'Refined wash-basin zones combining dark wood wall paneling, custom-framed mirrors, vessel sink counters, and warm overhead accent fixtures for a calm daily routine.',
    scope: ['Wood-panel backsplashes', 'Custom mirror frames', 'Countertop basins', 'Accent sconces'],
    materialPalette: [
      { label: 'Espresso Panel', hex: '#4B2E22' },
      { label: 'Black Counter', hex: '#141518' },
      { label: 'Ceramic Ivory', hex: '#F2EFEA' },
    ],
    iconName: 'Sparkles',
  },
  {
    id: 'interior-exterior',
    index: '05',
    title: 'Full Interior & Exterior Works',
    subtitle: 'Requirement-led residential design & execution',
    description:
      'End-to-end coordination from initial site layout and exterior foundation/structural works through final interior finishes—delivered closely aligned to your family’s budget and feedback.',
    scope: ['Budget-aligned planning', 'Material selection', 'Exterior site execution', 'Responsive snag resolution'],
    materialPalette: [
      { label: 'Architectural Concrete', hex: '#4E5054' },
      { label: 'Travertine Stone', hex: '#C8BFA8' },
      { label: 'Champagne Brass', hex: '#C9A46E' },
    ],
    iconName: 'Building2',
  },
];
