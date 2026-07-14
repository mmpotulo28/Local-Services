export interface Review {
  id: string;
  user: string;
  avatar?: string;
  rating: number;
  date: string;
  comment: string;
}

export interface Service {
  id: string;
  provider: string;
  title: string;
  category: string;
  rating: number;
  reviewsCount: number;
  distance: string;
  price: number;
  coverImage: string;
  gallery: string[];
  description: string;
  verified: boolean;
  reviews: Review[];
  location: {
    lat: number;
    lng: number;
  };
}

export const categories = [
  { id: 'carpentry', icon: 'Hammer', label: 'Carpentry' },
  { id: 'electrical', icon: 'Zap', label: 'Electrical' },
  { id: 'plumbing', icon: 'Droplets', label: 'Plumbing' },
  { id: 'cleaning', icon: 'Sparkles', label: 'Cleaning' },
  { id: 'painting', icon: 'PaintRoller', label: 'Painting' },
  { id: 'landscaping', icon: 'Leaf', label: 'Landscaping' },
  { id: 'hvac', icon: 'Wind', label: 'HVAC' },
  { id: 'moving', icon: 'Truck', label: 'Moving' },
];

export const dummyServices: Service[] = [
  {
    id: '1',
    provider: 'Dube Carpentry & Design',
    title: 'Custom Wardrobe Fabrication',
    category: 'carpentry',
    rating: 4.9,
    reviewsCount: 128,
    distance: '1.2 km away',
    price: 4500,
    coverImage: 'https://picsum.photos/seed/carpentry1/600/400',
    gallery: [
      'https://picsum.photos/seed/carpentry1/600/400',
      'https://picsum.photos/seed/carpentry2/600/400',
      'https://picsum.photos/seed/carpentry3/600/400'
    ],
    description: 'Bespoke built-in wardrobes designed to maximize your space. We handle everything from 3D design to material sourcing and installation. Premium finishes guaranteed.',
    verified: true,
    reviews: [
      { id: 'r1', user: 'Sarah M.', rating: 5, date: '2 days ago', comment: 'Absolutely stunning work. The attention to detail is incredible.' },
      { id: 'r2', user: 'James T.', rating: 5, date: '1 week ago', comment: 'Professional, on time, and the final product exceeded expectations.' },
      { id: 'r3', user: 'Lerato K.', rating: 4, date: '2 weeks ago', comment: 'Great quality, but took one day longer than estimated. Still highly recommend.' },
      { id: 'r4', user: 'Michael B.', rating: 5, date: '1 month ago', comment: 'Perfect execution of our design.' }
    ],
    location: { lat: -26.107, lng: 28.056 }
  },
  {
    id: '2',
    provider: 'VoltMasters Electrical',
    title: 'Full Home Rewiring',
    category: 'electrical',
    rating: 4.8,
    reviewsCount: 85,
    distance: '3.4 km away',
    price: 8500,
    coverImage: 'https://picsum.photos/seed/elec1/600/400',
    gallery: [
      'https://picsum.photos/seed/elec1/600/400',
      'https://picsum.photos/seed/elec2/600/400'
    ],
    description: 'Complete electrical rewiring for older homes. Includes DB board upgrade, modern switch plates, and compliance certificate (CoC).',
    verified: true,
    reviews: [
      { id: 'r1', user: 'David W.', rating: 5, date: '1 week ago', comment: 'Very professional team. Cleaned up after themselves every day.' },
      { id: 'r2', user: 'Emma R.', rating: 4, date: '3 weeks ago', comment: 'Good service, passed inspection without issues.' },
      { id: 'r3', user: 'Sipho N.', rating: 5, date: '1 month ago', comment: 'Clear communication and transparent pricing.' }
    ],
    location: { lat: -26.115, lng: 28.065 }
  },
  {
    id: '3',
    provider: 'AquaFlow Plumbers',
    title: 'Emergency Leak Repair & Piping',
    category: 'plumbing',
    rating: 4.6,
    reviewsCount: 210,
    distance: '0.8 km away',
    price: 850,
    coverImage: 'https://picsum.photos/seed/plumb1/600/400',
    gallery: [
      'https://picsum.photos/seed/plumb1/600/400',
      'https://picsum.photos/seed/plumb2/600/400',
      'https://picsum.photos/seed/plumb3/600/400'
    ],
    description: '24/7 emergency plumbing services. We fix burst pipes, blocked drains, and geyser issues quickly and efficiently.',
    verified: true,
    reviews: [
      { id: 'r1', user: 'John D.', rating: 5, date: 'Yesterday', comment: 'Saved us from a flooded kitchen at 2 AM. Lifesavers!' },
      { id: 'r2', user: 'Alice P.', rating: 4, date: '5 days ago', comment: 'Fast response time, but slightly expensive after-hours fee.' },
      { id: 'r3', user: 'Thabo M.', rating: 5, date: '2 weeks ago', comment: 'Fixed the geyser in under an hour.' }
    ],
    location: { lat: -26.095, lng: 28.042 }
  },
  {
    id: '4',
    provider: 'Pristine Cleaners',
    title: 'Deep House Cleaning Service',
    category: 'cleaning',
    rating: 4.9,
    reviewsCount: 342,
    distance: '5.1 km away',
    price: 600,
    coverImage: 'https://picsum.photos/seed/clean1/600/400',
    gallery: [
      'https://picsum.photos/seed/clean1/600/400'
    ],
    description: 'Top-to-bottom deep cleaning of your entire home. Includes windows, carpets, and hard-to-reach areas. Eco-friendly products used.',
    verified: true,
    reviews: [
      { id: 'r1', user: 'Megan F.', rating: 5, date: '3 days ago', comment: 'My house has literally never looked this clean.' },
      { id: 'r2', user: 'Chris H.', rating: 5, date: '1 week ago', comment: 'Very thorough and polite staff.' },
      { id: 'r3', user: 'Zanele T.', rating: 4, date: '2 weeks ago', comment: 'Great job, missed one small spot behind the fridge.' }
    ],
    location: { lat: -26.121, lng: 28.021 }
  },
  {
    id: '5',
    provider: 'ColorPro Painters',
    title: 'Interior & Exterior Painting',
    category: 'painting',
    rating: 4.7,
    reviewsCount: 95,
    distance: '2.5 km away',
    price: 3200,
    coverImage: 'https://picsum.photos/seed/paint1/600/400',
    gallery: [
      'https://picsum.photos/seed/paint1/600/400',
      'https://picsum.photos/seed/paint2/600/400'
    ],
    description: 'Professional painting services for homes and offices. We handle prep work, priming, and perfect finishing. Premium paints included.',
    verified: false,
    reviews: [
      { id: 'r1', user: 'Tom B.', rating: 5, date: '1 month ago', comment: 'Transformed our living room completely.' },
      { id: 'r2', user: 'Lisa K.', rating: 4, date: '1 month ago', comment: 'Good work, took slightly longer due to rain (exterior).' },
      { id: 'r3', user: 'Kevin W.', rating: 5, date: '2 months ago', comment: 'Very neat edges and no mess left behind.' }
    ],
    location: { lat: -26.088, lng: 28.051 }
  },
  {
    id: '6',
    provider: 'GreenThumb Landscaping',
    title: 'Garden Design & Maintenance',
    category: 'landscaping',
    rating: 4.8,
    reviewsCount: 156,
    distance: '4.0 km away',
    price: 1500,
    coverImage: 'https://picsum.photos/seed/land1/600/400',
    gallery: [
      'https://picsum.photos/seed/land1/600/400',
      'https://picsum.photos/seed/land2/600/400'
    ],
    description: 'Full garden makeovers, weekly maintenance, irrigation system installation, and seasonal planting.',
    verified: true,
    reviews: [
      { id: 'r1', user: 'Rachel S.', rating: 5, date: '2 weeks ago', comment: 'They brought my dead garden back to life!' },
      { id: 'r2', user: 'Mark P.', rating: 5, date: '3 weeks ago', comment: 'Reliable weekly service. Highly recommended.' },
      { id: 'r3', user: 'Naledi M.', rating: 4, date: '1 month ago', comment: 'Beautiful design work.' }
    ],
    location: { lat: -26.133, lng: 28.038 }
  },
  {
    id: '7',
    provider: 'CoolBreeze Air',
    title: 'AC Installation & Service',
    category: 'hvac',
    rating: 4.5,
    reviewsCount: 78,
    distance: '6.2 km away',
    price: 950,
    coverImage: 'https://picsum.photos/seed/hvac1/600/400',
    gallery: [
      'https://picsum.photos/seed/hvac1/600/400'
    ],
    description: 'Installation of split units, central air, and routine maintenance to keep your systems running efficiently.',
    verified: true,
    reviews: [
      { id: 'r1', user: 'Steve J.', rating: 4, date: '1 week ago', comment: 'Installed quickly, works perfectly.' },
      { id: 'r2', user: 'Amanda C.', rating: 5, date: '2 weeks ago', comment: 'Very knowledgeable technician.' },
      { id: 'r3', user: 'Brian L.', rating: 4, date: '1 month ago', comment: 'Good service, a bit hard to get a booking.' }
    ],
    location: { lat: -26.090, lng: 28.070 }
  },
  {
    id: '8',
    provider: 'Swift Movers',
    title: 'Home & Office Relocation',
    category: 'moving',
    rating: 4.3,
    reviewsCount: 205,
    distance: '10.5 km away',
    price: 2500,
    coverImage: 'https://picsum.photos/seed/move1/600/400',
    gallery: [
      'https://picsum.photos/seed/move1/600/400',
      'https://picsum.photos/seed/move2/600/400'
    ],
    description: 'Stress-free moving services. We provide packing materials, load securely, and assemble furniture at your new location.',
    verified: false,
    reviews: [
      { id: 'r1', user: 'Jessica W.', rating: 5, date: '3 days ago', comment: 'Made moving so much easier.' },
      { id: 'r2', user: 'Peter H.', rating: 3, date: '2 weeks ago', comment: 'They were late, but nothing was broken.' },
      { id: 'r3', user: 'Nomsa Z.', rating: 5, date: '1 month ago', comment: 'Very careful with fragile items.' }
    ],
    location: { lat: -26.142, lng: 28.081 }
  },
  {
    id: '9',
    provider: 'Elite Tiles',
    title: 'Bathroom & Kitchen Tiling',
    category: 'carpentry', 
    rating: 4.9,
    reviewsCount: 112,
    distance: '2.1 km away',
    price: 4200,
    coverImage: 'https://picsum.photos/seed/tile1/600/400',
    gallery: [
      'https://picsum.photos/seed/tile1/600/400'
    ],
    description: 'Precision tiling for bathrooms, kitchens, and living areas. We handle ceramic, porcelain, and natural stone.',
    verified: true,
    reviews: [
      { id: 'r1', user: 'Greg M.', rating: 5, date: '1 week ago', comment: 'Perfect alignment, immaculate finish.' },
      { id: 'r2', user: 'Sophie L.', rating: 5, date: '3 weeks ago', comment: 'Very clean workers.' },
      { id: 'r3', user: 'Kagiso T.', rating: 4, date: '1 month ago', comment: 'Looks great, slightly over budget.' }
    ],
    location: { lat: -26.101, lng: 28.021 }
  },
  {
    id: '10',
    provider: 'SecureHome Solutions',
    title: 'CCTV & Alarm Installation',
    category: 'electrical',
    rating: 4.8,
    reviewsCount: 189,
    distance: '3.8 km away',
    price: 5500,
    coverImage: 'https://picsum.photos/seed/cctv1/600/400',
    gallery: [
      'https://picsum.photos/seed/cctv1/600/400'
    ],
    description: 'Complete security system design and installation. Smart home integration, mobile app setup, and 24/7 monitoring connectivity.',
    verified: true,
    reviews: [
      { id: 'r1', user: 'Jason F.', rating: 5, date: '4 days ago', comment: 'Feel much safer now. App is easy to use.' },
      { id: 'r2', user: 'Cindy R.', rating: 4, date: '2 weeks ago', comment: 'Good quality cameras.' },
      { id: 'r3', user: 'Buhle S.', rating: 5, date: '1 month ago', comment: 'Professional installation, no visible wires.' }
    ],
    location: { lat: -26.108, lng: 28.033 }
  }
];
