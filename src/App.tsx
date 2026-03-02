import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import MovieDetail from './pages/MovieDetail'
import TVDetail from './pages/TVDetail'
import Search from './pages/Search'
import Genre from './pages/Genre'
import TVGenre from './pages/TVGenre'
import Watchlist from './pages/Watchlist'
import Player from './pages/Player'
import { ThemeProvider, useTheme } from './context/ThemeContext'
import { WatchlistProvider } from './context/WatchlistContext'

function AppContent() {
  const { theme } = useTheme();
  const bgColor = theme === 'dark' ? '#0a0a0a' : '#ffffff';
  
  return (
    <div style={{ backgroundColor: bgColor, minHeight: '100vh' }}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="movie/:id" element={<MovieDetail />} />
          <Route path="tv/:id" element={<TVDetail />} />
          <Route path="search" element={<Search />} />
          <Route path="genre/:genreId" element={<Genre />} />
          <Route path="tv-genre/:genreId" element={<TVGenre />} />
          <Route path="watchlist" element={<Watchlist />} />
        </Route>
        <Route path="/player/:id" element={<Player />} />
      </Routes>
    </div>
  )
}

function App() {
  return (
    <ThemeProvider>
      <WatchlistProvider>
        <AppContent />
      </WatchlistProvider>
    </ThemeProvider>
  )
}

export default App
