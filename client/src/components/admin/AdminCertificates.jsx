import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { certificateService } from '../../services/apiService';
import { FiPlus, FiX, FiEdit2, FiTrash2, FiDownload } from 'react-icons/fi';

const AdminCertificates = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    issuer: '',
    issueDate: '',
    expirationDate: '',
    credentialId: '',
    credentialUrl: '',
    description: '',
    file: null,
  });

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    try {
      const data = await certificateService.getAllCertificates();
      setCertificates(data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await certificateService.updateCertificate(editingId, formData);
      } else {
        await certificateService.createCertificate(formData);
      }
      fetchCertificates();
      resetForm();
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('¿Estás seguro?')) {
      try {
        await certificateService.deleteCertificate(id);
        fetchCertificates();
      } catch (error) {
        console.error('Error:', error);
      }
    }
  };

  const handleEdit = (cert) => {
    setFormData({
      title: cert.title,
      issuer: cert.issuer,
      issueDate: cert.issueDate?.split('T')[0] || '',
      expirationDate: cert.expirationDate?.split('T')[0] || '',
      credentialId: cert.credentialId || '',
      credentialUrl: cert.credentialUrl || '',
      description: cert.description || '',
      file: null,
    });
    setEditingId(cert.id);
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      issuer: '',
      issueDate: '',
      expirationDate: '',
      credentialId: '',
      credentialUrl: '',
      description: '',
      file: null,
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, file }));
    }
  };

  return (
    <div className="space-y-8">
      {/* Add Button */}
      <motion.button
        onClick={() => setShowForm(true)}
        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg font-bold hover:shadow-lg hover:shadow-cyan-500/50 transition-all"
        whileHover={{ scale: 1.05 }}
      >
        <FiPlus size={20} />
        Agregar Certificado
      </motion.button>

      {/* Form */}
      {showForm && (
        <motion.form onSubmit={handleSubmit} className="glow-box p-8 space-y-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-cyan-400">
              {editingId ? 'Editar Certificado' : 'Nuevo Certificado'}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <FiX size={24} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-cyan-400 mb-2">
                Título
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-cyan-400 mb-2">
                Emisor
              </label>
              <input
                type="text"
                name="issuer"
                value={formData.issuer}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-cyan-400 mb-2">
                Fecha de Emisión
              </label>
              <input
                type="date"
                name="issueDate"
                value={formData.issueDate}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-cyan-400 mb-2">
                Fecha de Vencimiento
              </label>
              <input
                type="date"
                name="expirationDate"
                value={formData.expirationDate}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-cyan-400 mb-2">
                ID Credencial
              </label>
              <input
                type="text"
                name="credentialId"
                value={formData.credentialId}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-cyan-400 mb-2">
                URL Credencial
              </label>
              <input
                type="url"
                name="credentialUrl"
                value={formData.credentialUrl}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-cyan-400 mb-2">
                Descripción
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows="4"
                className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-cyan-400 mb-2">
                Archivo PDF
              </label>
              <input
                type="file"
                name="file"
                onChange={handleFileChange}
                accept=".pdf"
                className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg font-bold hover:shadow-lg transition-all"
          >
            {editingId ? 'Actualizar' : 'Crear'}
          </button>
        </motion.form>
      )}

      {/* Certificates List */}
      <div className="space-y-4">
        {certificates.map(cert => (
          <motion.div
            key={cert.id}
            className="glow-box p-6 group"
            whileHover={{ y: -5 }}
          >
            <div className="flex items-start justify-between">
              <div className="flex-grow">
                <h4 className="font-bold text-cyan-400 text-lg mb-1">{cert.title}</h4>
                <p className="text-gray-400 text-sm mb-2">{cert.issuer}</p>
                {cert.description && (
                  <p className="text-gray-300 text-sm mb-2">{cert.description}</p>
                )}
                <div className="flex gap-4 text-xs text-gray-500">
                  {cert.issueDate && (
                    <span>Emisión: {new Date(cert.issueDate).toLocaleDateString()}</span>
                  )}
                  {cert.expirationDate && (
                    <span>Vencimiento: {new Date(cert.expirationDate).toLocaleDateString()}</span>
                  )}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(cert)}
                  className="p-2 text-cyan-400 hover:text-pink-500 transition-colors"
                >
                  <FiEdit2 size={18} />
                </button>
                <button
                  onClick={() => handleDelete(cert.id)}
                  className="p-2 text-red-400 hover:text-red-300 transition-colors"
                >
                  <FiTrash2 size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {!loading && certificates.length === 0 && !showForm && (
        <motion.p className="text-center text-gray-400">
          No hay certificados. ¡Crea uno!
        </motion.p>
      )}
    </div>
  );
};

export default AdminCertificates;
