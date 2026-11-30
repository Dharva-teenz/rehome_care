/**
 * DEMO SEED DATA — For initial UI validation & offline development only.
 * Will be seamlessly swapped for live MongoDB backend API listings.
 */

export interface PetListingItem {
  id: string;
  name: string;
  species: 'dog' | 'cat' | 'rabbit' | 'bird' | 'other';
  breed: string;
  ageYears: number;
  ageMonths: number;
  gender: 'male' | 'female';
  size: 'small' | 'medium' | 'large';
  city: string;
  generalArea: string;
  imageUrl: string;
  isVaccinated: boolean;
  isSterilized: boolean;
  temperament: string[];
  description: string;
  rehomingReason: string;
  isUrgent?: boolean;
}

export const DEMO_SEED_PETS: PetListingItem[] = [
  {
    id: 'demo-pet-1',
    name: 'Milo',
    species: 'dog',
    breed: 'Golden Retriever Mix',
    ageYears: 2,
    ageMonths: 4,
    gender: 'male',
    size: 'large',
    city: 'Chennai',
    generalArea: 'Adyar',
    imageUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=80',
    isVaccinated: true,
    isSterilized: true,
    temperament: ['Friendly', 'Playful', 'Good with Kids'],
    description: 'Milo is a deeply gentle and joyful dog who loves morning fetch and cuddles on the rug.',
    rehomingReason: 'Owner relocating overseas for employment and unable to take him along.',
    isUrgent: false,
  },
  {
    id: 'demo-pet-2',
    name: 'Luna',
    species: 'cat',
    breed: 'Domestic Short Hair',
    ageYears: 1,
    ageMonths: 2,
    gender: 'female',
    size: 'small',
    city: 'Coimbatore',
    generalArea: 'RS Puram',
    imageUrl: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=800&q=80',
    isVaccinated: true,
    isSterilized: true,
    temperament: ['Calm', 'Affectionate', 'Litter Trained'],
    description: 'Luna is a quiet, sweet cat who loves napping in sunbeams and gentle head scratches.',
    rehomingReason: 'Family member developed acute respiratory allergy to cat dander.',
    isUrgent: true,
  },
  {
    id: 'demo-pet-3',
    name: 'Buddy',
    species: 'dog',
    breed: 'Beagle',
    ageYears: 3,
    ageMonths: 0,
    gender: 'male',
    size: 'medium',
    city: 'Madurai',
    generalArea: 'Anna Nagar',
    imageUrl: 'https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?auto=format&fit=crop&w=800&q=80',
    isVaccinated: true,
    isSterilized: false,
    temperament: ['Curious', 'Energetic', 'Social'],
    description: 'Buddy loves trail walks, sniffing adventures, and greeting every friendly face.',
    rehomingReason: 'Elderly owner unable to keep up with daily active exercise needs.',
    isUrgent: false,
  },
  {
    id: 'demo-pet-4',
    name: 'Bella',
    species: 'dog',
    breed: 'Indie Puppy Mix',
    ageYears: 0,
    ageMonths: 8,
    gender: 'female',
    size: 'medium',
    city: 'Chennai',
    generalArea: 'Velachery',
    imageUrl: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=800&q=80',
    isVaccinated: true,
    isSterilized: true,
    temperament: ['Loving', 'Quick Learner', 'Loyal'],
    description: 'Rescued as an orphaned pup, Bella is now fully healthy, vaccinated, and seeking a forever guardian.',
    rehomingReason: 'Foster caregiver looking for a permanent loving adoptive household.',
    isUrgent: false,
  },
  {
    id: 'demo-pet-5',
    name: 'Oliver',
    species: 'cat',
    breed: 'Persian Mix',
    ageYears: 2,
    ageMonths: 1,
    gender: 'male',
    size: 'small',
    city: 'Tiruchirappalli',
    generalArea: 'Thillai Nagar',
    imageUrl: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=800&q=80',
    isVaccinated: true,
    isSterilized: true,
    temperament: ['Quiet', 'Gentle', 'Indoor Only'],
    description: 'Oliver has a plush coat and a calm demeanor. Enjoys peaceful indoor homes.',
    rehomingReason: 'Owner moving to university dorms that prohibit pets.',
    isUrgent: false,
  },
];
