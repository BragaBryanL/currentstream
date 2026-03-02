import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import { useTheme } from '../context/ThemeContext';

const Layout = () => {
  const { theme } = useTheme();
  const bgColor = theme === 'dark' ? '#0a0a0a' : '#ffffff';
  
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: bgColor }}>
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
