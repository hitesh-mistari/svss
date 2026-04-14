export const PROFILES = [
  { 
    id: '0', 
    name: 'Sayali', 
    age: 22, 
    job: 'Architecture Student', 
    location: 'Mumbai, India • 2km away',
    bio: 'Architectural student with a love for brutalist design and late-night espresso. Usually found in a gallery or sketching at a park. Looking for someone who enjoys meaningful silence as much as deep conversation.',
    interests: ['Arts', 'Coffee', 'Design', 'Silence'],
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=600&auto=format&fit=crop',
    isOnline: true,
    score: 98,
    gender: 'Women'
  },
  { 
    id: '1', 
    name: 'Radha', 
    age: 18, 
    job: 'Creative Designer', 
    location: 'Mumbai, India • 2km away',
    bio: 'Passionate about painting, photography and everything creative! Always up for a coffee run and exploring art museums.',
    interests: ['Arts', 'Coffee', 'Travel', 'Photography'],
    image: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=600&auto=format&fit=crop',
    isOnline: true,
    score: 95,
    gender: 'Women'
  },
  { 
    id: '2', 
    name: 'Varsha', 
    age: 20, 
    job: 'Architecture Student', 
    location: 'Pune, India • 5km away',
    bio: 'Architecture student with a love for brutalist design and late-night espresso. Usually found in a gallery or sketching at a park.',
    interests: ['Architecture', 'Espresso', 'Sketching', 'Galleries'],
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=600&auto=format&fit=crop',
    isOnline: false,
    score: 88,
    gender: 'Women'
  },
  { 
    id: '3', 
    name: 'Ananya', 
    age: 22, 
    job: 'Digital Artist', 
    location: 'Bengaluru, India • 10km away',
    bio: 'Creating digital worlds by day, exploring the real one by night. Let\'s watch anime together or go on a long drive.',
    interests: ['Digital Art', 'Anime', 'Road Trips', 'Music'],
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=600&auto=format&fit=crop',
    isOnline: true,
    score: 92,
    gender: 'Women'
  },
  { 
    id: '4', 
    name: 'Meera', 
    age: 19, 
    job: 'Writer', 
    location: 'Delhi, India • 1km away',
    bio: 'I write stories that probably won\'t get published. Big fan of indie rock and thrift shopping.',
    interests: ['Writing', 'Indie Rock', 'Thrift Shopping', 'Literature'],
    image: 'https://images.unsplash.com/photo-1517365830460-955ce3ccd263?q=80&w=600&auto=format&fit=crop',
    isOnline: false,
    score: 80,
    gender: 'Women'
  },
  { 
    id: '5', 
    name: 'Isha', 
    age: 21, 
    job: 'Photographer', 
    location: 'Goa, India • 12km away',
    bio: 'Chasing the golden hour. I love capturing moments and sharing them with the world.',
    interests: ['Photography', 'Sunset', 'Beaches', 'Hiking'],
    image: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?q=80&w=600&auto=format&fit=crop',
    isOnline: true,
    score: 85,
    gender: 'Women'
  },
  { 
    id: '6', 
    name: 'Diya', 
    age: 23, 
    job: 'Fashion Designer', 
    location: 'Mumbai, India • 3km away',
    bio: 'Always looking for the next big trend. Let\'s go shopping or attend a fashion show.',
    interests: ['Fashion', 'Design', 'Shopping', 'Events'],
    image: 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?q=80&w=600&auto=format&fit=crop',
    isOnline: false,
    score: 75,
    gender: 'Women'
  },
];

export const CHATS = [
  {
    id: 'chat_0',
    userId: '0', 
    messages: [
      { id: 'm1', text: 'Hey Sayali, love your style!', sender: 'me', time: '10:00 AM', isRead: true },
      { id: 'm2', text: 'Thank you! 😊', sender: '0', time: '10:05 AM', isRead: true },
      { id: 'm3', text: 'Are you into brutalist architecture as much as your bio says?', sender: 'me', time: '10:07 AM', isRead: true },
      { id: 'm4', text: 'Definitely. It just has so much raw character.', sender: '0', time: '10:15 AM', isRead: false },
    ],
    lastMessage: 'Definitely. It just has so much raw character.',
    lastTime: '10:15 AM',
    unreadCount: 1,
  },
  {
    id: 'chat_1',
    userId: '1', 
    messages: [
      { id: 'm1', text: 'Hi Radha!', sender: 'me', time: 'Yesterday', isRead: true },
      { id: 'm2', text: 'Hey there! How is your day going?', sender: '1', time: 'Yesterday', isRead: true },
      { id: 'm3', text: 'It\'s going well! I love you art portfolio.', sender: 'me', time: 'Yesterday', isRead: true },
    ],
    lastMessage: 'It\'s going well! I love you art portfolio.',
    lastTime: 'Yesterday',
    unreadCount: 0,
  },
  {
    id: 'chat_3',
    userId: '3', 
    messages: [
      { id: 'm1', text: 'Hey Ananya, what anime are you watching right now?', sender: 'me', time: 'Tuesday', isRead: true },
      { id: 'm2', text: 'Rewatching Attack on Titan for the 3rd time haha.', sender: '3', time: 'Tuesday', isRead: true },
    ],
    lastMessage: 'Rewatching Attack on Titan for the 3rd time haha.',
    lastTime: 'Tuesday',
    unreadCount: 0,
  }
];

export const CURRENT_USER = {
  id: 'me',
  name: 'John Doe',
  age: 24,
  job: 'Software Engineer',
  location: 'Mumbai, India',
  bio: 'Just looking for someone real. I build software by day and play acoustic guitar by night.',
  interests: ['Coffee', 'Music', 'Coding', 'Travel'],
  image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=600&auto=format&fit=crop',
  posts: [
    'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?q=80&w=600&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1492562080023-ab3b95bf522c?q=80&w=600&auto=format&fit=crop'
  ],
  gender: 'Men',
  birthday: '1999-05-12',
  lookingFor: 'Women',
  education: 'B.Tech',
  whyHere: 'Ready For Relationship',
  height: '5\'10"',
  drink: 'Occasionally',
  speak: 'English, Hindi',
  starSign: 'Taurus',
  religion: 'Hindu'
};

export const BLOCKED_USERS: string[] = [];
