import Project from '../models/Project.js';
import ProjectComment from '../models/ProjectComment.js';
import sequelize from '../config/database.js';
import fs from 'fs';
import path from 'path';
import publicContentNotifier from '../utils/publicContentNotifier.js';

export const getAllProjects = async (req, res) => {
  try {
    const projects = await Project.findAll({
      order: [['order', 'ASC']],
      include: [
        {
          model: ProjectComment,
          where: { isApproved: true },
          required: false,
        },
      ],
    });
    // Normalize technologies field to array if returned as string
    const normalized = projects.map((p) => {
      const proj = p.toJSON();
      if (typeof proj.technologies === 'string') {
        try {
          proj.technologies = JSON.parse(proj.technologies);
        } catch (e) {
          proj.technologies = [];
        }
      }
      return proj;
    });

    res.json(normalized);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    const project = await Project.findByPk(id, {
      include: [
        {
          model: ProjectComment,
          where: { isApproved: true },
          required: false,
        },
      ],
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const proj = project.toJSON();
    if (typeof proj.technologies === 'string') {
      try {
        proj.technologies = JSON.parse(proj.technologies);
      } catch (e) {
        proj.technologies = [];
      }
    }

    res.json(proj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createProject = async (req, res) => {
  try {
    const {
      title,
      description,
      shortDescription,
      technologies,
      githubUrl,
      liveUrl,
      videoUrl,
      isPentest,
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        message: 'Title and description are required',
      });
    }

    const project = await Project.create({
      title,
      description,
      shortDescription,
      technologies: technologies ? JSON.parse(technologies) : [],
      githubUrl,
      liveUrl,
      videoUrl,
      isPentest: isPentest === 'true',
      coverImage: req.file ? `/uploads/${req.file.filename}` : null,
    });

    publicContentNotifier.broadcast({ type: 'projects' });
    res.status(201).json({ message: 'Project created', project });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      shortDescription,
      technologies,
      githubUrl,
      liveUrl,
      videoUrl,
      isPentest,
      order,
    } = req.body;

    const project = await Project.findByPk(id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (req.file) {
      // Delete old cover image
      if (project.coverImage) {
        const oldFilePath = path.join(
          path.dirname(import.meta.url).replace('file:///', ''),
          `../../uploads/${path.basename(project.coverImage)}`
        );
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
      }
      project.coverImage = `/uploads/${req.file.filename}`;
    }

    if (title !== undefined) project.title = title;
    if (description !== undefined) project.description = description;
    if (shortDescription !== undefined) project.shortDescription = shortDescription;
    if (technologies !== undefined) project.technologies = JSON.parse(technologies);
    if (githubUrl !== undefined) project.githubUrl = githubUrl;
    if (liveUrl !== undefined) project.liveUrl = liveUrl;
    if (videoUrl !== undefined) project.videoUrl = videoUrl;
    if (isPentest !== undefined) project.isPentest = isPentest === 'true';
    if (order !== undefined) project.order = order;

    await project.save();

    publicContentNotifier.broadcast({ type: 'projects' });
    res.json({ message: 'Project updated', project });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    const project = await Project.findByPk(id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Delete cover image
    if (project.coverImage) {
      const filePath = path.join(
        path.dirname(import.meta.url).replace('file:///', ''),
        `../../uploads/${path.basename(project.coverImage)}`
      );
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    // Delete video if stored locally
    if (project.videoFile) {
      const videoPath = path.join(
        path.dirname(import.meta.url).replace('file:///', ''),
        `../../uploads/${path.basename(project.videoFile)}`
      );
      if (fs.existsSync(videoPath)) {
        fs.unlinkSync(videoPath);
      }
    }

    await sequelize.transaction(async (transaction) => {
      await ProjectComment.destroy({
        where: { projectId: project.id },
        transaction,
      });
      await project.destroy({ transaction });
    });

    publicContentNotifier.broadcast({ type: 'projects' });
    res.json({ message: 'Project deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
