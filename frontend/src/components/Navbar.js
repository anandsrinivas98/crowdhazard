import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Waves, MapPin, BarChart3, Home, Info, LogOut, LogIn, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { user, logout } = useApp();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Report Hazard', path: '/report', icon: MapPin },
    { name: 'Social Insights', path: '/insights', icon: BarChart3 },
    { name: 'Dashboard', path: '/dashboard', icon: BarChart3 },
    { name: 'About', path: '/about', icon: Info },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-md shadow-lg'
          : 'bg-white/70 backdrop-blur-md shadow-md'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center space-x-2"
          >
            <Link to="/" className="flex items-center space-x-2">
              <motion.div
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="bg-gradient-to-r from-ocean-500 to-wave-500 p-2 rounded-lg"
              >
                <Waves className="h-6 w-6 text-white" />
              </motion.div>
              <span className="text-xl font-bold bg-gradient-to-r from-ocean-600 to-wave-600 bg-clip-text text-transparent">
                OceanGuard
              </span>
            </Link>
          </motion.div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.path}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link
                    to={item.path}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-300 ${
                      isActive(item.path)
                        ? 'bg-gradient-to-r from-ocean-500 to-wave-500 text-white shadow-lg'
                        : scrolled
                        ? 'text-gray-700 hover:bg-gray-100'
                        : 'text-ocean-700 hover:bg-ocean-50/70'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="font-medium">{item.name}</span>
                  </Link>
                </motion.div>
              );
            })}
            {!user ? (
              <div className="flex items-center space-x-1 ml-3">
                <Link to="/login" className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-300 ${scrolled ? 'text-gray-700 hover:bg-gray-100' : 'text-ocean-700 hover:bg-ocean-50/70'}`}>
                  <LogIn className="h-4 w-4" /><span>Login</span>
                </Link>
                <Link to="/signup" className="btn-ocean py-2 px-4 flex items-center space-x-2">
                  <UserPlus className="h-4 w-4" /><span>Sign up</span>
                </Link>
              </div>
            ) : (
              <button onClick={logout} className="ml-3 flex items-center space-x-2 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition">
                <LogOut className="h-4 w-4" /><span>Logout</span>
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsOpen(!isOpen)}
              className={`p-2 rounded-lg transition-colors ${
                scrolled ? 'text-gray-700 hover:bg-gray-100' : 'text-ocean-700 hover:bg-ocean-50/70'
              }`}
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden bg-white/95 backdrop-blur-md shadow-lg"
          >
            <div className="px-4 py-2 space-y-1">
              {navItems.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.path}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Link
                      to={item.path}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                        isActive(item.path)
                          ? 'bg-gradient-to-r from-ocean-500 to-wave-500 text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="font-medium">{item.name}</span>
                    </Link>
                  </motion.div>
                );
              })}
              {!user ? (
                <div className="flex items-center space-x-2 pt-2 pb-3">
                  <Link to="/login" onClick={() => setIsOpen(false)} className="flex-1 text-center px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100">Login</Link>
                  <Link to="/signup" onClick={() => setIsOpen(false)} className="flex-1 btn-ocean text-center py-2">Sign up</Link>
                </div>
              ) : (
                <button onClick={() => { setIsOpen(false); logout(); }} className="w-full text-left px-4 py-3 rounded-lg text-gray-700 hover:bg-gray-100">Logout</button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;
