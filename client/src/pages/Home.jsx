import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import HeroSection from '../components/HeroSection';
import SkillsSection from '../components/SkillsSection';
import ProjectsSection from '../components/ProjectsSection';
import TestimonialsSection from '../components/TestimonialsSection';
import { profileService, certificateService } from '../services/apiService';
import { API_URL, getAssetUrl } from '../services/apiClient';
import LoadingSpinner from '../components/LoadingSpinner';
import { motion } from 'framer-motion';
import { FiFile, FiDownload, FiTwitter } from 'react-icons/fi';

const Home = () => {
  const { logout } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  // Logout cuando se carga la página de inicio
  useEffect(() => {
    logout();
  }, []);

  const fetchCertificates = async () => {
    try {
      const certificatesData = await certificateService.getAllCertificates();
      setCertificates(certificatesData);
    } catch (error) {
      console.error('Error fetching certificates:', error);
    }
  };

  const fetchData = async () => {
    try {
      const profileData = await profileService.getProfile();
      setProfile(profileData);
      await fetchCertificates();
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    const handleContentUpdate = (event) => {
      if (event.detail === 'profile') {
        profileService.getProfile()
          .then(setProfile)
          .catch((error) => console.error('Error fetching profile:', error));
      }
    };
    const handleFocus = () => {
      profileService.getProfile()
        .then(setProfile)
        .catch((error) => console.error('Error fetching profile:', error));
      fetchCertificates();
    };

    window.addEventListener('portfolio:content-updated', handleContentUpdate);
    window.addEventListener('focus', handleFocus);

    let es;
    let updateStream;
    try {
      const base = API_URL.replace(/\/+$/, '');
      const streamUrl = `${base}/certificates/stream`;
      es = new EventSource(streamUrl);
      es.onmessage = (e) => {
        try {
          const payload = JSON.parse(e.data);
          if (payload?.type === 'certificates') {
            fetchCertificates();
          }
        } catch (err) {
          console.error('Certificates SSE parse error', err);
        }
      };
      es.onerror = (err) => {
        console.warn('Certificates SSE error', err);
      };

      updateStream = new EventSource(`${base}/updates/stream`);
      updateStream.onmessage = (event) => {
        try {
          const update = JSON.parse(event.data);
          window.dispatchEvent(new CustomEvent('portfolio:content-updated', {
            detail: update.type,
          }));
        } catch (error) {
          console.error('Content update SSE parse error', error);
        }
      };
      updateStream.onerror = (err) => {
        console.warn('Content update SSE error', err);
      };
    } catch (err) {
      console.warn('Live updates are not supported', err);
    }

    return () => {
      window.removeEventListener('portfolio:content-updated', handleContentUpdate);
      window.removeEventListener('focus', handleFocus);
      if (es) es.close();
      if (updateStream) updateStream.close();
    };
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen bg-dark-950">
      <Navbar />
      <HeroSection profile={profile} />

      {/* About Section */}
      {profile && (
        <motion.section
          id="about"
          className="py-20 bg-dark-900"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-100px' }}
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div className="glow-box p-8 md:p-12">
              <h2 className="text-4xl font-bold mb-6">
                <span className="neon-text">Sobre</span>
                <span className="text-white"> mí</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <p className="text-gray-300 text-lg leading-relaxed mb-6">
                    {profile.description}
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    {profile.age && (
                      <div className="bg-dark-800 p-4 rounded-lg">
                        <p className="text-gray-500 text-sm">Edad</p>
                        <p className="text-cyan-400 text-lg font-bold">{profile.age}</p>
                      </div>
                    )}
                    {profile.whatsapp && (
                      <div className="bg-dark-800 p-4 rounded-lg">
                        <p className="text-gray-500 text-sm">WhatsApp</p>
                        <a
                          href={`https://wa.me/${profile.whatsapp.replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-cyan-400 text-lg font-bold hover:text-pink-500"
                        >
                          Contactar
                        </a>
                      </div>
                    )}
                  </div>
                </div>
                <div className="space-y-4">
                  {profile.email && (
                    <a
                      href={`mailto:${profile.email}`}
                      className="flex items-center gap-3 p-4 bg-dark-800 rounded-lg hover:bg-dark-700 transition-colors"
                    >
                      <span className="text-cyan-400">📧</span>
                      <span className="text-gray-300">{profile.email}</span>
                    </a>
                  )}
                  {profile.github && (
                    <a
                      href={profile.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-4 bg-dark-800 rounded-lg hover:bg-dark-700 transition-colors"
                    >
                      <span className="text-cyan-400">💻</span>
                      <span className="text-gray-300">GitHub</span>
                    </a>
                  )}
                  {profile.linkedin && (
                    <a
                      href={profile.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-4 bg-dark-800 rounded-lg hover:bg-dark-700 transition-colors"
                    >
                      <span className="text-cyan-400">💼</span>
                      <span className="text-gray-300">LinkedIn</span>
                    </a>
                  )}
                  {profile.twitter && (
                    <a
                      href={profile.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-4 bg-dark-800 rounded-lg hover:bg-dark-700 transition-colors"
                    >
                      <span className="text-cyan-400"><FiTwitter size={20} /></span>
                      <span className="text-gray-300">Twitter</span>
                    </a>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </motion.section>
      )}

      <SkillsSection />
      <ProjectsSection />

      {/* Certificates Section */}
      {certificates.length > 0 && (
        <motion.section
          id="certificates"
          className="py-20 bg-dark-950"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: '-100px' }}
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold mb-4">
                <span className="neon-text">Certificados</span>
                <span className="text-white"> & Diplomas</span>
              </h2>
              <div className="w-20 h-1 bg-gradient-to-r from-cyan-500 to-pink-600 mx-auto mt-4" />
            </motion.div>

            <motion.div className="flex flex-wrap justify-center gap-8">
              {certificates.map((cert) => (
                <motion.div
                  key={cert.id}
                  className="glow-box w-full md:w-[calc(50%-1rem)] lg:w-[calc(33.333333%-1.333333rem)] p-6 hover:scale-105 transition-transform"
                  whileHover={{ y: -5 }}
                >
                  <div className="flex items-start gap-4">
                    <FiFile className="text-cyan-400 text-3xl flex-shrink-0" />
                    <div className="flex-grow">
                      <h3 className="text-lg font-bold text-cyan-400 mb-1">
                        {cert.title}
                      </h3>
                      <p className="text-gray-400 text-sm mb-2">{cert.issuer}</p>
                      {cert.description && (
                        <p className="text-gray-300 text-sm mb-4">{cert.description}</p>
                      )}
                      <a
                        href={getAssetUrl(cert.certificateFile)}
                        download
                        className="inline-flex items-center gap-2 text-cyan-400 hover:text-pink-500 text-sm font-semibold transition-colors"
                      >
                        <FiDownload size={16} />
                        Descargar
                      </a>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.section>
      )}

      <TestimonialsSection />
      <Footer profile={profile} />
    </div>
  );
};

export default Home;
