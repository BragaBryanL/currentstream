import { Movie, Genre } from '../types/movie';

export const genres: Genre[] = [
  { id: 'action', name: 'Action', icon: '' },
  { id: 'comedy', name: 'Comedy', icon: '' },
  { id: 'drama', name: 'Drama', icon: '' },
  { id: 'horror', name: 'Horror', icon: '' },
  { id: 'sci-fi', name: 'Sci-Fi', icon: '' },
  { id: 'thriller', name: 'Thriller', icon: '' },
  { id: 'romance', name: 'Romance', icon: '' },
  { id: 'animation', name: 'Animation', icon: '' },
];

export const movies: Movie[] = [
  {
    id: '1',
    title: 'Cosmic Odyssey',
    year: 2024,
    rating: 8.5,
    image: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?w=400&h=600&fit=crop',
    backdrop: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?w=1920&h=1080&fit=crop',
    description: 'A team of astronauts embarks on humanity\'s most dangerous mission to explore a newly discovered planet at the edge of the galaxy.',
    genres: ['sci-fi', 'action', 'thriller'],
    duration: '2h 45m',
    director: 'James Chen',
    cast: ['Michael Torres', 'Sarah Johnson', 'David Kim', 'Emma Wilson'],
    quality: '4K'
  },
  {
    id: '2',
    title: 'The Last Stand',
    year: 2024,
    rating: 7.9,
    image: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=400&h=600&fit=crop',
    backdrop: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=1920&h=1080&fit=crop',
    description: 'In a post-apocalyptic world, a small group of survivors must defend their last sanctuary against overwhelming odds.',
    genres: ['action', 'thriller'],
    duration: '2h 15m',
    director: 'Maria Garcia',
    cast: ['Tom Hardy', 'Charlize Theron', 'Idris Elba'],
    quality: 'HD'
  },
  {
    id: '3',
    title: 'Midnight in Paris',
    year: 2024,
    rating: 8.2,
    image: 'https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?w=400&h=600&fit=crop',
    backdrop: 'https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?w=1920&h=1080&fit=crop',
    description: 'A romantic comedy about a writer who finds himself mysteriously transported to 1920s Paris every night at midnight.',
    genres: ['romance', 'comedy', 'drama'],
    duration: '1h 58m',
    director: 'Pierre Moreau',
    cast: ['Oscar Isaac', 'Rachel McAdams', 'Marion Cotillard'],
    quality: '4K'
  },
  {
    id: '4',
    title: 'Shadows of the Past',
    year: 2023,
    rating: 8.0,
    image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=400&h=600&fit=crop',
    backdrop: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1920&h=1080&fit=crop',
    description: 'A detective uncovers dark secrets from his own past while investigating a series of mysterious disappearances.',
    genres: ['thriller', 'drama'],
    duration: '2h 22m',
    director: 'Christopher Nolan',
    cast: ['Christian Bale', 'Anne Hathaway', 'Tom Hardy'],
    quality: '4K'
  },
  {
    id: '5',
    title: 'Dragon Realm',
    year: 2024,
    rating: 7.7,
    image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=400&h=600&fit=crop',
    backdrop: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=1920&h=1080&fit=crop',
    description: 'An epic fantasy adventure where a young warrior must unite ancient dragons to save her kingdom from darkness.',
    genres: ['action', 'sci-fi'],
    duration: '2h 35m',
    director: 'Zhang Wei',
    cast: ['Liu Yifei', 'Donnie Yen', 'Fan Bingbing'],
    quality: '4K'
  },
  {
    id: '6',
    title: 'Laugh Track',
    year: 2024,
    rating: 7.5,
    image: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=400&h=600&fit=crop',
    backdrop: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=1920&h=1080&fit=crop',
    description: 'A struggling comedian gets one chance at a late-night show but must overcome his fear of crowds.',
    genres: ['comedy', 'drama'],
    duration: '1h 52m',
    director: 'Judd Apatow',
    cast: ['Pete Davidson', 'Kailey Boehm', 'Ray Nicholson'],
    quality: 'HD'
  },
  {
    id: '7',
    title: 'The Haunting Hour',
    year: 2024,
    rating: 7.3,
    image: 'https://images.unsplash.com/photo-1509248961895-b886fded9647?w=400&h=600&fit=crop',
    backdrop: 'https://images.unsplash.com/photo-1509248961895-b886fded9647?w=1920&h=1080&fit=crop',
    description: 'A family moves into an old Victorian mansion, only to discover it\'s inhabited by restless spirits.',
    genres: ['horror', 'thriller'],
    duration: '1h 48m',
    director: 'Mike Flanagan',
    cast: ['Victoria Pedretti', 'Olly Alexander', 'Kate Siegel'],
    quality: '4K'
  },
  {
    id: '8',
    title: 'Ocean\'s Depth',
    year: 2023,
    rating: 8.1,
    image: 'https://images.unsplash.com/photo-1551244072-5d12893278ab?w=400&h=600&fit=crop',
    backdrop: 'https://images.unsplash.com/photo-1551244072-5d12893278ab?w=1920&h=1080&fit=crop',
    description: 'Marine biologists discover a lost underwater civilization and must escape before it\'s submerged forever.',
    genres: ['sci-fi', 'action', 'thriller'],
    duration: '2h 28m',
    director: 'James Cameron',
    cast: ['Chris Hemsworth', 'Gal Gadot', 'Idris Elba'],
    quality: '4K'
  },
  {
    id: '9',
    title: 'Love in Tokyo',
    year: 2024,
    rating: 7.8,
    image: 'https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=400&h=600&fit=crop',
    backdrop: 'https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=1920&h=1080&fit=crop',
    description: 'Two strangers meet in Tokyo and spend a magical week exploring the city together, falling in love.',
    genres: ['romance', 'drama'],
    duration: '1h 55m',
    director: 'Shunji Iwai',
    cast: ['Kento Yamazaki', 'Mone Kamishiraishi', 'Masami Nagasawa'],
    quality: 'HD'
  },
  {
    id: '10',
    title: 'Pixel Wars',
    year: 2024,
    rating: 8.4,
    image: 'https://images.unsplash.com/photo-1535016120720-40c6874c3b13?w=400&h=600&fit=crop',
    backdrop: 'https://images.unsplash.com/photo-1535016120720-40c6874c3b13?w=1920&h=1080&fit=crop',
    description: 'In a world where video games are real, a young gamer must compete in the ultimate tournament to save her brother.',
    genres: ['sci-fi', 'action'],
    duration: '2h 12m',
    director: 'Steven Spielberg',
    cast: ['Sophie Turner', 'John Boyega', 'Simu Liu'],
    quality: '4K'
  },
  {
    id: '11',
    title: 'The Secret Garden',
    year: 2024,
    rating: 7.6,
    image: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=400&h=600&fit=crop',
    backdrop: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=1920&h=1080&fit=crop',
    description: 'A magical animated tale of a young girl who discovers a hidden garden and learns about friendship and nature.',
    genres: ['animation', 'drama'],
    duration: '1h 42m',
    director: 'Hayao Miyazaki',
    cast: ['Animation', 'Japanese', 'English'],
    quality: '4K'
  },
  {
    id: '12',
    title: 'Racing Hearts',
    year: 2024,
    rating: 7.4,
    image: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=400&h=600&fit=crop',
    backdrop: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=1920&h=1080&fit=crop',
    description: 'An ex-race car driver returns to the track to compete in the most dangerous race in the world.',
    genres: ['action', 'drama'],
    duration: '2h 05m',
    director: 'Dennis Villeneuve',
    cast: ['Ryan Gosling', 'Margot Robbie', 'Idris Elba'],
    quality: '4K'
  },
  {
    id: '13',
    title: 'Mind Games',
    year: 2023,
    rating: 8.3,
    image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=400&h=600&fit=crop',
    backdrop: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=1920&h=1080&fit=crop',
    description: 'A psychologist enters the minds of serial killers to catch one who seems impossible to track.',
    genres: ['thriller', 'drama'],
    duration: '2h 18m',
    director: 'David Fincher',
    cast: ['Michael Fassbender', 'Tilda Swinton', 'Jake Gyllenhaal'],
    quality: '4K'
  },
  {
    id: '14',
    title: 'Summer Dreams',
    year: 2024,
    rating: 7.2,
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=600&fit=crop',
    backdrop: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1920&h=1080&fit=crop',
    description: 'A heartwarming comedy about a group of friends reuniting at their hometown for the summer.',
    genres: ['comedy', 'romance'],
    duration: '1h 48m',
    director: 'Nancy Meyers',
    cast: ['Emma Stone', 'Ryan Gosling', 'Bradley Cooper'],
    quality: 'HD'
  },
  {
    id: '15',
    title: 'Alien Invasion',
    year: 2024,
    rating: 7.9,
    image: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=400&h=600&fit=crop',
    backdrop: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1920&h=1080&fit=crop',
    description: 'Humanity\'s last stand against an alien invasion that threatens to destroy all life on Earth.',
    genres: ['sci-fi', 'action', 'thriller'],
    duration: '2h 32m',
    director: 'Roland Emmerich',
    cast: ['Will Smith', 'Jeff Goldblum', 'Milla Jovovich'],
    quality: '4K'
  },
  {
    id: '16',
    title: 'Dancing Through Life',
    year: 2024,
    rating: 7.7,
    image: 'https://images.unsplash.com/photo-1504609813442-a8924e83f76e?w=400&h=600&fit=crop',
    backdrop: 'https://images.unsplash.com/photo-1504609813442-a8924e83f76e?w=1920&h=1080&fit=crop',
    description: 'A talented dancer from the streets gets a chance to audition for the world\'s most prestigious ballet company.',
    genres: ['drama', 'romance'],
    duration: '2h 05m',
    director: 'Damien Chazelle',
    cast: ['Florence Pugh', 'Timothée Chalamet', 'Michaela Coel'],
    quality: '4K'
  }
];

export const getMovieById = (id: string): Movie | undefined => {
  return movies.find(movie => movie.id === id);
};

export const getMoviesByGenre = (genreId: string): Movie[] => {
  return movies.filter(movie => movie.genres.includes(genreId));
};

export const getTrendingMovies = (): Movie[] => {
  return [...movies].sort((a, b) => b.rating - a.rating).slice(0, 8);
};

export const getRecentMovies = (): Movie[] => {
  return [...movies].sort((a, b) => b.year - a.year).slice(0, 8);
};

export const searchMovies = (query: string): Movie[] => {
  const lowerQuery = query.toLowerCase();
  return movies.filter(movie => 
    movie.title.toLowerCase().includes(lowerQuery) ||
    movie.description.toLowerCase().includes(lowerQuery) ||
    movie.director.toLowerCase().includes(lowerQuery) ||
    movie.cast.some(actor => actor.toLowerCase().includes(lowerQuery))
  );
};
