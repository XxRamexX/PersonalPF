import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { skillService } from '../../services/apiService';
import { FiPlus, FiX, FiEdit2, FiTrash2 } from 'react-icons/fi';

const AdminSkills = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [formData, setFormData] = useState({ name: '', icon: '', category: 'other' });

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      const data = await skillService.getAllSkills();
      setSkills(data);
    } catch (error) {
      console.error('Error:', error);
      setErrorMessage('No se pudieron cargar las habilidades. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMessage('');
    try {
      if (editingId) {
        await skillService.updateSkill(editingId, formData);
      } else {
        await skillService.createSkill(formData);
      }
      resetForm();
      await fetchSkills();
    } catch (error) {
      console.error('Error:', error);
      setErrorMessage(
        error.response?.data?.message || 'No se pudo guardar la habilidad. Verifica los datos e inténtalo de nuevo.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('¿Estás seguro?')) {
      try {
        await skillService.deleteSkill(id);
        await fetchSkills();
      } catch (error) {
        console.error('Error:', error);
        setErrorMessage(
          error.response?.data?.message || 'No se pudo eliminar la habilidad. Inténtalo de nuevo.'
        );
      }
    }
  };

  const handleEdit = (skill) => {
    setFormData({
      name: skill.name,
      icon: skill.icon || '',
      category: skill.category || 'other',
    });
    setEditingId(skill.id);
    setErrorMessage('');
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({ name: '', icon: '', category: 'other' });
    setEditingId(null);
    setErrorMessage('');
    setShowForm(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="space-y-8">
      {/* Add Button */}
      <motion.button
        onClick={() => {
          setErrorMessage('');
          setShowForm(true);
        }}
        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg font-bold hover:shadow-lg hover:shadow-cyan-500/50 transition-all"
        whileHover={{ scale: 1.05 }}
      >
        <FiPlus size={20} />
        Agregar Habilidad
      </motion.button>

      {/* Form */}
      {showForm && (
        <motion.form onSubmit={handleSubmit} className="glow-box p-8 space-y-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-cyan-400">
              {editingId ? 'Editar Habilidad' : 'Nueva Habilidad'}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <FiX size={24} />
            </button>
          </div>

          {errorMessage && (
            <p role="alert" className="rounded-lg border border-red-800 bg-red-900/30 px-4 py-3 text-red-300">
              {errorMessage}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-cyan-400 mb-2">
                Nombre
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-cyan-400 mb-2">
                Categoría
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
              >
                <option value="frontend">Frontend</option>
                <option value="backend">Backend</option>
                <option value="database">Database</option>
                <option value="tools">Tools</option>
                <option value="security">Security</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-cyan-400 mb-2">
                URL del Ícono
              </label>
              <input
                type="url"
                name="icon"
                value={formData.icon}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg font-bold hover:shadow-lg transition-all"
          >
            {saving ? 'Guardando...' : editingId ? 'Actualizar' : 'Crear'}
          </button>
        </motion.form>
      )}

      {!showForm && errorMessage && (
        <p role="alert" className="rounded-lg border border-red-800 bg-red-900/30 px-4 py-3 text-red-300">
          {errorMessage}
        </p>
      )}

      {/* Skills List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {skills.map(skill => (
          <motion.div
            key={skill.id}
            className="glow-box p-6 flex items-center justify-between group"
            whileHover={{ y: -5 }}
          >
            <div>
              <h4 className="font-bold text-cyan-400">{skill.name}</h4>
              <p className="text-sm text-gray-500 capitalize">{skill.category}</p>
            </div>
            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => handleEdit(skill)}
                className="p-2 text-cyan-400 hover:text-pink-500 transition-colors"
              >
                <FiEdit2 size={18} />
              </button>
              <button
                onClick={() => handleDelete(skill.id)}
                className="p-2 text-red-400 hover:text-red-300 transition-colors"
              >
                <FiTrash2 size={18} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {!loading && skills.length === 0 && !showForm && (
        <motion.p className="text-center text-gray-400">
          No hay habilidades. ¡Crea una!
        </motion.p>
      )}
    </div>
  );
};

export default AdminSkills;
