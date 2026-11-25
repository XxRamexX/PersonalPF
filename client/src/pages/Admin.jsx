import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMenu, FiX, FiLogOut, FiHome, FiUser, FiTool, FiFileText, FiBox, FiMessageSquare } from 'react-icons/fi';
import { AuthContext } from '../context/AuthContext';
import AdminProfile from '../components/admin/AdminProfile';
import AdminSkills from '../components/admin/AdminSkills';
import AdminCertificates from '../components/admin/AdminCertificates';
import AdminProjects from '../components/admin/AdminProjects';
import AdminTestimonials from '../components/admin/AdminTestimonials';

const Admin = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const tabs = [
    { id: 'profile', label: 'Perfil', icon: FiUser, component: AdminProfile },
    { id: 'skills', label: 'Habilidades', icon: FiTool, component: AdminSkills },
    { id: 'certificates', label: 'Certificados', icon: FiFileText, component: AdminCertificates },
    { id: 'projects', label: 'Proyectos', icon: FiBox, component: AdminProjects },
    { id: 'testimonials', label: 'Testimonios', icon: FiMessageSquare, component: AdminTestimonials },
  ];

  const ActiveComponent = tabs.find(tab => tab.id === activeTab)?.component || AdminProfile;

  return (
    <div className="flex min-h-screen bg-dark-950">
      {/* Sidebar */}
      <motion.aside
        className={`bg-dark-900 border-r border-cyan-900 border-opacity-30 transition-all ${
          sidebarOpen ? 'w-64' : 'w-20'
        }`}
        animate={{ width: sidebarOpen ? 256 : 80 }}
      >
        <div className="p-6 flex items-center justify-between">
          {sidebarOpen && <h2 className="text-2xl font-bold neon-text">Admin</h2>}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-cyan-400 hover:text-pink-500 transition-colors"
          >
            {sidebarOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="mt-8 space-y-2 px-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <motion.button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg transition-all ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
                    : 'text-gray-400 hover:text-cyan-400'
                }`}
                whileHover={{ x: 5 }}
              >
                <Icon size={24} />
                {sidebarOpen && <span>{tab.label}</span>}
              </motion.button>
            );
          })}
          
          {/* Logout Button */}
          <motion.button
            onClick={handleLogout}
            className="w-full flex items-center gap-4 px-4 py-3 bg-red-900 bg-opacity-30 rounded-lg text-red-400 hover:bg-red-900 hover:bg-opacity-50 transition-all mt-4 border-t border-red-900 border-opacity-50 pt-4"
            whileHover={{ x: 5 }}
          >
            <FiLogOut size={24} />
            {sidebarOpen && <span>Salir</span>}
          </motion.button>
        </nav>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {/* Header */}
        <div className="bg-dark-900 border-b border-cyan-900 border-opacity-30 sticky top-0 z-40">
          <div className="px-8 py-4 flex items-center justify-between">
            <motion.h1
              className="text-2xl font-bold"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              key={activeTab}
            >
              <span className="neon-text">
                {tabs.find(tab => tab.id === activeTab)?.label}
              </span>
            </motion.h1>
            <motion.button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 px-4 py-2 bg-cyan-600 rounded-lg hover:bg-cyan-700 transition-colors"
              whileHover={{ scale: 1.05 }}
            >
              <FiHome size={20} />
              Ver Portafolio
            </motion.button>
          </div>
        </div>

        {/* Content */}
        <motion.div
          className="p-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          key={activeTab}
        >
          <ActiveComponent />
        </motion.div>
      </main>
    </div>
  );
};

export default Admin;
