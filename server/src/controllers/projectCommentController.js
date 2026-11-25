import ProjectComment from '../models/ProjectComment.js';
import Project from '../models/Project.js';

export const getProjectComments = async (req, res) => {
  try {
    const { projectId } = req.params;

    const comments = await ProjectComment.findAll({
      where: { projectId },
      order: [['createdAt', 'DESC']],
    });

    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createComment = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { author, email, comment, rating } = req.body;

    const project = await Project.findByPk(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (!author || !comment) {
      return res.status(400).json({
        message: 'Author and comment are required',
      });
    }

    const newComment = await ProjectComment.create({
      projectId,
      author,
      email,
      comment,
      rating,
      isApproved: false,
    });

    res.status(201).json({ message: 'Comment created', comment: newComment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const approveComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    const comment = await ProjectComment.findByPk(commentId);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    comment.isApproved = true;
    await comment.save();

    res.json({ message: 'Comment approved', comment });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const { commentId } = req.params;

    const comment = await ProjectComment.findByPk(commentId);

    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    await comment.destroy();

    res.json({ message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
