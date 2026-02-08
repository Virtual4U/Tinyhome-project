import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const ThemeContext = createContext();

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState({
    primary_color: '#E4E4E7',
    border_radius: 12,
    font_heading: 'Manrope'
  });

  const applyTheme = (themeData) => {
    const root = document.documentElement;
    
    const hexToRgb = (hex) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      } : null;
    };
    
    const rgb = hexToRgb(themeData.primary_color);
    if (rgb) {
      root.style.setProperty('--primary', `${rgb.r} ${rgb.g} ${rgb.b}`);
    }
    
    root.style.setProperty('--radius', `${themeData.border_radius}px`);
    
    const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
    headings.forEach(h => {
      h.style.fontFamily = `${themeData.font_heading}, sans-serif`;
    });
    
    setTheme(themeData);
  };

  const loadTheme = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      
      const response = await axios.get(`${API}/theme`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      applyTheme(response.data);
    } catch (error) {
      console.error('Failed to load theme:', error);
    }
  };

  const updateTheme = async (updates) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      
      const response = await axios.put(`${API}/theme`, updates, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      applyTheme(response.data);
    } catch (error) {
      console.error('Failed to update theme:', error);
    }
  };

  useEffect(() => {
    loadTheme();
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, updateTheme, loadTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};