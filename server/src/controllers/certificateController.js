import Certificate from '../models/Certificate.js';
import fs from 'fs';
import path from 'path';
import certificateNotifier from '../utils/certificateNotifier.js';

export const getAllCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.findAll({
      order: [['order', 'ASC']],
    });
    res.json(certificates);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createCertificate = async (req, res) => {
  try {
    const {
      title,
      issuer,
      issueDate,
      expirationDate,
      credentialId,
      credentialUrl,
      description,
    } = req.body;

    if (!title || !issuer || !req.file) {
      return res.status(400).json({
        message: 'Title, issuer, and certificate file are required',
      });
    }

    const certificate = await Certificate.create({
      title,
      issuer,
      issueDate,
      expirationDate,
      credentialId,
      credentialUrl,
      certificateFile: `/uploads/${req.file.filename}`,
      description,
    });

    certificateNotifier.broadcast({ type: 'certificates', action: 'created', certificate });

    res.status(201).json({ message: 'Certificate created', certificate });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateCertificate = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      issuer,
      issueDate,
      expirationDate,
      credentialId,
      credentialUrl,
      description,
      order,
    } = req.body;

    const certificate = await Certificate.findByPk(id);

    if (!certificate) {
      return res.status(404).json({ message: 'Certificate not found' });
    }

    if (req.file) {
      // Delete old file
      const oldFilePath = path.join(
        path.dirname(import.meta.url).replace('file:///', ''),
        `../../uploads/${path.basename(certificate.certificateFile)}`
      );
      if (fs.existsSync(oldFilePath)) {
        fs.unlinkSync(oldFilePath);
      }
      certificate.certificateFile = `/uploads/${req.file.filename}`;
    }

    certificate.title = title || certificate.title;
    certificate.issuer = issuer || certificate.issuer;
    certificate.issueDate = issueDate || certificate.issueDate;
    certificate.expirationDate = expirationDate || certificate.expirationDate;
    certificate.credentialId = credentialId || certificate.credentialId;
    certificate.credentialUrl = credentialUrl || certificate.credentialUrl;
    certificate.description = description || certificate.description;
    if (order !== undefined) certificate.order = order;

    await certificate.save();

    certificateNotifier.broadcast({ type: 'certificates', action: 'updated', certificate });

    res.json({ message: 'Certificate updated', certificate });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteCertificate = async (req, res) => {
  try {
    const { id } = req.params;

    const certificate = await Certificate.findByPk(id);

    if (!certificate) {
      return res.status(404).json({ message: 'Certificate not found' });
    }

    // Delete file
    const filePath = path.join(
      path.dirname(import.meta.url).replace('file:///', ''),
      `../../uploads/${path.basename(certificate.certificateFile)}`
    );
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await certificate.destroy();

    certificateNotifier.broadcast({ type: 'certificates', action: 'deleted', id });

    res.json({ message: 'Certificate deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
