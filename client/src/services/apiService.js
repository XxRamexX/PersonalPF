import apiClient from './apiClient';

export const authService = {
  login: async (username, password) => {
    const response = await apiClient.post('/auth/login', { username, password });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('admin', JSON.stringify(response.data.admin));
    }
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('admin');
  },

  verifyToken: async () => {
    try {
      const response = await apiClient.get('/auth/verify');
      return response.data;
    } catch (error) {
      localStorage.removeItem('token');
      throw error;
    }
  },

  initializeAdmin: async (username, password) => {
    const response = await apiClient.post('/auth/initialize', { username, password });
    return response.data;
  },
};

export const profileService = {
  getProfile: async () => {
    const response = await apiClient.get('/profile');
    return response.data;
  },

  updateProfile: async (data) => {
    const response = await apiClient.put('/profile', data);
    return response.data;
  },

  uploadProfilePicture: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    const response = await apiClient.post('/profile/picture', formData);
    return response.data;
  },

  uploadCV: async (file) => {
    const formData = new FormData();
    formData.append('pdf', file);
    const response = await apiClient.post('/profile/cv', formData);
    return response.data;
  },
};

export const skillService = {
  getAllSkills: async () => {
    const response = await apiClient.get('/skills');
    return response.data;
  },

  createSkill: async (data) => {
    const response = await apiClient.post('/skills', data);
    return response.data;
  },

  updateSkill: async (id, data) => {
    const response = await apiClient.put(`/skills/${id}`, data);
    return response.data;
  },

  deleteSkill: async (id) => {
    const response = await apiClient.delete(`/skills/${id}`);
    return response.data;
  },
};

export const certificateService = {
  getAllCertificates: async () => {
    const response = await apiClient.get('/certificates');
    return response.data;
  },

  createCertificate: async (data) => {
    const formData = new FormData();
    Object.keys(data).forEach((key) => {
      if (key === 'file' && data[key]) {
        formData.append('pdf', data[key]);
      } else {
        formData.append(key, data[key]);
      }
    });
    const response = await apiClient.post('/certificates', formData);
    return response.data;
  },

  updateCertificate: async (id, data) => {
    const formData = new FormData();
    Object.keys(data).forEach((key) => {
      if (key === 'file' && data[key]) {
        formData.append('pdf', data[key]);
      } else {
        formData.append(key, data[key]);
      }
    });
    const response = await apiClient.put(`/certificates/${id}`, formData);
    return response.data;
  },

  deleteCertificate: async (id) => {
    const response = await apiClient.delete(`/certificates/${id}`);
    return response.data;
  },
};

export const projectService = {
  getAllProjects: async () => {
    const response = await apiClient.get('/projects');
    return response.data;
  },

  getProjectById: async (id) => {
    const response = await apiClient.get(`/projects/${id}`);
    return response.data;
  },

  createProject: async (data) => {
    const formData = new FormData();
    Object.keys(data).forEach((key) => {
      if (key === 'image') {
        if (data.image) formData.append('image', data.image);
      } else if (key === 'technologies') {
        formData.append(key, JSON.stringify(data[key]));
      } else if (data[key] !== undefined && data[key] !== null) {
        formData.append(key, data[key]);
      }
    });
    const response = await apiClient.post('/projects', formData);
    return response.data;
  },

  updateProject: async (id, data) => {
    const formData = new FormData();
    Object.keys(data).forEach((key) => {
      if (key === 'image') {
        if (data.image) formData.append('image', data.image);
      } else if (key === 'technologies') {
        formData.append(key, JSON.stringify(data[key]));
      } else if (data[key] !== undefined && data[key] !== null) {
        formData.append(key, data[key]);
      }
    });
    const response = await apiClient.put(`/projects/${id}`, formData);
    return response.data;
  },

  deleteProject: async (id) => {
    const response = await apiClient.delete(`/projects/${id}`);
    return response.data;
  },
};

export const commentService = {
  getProjectComments: async (projectId) => {
    const response = await apiClient.get(`/comments/${projectId}`);
    return response.data;
  },

  createComment: async (projectId, data) => {
    const response = await apiClient.post(`/comments/${projectId}`, data);
    return response.data;
  },

  approveComment: async (commentId) => {
    const response = await apiClient.put(`/comments/${commentId}/approve`);
    return response.data;
  },

  deleteComment: async (commentId) => {
    const response = await apiClient.delete(`/comments/${commentId}`);
    return response.data;
  },
};

export const testimonialService = {
  getAllTestimonials: async () => {
    const response = await apiClient.get('/testimonials');
    return response.data;
  },

  createTestimonial: async (data) => {
    const formData = new FormData();
    Object.keys(data).forEach((key) => {
      if (key === 'image' && data[key]) {
        formData.append('image', data[key]);
      } else {
        formData.append(key, data[key]);
      }
    });
    const response = await apiClient.post('/testimonials', formData);
    return response.data;
  },

  updateTestimonial: async (id, data) => {
    const formData = new FormData();
    Object.keys(data).forEach((key) => {
      if (key === 'image' && data[key]) {
        formData.append('image', data[key]);
      } else {
        formData.append(key, data[key]);
      }
    });
    const response = await apiClient.put(`/testimonials/${id}`, formData);
    return response.data;
  },

  deleteTestimonial: async (id) => {
    const response = await apiClient.delete(`/testimonials/${id}`);
    return response.data;
  },
};
