import Testimonial from '../models/Testimonial.js';
import fs from 'fs';
import path from 'path';
import publicContentNotifier from '../utils/publicContentNotifier.js';

export const getAllTestimonials = async (req, res) => {
  try {
    const testimonials = await Testimonial.findAll({
      order: [['order', 'ASC']],
    });
    res.json(testimonials);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createTestimonial = async (req, res) => {
  try {
    const { authorName, authorPosition, comment, rating } = req.body;

    if (!authorName || !authorPosition || !comment) {
      return res.status(400).json({
        message: 'Author name, position, and comment are required',
      });
    }

    const testimonial = await Testimonial.create({
      authorName,
      authorPosition,
      comment,
      rating,
      authorImage: req.file ? `/uploads/${req.file.filename}` : null,
    });

    publicContentNotifier.broadcast({ type: 'testimonials' });
    res.status(201).json({ message: 'Testimonial created', testimonial });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateTestimonial = async (req, res) => {
  try {
    const { id } = req.params;
    const { authorName, authorPosition, comment, rating, order } = req.body;

    const testimonial = await Testimonial.findByPk(id);

    if (!testimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }

    if (req.file) {
      // Delete old image
      if (testimonial.authorImage) {
        const oldFilePath = path.join(
          path.dirname(import.meta.url).replace('file:///', ''),
          `../../uploads/${path.basename(testimonial.authorImage)}`
        );
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
      }
      testimonial.authorImage = `/uploads/${req.file.filename}`;
    }

    testimonial.authorName = authorName || testimonial.authorName;
    testimonial.authorPosition = authorPosition || testimonial.authorPosition;
    testimonial.comment = comment || testimonial.comment;
    if (rating !== undefined) testimonial.rating = rating;
    if (order !== undefined) testimonial.order = order;

    await testimonial.save();

    publicContentNotifier.broadcast({ type: 'testimonials' });
    res.json({ message: 'Testimonial updated', testimonial });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteTestimonial = async (req, res) => {
  try {
    const { id } = req.params;

    const testimonial = await Testimonial.findByPk(id);

    if (!testimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }

    // Delete image
    if (testimonial.authorImage) {
      const filePath = path.join(
        path.dirname(import.meta.url).replace('file:///', ''),
        `../../uploads/${path.basename(testimonial.authorImage)}`
      );
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await testimonial.destroy();

    publicContentNotifier.broadcast({ type: 'testimonials' });
    res.json({ message: 'Testimonial deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
