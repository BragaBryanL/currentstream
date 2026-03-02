import { Film, Github, Twitter, Instagram } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const Footer = () => {
  const { theme } = useTheme();
  
  const bgColor = theme === 'dark' ? '#050505' : '#f5f5f5';
  const borderColor = theme === 'dark' ? '#333333' : '#e0e0e0';
  const textColor = theme === 'dark' ? '#ffffff' : '#1a1a1a';
  const mutedColor = theme === 'dark' ? '#9ca3af' : '#6b7280';

  return (
    <footer style={{ backgroundColor: bgColor, borderTop: `1px solid ${borderColor}`, padding: '48px 0' }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '32px' }}>
          <div style={{ gridColumn: 'span 2' }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', textDecoration: 'none' }}>
              <Film style={{ width: '32px', height: '32px', color: '#dc2626' }} />
              <span style={{ fontSize: '20px', fontWeight: 700, color: textColor }}>CurrentStream</span>
            </Link>
            <p style={{ color: mutedColor, fontSize: '14px', maxWidth: '400px' }}>
              CurrentStream is your ultimate destination for streaming movies and TV shows. 
              Enjoy the latest releases with high-quality streaming experience.
            </p>
          </div>

          <div>
            <h3 style={{ color: textColor, fontWeight: 600, marginBottom: '16px' }}>Quick Links</h3>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <li>
                <Link to="/genre/28" style={{ color: mutedColor, fontSize: '14px', textDecoration: 'none' }}>Action Movies</Link>
              </li>
              <li>
                <Link to="/genre/16" style={{ color: mutedColor, fontSize: '14px', textDecoration: 'none' }}>Anime Movies</Link>
              </li>
              <li>
                <Link to="/genre/35" style={{ color: mutedColor, fontSize: '14px', textDecoration: 'none' }}>Comedy Movies</Link>
              </li>
              <li>
                <Link to="/genre/27" style={{ color: mutedColor, fontSize: '14px', textDecoration: 'none' }}>Horror Movies</Link>
              </li>
              <li>
                <Link to="/genre/878" style={{ color: mutedColor, fontSize: '14px', textDecoration: 'none' }}>Sci-Fi Movies</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 style={{ color: textColor, fontWeight: 600, marginBottom: '16px' }}>Follow Us</h3>
            <div style={{ display: 'flex', gap: '16px' }}>
              <a href="#" style={{ color: mutedColor }} aria-label="Twitter">
                <Twitter style={{ width: '20px', height: '20px' }} />
              </a>
              <a href="#" style={{ color: mutedColor }} aria-label="Instagram">
                <Instagram style={{ width: '20px', height: '20px' }} />
              </a>
              <a href="#" style={{ color: mutedColor }} aria-label="GitHub">
                <Github style={{ width: '20px', height: '20px' }} />
              </a>
            </div>
          </div>
        </div>

        <div style={{ borderTop: `1px solid ${borderColor}`, marginTop: '32px', paddingTop: '32px', textAlign: 'center' }}>
          <p style={{ color: mutedColor, fontSize: '14px' }}>
            © {new Date().getFullYear()} CurrentStream. All rights reserved. This is a demo website.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
