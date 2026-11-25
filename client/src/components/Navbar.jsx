import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMenu, FiX, FiLogOut } from 'react-icons/fi';
import { AuthContext } from '../context/AuthContext';

const Navbar = ({ isDarkMode = true }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const { isAuthenticated, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsOpen(false);
  };

  const navItems = [
    { name: 'Inicio', path: '/' },
    { name: 'Sobre mí', path: '#about' },
    { name: 'Habilidades', path: '#skills' },
    { name: 'Proyectos', path: '#projects' },
    { name: 'Certificados', path: '#certificates' },
    { name: 'Testimonios', path: '#testimonials' },
  ];

  return (
    <motion.nav
      className="fixed w-full top-0 z-50 bg-dark-900 bg-opacity-95 backdrop-blur-md border-b border-cyan-900 border-opacity-30"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-16">
          {/* Logo - Left side */}
          <motion.div
            className="text-2xl font-bold neon-text flex-shrink-0"
            whileHover={{ scale: 1.05 }}
          >
            <Link to="/">Porta</Link>
            <span className="neon-text-pink">folio</span>
          </motion.div>

          {/* Desktop Menu - Centered */}
          <div className="hidden md:flex items-center space-x-8 flex-1 justify-center">
            {navItems.map((item) => (
              <motion.a
                key={item.name}
                href={item.path}
                className="text-gray-300 hover:text-cyan-400 transition-colors"
                whileHover={{ y: -2 }}
              >
                {item.name}
              </motion.a>
            ))}
            {isAuthenticated && (
              <motion.button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-4 py-2 bg-neon-pink rounded-lg hover:bg-red-600 transition-colors"
                whileHover={{ scale: 1.05 }}
              >
                <FiLogOut size={20} />
                <span>Salir</span>
              </motion.button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden ml-auto">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-cyan-400 hover:text-white transition-colors"
            >
              {isOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <motion.div
            className="md:hidden bg-dark-800 border-t border-cyan-900 border-opacity-30"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="px-2 pt-2 pb-3 space-y-1">
              {navItems.map((item) => (
                <a
                  key={item.name}
                  href={item.path}
                  className="block px-3 py-2 text-gray-300 hover:text-cyan-400 transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  {item.name}
                </a>
              ))}
              {isAuthenticated && (
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 text-neon-pink hover:bg-dark-700 transition-colors"
                >
                  Salir
                </button>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </motion.nav>
  );
};

export default Navbar;
