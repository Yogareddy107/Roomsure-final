
import { Listing } from './types';

export const DEMO_OWNER_ID = 'owner_demo_456';
export const DEMO_OWNER_EMAIL = 'vtu17188@veltech.edu.in';

export const DUMMY_LISTINGS: Listing[] = [
  // BANGALORE
  {
    id: 'b1',
    ownerId: DEMO_OWNER_ID,
    title: 'Zolo Stay Elite PG',
    type: 'PG',
    location: 'Bangalore, Koramangala 4th Block',
    city: 'Bangalore',
    area: 'Koramangala',
    gender: 'Male',
    sharing: 'Shared',
    price: 12500,
    rating: 4.8,
    isVerified: true,
    isActive: true,
    images: ['https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=800'],
    description: 'Premium boys PG in Koramangala. Includes 3 times North/South Indian meals, daily cleaning, and high-speed WiFi. No hidden maintenance charges.',
    amenities: ['WiFi', 'AC', 'Power Backup', 'Laundry', 'Food Included', 'CCTV'],
    coordinates: { lat: 12.9352, lng: 77.6245 },
    roomTypes: [
      { id: 'r1', name: 'Luxury Single (AC)', price: 18000, tokenAmount: 5000, totalBeds: 5, availableBeds: 1 },
      { id: 'r2', name: 'Double Sharing', price: 12500, tokenAmount: 3000, totalBeds: 20, availableBeds: 4 }
    ],
    houseRules: ['Main gate closes at 11:00 PM', 'No smoking inside rooms', 'Guests not allowed after 9:00 PM']
  },
  {
    id: 'b2',
    ownerId: DEMO_OWNER_ID,
    title: 'Stanza Living - Tokyo House',
    type: 'Co-living',
    location: 'Bangalore, HSR Layout Sector 2',
    city: 'Bangalore',
    area: 'HSR Layout',
    gender: 'Unisex',
    sharing: 'Single',
    price: 16500,
    rating: 4.9,
    isVerified: true,
    isActive: true,
    images: ['https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&q=80&w=800'],
    description: 'Managed co-living for professionals. Tech-enabled security, laundry service, and vibrant community lounge. Zero brokerage.',
    amenities: ['Gym', 'Smart Locks', 'Gaming Zone', 'Biometric Entry', 'Food Buffet'],
    coordinates: { lat: 12.9121, lng: 77.6446 },
    roomTypes: [
      { id: 'r3', name: 'Private Studio', price: 28000, tokenAmount: 10000, totalBeds: 10, availableBeds: 2 },
      { id: 'r4', name: 'Single Occupancy', price: 16500, tokenAmount: 5000, totalBeds: 30, availableBeds: 8 }
    ]
  },
  // MUMBAI
  {
    id: 'm1',
    ownerId: DEMO_OWNER_ID,
    title: 'Your-Space Girls PG',
    type: 'PG',
    location: 'Mumbai, Vile Parle West',
    city: 'Mumbai',
    area: 'Vile Parle',
    gender: 'Female',
    sharing: 'Shared',
    price: 28000,
    rating: 4.7,
    isVerified: true,
    isActive: true,
    images: ['https://images.unsplash.com/photo-1598927480674-99f7d759f56a?auto=format&fit=crop&q=80&w=800'],
    description: 'Safe and secure girls PG near Mithibai College. Includes AC, breakfast & dinner, and 24/7 security guard.',
    amenities: ['AC', 'WiFi', 'Security Guard', 'Attached Washroom', 'Elevator'],
    coordinates: { lat: 19.1036, lng: 72.8397 },
    roomTypes: [
      { id: 'r5', name: 'Triple Sharing AC', price: 28000, tokenAmount: 10000, totalBeds: 15, availableBeds: 3 },
      { id: 'r6', name: 'Double Sharing AC', price: 35000, tokenAmount: 15000, totalBeds: 8, availableBeds: 1 }
    ]
  },
  {
    id: 'm2',
    ownerId: DEMO_OWNER_ID,
    title: 'Backpackers Hostel Colaba',
    type: 'Hostel',
    location: 'Mumbai, Colaba Causeway',
    city: 'Mumbai',
    area: 'Colaba',
    gender: 'Unisex',
    sharing: 'Shared',
    price: 1200,
    rating: 4.6,
    isVerified: true,
    isActive: true,
    images: ['https://images.unsplash.com/photo-1555854811-8aa226472e63?auto=format&fit=crop&q=80&w=800'],
    description: 'Budget-friendly hostel for students and travelers. Bunk beds with individual charging points and lockers.',
    amenities: ['WiFi', 'Lockers', 'Cafe Area', 'Laundry Area'],
    coordinates: { lat: 18.9220, lng: 72.8347 },
    roomTypes: [
      { id: 'r7', name: 'Mixed Dorm (8 Bed)', price: 1200, tokenAmount: 500, totalBeds: 40, availableBeds: 15 },
      { id: 'r8', name: 'Female Dorm (4 Bed)', price: 1500, tokenAmount: 500, totalBeds: 12, availableBeds: 4 }
    ]
  },
  // DELHI
  {
    id: 'd1',
    ownerId: DEMO_OWNER_ID,
    title: 'North Campus Student PG',
    type: 'PG',
    location: 'Delhi, Vijay Nagar',
    city: 'Delhi',
    area: 'Vijay Nagar',
    gender: 'Male',
    sharing: 'Shared',
    price: 13500,
    rating: 4.5,
    isVerified: true,
    isActive: true,
    images: ['https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=800'],
    description: 'Strictly for students. Quiet study environment, RO water, and home-cooked North Indian food included.',
    amenities: ['Food Included', 'RO Water', 'WiFi', 'Library Access'],
    coordinates: { lat: 28.6942, lng: 77.2090 },
    roomTypes: [
      { id: 'r9', name: 'Double Sharing (Non-AC)', price: 13500, tokenAmount: 5000, totalBeds: 20, availableBeds: 6 },
      { id: 'r10', name: 'Double Sharing (AC)', price: 16000, tokenAmount: 5000, totalBeds: 10, availableBeds: 2 }
    ]
  },
  {
    id: 'd2',
    ownerId: DEMO_OWNER_ID,
    title: 'Heritage Girls Stay',
    type: 'PG',
    location: 'Delhi, Lajpat Nagar 2',
    city: 'Delhi',
    area: 'Lajpat Nagar',
    gender: 'Female',
    sharing: 'Shared',
    price: 15000,
    rating: 4.7,
    isVerified: true,
    isActive: true,
    images: ['https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&q=80&w=800'],
    description: 'Clean and safe stay for working women and students. Near metro station. Market at walking distance.',
    amenities: ['Metro Proximity', 'WiFi', 'AC', 'Power Backup'],
    coordinates: { lat: 28.5677, lng: 77.2433 },
    roomTypes: [
      { id: 'r11', name: 'Triple Sharing', price: 15000, tokenAmount: 5000, totalBeds: 15, availableBeds: 5 }
    ]
  },
  // HYDERABAD
  {
    id: 'h1',
    ownerId: DEMO_OWNER_ID,
    title: 'Sri Sai Deluxe PG',
    type: 'PG',
    location: 'Hyderabad, Kondapur',
    city: 'Hyderabad',
    area: 'Kondapur',
    gender: 'Male',
    sharing: 'Shared',
    price: 10500,
    rating: 4.4,
    isVerified: true,
    isActive: true,
    images: ['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800'],
    description: 'Affordable PG for IT employees. 3 times food, daily housekeeping, and zero notice period.',
    amenities: ['WiFi', 'Food Included', 'Washing Machine', 'Parking'],
    coordinates: { lat: 17.4622, lng: 78.3568 },
    roomTypes: [
      { id: 'r13', name: 'Double Sharing', price: 10500, tokenAmount: 2000, totalBeds: 30, availableBeds: 12 },
      { id: 'r14', name: 'Triple Sharing', price: 8500, tokenAmount: 2000, totalBeds: 45, availableBeds: 20 }
    ]
  },
  {
    id: 'h2',
    ownerId: DEMO_OWNER_ID,
    title: 'The Social Coliving',
    type: 'Co-living',
    location: 'Hyderabad, Gachibowli',
    city: 'Hyderabad',
    area: 'Gachibowli',
    gender: 'Unisex',
    sharing: 'Single',
    price: 19000,
    rating: 4.8,
    isVerified: true,
    isActive: true,
    images: ['https://images.unsplash.com/photo-1536376074432-a7ab13670932?auto=format&fit=crop&q=80&w=800'],
    description: 'High-end co-living space with swimming pool, gym, and regular community events. No security deposit.',
    amenities: ['Pool', 'Gym', 'Community Events', 'AC', 'Parking'],
    coordinates: { lat: 17.4401, lng: 78.3489 },
    roomTypes: [
      { id: 'r15', name: 'Executive Suite', price: 25000, tokenAmount: 5000, totalBeds: 5, availableBeds: 2 }
    ]
  },
  // PUNE
  {
    id: 'p1',
    ownerId: DEMO_OWNER_ID,
    title: 'Smart Stay PG Pune',
    type: 'PG',
    location: 'Pune, Hinjewadi Phase 1',
    city: 'Pune',
    area: 'Hinjewadi',
    gender: 'Unisex',
    sharing: 'Shared',
    price: 11500,
    rating: 4.6,
    isVerified: true,
    isActive: true,
    images: ['https://images.unsplash.com/photo-1505691938895-1758d7eaa511?auto=format&fit=crop&q=80&w=800'],
    description: 'Modern PG for Hinjewadi IT hub employees. Includes food, WiFi, and parking. Power backup 24/7.',
    amenities: ['Food Included', 'WiFi', 'Power Backup', 'Parking', 'Laundry'],
    coordinates: { lat: 18.5913, lng: 73.7389 },
    roomTypes: [
      { id: 'r17', name: 'Double Sharing', price: 11500, tokenAmount: 3000, totalBeds: 24, availableBeds: 6 }
    ]
  },
  {
    id: 'p2',
    ownerId: DEMO_OWNER_ID,
    title: 'Youth Hostel Viman Nagar',
    type: 'Hostel',
    location: 'Pune, Viman Nagar',
    city: 'Pune',
    area: 'Viman Nagar',
    gender: 'Unisex',
    sharing: 'Shared',
    price: 1000,
    rating: 4.3,
    isVerified: true,
    isActive: true,
    images: ['https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&q=80&w=800'],
    description: 'Budget dorms for students near Symbiosis. Shared kitchen available.',
    amenities: ['Shared Kitchen', 'WiFi', 'Lockers', 'Student Lounge'],
    coordinates: { lat: 18.5679, lng: 73.9143 },
    roomTypes: [
      { id: 'r19', name: 'Dorm Bed', price: 1000, tokenAmount: 200, totalBeds: 60, availableBeds: 25 }
    ]
  },
  // CHENNAI
  {
    id: 'c1',
    ownerId: DEMO_OWNER_ID,
    title: 'Adyar Ladies PG',
    type: 'PG',
    location: 'Chennai, Adyar Gandhi Nagar',
    city: 'Chennai',
    area: 'Adyar',
    gender: 'Female',
    sharing: 'Shared',
    price: 14000,
    rating: 4.8,
    isVerified: true,
    isActive: true,
    images: ['https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&q=80&w=800'],
    description: 'Premium ladies PG with South Indian food. Very close to bus stand and IIT Madras. Safe residential area.',
    amenities: ['Food Included', 'AC', 'WiFi', 'Warden on call'],
    coordinates: { lat: 13.0033, lng: 80.2550 },
    roomTypes: [
      { id: 'r20', name: 'Double Sharing AC', price: 16000, tokenAmount: 5000, totalBeds: 12, availableBeds: 3 },
      { id: 'r21', name: 'Triple Sharing AC', price: 14000, tokenAmount: 5000, totalBeds: 18, availableBeds: 6 }
    ]
  },
  {
    id: 'c2',
    ownerId: DEMO_OWNER_ID,
    title: 'OMR Tech Hostel',
    type: 'PG',
    location: 'Chennai, OMR Navalur',
    city: 'Chennai',
    area: 'OMR',
    gender: 'Male',
    sharing: 'Shared',
    price: 11000,
    rating: 4.5,
    isVerified: true,
    isActive: true,
    images: ['https://images.unsplash.com/photo-1515263487990-61b07816b324?auto=format&fit=crop&q=80&w=800'],
    description: 'Ideally located for techies on OMR. Gym, parking, and 24/7 power backup. No restriction on timings.',
    amenities: ['Gym', 'Parking', 'WiFi', 'Power Backup'],
    coordinates: { lat: 12.8468, lng: 80.2265 },
    roomTypes: [
      { id: 'r22', name: 'Double Sharing', price: 11000, tokenAmount: 2000, totalBeds: 20, availableBeds: 8 }
    ]
  }
];

export const CATEGORIES = [
  { name: 'PG', icon: 'fa-house-user' },
  { name: 'Hostel', icon: 'fa-bed' },
  { name: 'Co-living', icon: 'fa-users' },
  { name: 'Shared', icon: 'fa-people-group' },
  { name: 'Single', icon: 'fa-user' }
];
