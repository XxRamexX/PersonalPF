import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { testimonialService } from '../../services/apiService';
import { FiPlus, FiX, FiEdit2, FiTrash2, FiUpload } from 'react-icons/fi';

const AdminTestimonials = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    authorName: '',
    authorPosition: '',
    comment: '',
    rating: 5,
    image: null,
  });

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    try {
      const data = await testimonialService.getAllTestimonials();
      setTestimonials(data);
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
        await testimonialService.updateTestimonial(editingId, formData);
      } else {
        await testimonialService.createTestimonial(formData);
      }
      fetchTestimonials();
      resetForm();
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('¿Estás seguro?')) {
      try {
        await testimonialService.deleteTestimonial(id);
        fetchTestimonials();
      } catch (error) {
        console.error('Error:', error);
      }
    }
  };

  const handleEdit = (testimonial) => {
    setFormData({
      authorName: testimonial.authorName,
      authorPosition: testimonial.authorPosition,
      comment: testimonial.comment,
      rating: testimonial.rating || 5,
      image: null,
    });
    setEditingId(testimonial.id);
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      authorName: '',
      authorPosition: '',
      comment: '',
      rating: 5,
      image: null,
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'rating' ? parseInt(value) : value,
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
        onClick={() => setShowForm(true)}
        className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg font-bold hover:shadow-lg hover:shadow-cyan-500/50 transition-all"
        whileHover={{ scale: 1.05 }}
      >
        <FiPlus size={20} />
        Agregar Testimonio
      </motion.button>

      {/* Form */}
      {showForm && (
        <motion.form onSubmit={handleSubmit} className="glow-box p-8 space-y-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-cyan-400">
              {editingId ? 'Editar Testimonio' : 'Nuevo Testimonio'}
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
                Nombre
              </label>
              <input
                type="text"
                name="authorName"
                value={formData.authorName}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-cyan-400 mb-2">
                Cargo/Posición
              </label>
              <input
                type="text"
                name="authorPosition"
                value={formData.authorPosition}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-cyan-400 mb-2">
                Calificación
              </label>
              <select
                name="rating"
                value={formData.rating}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
              >
                <option value="1">1 ⭐</option>
                <option value="2">2 ⭐⭐</option>
                <option value="3">3 ⭐⭐⭐</option>
                <option value="4">4 ⭐⭐⭐⭐</option>
                <option value="5">5 ⭐⭐⭐⭐⭐</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-cyan-400 mb-2">
                Foto
              </label>
              <input
                type="file"
                name="image"
                onChange={handleFileChange}
                accept="image/*"
                className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-cyan-400 mb-2">
                Comentario
              </label>
              <textarea
                name="comment"
                value={formData.comment}
                onChange={handleInputChange}
                required
                rows="5"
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

      {/* Testimonials List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {testimonials.map(testimonial => (
          <motion.div
            key={testimonial.id}
            className="glow-box p-6 group flex flex-col"
            whileHover={{ y: -5 }}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-grow">
                <h4 className="font-bold text-cyan-400">{testimonial.authorName}</h4>
                <p className="text-sm text-gray-400">{testimonial.authorPosition}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(testimonial)}
                  className="p-2 text-cyan-400 hover:text-pink-500 transition-colors"
                >
                  <FiEdit2 size={18} />
                </button>
                <button
                  onClick={() => handleDelete(testimonial.id)}
                  className="p-2 text-red-400 hover:text-red-300 transition-colors"
                >
                  <FiTrash2 size={18} />
                </button>
              </div>
            </div>

            <p className="text-gray-300 text-sm flex-grow mb-3 italic">
              "{testimonial.comment}"
            </p>

            {testimonial.rating && (
              <div className="text-yellow-400">
                {'⭐'.repeat(testimonial.rating)}
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {!loading && testimonials.length === 0 && !showForm && (
        <motion.p className="text-center text-gray-400">
          No hay testimonios. ¡Agrega uno!
        </motion.p>
      )}
    </div>
  );
};

export default AdminTestimonials;
