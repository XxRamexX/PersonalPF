import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { profileService } from '../../services/apiService';
import { getAssetUrl } from '../../services/apiClient';
import { FiUpload, FiSave, FiDownload } from 'react-icons/fi';

const getUploadErrorMessage = (error, fallback) => (
  error.response?.data?.message ||
  (error.request ? 'No se pudo conectar con el servidor. Verifica la conexión e inténtalo de nuevo.' : fallback)
);

const AdminProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    fullName: '',
    age: '',
    profession: '',
    description: '',
    whatsapp: '',
    email: '',
    github: '',
    linkedin: '',
    twitter: '',
  });

  const [files, setFiles] = useState({
    picture: null,
    cv: null,
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const data = await profileService.getProfile();
      setProfile(data);
      setFormData({
        fullName: data.fullName || '',
        age: data.age || '',
        profession: data.profession || '',
        description: data.description || '',
        whatsapp: data.whatsapp || '',
        email: data.email || '',
        github: data.github || '',
        linkedin: data.linkedin || '',
        twitter: data.twitter || '',
      });
    } catch (error) {
      setError('Error al cargar el perfil');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const { name, files: inputFiles } = e.target;
    if (inputFiles?.[0]) {
      setFiles(prev => ({ ...prev, [name]: inputFiles[0] }));
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await profileService.updateProfile(formData);
      setSuccess('Perfil actualizado exitosamente');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Error al guardar el perfil');
    } finally {
      setSaving(false);
    }
  };

  const handleUploadPicture = async (e) => {
    e.preventDefault();
    if (!files.picture) return;

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const data = await profileService.uploadProfilePicture(files.picture);
      // update local state directly from response to avoid cache issues
      if (data && data.profile) {
        setProfile(data.profile);
        setFormData(prev => ({
          ...prev,
          fullName: data.profile.fullName || prev.fullName,
          age: data.profile.age || prev.age,
          profession: data.profile.profession || prev.profession,
          description: data.profile.description || prev.description,
          whatsapp: data.profile.whatsapp || prev.whatsapp,
          email: data.profile.email || prev.email,
          github: data.profile.github || prev.github,
            linkedin: data.profile.linkedin || prev.linkedin,
            twitter: data.profile.twitter || prev.twitter,
        }));
      } else {
        await fetchProfile();
      }
      setFiles(prev => ({ ...prev, picture: null }));
      setSuccess('Foto de perfil actualizada');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(getUploadErrorMessage(err, 'Error al subir la foto'));
    } finally {
      setSaving(false);
    }
  };

  const handleUploadCV = async (e) => {
    e.preventDefault();
    if (!files.cv) return;

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      await profileService.uploadCV(files.cv);
      setFiles(prev => ({ ...prev, cv: null }));
      await fetchProfile();
      setSuccess('CV actualizado');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(getUploadErrorMessage(err, 'Error al subir el CV'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="text-gray-400">Cargando perfil...</div>;
  }

  return (
    <div className="space-y-8">
      {/* Messages */}
      {success && (
        <motion.div
          className="p-4 bg-green-900 bg-opacity-30 border border-green-600 rounded-lg text-green-400"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          ✓ {success}
        </motion.div>
      )}
      {error && (
        <motion.div
          className="p-4 bg-red-900 bg-opacity-30 border border-red-600 rounded-lg text-red-400"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          ✗ {error}
        </motion.div>
      )}

      {/* Profile Picture */}
      <motion.div className="glow-box p-8">
        <h3 className="text-2xl font-bold text-cyan-400 mb-6">Foto de Perfil</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {profile?.profilePicture && (
            <div className="flex justify-center">
              <img
                src={`${getAssetUrl(profile.profilePicture)}?t=${profile.updatedAt ? new Date(profile.updatedAt).getTime() : Date.now()}`}
                alt="Profile"
                className="w-48 h-48 rounded-lg object-cover border-2 border-cyan-500"
              />
            </div>
          )}
          <form onSubmit={handleUploadPicture} className="space-y-4">
            <label className="block">
              <div className="flex items-center justify-center w-full px-4 py-6 border-2 border-dashed border-cyan-900 rounded-lg cursor-pointer hover:border-cyan-500 transition-colors">
                <div className="text-center">
                  <FiUpload className="mx-auto text-cyan-400 text-2xl mb-2" />
                  <span className="text-gray-300">Selecciona una imagen</span>
                </div>
              </div>
              <input
                type="file"
                name="picture"
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
            </label>
            {files.picture && (
              <p className="text-green-400">{files.picture.name}</p>
            )}
            <button
              type="submit"
              disabled={!files.picture || saving}
              className="w-full px-4 py-3 bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 rounded-lg font-bold transition-colors flex items-center justify-center gap-2"
            >
              <FiUpload size={20} />
              Subir Foto
            </button>
          </form>
        </div>
      </motion.div>

      {/* Profile Info */}
      <motion.form onSubmit={handleSaveProfile} className="glow-box p-8 space-y-6">
        <h3 className="text-2xl font-bold text-cyan-400 mb-6">Información Personal</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Full Name */}
          <div>
            <label className="block text-sm font-semibold text-cyan-400 mb-2">
              Nombre Completo
            </label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          {/* Age */}
          <div>
            <label className="block text-sm font-semibold text-cyan-400 mb-2">
              Edad
            </label>
            <input
              type="number"
              name="age"
              value={formData.age}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          {/* Profession */}
          <div>
            <label className="block text-sm font-semibold text-cyan-400 mb-2">
              Profesión
            </label>
            <input
              type="text"
              name="profession"
              value={formData.profession}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-semibold text-cyan-400 mb-2">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          {/* WhatsApp */}
          <div>
            <label className="block text-sm font-semibold text-cyan-400 mb-2">
              WhatsApp
            </label>
            <input
              type="tel"
              name="whatsapp"
              value={formData.whatsapp}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          {/* GitHub */}
          <div>
            <label className="block text-sm font-semibold text-cyan-400 mb-2">
              GitHub
            </label>
            <input
              type="url"
              name="github"
              value={formData.github}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>

          {/* LinkedIn */}
          <div>
            <label className="block text-sm font-semibold text-cyan-400 mb-2">
              LinkedIn
            </label>
            <input
              type="url"
              name="linkedin"
              value={formData.linkedin}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>
          {/* Twitter */}
          <div>
            <label className="block text-sm font-semibold text-cyan-400 mb-2">
              Twitter
            </label>
            <input
              type="url"
              name="twitter"
              value={formData.twitter}
              onChange={handleInputChange}
              placeholder="https://twitter.com/tu_usuario"
              className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-semibold text-cyan-400 mb-2">
            Descripción Profesional
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            rows="5"
            className="w-full px-4 py-3 bg-dark-800 border border-cyan-900 rounded-lg text-white focus:outline-none focus:border-cyan-500 transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg font-bold hover:shadow-lg hover:shadow-cyan-500/50 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
        >
          <FiSave size={20} />
          Guardar Cambios
        </button>
      </motion.form>

      {/* CV Upload */}
      <motion.form onSubmit={handleUploadCV} className="glow-box p-8">
        <h3 className="text-2xl font-bold text-cyan-400 mb-6">CV/Currículum</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {profile?.cvFile && (
            <div>
              <p className="text-gray-300 mb-4">CV Actual:</p>
              <a
                href={getAssetUrl(profile.cvFile)}
                download
                className="inline-flex items-center gap-2 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 rounded-lg font-bold transition-colors"
              >
                <FiDownload size={20} />
                Descargar CV
              </a>
            </div>
          )}
          <div>
            <label className="block">
              <div className="flex items-center justify-center w-full px-4 py-6 border-2 border-dashed border-cyan-900 rounded-lg cursor-pointer hover:border-cyan-500 transition-colors">
                <div className="text-center">
                  <FiUpload className="mx-auto text-cyan-400 text-2xl mb-2" />
                  <span className="text-gray-300">Selecciona un PDF</span>
                </div>
              </div>
              <input
                type="file"
                name="cv"
                onChange={handleFileChange}
                accept=".pdf"
                className="hidden"
              />
            </label>
            {files.cv && (
              <p className="text-green-400 mt-2">{files.cv.name}</p>
            )}
            <button
              type="submit"
              disabled={!files.cv || saving}
              className="w-full px-4 py-3 bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 rounded-lg font-bold transition-colors mt-4 flex items-center justify-center gap-2"
            >
              <FiSave size={20} />
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </div>
      </motion.form>
    </div>
  );
};

export default AdminProfile;
