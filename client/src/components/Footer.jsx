import React from 'react';
import { motion } from 'framer-motion';
import { FiGithub, FiLinkedin, FiMail } from 'react-icons/fi';
import { FaTwitter } from 'react-icons/fa';

const Footer = ({ profile }) => {
  const currentYear = new Date().getFullYear();

  return (
    <motion.footer
      className="bg-dark-900 border-t border-cyan-900 border-opacity-30 py-12 mt-20"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <h3 className="text-xl font-bold neon-text mb-2">Portf</h3>
            <p className="text-gray-400 text-sm">
              Portfolio profesional moderno con tecnologías de vanguardia.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-lg font-semibold text-cyan-400 mb-4">Enlaces</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <a href="#about" className="hover:text-cyan-400 transition-colors">
                  Sobre mí
                </a>
              </li>
              <li>
                <a href="#projects" className="hover:text-cyan-400 transition-colors">
                  Proyectos
                </a>
              </li>
              <li>
                <a href="#skills" className="hover:text-cyan-400 transition-colors">
                  Habilidades
                </a>
              </li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="text-lg font-semibold text-cyan-400 mb-4">Contactar</h4>
            <div className="flex space-x-4">
              {profile?.github && (
                <motion.a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-cyan-400 transition-colors"
                  whileHover={{ scale: 1.2, rotate: 5 }}
                  title="GitHub"
                >
                  <FiGithub size={24} />
                </motion.a>
              )}
              {profile?.linkedin && (
                <motion.a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-cyan-400 transition-colors"
                  whileHover={{ scale: 1.2, rotate: 5 }}
                  title="LinkedIn"
                >
                  <FiLinkedin size={24} />
                </motion.a>
              )}
              {profile?.email && (
                <motion.a
                  href={`mailto:${profile.email}`}
                  className="text-gray-400 hover:text-cyan-400 transition-colors"
                  whileHover={{ scale: 1.2, rotate: 5 }}
                  title="Email"
                >
                  <FiMail size={24} />
                </motion.a>
              )}
              {profile?.twitter && (
                <motion.a
                  href={profile.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-400 hover:text-cyan-400 transition-colors"
                  whileHover={{ scale: 1.2, rotate: 5 }}
                  title="Twitter"
                >
                  <FaTwitter size={24} />
                </motion.a>
              )}
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-700 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-500 text-sm">
              © {currentYear} Portfolio Profesional. Todos los derechos reservados.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0 text-sm text-gray-500">
              <a href="#" className="hover:text-cyan-400 transition-colors">
                Privacidad
              </a>
              <a href="#" className="hover:text-cyan-400 transition-colors">
                Términos
              </a>
              <a href="#" className="hover:text-cyan-400 transition-colors">
                Contacto
              </a>
            </div>
          </div>
        </div>
      </div>
    </motion.footer>
  );
};

export default Footer;
