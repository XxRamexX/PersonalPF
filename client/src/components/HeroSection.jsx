import React from 'react';
import { motion } from 'framer-motion';
import { FiArrowDown } from 'react-icons/fi';
import { getAssetUrl } from '../services/apiClient';

const HeroSection = ({ profile }) => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: 'easeOut' },
    },
  };

  return (
    <motion.section
      className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-dark-900 via-dark-950 to-dark-900 pt-20"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-10 left-10 w-72 h-72 bg-cyan-500 rounded-full filter blur-3xl opacity-10"
          animate={{ scale: [1, 1.2, 1], y: [0, 50, 0] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-10 right-10 w-72 h-72 bg-pink-600 rounded-full filter blur-3xl opacity-10"
          animate={{ scale: [1.2, 1, 1.2], y: [50, 0, 50] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Profile Picture */}
        {profile?.profilePicture && (
          <motion.div
            className="mb-8 flex justify-center"
            variants={itemVariants}
          >
            <motion.img
              src={getAssetUrl(profile.profilePicture)}
              alt={profile.fullName}
              className="w-48 h-48 rounded-full border-4 border-cyan-500 object-cover shadow-2xl shadow-cyan-500/50"
              whileHover={{ scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 300 }}
            />
          </motion.div>
        )}

        {/* Greeting */}
        <motion.h2
          className="text-xl md:text-2xl text-cyan-400 mb-4 font-semibold"
          variants={itemVariants}
        >
          Bienvenido a mi Portafolio
        </motion.h2>

        {/* Name */}
        <motion.h1
          className="text-5xl md:text-7xl font-bold mb-6"
          variants={itemVariants}
        >
          <span className="neon-text">{profile?.fullName || 'Desarrollador'}</span>
        </motion.h1>

        {/* Title */}
        <motion.p
          className="text-2xl md:text-3xl text-gradient-text font-bold mb-4"
          variants={itemVariants}
        >
          {profile?.profession || 'Full Stack Developer'}
        </motion.p>

        {/* Description */}
        <motion.p
          className="text-lg md:text-xl text-gray-300 mb-8 max-w-2xl mx-auto leading-relaxed"
          variants={itemVariants}
        >
          {profile?.description ||
            'Desarrollador apasionado por crear experiencias web modernas y escalables.'}
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          className="flex flex-col sm:flex-row gap-4 justify-center mb-12"
          variants={itemVariants}
        >
          <motion.a
            href="#projects"
            className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg font-bold hover:shadow-lg hover:shadow-cyan-500/50 transition-all"
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
          >
            Ver Proyectos
          </motion.a>
          {profile?.cvFile && (
            <motion.a
              href={getAssetUrl(profile.cvFile)}
              download
              className="px-8 py-3 border-2 border-cyan-500 rounded-lg font-bold text-cyan-400 hover:bg-cyan-500 hover:text-dark-900 transition-all"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
            >
              Descargar CV
            </motion.a>
          )}
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          className="absolute -bottom-4 left-[48%] transform -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <FiArrowDown className="text-cyan-400 text-2xl" />
        </motion.div>
      </div>
    </motion.section>
  );
};

export default HeroSection;
