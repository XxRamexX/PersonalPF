import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { projectService } from '../../services/apiService';
import { FiPlus, FiX, FiEdit2, FiTrash2 } from 'react-icons/fi';

const AdminProjects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    shortDescription: '',
    technologies: '',
    githubUrl: '',
    videoUrl: '',
    isPentest: false,
    image: null,
  });

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const data = await projectService.getAllProjects();
      setProjects(data);
    } catch (error) {
      console.error('Error:', error);
      setErrorMessage('No se pudieron cargar los proyectos. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrorMessage('');
    try {
      const submitData = {
        ...formData,
        technologies: formData.technologies.split(',').map(t => t.trim()).filter(t => t),
      };

      if (editingId) {
        await projectService.updateProject(editingId, submitData);
      } else {
        await projectService.createProject(submitData);
      }
      resetForm();
      await fetchProjects();
    } catch (error) {
      console.error('Error:', error);
      setErrorMessage(
        error.response?.data?.message || 'No se pudo guardar el proyecto. Verifica los datos e inténtalo de nuevo.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('¿Estás seguro?')) {
      setErrorMessage('');
      try {
        await projectService.deleteProject(id);
        await fetchProjects();
      } catch (error) {
        console.error('Error:', error);
        setErrorMessage(
          error.response?.data?.message || 'No se pudo eliminar el proyecto. Inténtalo de nuevo.'
        );
      }
    }
  };

  const handleEdit = (project) => {
    setFormData({
      title: project.title,
      description: project.description,
      shortDescription: project.shortDescription || '',
      technologies: Array.isArray(project.technologies)
        ? project.technologies.join(', ')
        : '',
      githubUrl: project.githubUrl || '',
      videoUrl: project.videoUrl || '',
      isPentest: project.isPentest || false,
      image: null,
    });
    setEditingId(project.id);
    setErrorMessage('');
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      shortDescription: '',
      technologies: '',
      githubUrl: '',
      videoUrl: '',
      isPentest: false,
      image: null,
    });
    setEditingId(null);
    setErrorMessage('');
    setShowForm(false);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, image: file }));
    }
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
        Agregar Proyecto
      </motion.button>

      {/* Form */}
      {showForm && (
        <motion.form onSubmit={handleSubmit} className="glow-box p-8 space-y-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-cyan-400">
              {editingId ? 'Editar Proyecto' : 'Nuevo Proyecto'}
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
                Tecnologías (separadas por coma)
              </label>
              <input
                type="text"
                name="technologies"
                value={formData.technologies}
                onChange={handleInputChange}
                placeholder="React, Node.js, MongoDB"
                className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-cyan-400 mb-2">
                URL GitHub
              </label>
              <input
                type="url"
                name="githubUrl"
                value={formData.githubUrl}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-cyan-400 mb-2">
                URL Video
              </label>
              <input
                type="url"
                name="videoUrl"
                value={formData.videoUrl}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            <div className="flex items-end">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="isPentest"
                  checked={formData.isPentest}
                  onChange={handleInputChange}
                  className="w-5 h-5"
                />
                <span className="text-cyan-400">Es Pentesting</span>
              </label>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-cyan-400 mb-2">
                Descripción Corta
              </label>
              <input
                type="text"
                name="shortDescription"
                value={formData.shortDescription}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-cyan-400 mb-2">
                Descripción Completa
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                rows="5"
                className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-cyan-400 mb-2">
                Imagen Portada
              </label>
              <input
                type="file"
                name="image"
                onChange={handleFileChange}
                accept="image/*"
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

      {/* Projects List */}
      <div className="space-y-4">
        {projects.map(project => (
          <motion.div
            key={project.id}
            className="glow-box p-6 group"
            whileHover={{ y: -5 }}
          >
            <div className="flex items-start justify-between">
              <div className="flex-grow">
                <div className="flex items-center gap-3 mb-2">
                  <h4 className="font-bold text-cyan-400 text-lg">{project.title}</h4>
                  {project.isPentest && (
                    <span className="text-xs bg-red-600 text-white px-2 py-1 rounded">
                      Pentesting
                    </span>
                  )}
                </div>
                <p className="text-gray-300 text-sm mb-2">{project.shortDescription}</p>
                {project.technologies?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-2">
                    {project.technologies.map((tech, idx) => (
                      <span key={idx} className="text-xs bg-dark-800 text-cyan-400 px-2 py-1 rounded">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(project)}
                  className="p-2 text-cyan-400 hover:text-pink-500 transition-colors"
                >
                  <FiEdit2 size={18} />
                </button>
                <button
                  onClick={() => handleDelete(project.id)}
                  className="p-2 text-red-400 hover:text-red-300 transition-colors"
                >
                  <FiTrash2 size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {!loading && projects.length === 0 && !showForm && (
        <motion.p className="text-center text-gray-400">
          No hay proyectos. ¡Crea uno!
        </motion.p>
      )}
    </div>
  );
};

export default AdminProjects;
