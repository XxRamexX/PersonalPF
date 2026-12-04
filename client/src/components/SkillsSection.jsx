import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { skillService } from '../services/apiService';
import { API_URL } from '../services/apiClient';
import * as FaIcons from 'react-icons/fa';
import * as SiIcons from 'react-icons/si';
import * as GiIcons from 'react-icons/gi';

const SkillsSection = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSkills();

    const handleFocus = () => {
      fetchSkills();
    };

    window.addEventListener('focus', handleFocus);

    // Setup SSE for real-time updates
    let es;
    try {
      const streamUrl = `${API_URL.replace(/\/+$/, '')}/skills/stream`;
      es = new EventSource(streamUrl);
      es.onmessage = (e) => {
        try {
          const payload = JSON.parse(e.data);
          if (payload && payload.type === 'skills') {
            fetchSkills();
          }
        } catch (err) {
          console.error('SSE parse error', err);
        }
      };
      es.onerror = (err) => {
        // Try reconnecting later (EventSource auto-reconnects normally)
        console.warn('SSE error', err);
      };
    } catch (e) {
      console.warn('SSE not supported or failed to connect', e);
    }

    return () => {
      window.removeEventListener('focus', handleFocus);
      if (es) es.close();
    };
  }, []);

  const fetchSkills = async () => {
    try {
      const data = await skillService.getAllSkills();
      setSkills(data);
    } catch (error) {
      console.error('Error fetching skills:', error);
    } finally {
      setLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  return (
    <motion.section
      id="skills"
      className="py-20 bg-dark-900"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-100px' }}
      variants={containerVariants}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Title */}
        <motion.div className="text-center mb-16" variants={itemVariants}>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="neon-text">Habilidades</span>
            <span className="text-white"> & Tecnologías</span>
          </h2>
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-pink-600 mx-auto mt-4" />
        </motion.div>

        {/* Skills Grid */}
        <motion.div
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
          variants={containerVariants}
        >
          {skills.map((skill, index) => (
            <motion.div
              key={skill.id}
              className="glow-box p-6 text-center hover:scale-105 transition-transform cursor-pointer group"
              variants={itemVariants}
              whileHover={{ y: -5 }}
            >
              {(() => {
                const isCyberWeb = /cybersecurity\s*web/i.test(skill.name || '');
                const isPenTest = /penetration\s*testing/i.test(skill.name || '');
                const isLinux = /^linux$/i.test(skill.name || '');
                const isSecurity = (skill.category === 'security') || (/cyber/i).test(skill.name || '');
                const isShowText = isCyberWeb || isPenTest || isLinux;
                const isExternalIcon = typeof skill.icon === 'string' && skill.icon.startsWith('http');

                // Always render external icon URLs if the skill stores one.
                if (isExternalIcon) {
                  return (
                    <motion.div
                      className="mb-3 flex justify-center"
                      whileHover={{ scale: 1.05, rotate: 0 }}
                    >
                      <div className="w-20 h-20 flex items-center justify-center bg-dark-800 rounded-lg border border-cyan-800 shadow-lg">
                        <div className="w-12 h-12 bg-dark-900 rounded-md border border-cyan-700 flex items-center justify-center overflow-hidden">
                          <img
                            src={skill.icon}
                            alt={skill.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                      </div>
                    </motion.div>
                  );
                }

                // If it's a security skill but NOT an exception (CyberSecurity Web, Penetration Testing, Linux),
                // render only the shield icon and hide the name/category.
                if (isSecurity && !isShowText) {
                  const Shield = GiIcons['GiShieldBash'];
                  return (
                    <motion.div className="mb-3 flex justify-center" whileHover={{ scale: 1.02 }}>
                      <div className="w-20 h-20 flex items-center justify-center bg-dark-800 rounded-lg border border-cyan-800 shadow-lg">
                        <div className="w-12 h-12 bg-dark-900 rounded-md border border-cyan-700 flex items-center justify-center overflow-hidden">
                          {Shield ? <Shield className="text-cyan-400" size={28} /> : <div className="w-full h-full bg-dark-900" />}
                        </div>
                      </div>
                    </motion.div>
                  );
                }

                // If it's the CyberSecurity Web entry, always render the shield (even when icon is null)
                if (isCyberWeb) {
                  const Shield = GiIcons['GiShieldBash'];
                  return (
                    <motion.div className="mb-3 flex justify-center" whileHover={{ scale: 1.02 }}>
                      <div className="w-20 h-20 flex items-center justify-center bg-dark-800 rounded-lg border border-cyan-800 shadow-lg">
                        <div className="w-12 h-12 bg-dark-900 rounded-md border border-cyan-700 flex items-center justify-center overflow-hidden">
                          {Shield ? <Shield className="text-cyan-400" size={28} /> : <div className="w-full h-full bg-dark-900" />}
                        </div>
                      </div>
                    </motion.div>
                  );
                }

                // Default behavior for non-security skills or exceptions
                return skill.icon ? (
                  <motion.div
                    className="mb-3 flex justify-center"
                    whileHover={{ scale: 1.05, rotate: 0 }}
                  >
                    <div className="w-20 h-20 flex items-center justify-center bg-dark-800 rounded-lg border border-cyan-800 shadow-lg">
                      <div className="w-12 h-12 bg-dark-900 rounded-md border border-cyan-700 flex items-center justify-center overflow-hidden">
                        {(() => {
                          const IconComponent = FaIcons[skill.icon] || SiIcons[skill.icon] || GiIcons[skill.icon];
                          return IconComponent ? (
                            <IconComponent className="text-cyan-400" size={28} />
                          ) : (
                            <div className="w-full h-full bg-dark-900" />
                          );
                        })()}
                      </div>
                    </div>
                  </motion.div>
                ) : null;
              })()}
              {( !(skill.category === 'security' || (/cyber/i).test(skill.name || '')) || /cybersecurity\s*web/i.test(skill.name || '') || /penetration\s*testing/i.test(skill.name || '') || /^linux$/i.test(skill.name || '') ) && (
                <>
                  <h3 className="font-bold text-cyan-400 group-hover:text-pink-500 transition-colors">
                    {skill.name}
                  </h3>
                  {skill.category && (
                    <p className="text-xs text-gray-500 mt-2 capitalize">{skill.category}</p>
                  )}
                </>
              )}
            </motion.div>
          ))}
        </motion.div>

        {!loading && skills.length === 0 && (
          <motion.p className="text-center text-gray-400 text-lg" variants={itemVariants}>
            Ninguna habilidad agregada aún.
          </motion.p>
        )}
      </div>
    </motion.section>
  );
};

export default SkillsSection;
