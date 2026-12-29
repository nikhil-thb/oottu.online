import { PrismaClient, RoleName } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

export const SEED_CATEGORIES = [
  {
    slug: 'annadanam',
    name: 'Annadanam',
    description: 'Traditional free meal service offered at temples and charitable spaces.',
    displayOrder: 1,
  },
  {
    slug: 'gurudwara-langar',
    name: 'Gurudwara Langar',
    description: 'Free community vegetarian meal served openly to everyone at Gurudwaras.',
    displayOrder: 2,
  },
  {
    slug: 'bhandara',
    name: 'Bhandara',
    description: 'Public community feast and free food distribution drives.',
    displayOrder: 3,
  },
  {
    slug: 'ngo-food-distribution',
    name: 'NGO Food Distribution',
    description: 'Free meals organised by non-profit organisations and volunteer groups.',
    displayOrder: 4,
  },
  {
    slug: 'community-kitchen',
    name: 'Community Kitchen',
    description: 'Shared neighbourhood or charitable kitchens providing free daily meals.',
    displayOrder: 5,
  },
  {
    slug: 'religious-institution',
    name: 'Religious Institution Food Service',
    description: 'Free meals provided by churches, mosques, mutts, ashrams and other faith institutions.',
    displayOrder: 6,
  },
  {
    slug: 'public-food-distribution',
    name: 'Public Food Distribution',
    description: 'Civic, hospital-side, railway-side or public-space free food initiatives.',
    displayOrder: 7,
  },
  {
    slug: 'other-free-meal',
    name: 'Other Free Meal Services',
    description: 'Any other verified free meal or food-sharing initiative open to the public.',
    displayOrder: 8,
  },
];

export interface SeedStateEntry {
  code: string;
  name: string;
  slug: string;
  isUT?: boolean;
  districts: {
    name: string;
    slug: string;
    cities: {
      name: string;
      slug: string;
      latitude: number;
      longitude: number;
      isPopular?: boolean;
    }[];
  }[];
}

export const SEED_STATES: SeedStateEntry[] = [
  {
    code: 'AP',
    name: 'Andhra Pradesh',
    slug: 'andhra-pradesh',
    districts: [
      {
        name: 'Visakhapatnam',
        slug: 'visakhapatnam-ap',
        cities: [
          { name: 'Visakhapatnam', slug: 'visakhapatnam', latitude: 17.6868, longitude: 83.2185, isPopular: true },
          { name: 'Bheemunipatnam', slug: 'bheemunipatnam', latitude: 17.8902, longitude: 83.4526 },
          { name: 'Gajuwaka', slug: 'gajuwaka', latitude: 17.6905, longitude: 83.2089 },
        ],
      },
      {
        name: 'Anakapalli',
        slug: 'anakapalli-ap',
        cities: [{ name: 'Anakapalli', slug: 'anakapalli', latitude: 17.6913, longitude: 83.0039 }],
      },
      {
        name: 'NTR',
        slug: 'ntr-ap',
        cities: [
          { name: 'Vijayawada', slug: 'vijayawada', latitude: 16.5062, longitude: 80.648, isPopular: true },
          { name: 'Jaggaiahpet', slug: 'jaggaiahpet', latitude: 16.8925, longitude: 80.0978 },
        ],
      },
      {
        name: 'Krishna',
        slug: 'krishna-ap',
        cities: [
          { name: 'Machilipatnam', slug: 'machilipatnam', latitude: 16.1875, longitude: 81.1389 },
          { name: 'Gudivada', slug: 'gudivada', latitude: 16.4355, longitude: 80.9949 },
        ],
      },
      {
        name: 'Guntur',
        slug: 'guntur-ap',
        cities: [
          { name: 'Guntur', slug: 'guntur', latitude: 16.3067, longitude: 80.4365 },
          { name: 'Tenali', slug: 'tenali', latitude: 16.2428, longitude: 80.64 },
          { name: 'Mangalagiri', slug: 'mangalagiri', latitude: 16.4307, longitude: 80.568 },
          { name: 'Amaravati', slug: 'amaravati', latitude: 16.572, longitude: 80.3575 },
        ],
      },
      {
        name: 'Palnadu',
        slug: 'palnadu-ap',
        cities: [{ name: 'Narasaraopet', slug: 'narasaraopet', latitude: 16.2359, longitude: 80.049 }],
      },
      {
        name: 'Tirupati',
        slug: 'tirupati-ap',
        cities: [
          { name: 'Tirupati', slug: 'tirupati', latitude: 13.6288, longitude: 79.4192, isPopular: true },
          { name: 'Tirumala', slug: 'tirumala', latitude: 13.6833, longitude: 79.3472 },
          { name: 'Srikalahasti', slug: 'srikalahasti', latitude: 13.7498, longitude: 79.6984 },
          { name: 'Gudur', slug: 'gudur', latitude: 14.1494, longitude: 79.8529 },
        ],
      },
      {
        name: 'Chittoor',
        slug: 'chittoor-ap',
        cities: [
          { name: 'Chittoor', slug: 'chittoor', latitude: 13.2172, longitude: 79.1003 },
          { name: 'Madanapalle', slug: 'madanapalle', latitude: 13.5503, longitude: 78.5029 },
          { name: 'Kuppam', slug: 'kuppam', latitude: 12.7481, longitude: 78.3422 },
        ],
      },
      {
        name: 'Sri Potti Sriramulu Nellore',
        slug: 'nellore-ap',
        cities: [
          { name: 'Nellore', slug: 'nellore', latitude: 14.4426, longitude: 79.9865 },
          { name: 'Kavali', slug: 'kavali', latitude: 14.9132, longitude: 79.993 },
        ],
      },
      {
        name: 'Prakasam',
        slug: 'prakasam-ap',
        cities: [
          { name: 'Ongole', slug: 'ongole', latitude: 15.5057, longitude: 80.0499 },
          { name: 'Markapur', slug: 'markapur', latitude: 15.7364, longitude: 79.2709 },
        ],
      },
      {
        name: 'Bapatla',
        slug: 'bapatla-ap',
        cities: [
          { name: 'Bapatla', slug: 'bapatla', latitude: 15.9044, longitude: 80.4675 },
          { name: 'Chirala', slug: 'chirala', latitude: 15.8238, longitude: 80.3522 },
        ],
      },
      {
        name: 'Kurnool',
        slug: 'kurnool-ap',
        cities: [
          { name: 'Kurnool', slug: 'kurnool', latitude: 15.8281, longitude: 78.0373 },
          { name: 'Adoni', slug: 'adoni', latitude: 15.6279, longitude: 77.275 },
        ],
      },
      {
        name: 'Nandyal',
        slug: 'nandyal-ap',
        cities: [
          { name: 'Nandyal', slug: 'nandyal', latitude: 15.4786, longitude: 78.4831 },
          { name: 'Srisailam', slug: 'srisailam', latitude: 16.0734, longitude: 78.8686 },
        ],
      },
      {
        name: 'Anantapur',
        slug: 'anantapur-ap',
        cities: [
          { name: 'Anantapur', slug: 'anantapur', latitude: 14.6819, longitude: 77.6006 },
          { name: 'Guntakal', slug: 'guntakal', latitude: 15.1667, longitude: 77.3833 },
        ],
      },
      {
        name: 'Sri Sathya Sai',
        slug: 'sri-sathya-sai-ap',
        cities: [
          { name: 'Hindupur', slug: 'hindupur', latitude: 13.8281, longitude: 77.4914 },
          { name: 'Puttaparthi', slug: 'puttaparthi', latitude: 14.1652, longitude: 77.8117 },
        ],
      },
      {
        name: 'YSR Kadapa',
        slug: 'kadapa-ap',
        cities: [
          { name: 'Kadapa', slug: 'kadapa', latitude: 14.4673, longitude: 78.8242 },
          { name: 'Proddatur', slug: 'proddatur', latitude: 14.7502, longitude: 78.5481 },
        ],
      },
      {
        name: 'East Godavari',
        slug: 'east-godavari-ap',
        cities: [{ name: 'Rajamahendravaram', slug: 'rajamahendravaram', latitude: 17.0005, longitude: 81.804 }],
      },
      {
        name: 'Kakinada',
        slug: 'kakinada-ap',
        cities: [
          { name: 'Kakinada', slug: 'kakinada', latitude: 16.9891, longitude: 82.2475 },
          { name: 'Annavaram', slug: 'annavaram', latitude: 17.2816, longitude: 82.4044 },
        ],
      },
      {
        name: 'West Godavari',
        slug: 'west-godavari-ap',
        cities: [{ name: 'Bhimavaram', slug: 'bhimavaram', latitude: 16.5449, longitude: 81.5212 }],
      },
      {
        name: 'Eluru',
        slug: 'eluru-ap',
        cities: [{ name: 'Eluru', slug: 'eluru', latitude: 16.7107, longitude: 81.0952 }],
      },
      {
        name: 'Vizianagaram',
        slug: 'vizianagaram-ap',
        cities: [{ name: 'Vizianagaram', slug: 'vizianagaram', latitude: 18.1067, longitude: 83.3956 }],
      },
      {
        name: 'Srikakulam',
        slug: 'srikakulam-ap',
        cities: [{ name: 'Srikakulam', slug: 'srikakulam', latitude: 18.2949, longitude: 83.8938 }],
      },
    ],
  },
  {
    code: 'AR',
    name: 'Arunachal Pradesh',
    slug: 'arunachal-pradesh',
    districts: [
      {
        name: 'Papum Pare',
        slug: 'papum-pare-ar',
        cities: [{ name: 'Itanagar', slug: 'itanagar', latitude: 27.0844, longitude: 93.6053 }],
      },
    ],
  },
  {
    code: 'AS',
    name: 'Assam',
    slug: 'assam',
    districts: [
      {
        name: 'Kamrup Metropolitan',
        slug: 'kamrup-metropolitan-as',
        cities: [{ name: 'Guwahati', slug: 'guwahati', latitude: 26.1445, longitude: 91.7362 }],
      },
    ],
  },
  {
    code: 'BR',
    name: 'Bihar',
    slug: 'bihar',
    districts: [
      {
        name: 'Patna',
        slug: 'patna-br',
        cities: [{ name: 'Patna', slug: 'patna', latitude: 25.5941, longitude: 85.1376 }],
      },
    ],
  },
  {
    code: 'CG',
    name: 'Chhattisgarh',
    slug: 'chhattisgarh',
    districts: [
      {
        name: 'Raipur',
        slug: 'raipur-cg',
        cities: [{ name: 'Raipur', slug: 'raipur', latitude: 21.2514, longitude: 81.6296 }],
      },
    ],
  },
  {
    code: 'GA',
    name: 'Goa',
    slug: 'goa',
    districts: [
      {
        name: 'North Goa',
        slug: 'north-goa-ga',
        cities: [{ name: 'Panaji', slug: 'panaji', latitude: 15.4909, longitude: 73.8278 }],
      },
    ],
  },
  {
    code: 'GJ',
    name: 'Gujarat',
    slug: 'gujarat',
    districts: [
      {
        name: 'Ahmedabad',
        slug: 'ahmedabad-gj',
        cities: [{ name: 'Ahmedabad', slug: 'ahmedabad', latitude: 23.0225, longitude: 72.5714, isPopular: true }],
      },
      {
        name: 'Surat',
        slug: 'surat-gj',
        cities: [{ name: 'Surat', slug: 'surat', latitude: 21.1702, longitude: 72.8311 }],
      },
    ],
  },
  {
    code: 'HR',
    name: 'Haryana',
    slug: 'haryana',
    districts: [
      {
        name: 'Gurugram',
        slug: 'gurugram-hr',
        cities: [{ name: 'Gurugram', slug: 'gurugram', latitude: 28.4595, longitude: 77.0266 }],
      },
    ],
  },
  {
    code: 'HP',
    name: 'Himachal Pradesh',
    slug: 'himachal-pradesh',
    districts: [
      {
        name: 'Shimla',
        slug: 'shimla-hp',
        cities: [{ name: 'Shimla', slug: 'shimla', latitude: 31.1048, longitude: 77.1734 }],
      },
    ],
  },
  {
    code: 'JH',
    name: 'Jharkhand',
    slug: 'jharkhand',
    districts: [
      {
        name: 'Ranchi',
        slug: 'ranchi-jh',
        cities: [{ name: 'Ranchi', slug: 'ranchi', latitude: 23.3441, longitude: 85.3096 }],
      },
    ],
  },
  {
    code: 'KA',
    name: 'Karnataka',
    slug: 'karnataka',
    districts: [
      {
        name: 'Bengaluru Urban',
        slug: 'bengaluru-urban-ka',
        cities: [
          { name: 'Bengaluru', slug: 'bengaluru', latitude: 12.9716, longitude: 77.5946, isPopular: true },
          { name: 'Yelahanka', slug: 'yelahanka', latitude: 13.1007, longitude: 77.5963 },
          { name: 'Electronic City', slug: 'electronic-city', latitude: 12.8456, longitude: 77.6603 },
          { name: 'Whitefield', slug: 'whitefield', latitude: 12.9698, longitude: 77.75 },
        ],
      },
      {
        name: 'Bengaluru Rural',
        slug: 'bengaluru-rural-ka',
        cities: [
          { name: 'Devanahalli', slug: 'devanahalli', latitude: 13.2471, longitude: 77.7126 },
          { name: 'Doddaballapura', slug: 'doddaballapura', latitude: 13.2957, longitude: 77.5376 },
        ],
      },
      {
        name: 'Mysuru',
        slug: 'mysuru-ka',
        cities: [
          { name: 'Mysuru', slug: 'mysuru', latitude: 12.2958, longitude: 76.6394, isPopular: true },
          { name: 'Nanjangud', slug: 'nanjangud', latitude: 12.1193, longitude: 76.6826 },
        ],
      },
      {
        name: 'Dakshina Kannada',
        slug: 'dakshina-kannada-ka',
        cities: [
          { name: 'Mangaluru', slug: 'mangaluru', latitude: 12.9141, longitude: 74.856 },
          { name: 'Dharmasthala', slug: 'dharmasthala', latitude: 12.9562, longitude: 75.3834 },
          { name: 'Kukke Subramanya', slug: 'kukke-subramanya', latitude: 12.6656, longitude: 75.6161 },
          { name: 'Puttur', slug: 'puttur', latitude: 12.7595, longitude: 75.2064 },
          { name: 'Moodabidri', slug: 'moodabidri', latitude: 13.0668, longitude: 74.9961 },
        ],
      },
      {
        name: 'Udupi',
        slug: 'udupi-ka',
        cities: [
          { name: 'Udupi', slug: 'udupi', latitude: 13.3409, longitude: 74.7421 },
          { name: 'Manipal', slug: 'manipal', latitude: 13.3525, longitude: 74.7928 },
          { name: 'Kundapura', slug: 'kundapura', latitude: 13.6213, longitude: 74.6897 },
          { name: 'Kollur', slug: 'kollur', latitude: 13.8647, longitude: 74.8124 },
          { name: 'Karkala', slug: 'karkala', latitude: 13.2151, longitude: 74.9966 },
        ],
      },
      {
        name: 'Dharwad',
        slug: 'dharwad-ka',
        cities: [
          { name: 'Hubballi', slug: 'hubballi', latitude: 15.3647, longitude: 75.124 },
          { name: 'Dharwad', slug: 'dharwad', latitude: 15.4589, longitude: 75.0078 },
        ],
      },
      {
        name: 'Belagavi',
        slug: 'belagavi-ka',
        cities: [
          { name: 'Belagavi', slug: 'belagavi', latitude: 15.8497, longitude: 74.4977 },
          { name: 'Gokak', slug: 'gokak', latitude: 16.1691, longitude: 74.8239 },
        ],
      },
      {
        name: 'Kalaburagi',
        slug: 'kalaburagi-ka',
        cities: [{ name: 'Kalaburagi', slug: 'kalaburagi', latitude: 17.3297, longitude: 76.8343 }],
      },
      {
        name: 'Shivamogga',
        slug: 'shivamogga-ka',
        cities: [
          { name: 'Shivamogga', slug: 'shivamogga', latitude: 13.9299, longitude: 75.5681 },
          { name: 'Bhadravati', slug: 'bhadravati', latitude: 13.8485, longitude: 75.705 },
          { name: 'Sagara', slug: 'sagara', latitude: 14.167, longitude: 75.0342 },
        ],
      },
      {
        name: 'Tumakuru',
        slug: 'tumakuru-ka',
        cities: [{ name: 'Tumakuru', slug: 'tumakuru', latitude: 13.3379, longitude: 77.1173 }],
      },
      {
        name: 'Davanagere',
        slug: 'davanagere-ka',
        cities: [{ name: 'Davanagere', slug: 'davanagere', latitude: 14.4644, longitude: 75.9218 }],
      },
      {
        name: 'Ballari',
        slug: 'ballari-ka',
        cities: [{ name: 'Ballari', slug: 'ballari', latitude: 15.1394, longitude: 76.9214 }],
      },
      {
        name: 'Vijayanagara',
        slug: 'vijayanagara-ka',
        cities: [
          { name: 'Hosapete', slug: 'hosapete', latitude: 15.2689, longitude: 76.3909 },
          { name: 'Hampi', slug: 'hampi', latitude: 15.335, longitude: 76.46 },
        ],
      },
      {
        name: 'Vijayapura',
        slug: 'vijayapura-ka',
        cities: [{ name: 'Vijayapura', slug: 'vijayapura', latitude: 16.8302, longitude: 75.71 }],
      },
      {
        name: 'Bidar',
        slug: 'bidar-ka',
        cities: [{ name: 'Bidar', slug: 'bidar', latitude: 17.9104, longitude: 77.5199 }],
      },
      {
        name: 'Raichur',
        slug: 'raichur-ka',
        cities: [{ name: 'Raichur', slug: 'raichur', latitude: 16.212, longitude: 77.3439 }],
      },
      {
        name: 'Hassan',
        slug: 'hassan-ka',
        cities: [
          { name: 'Hassan', slug: 'hassan', latitude: 13.0072, longitude: 76.0962 },
          { name: 'Belur', slug: 'belur', latitude: 13.1623, longitude: 75.8648 },
        ],
      },
      {
        name: 'Mandya',
        slug: 'mandya-ka',
        cities: [{ name: 'Mandya', slug: 'mandya', latitude: 12.5218, longitude: 76.8951 }],
      },
      {
        name: 'Chikkamagaluru',
        slug: 'chikkamagaluru-ka',
        cities: [
          { name: 'Chikkamagaluru', slug: 'chikkamagaluru', latitude: 13.3161, longitude: 75.772 },
          { name: 'Sringeri', slug: 'sringeri', latitude: 13.4167, longitude: 75.25 },
        ],
      },
      {
        name: 'Uttara Kannada',
        slug: 'uttara-kannada-ka',
        cities: [
          { name: 'Karwar', slug: 'karwar', latitude: 14.8136, longitude: 74.1297 },
          { name: 'Gokarna', slug: 'gokarna', latitude: 14.5479, longitude: 74.3188 },
          { name: 'Sirsi', slug: 'sirsi', latitude: 14.6195, longitude: 74.8354 },
        ],
      },
      {
        name: 'Kodagu',
        slug: 'kodagu-ka',
        cities: [{ name: 'Madikeri', slug: 'madikeri', latitude: 12.4244, longitude: 75.7382 }],
      },
      {
        name: 'Kolar',
        slug: 'kolar-ka',
        cities: [{ name: 'Kolar', slug: 'kolar', latitude: 13.1362, longitude: 78.1291 }],
      },
      {
        name: 'Bagalkote',
        slug: 'bagalkote-ka',
        cities: [{ name: 'Bagalkote', slug: 'bagalkote', latitude: 16.1691, longitude: 75.6615 }],
      },
    ],
  },
  {
    code: 'KL',
    name: 'Kerala',
    slug: 'kerala',
    districts: [
      {
        name: 'Thiruvananthapuram',
        slug: 'thiruvananthapuram-kl',
        cities: [
          { name: 'Thiruvananthapuram', slug: 'thiruvananthapuram', latitude: 8.5241, longitude: 76.9366, isPopular: true },
          { name: 'Neyyattinkara', slug: 'neyyattinkara', latitude: 8.402, longitude: 77.087 },
          { name: 'Attingal', slug: 'attingal', latitude: 8.6953, longitude: 76.8147 },
          { name: 'Varkala', slug: 'varkala', latitude: 8.7379, longitude: 76.7163 },
          { name: 'Nedumangad', slug: 'nedumangad', latitude: 8.602, longitude: 77.001 },
        ],
      },
      {
        name: 'Kollam',
        slug: 'kollam-kl',
        cities: [
          { name: 'Kollam', slug: 'kollam', latitude: 8.8932, longitude: 76.6141 },
          { name: 'Karunagappally', slug: 'karunagappally', latitude: 9.0566, longitude: 76.5356 },
          { name: 'Kottarakkara', slug: 'kottarakkara', latitude: 9.0056, longitude: 76.7831 },
          { name: 'Punalur', slug: 'punalur', latitude: 9.0176, longitude: 76.9261 },
        ],
      },
      {
        name: 'Pathanamthitta',
        slug: 'pathanamthitta-kl',
        cities: [
          { name: 'Pathanamthitta', slug: 'pathanamthitta', latitude: 9.2648, longitude: 76.787 },
          { name: 'Thiruvalla', slug: 'thiruvalla', latitude: 9.3834, longitude: 76.574 },
          { name: 'Adoor', slug: 'adoor', latitude: 9.1526, longitude: 76.7356 },
          { name: 'Pandalam', slug: 'pandalam', latitude: 9.2254, longitude: 76.678 },
          { name: 'Sabarimala', slug: 'sabarimala', latitude: 9.4339, longitude: 77.0811 },
        ],
      },
      {
        name: 'Alappuzha',
        slug: 'alappuzha-kl',
        cities: [
          { name: 'Alappuzha', slug: 'alappuzha', latitude: 9.4981, longitude: 76.3388 },
          { name: 'Cherthala', slug: 'cherthala', latitude: 9.6836, longitude: 76.3358 },
          { name: 'Kayamkulam', slug: 'kayamkulam', latitude: 9.1741, longitude: 76.5013 },
          { name: 'Chengannur', slug: 'chengannur', latitude: 9.3183, longitude: 76.6152 },
          { name: 'Ambalappuzha', slug: 'ambalappuzha', latitude: 9.3833, longitude: 76.3667 },
          { name: 'Haripad', slug: 'haripad', latitude: 9.2797, longitude: 76.4586 },
        ],
      },
      {
        name: 'Kottayam',
        slug: 'kottayam-kl',
        cities: [
          { name: 'Kottayam', slug: 'kottayam', latitude: 9.5916, longitude: 76.5222 },
          { name: 'Changanassery', slug: 'changanassery', latitude: 9.4426, longitude: 76.5366 },
          { name: 'Pala', slug: 'pala', latitude: 9.713, longitude: 76.6826 },
          { name: 'Vaikom', slug: 'vaikom', latitude: 9.7495, longitude: 76.395 },
          { name: 'Ettumanoor', slug: 'ettumanoor', latitude: 9.6693, longitude: 76.5612 },
          { name: 'Kanjirappally', slug: 'kanjirappally', latitude: 9.5562, longitude: 76.7879 },
        ],
      },
      {
        name: 'Idukki',
        slug: 'idukki-kl',
        cities: [
          { name: 'Thodupuzha', slug: 'thodupuzha', latitude: 9.8959, longitude: 76.7184 },
          { name: 'Munnar', slug: 'munnar', latitude: 10.0889, longitude: 77.0595 },
          { name: 'Kattappana', slug: 'kattappana', latitude: 9.7568, longitude: 77.1169 },
          { name: 'Adimali', slug: 'adimali', latitude: 10.0118, longitude: 76.9535 },
        ],
      },
      {
        name: 'Ernakulam',
        slug: 'ernakulam-kl',
        cities: [
          { name: 'Kochi', slug: 'kochi', latitude: 9.9312, longitude: 76.2673, isPopular: true },
          { name: 'Ernakulam', slug: 'ernakulam', latitude: 9.9816, longitude: 76.2999 },
          { name: 'Aluva', slug: 'aluva', latitude: 10.1004, longitude: 76.357 },
          { name: 'Perumbavoor', slug: 'perumbavoor', latitude: 10.1157, longitude: 76.4765 },
          { name: 'Angamaly', slug: 'angamaly', latitude: 10.196, longitude: 76.386 },
          { name: 'Muvattupuzha', slug: 'muvattupuzha', latitude: 9.9894, longitude: 76.579 },
          { name: 'Kalamassery', slug: 'kalamassery', latitude: 10.0531, longitude: 76.3528 },
          { name: 'Tripunithura', slug: 'tripunithura', latitude: 9.9488, longitude: 76.3469 },
          { name: 'North Paravur', slug: 'north-paravur', latitude: 10.1446, longitude: 76.2273 },
          { name: 'Kothamangalam', slug: 'kothamangalam', latitude: 10.068, longitude: 76.6285 },
          { name: 'Kakkanad', slug: 'kakkanad', latitude: 10.0159, longitude: 76.3419 },
        ],
      },
      {
        name: 'Thrissur',
        slug: 'thrissur-kl',
        cities: [
          { name: 'Thrissur', slug: 'thrissur', latitude: 10.5276, longitude: 76.2144 },
          { name: 'Guruvayur', slug: 'guruvayur', latitude: 10.5942, longitude: 76.0401, isPopular: true },
          { name: 'Chalakudy', slug: 'chalakudy', latitude: 10.307, longitude: 76.334 },
          { name: 'Irinjalakuda', slug: 'irinjalakuda', latitude: 10.3435, longitude: 76.2104 },
          { name: 'Kodungallur', slug: 'kodungallur', latitude: 10.2237, longitude: 76.1973 },
          { name: 'Kunnamkulam', slug: 'kunnamkulam', latitude: 10.6497, longitude: 76.0695 },
          { name: 'Chavakkad', slug: 'chavakkad', latitude: 10.583, longitude: 76.0177 },
        ],
      },
      {
        name: 'Palakkad',
        slug: 'palakkad-kl',
        cities: [
          { name: 'Palakkad', slug: 'palakkad', latitude: 10.7867, longitude: 76.6548 },
          { name: 'Ottapalam', slug: 'ottapalam', latitude: 10.7726, longitude: 76.3774 },
          { name: 'Shornur', slug: 'shornur', latitude: 10.7611, longitude: 76.271 },
          { name: 'Chittur', slug: 'chittur', latitude: 10.6994, longitude: 76.7376 },
          { name: 'Mannarkkad', slug: 'mannarkkad', latitude: 10.9904, longitude: 76.4534 },
          { name: 'Pattambi', slug: 'pattambi', latitude: 10.808, longitude: 76.1942 },
        ],
      },
      {
        name: 'Malappuram',
        slug: 'malappuram-kl',
        cities: [
          { name: 'Malappuram', slug: 'malappuram', latitude: 11.051, longitude: 76.0711 },
          { name: 'Manjeri', slug: 'manjeri', latitude: 11.1203, longitude: 76.1199 },
          { name: 'Perinthalmanna', slug: 'perinthalmanna', latitude: 10.976, longitude: 76.2254 },
          { name: 'Tirur', slug: 'tirur', latitude: 10.9167, longitude: 75.9218 },
          { name: 'Ponnani', slug: 'ponnani', latitude: 10.7677, longitude: 75.9252 },
          { name: 'Nilambur', slug: 'nilambur', latitude: 11.2794, longitude: 76.2249 },
          { name: 'Kottakkal', slug: 'kottakkal', latitude: 10.9982, longitude: 76.0046 },
          { name: 'Kondotty', slug: 'kondotty', latitude: 11.145, longitude: 75.964 },
        ],
      },
      {
        name: 'Kozhikode',
        slug: 'kozhikode-kl',
        cities: [
          { name: 'Kozhikode', slug: 'kozhikode', latitude: 11.2588, longitude: 75.7804, isPopular: true },
          { name: 'Vadakara', slug: 'vadakara', latitude: 11.6085, longitude: 75.5917 },
          { name: 'Koyilandy', slug: 'koyilandy', latitude: 11.4429, longitude: 75.6976 },
          { name: 'Ramanattukara', slug: 'ramanattukara', latitude: 11.1782, longitude: 75.862 },
          { name: 'Feroke', slug: 'feroke', latitude: 11.1763, longitude: 75.8339 },
          { name: 'Thamarassery', slug: 'thamarassery', latitude: 11.4143, longitude: 75.9369 },
        ],
      },
      {
        name: 'Wayanad',
        slug: 'wayanad-kl',
        cities: [
          { name: 'Kalpetta', slug: 'kalpetta', latitude: 11.6103, longitude: 76.082 },
          { name: 'Sulthan Bathery', slug: 'sulthan-bathery', latitude: 11.6629, longitude: 76.2571 },
          { name: 'Mananthavady', slug: 'mananthavady', latitude: 11.8014, longitude: 76.0044 },
        ],
      },
      {
        name: 'Kannur',
        slug: 'kannur-kl',
        cities: [
          { name: 'Kannur', slug: 'kannur', latitude: 11.8745, longitude: 75.3704 },
          { name: 'Thalassery', slug: 'thalassery', latitude: 11.748, longitude: 75.4929 },
          { name: 'Payyanur', slug: 'payyanur', latitude: 12.1045, longitude: 75.2063 },
          { name: 'Taliparamba', slug: 'taliparamba', latitude: 12.0414, longitude: 75.3607 },
          { name: 'Mattannur', slug: 'mattannur', latitude: 11.9265, longitude: 75.5687 },
        ],
      },
      {
        name: 'Kasaragod',
        slug: 'kasaragod-kl',
        cities: [
          { name: 'Kasaragod', slug: 'kasaragod', latitude: 12.4996, longitude: 74.9869 },
          { name: 'Kanhangad', slug: 'kanhangad', latitude: 12.307, longitude: 75.0914 },
          { name: 'Nileshwaram', slug: 'nileshwaram', latitude: 12.2574, longitude: 75.1342 },
        ],
      },
    ],
  },
  {
    code: 'MP',
    name: 'Madhya Pradesh',
    slug: 'madhya-pradesh',
    districts: [
      {
        name: 'Bhopal',
        slug: 'bhopal-mp',
        cities: [{ name: 'Bhopal', slug: 'bhopal', latitude: 23.2599, longitude: 77.4126 }],
      },
      {
        name: 'Indore',
        slug: 'indore-mp',
        cities: [{ name: 'Indore', slug: 'indore', latitude: 22.7196, longitude: 75.8577 }],
      },
      {
        name: 'Ujjain',
        slug: 'ujjain-mp',
        cities: [{ name: 'Ujjain', slug: 'ujjain', latitude: 23.1765, longitude: 75.7885 }],
      },
    ],
  },
  {
    code: 'MH',
    name: 'Maharashtra',
    slug: 'maharashtra',
    districts: [
      {
        name: 'Mumbai City',
        slug: 'mumbai-city-mh',
        cities: [{ name: 'Mumbai', slug: 'mumbai', latitude: 19.076, longitude: 72.8777, isPopular: true }],
      },
      {
        name: 'Pune',
        slug: 'pune-mh',
        cities: [{ name: 'Pune', slug: 'pune', latitude: 18.5204, longitude: 73.8567, isPopular: true }],
      },
      {
        name: 'Nagpur',
        slug: 'nagpur-mh',
        cities: [{ name: 'Nagpur', slug: 'nagpur', latitude: 21.1458, longitude: 79.0882 }],
      },
      {
        name: 'Ahilyanagar',
        slug: 'ahilyanagar-mh',
        cities: [{ name: 'Shirdi', slug: 'shirdi', latitude: 19.7645, longitude: 74.4762 }],
      },
    ],
  },
  {
    code: 'MN',
    name: 'Manipur',
    slug: 'manipur',
    districts: [
      {
        name: 'Imphal West',
        slug: 'imphal-west-mn',
        cities: [{ name: 'Imphal', slug: 'imphal', latitude: 24.817, longitude: 93.9368 }],
      },
    ],
  },
  {
    code: 'ML',
    name: 'Meghalaya',
    slug: 'meghalaya',
    districts: [
      {
        name: 'East Khasi Hills',
        slug: 'east-khasi-hills-ml',
        cities: [{ name: 'Shillong', slug: 'shillong', latitude: 25.5788, longitude: 91.8933 }],
      },
    ],
  },
  {
    code: 'MZ',
    name: 'Mizoram',
    slug: 'mizoram',
    districts: [
      {
        name: 'Aizawl',
        slug: 'aizawl-mz',
        cities: [{ name: 'Aizawl', slug: 'aizawl', latitude: 23.7271, longitude: 92.7176 }],
      },
    ],
  },
  {
    code: 'NL',
    name: 'Nagaland',
    slug: 'nagaland',
    districts: [
      {
        name: 'Kohima',
        slug: 'kohima-nl',
        cities: [{ name: 'Kohima', slug: 'kohima', latitude: 25.6751, longitude: 94.1086 }],
      },
    ],
  },
  {
    code: 'OD',
    name: 'Odisha',
    slug: 'odisha',
    districts: [
      {
        name: 'Khordha',
        slug: 'khordha-od',
        cities: [{ name: 'Bhubaneswar', slug: 'bhubaneswar', latitude: 20.2961, longitude: 85.8245 }],
      },
      {
        name: 'Puri',
        slug: 'puri-od',
        cities: [{ name: 'Puri', slug: 'puri', latitude: 19.8135, longitude: 85.8312 }],
      },
    ],
  },
  {
    code: 'PB',
    name: 'Punjab',
    slug: 'punjab',
    districts: [
      {
        name: 'Amritsar',
        slug: 'amritsar-pb',
        cities: [{ name: 'Amritsar', slug: 'amritsar', latitude: 31.634, longitude: 74.8723, isPopular: true }],
      },
      {
        name: 'Ludhiana',
        slug: 'ludhiana-pb',
        cities: [{ name: 'Ludhiana', slug: 'ludhiana', latitude: 30.901, longitude: 75.8573 }],
      },
    ],
  },
  {
    code: 'RJ',
    name: 'Rajasthan',
    slug: 'rajasthan',
    districts: [
      {
        name: 'Jaipur',
        slug: 'jaipur-rj',
        cities: [{ name: 'Jaipur', slug: 'jaipur', latitude: 26.9124, longitude: 75.7873, isPopular: true }],
      },
      {
        name: 'Jodhpur',
        slug: 'jodhpur-rj',
        cities: [{ name: 'Jodhpur', slug: 'jodhpur', latitude: 26.2389, longitude: 73.0243 }],
      },
    ],
  },
  {
    code: 'SK',
    name: 'Sikkim',
    slug: 'sikkim',
    districts: [
      {
        name: 'Gangtok',
        slug: 'gangtok-sk',
        cities: [{ name: 'Gangtok', slug: 'gangtok', latitude: 27.3389, longitude: 88.6065 }],
      },
    ],
  },
  {
    code: 'TN',
    name: 'Tamil Nadu',
    slug: 'tamil-nadu',
    districts: [
      {
        name: 'Chennai',
        slug: 'chennai-tn',
        cities: [
          { name: 'Chennai', slug: 'chennai', latitude: 13.0827, longitude: 80.2707, isPopular: true },
          { name: 'Tambaram', slug: 'tambaram', latitude: 12.9249, longitude: 80.1 },
          { name: 'Avadi', slug: 'avadi', latitude: 13.1067, longitude: 80.097 },
          { name: 'Velachery', slug: 'velachery', latitude: 12.9815, longitude: 80.218 },
        ],
      },
      {
        name: 'Coimbatore',
        slug: 'coimbatore-tn',
        cities: [
          { name: 'Coimbatore', slug: 'coimbatore', latitude: 11.0168, longitude: 76.9558, isPopular: true },
          { name: 'Pollachi', slug: 'pollachi', latitude: 10.6609, longitude: 77.0048 },
          { name: 'Mettupalayam', slug: 'mettupalayam', latitude: 11.2995, longitude: 76.9355 },
        ],
      },
      {
        name: 'Madurai',
        slug: 'madurai-tn',
        cities: [
          { name: 'Madurai', slug: 'madurai', latitude: 9.9252, longitude: 78.1198, isPopular: true },
          { name: 'Melur', slug: 'melur', latitude: 10.032, longitude: 78.338 },
        ],
      },
      {
        name: 'Tiruchirappalli',
        slug: 'tiruchirappalli-tn',
        cities: [
          { name: 'Tiruchirappalli', slug: 'tiruchirappalli', latitude: 10.7905, longitude: 78.7047 },
          { name: 'Srirangam', slug: 'srirangam', latitude: 10.8624, longitude: 78.6897 },
        ],
      },
      {
        name: 'Salem',
        slug: 'salem-tn',
        cities: [{ name: 'Salem', slug: 'salem', latitude: 11.6643, longitude: 78.146 }],
      },
      {
        name: 'Tirunelveli',
        slug: 'tirunelveli-tn',
        cities: [{ name: 'Tirunelveli', slug: 'tirunelveli', latitude: 8.7139, longitude: 77.7567 }],
      },
      {
        name: 'Erode',
        slug: 'erode-tn',
        cities: [{ name: 'Erode', slug: 'erode', latitude: 11.341, longitude: 77.7172 }],
      },
      {
        name: 'Tiruppur',
        slug: 'tiruppur-tn',
        cities: [{ name: 'Tiruppur', slug: 'tiruppur', latitude: 11.1085, longitude: 77.3411 }],
      },
      {
        name: 'Vellore',
        slug: 'vellore-tn',
        cities: [{ name: 'Vellore', slug: 'vellore', latitude: 12.9165, longitude: 79.1325 }],
      },
      {
        name: 'Thoothukudi',
        slug: 'thoothukudi-tn',
        cities: [
          { name: 'Thoothukudi', slug: 'thoothukudi', latitude: 8.7642, longitude: 78.1348 },
          { name: 'Tiruchendur', slug: 'tiruchendur', latitude: 8.4946, longitude: 78.1219 },
        ],
      },
      {
        name: 'Thanjavur',
        slug: 'thanjavur-tn',
        cities: [
          { name: 'Thanjavur', slug: 'thanjavur', latitude: 10.787, longitude: 79.1378 },
          { name: 'Kumbakonam', slug: 'kumbakonam', latitude: 10.9617, longitude: 79.3881 },
        ],
      },
      {
        name: 'Dindigul',
        slug: 'dindigul-tn',
        cities: [
          { name: 'Dindigul', slug: 'dindigul', latitude: 10.3673, longitude: 77.9803 },
          { name: 'Palani', slug: 'palani', latitude: 10.4501, longitude: 77.5209 },
          { name: 'Kodaikanal', slug: 'kodaikanal', latitude: 10.2381, longitude: 77.4892 },
        ],
      },
      {
        name: 'Kanniyakumari',
        slug: 'kanniyakumari-tn',
        cities: [
          { name: 'Nagercoil', slug: 'nagercoil', latitude: 8.1833, longitude: 77.4119 },
          { name: 'Kanniyakumari', slug: 'kanniyakumari', latitude: 8.0883, longitude: 77.5385 },
        ],
      },
      {
        name: 'Kanchipuram',
        slug: 'kanchipuram-tn',
        cities: [{ name: 'Kanchipuram', slug: 'kanchipuram', latitude: 12.8342, longitude: 79.7036 }],
      },
      {
        name: 'Krishnagiri',
        slug: 'krishnagiri-tn',
        cities: [
          { name: 'Hosur', slug: 'hosur', latitude: 12.7409, longitude: 77.8253 },
          { name: 'Krishnagiri', slug: 'krishnagiri', latitude: 12.5186, longitude: 78.2137 },
        ],
      },
      {
        name: 'Tiruvannamalai',
        slug: 'tiruvannamalai-tn',
        cities: [{ name: 'Tiruvannamalai', slug: 'tiruvannamalai', latitude: 12.2253, longitude: 79.0747 }],
      },
      {
        name: 'Ramanathapuram',
        slug: 'ramanathapuram-tn',
        cities: [
          { name: 'Rameswaram', slug: 'rameswaram', latitude: 9.2876, longitude: 79.3129 },
          { name: 'Ramanathapuram', slug: 'ramanathapuram', latitude: 9.3639, longitude: 78.8395 },
        ],
      },
      {
        name: 'Cuddalore',
        slug: 'cuddalore-tn',
        cities: [
          { name: 'Cuddalore', slug: 'cuddalore', latitude: 11.748, longitude: 79.7714 },
          { name: 'Chidambaram', slug: 'chidambaram', latitude: 11.3982, longitude: 79.6954 },
        ],
      },
      {
        name: 'Karur',
        slug: 'karur-tn',
        cities: [{ name: 'Karur', slug: 'karur', latitude: 10.9601, longitude: 78.0766 }],
      },
      {
        name: 'Namakkal',
        slug: 'namakkal-tn',
        cities: [{ name: 'Namakkal', slug: 'namakkal', latitude: 11.2189, longitude: 78.1674 }],
      },
      {
        name: 'Nilgiris',
        slug: 'nilgiris-tn',
        cities: [
          { name: 'Ooty', slug: 'ooty', latitude: 11.4102, longitude: 76.695 },
          { name: 'Coonoor', slug: 'coonoor', latitude: 11.353, longitude: 76.7959 },
        ],
      },
    ],
  },
  {
    code: 'TS',
    name: 'Telangana',
    slug: 'telangana',
    districts: [
      {
        name: 'Hyderabad',
        slug: 'hyderabad-ts',
        cities: [
          { name: 'Hyderabad', slug: 'hyderabad', latitude: 17.385, longitude: 78.4867, isPopular: true },
          { name: 'Secunderabad', slug: 'secunderabad', latitude: 17.4399, longitude: 78.4983 },
          { name: 'Kukatpally', slug: 'kukatpally', latitude: 17.4849, longitude: 78.4138 },
          { name: 'Gachibowli', slug: 'gachibowli', latitude: 17.4401, longitude: 78.3489 },
        ],
      },
      {
        name: 'Rangareddy',
        slug: 'rangareddy-ts',
        cities: [
          { name: 'LB Nagar', slug: 'lb-nagar', latitude: 17.3457, longitude: 78.5522 },
          { name: 'Shamshabad', slug: 'shamshabad', latitude: 17.2403, longitude: 78.4294 },
        ],
      },
      {
        name: 'Warangal',
        slug: 'warangal-ts',
        cities: [
          { name: 'Warangal', slug: 'warangal', latitude: 17.9689, longitude: 79.5941 },
          { name: 'Hanamkonda', slug: 'hanamkonda', latitude: 18.0005, longitude: 79.5588 },
        ],
      },
      {
        name: 'Nizamabad',
        slug: 'nizamabad-ts',
        cities: [{ name: 'Nizamabad', slug: 'nizamabad', latitude: 18.6725, longitude: 78.0941 }],
      },
      {
        name: 'Karimnagar',
        slug: 'karimnagar-ts',
        cities: [{ name: 'Karimnagar', slug: 'karimnagar', latitude: 18.4386, longitude: 79.1288 }],
      },
      {
        name: 'Khammam',
        slug: 'khammam-ts',
        cities: [{ name: 'Khammam', slug: 'khammam', latitude: 17.2473, longitude: 80.1514 }],
      },
      {
        name: 'Peddapalli',
        slug: 'peddapalli-ts',
        cities: [{ name: 'Ramagundam', slug: 'ramagundam', latitude: 18.7557, longitude: 79.4744 }],
      },
      {
        name: 'Mahabubnagar',
        slug: 'mahabubnagar-ts',
        cities: [{ name: 'Mahabubnagar', slug: 'mahabubnagar', latitude: 16.7488, longitude: 78.0035 }],
      },
      {
        name: 'Nalgonda',
        slug: 'nalgonda-ts',
        cities: [{ name: 'Nalgonda', slug: 'nalgonda', latitude: 17.0575, longitude: 79.2684 }],
      },
      {
        name: 'Suryapet',
        slug: 'suryapet-ts',
        cities: [{ name: 'Suryapet', slug: 'suryapet', latitude: 17.1415, longitude: 79.6236 }],
      },
      {
        name: 'Siddipet',
        slug: 'siddipet-ts',
        cities: [{ name: 'Siddipet', slug: 'siddipet', latitude: 18.1018, longitude: 78.852 }],
      },
      {
        name: 'Adilabad',
        slug: 'adilabad-ts',
        cities: [{ name: 'Adilabad', slug: 'adilabad', latitude: 19.6641, longitude: 78.532 }],
      },
      {
        name: 'Yadadri Bhuvanagiri',
        slug: 'yadadri-bhuvanagiri-ts',
        cities: [
          { name: 'Yadagirigutta', slug: 'yadagirigutta', latitude: 17.5882, longitude: 78.9442 },
          { name: 'Bhuvanagiri', slug: 'bhuvanagiri', latitude: 17.515, longitude: 78.888 },
        ],
      },
      {
        name: 'Bhadradri Kothagudem',
        slug: 'bhadradri-kothagudem-ts',
        cities: [
          { name: 'Bhadrachalam', slug: 'bhadrachalam', latitude: 17.6688, longitude: 80.8936 },
          { name: 'Kothagudem', slug: 'kothagudem', latitude: 17.5515, longitude: 80.6197 },
        ],
      },
    ],
  },
  {
    code: 'TR',
    name: 'Tripura',
    slug: 'tripura',
    districts: [
      {
        name: 'West Tripura',
        slug: 'west-tripura-tr',
        cities: [{ name: 'Agartala', slug: 'agartala', latitude: 23.8315, longitude: 91.2868 }],
      },
    ],
  },
  {
    code: 'UP',
    name: 'Uttar Pradesh',
    slug: 'uttar-pradesh',
    districts: [
      {
        name: 'Varanasi',
        slug: 'varanasi-up',
        cities: [{ name: 'Varanasi', slug: 'varanasi', latitude: 25.3176, longitude: 82.9739, isPopular: true }],
      },
      {
        name: 'Lucknow',
        slug: 'lucknow-up',
        cities: [{ name: 'Lucknow', slug: 'lucknow', latitude: 26.8467, longitude: 80.9462 }],
      },
      {
        name: 'Prayagraj',
        slug: 'prayagraj-up',
        cities: [{ name: 'Prayagraj', slug: 'prayagraj', latitude: 25.4358, longitude: 81.8463 }],
      },
    ],
  },
  {
    code: 'UK',
    name: 'Uttarakhand',
    slug: 'uttarakhand',
    districts: [
      {
        name: 'Dehradun',
        slug: 'dehradun-uk',
        cities: [{ name: 'Dehradun', slug: 'dehradun', latitude: 30.3165, longitude: 78.0322 }],
      },
      {
        name: 'Haridwar',
        slug: 'haridwar-uk',
        cities: [{ name: 'Haridwar', slug: 'haridwar', latitude: 29.9457, longitude: 78.1642 }],
      },
    ],
  },
  {
    code: 'WB',
    name: 'West Bengal',
    slug: 'west-bengal',
    districts: [
      {
        name: 'Kolkata',
        slug: 'kolkata-wb',
        cities: [{ name: 'Kolkata', slug: 'kolkata', latitude: 22.5726, longitude: 88.3639, isPopular: true }],
      },
    ],
  },
  // Union Territories (8)
  {
    code: 'AN',
    name: 'Andaman and Nicobar Islands',
    slug: 'andaman-and-nicobar-islands',
    isUT: true,
    districts: [
      {
        name: 'South Andaman',
        slug: 'south-andaman-an',
        cities: [{ name: 'Sri Vijaya Puram', slug: 'sri-vijaya-puram', latitude: 11.6234, longitude: 92.7265 }],
      },
    ],
  },
  {
    code: 'CH',
    name: 'Chandigarh',
    slug: 'chandigarh',
    isUT: true,
    districts: [
      {
        name: 'Chandigarh',
        slug: 'chandigarh-ch',
        cities: [{ name: 'Chandigarh', slug: 'chandigarh-city', latitude: 30.7333, longitude: 76.7794 }],
      },
    ],
  },
  {
    code: 'DN',
    name: 'Dadra and Nagar Haveli and Daman and Diu',
    slug: 'dadra-and-nagar-haveli-and-daman-and-diu',
    isUT: true,
    districts: [
      {
        name: 'Daman',
        slug: 'daman-dn',
        cities: [{ name: 'Daman', slug: 'daman', latitude: 20.3974, longitude: 72.8328 }],
      },
    ],
  },
  {
    code: 'DL',
    name: 'Delhi',
    slug: 'delhi',
    isUT: true,
    districts: [
      {
        name: 'New Delhi',
        slug: 'new-delhi-dl',
        cities: [{ name: 'New Delhi', slug: 'new-delhi', latitude: 28.6139, longitude: 77.209, isPopular: true }],
      },
    ],
  },
  {
    code: 'JK',
    name: 'Jammu and Kashmir',
    slug: 'jammu-and-kashmir',
    isUT: true,
    districts: [
      {
        name: 'Srinagar',
        slug: 'srinagar-jk',
        cities: [{ name: 'Srinagar', slug: 'srinagar', latitude: 34.0837, longitude: 74.7973 }],
      },
      {
        name: 'Jammu',
        slug: 'jammu-jk',
        cities: [{ name: 'Jammu', slug: 'jammu', latitude: 32.7266, longitude: 74.857 }],
      },
    ],
  },
  {
    code: 'LA',
    name: 'Ladakh',
    slug: 'ladakh',
    isUT: true,
    districts: [
      {
        name: 'Leh',
        slug: 'leh-la',
        cities: [{ name: 'Leh', slug: 'leh', latitude: 34.1526, longitude: 77.5771 }],
      },
    ],
  },
  {
    code: 'LD',
    name: 'Lakshadweep',
    slug: 'lakshadweep',
    isUT: true,
    districts: [
      {
        name: 'Lakshadweep',
        slug: 'lakshadweep-ld',
        cities: [{ name: 'Kavaratti', slug: 'kavaratti', latitude: 10.5669, longitude: 72.642 }],
      },
    ],
  },
  {
    code: 'PY',
    name: 'Puducherry',
    slug: 'puducherry',
    isUT: true,
    districts: [
      {
        name: 'Puducherry',
        slug: 'puducherry-py',
        cities: [{ name: 'Puducherry', slug: 'puducherry-city', latitude: 11.9416, longitude: 79.8083 }],
      },
    ],
  },
];

export async function runSeed(prisma: PrismaClient): Promise<void> {
  // 1. Seed Roles
  const contributorRole = await prisma.role.upsert({
    where: { name: RoleName.CONTRIBUTOR },
    update: {},
    create: {
      name: RoleName.CONTRIBUTOR,
      description: 'Registered community contributor who can submit and manage own listings.',
    },
  });

  const adminRole = await prisma.role.upsert({
    where: { name: RoleName.ADMIN },
    update: {},
    create: {
      name: RoleName.ADMIN,
      description: 'Platform administrator with moderation and system management privileges.',
    },
  });

  // 2. Seed Categories
  for (const cat of SEED_CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        displayOrder: cat.displayOrder,
      },
      create: cat,
    });
  }

  // 3. Seed Indian States, Union Territories, initial Districts and Cities
  for (const stateEntry of SEED_STATES) {
    const state = await prisma.state.upsert({
      where: { code: stateEntry.code },
      update: {
        name: stateEntry.name,
        slug: stateEntry.slug,
        isUT: Boolean(stateEntry.isUT),
      },
      create: {
        code: stateEntry.code,
        name: stateEntry.name,
        slug: stateEntry.slug,
        isUT: Boolean(stateEntry.isUT),
      },
    });

    for (const districtEntry of stateEntry.districts) {
      const district = await prisma.district.upsert({
        where: { slug: districtEntry.slug },
        update: {
          name: districtEntry.name,
          stateId: state.id,
        },
        create: {
          stateId: state.id,
          name: districtEntry.name,
          slug: districtEntry.slug,
        },
      });

      for (const cityEntry of districtEntry.cities) {
        await prisma.city.upsert({
          where: { slug: cityEntry.slug },
          update: {
            name: cityEntry.name,
            stateId: state.id,
            districtId: district.id,
            latitude: cityEntry.latitude,
            longitude: cityEntry.longitude,
            isPopular: Boolean(cityEntry.isPopular),
          },
          create: {
            stateId: state.id,
            districtId: district.id,
            name: cityEntry.name,
            slug: cityEntry.slug,
            latitude: cityEntry.latitude,
            longitude: cityEntry.longitude,
            isPopular: Boolean(cityEntry.isPopular),
          },
        });
      }
    }
  }

  // 4. Optional initial Admin account (strictly env-driven, never hardcoded)
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD?.trim();
  const adminName = process.env.SEED_ADMIN_NAME?.trim() || 'Site Administrator';

  if (adminEmail && adminPassword) {
    if (adminPassword.length < 8) {
      throw new Error('SEED_ADMIN_PASSWORD must be at least 8 characters long.');
    }
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.user.upsert({
      where: { email: adminEmail },
      update: {
        roleId: adminRole.id,
        isActive: true,
        deletedAt: null,
      },
      create: {
        email: adminEmail,
        name: adminName,
        passwordHash,
        roleId: adminRole.id,
        emailVerified: true,
        isActive: true,
      },
    });
    console.log(`Seeded admin account for ${adminEmail}`);
  }

  // Note: Zero fake food distribution listings are created in production seed data.
  void contributorRole;
  console.log(
    `Seed complete: 2 roles, ${SEED_CATEGORIES.length} categories, ${SEED_STATES.length} states/UTs.`,
  );
}
