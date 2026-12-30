import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { projectService } from '../services/apiService';
import { getAssetUrl } from '../services/apiClient';
import { FiGithub, FiExternalLink } from 'react-icons/fi';
import { GiShieldBash } from 'react-icons/gi';
import { SiLinux } from 'react-icons/si';

const ProjectsSection = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const latestRequest = useRef(0);

  useEffect(() => {
    fetchProjects();

    const handleContentUpdate = (event) => {
      if (event.detail === 'projects') {
        fetchProjects();
      }
    };
    window.addEventListener('portfolio:content-updated', handleContentUpdate);
    window.addEventListener('focus', fetchProjects);

    return () => {
      window.removeEventListener('portfolio:content-updated', handleContentUpdate);
      window.removeEventListener('focus', fetchProjects);
    };
  }, []);

  const fetchProjects = async () => {
    const requestId = ++latestRequest.current;
    try {
      const data = await projectService.getAllProjects();
      if (!Array.isArray(data)) {
        throw new Error('La respuesta de proyectos no tiene un formato válido.');
      }
      if (requestId !== latestRequest.current) return;
      setProjects(data);
      setLoadError('');
    } catch (error) {
      if (requestId !== latestRequest.current) return;
      console.error('Error fetching projects:', error);
      setLoadError('No se pudieron cargar los proyectos. Comprueba tu conexión e inténtalo de nuevo.');
    } finally {
      if (requestId === latestRequest.current) setLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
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
      id="projects"
      className="py-20 bg-dark-950"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-100px' }}
      variants={containerVariants}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Title */}
        <motion.div className="text-center mb-16" variants={itemVariants}>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="neon-text">Mis</span>
            <span className="text-white"> Proyectos</span>
          </h2>
          <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-pink-600 mx-auto mt-4" />
        </motion.div>

        {/* Projects Grid */}
        <motion.div
          className="flex flex-wrap justify-center gap-8"
          variants={containerVariants}
        >
          {projects.map((project) => (
            <motion.div
              key={project.id}
              className="glow-box w-full md:w-[calc(50%-1rem)] lg:w-[calc(33.333333%-1.333333rem)] overflow-hidden group hover:scale-105 transition-transform"
              variants={itemVariants}
            >
              {/* Image */}
              {project.coverImage && (
                <div className="relative h-48 overflow-hidden">
                  <motion.img
                    src={getAssetUrl(project.coverImage)}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  {project.isPentest && (
                    <div className="absolute top-2 right-2 bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                      Pentesting
                    </div>
                  )}
                </div>
              )}

              {/* Content */}
              <div className="p-6">
                <h3 className="text-xl font-bold text-cyan-400 mb-2 group-hover:text-pink-500 transition-colors">
                  {project.title}
                </h3>

                {project.shortDescription && (
                  <p className="text-gray-300 text-sm mb-4">{project.shortDescription}</p>
                )}

                {/* Technologies */}
                {project.technologies && project.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                        {project.technologies.map((tech, idx) => {
                          const isString = typeof tech === 'string';
                          const isCyber = isString && (/cyber/i).test(tech);
                          const isLinux = isString && (/^linux$/i).test(tech);
                          const isPenTest = isString && (/penetration/i).test(tech);

                          // Show shield-only for generic cyber items (except Linux/Penetration Testing)
                          if (isCyber && !isLinux && !isPenTest) {
                            return (
                              <span
                                key={idx}
                                className="px-2 py-1 bg-dark-800 text-cyan-400 rounded text-xs font-semibold border border-cyan-900 flex items-center justify-center"
                              >
                                <div className="w-6 h-6 flex items-center justify-center">
                                  <GiShieldBash size={18} />
                                </div>
                              </span>
                            );
                          }

                          // Show Linux with its icon
                          if (isLinux) {
                            return (
                              <span
                                key={idx}
                                className="px-2 py-1 bg-dark-800 text-cyan-400 rounded text-xs font-semibold border border-cyan-900 flex items-center gap-2"
                              >
                                <div className="w-5 h-5 flex items-center justify-center">
                                  <SiLinux size={16} />
                                </div>
                                Linux
                              </span>
                            );
                          }

                          // Show Penetration Testing with text and icon
                          if (isPenTest) {
                            return (
                              <span
                                key={idx}
                                className="px-2 py-1 bg-dark-800 text-cyan-400 rounded text-xs font-semibold border border-cyan-900 flex items-center gap-2"
                              >
                                <div className="w-6 h-6 flex items-center justify-center">
                                  <GiShieldBash size={16} />
                                </div>
                                Penetration Testing
                              </span>
                            );
                          }

                          return (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-dark-800 text-cyan-400 rounded text-xs font-semibold border border-cyan-900"
                            >
                              {tech}
                            </span>
                          );
                        })}
                  </div>
                )}

                {/* Links */}
                <div className="flex gap-4 pt-4 border-t border-gray-700">
                  {project.githubUrl && (
                    <motion.a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-cyan-400 hover:text-pink-500 transition-colors"
                      whileHover={{ scale: 1.1 }}
                    >
                      <FiGithub size={20} />
                      <span className="text-sm">GitHub</span>
                    </motion.a>
                  )}
                  {(project.videoUrl || project.liveUrl) && (
                    <motion.a
                      href={project.videoUrl || project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-cyan-400 hover:text-pink-500 transition-colors"
                      whileHover={{ scale: 1.1 }}
                    >
                      <FiExternalLink size={20} />
                      <span className="text-sm">Ver</span>
                    </motion.a>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {loading && projects.length === 0 && (
          <p className="text-center text-gray-400 text-lg" role="status">
            Cargando proyectos...
          </p>
        )}

        {!loading && loadError && (
          <div className="text-center" role="alert">
            <p className="text-red-300 text-lg mb-3">{loadError}</p>
            <button
              type="button"
              onClick={fetchProjects}
              className="text-cyan-400 hover:text-pink-500 underline"
            >
              Reintentar
            </button>
          </div>
        )}

        {!loading && !loadError && projects.length === 0 && (
          <p className="text-center text-gray-400 text-lg">
            Ningún proyecto agregado aún.
          </p>
        )}
      </div>
    </motion.section>
  );
};

export default ProjectsSection;
