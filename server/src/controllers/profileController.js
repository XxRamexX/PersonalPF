import Profile from '../models/Profile.js';
import fs from 'fs';
import path from 'path';
import publicContentNotifier from '../utils/publicContentNotifier.js';

export const getProfile = async (req, res) => {
  try {
    const adminId = req.admin && req.admin.adminId ? req.admin.adminId : 1;

    const profile = await Profile.findOne({ where: { adminId } });

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const {
      fullName,
      age,
      profession,
      description,
      whatsapp,
      email,
      github,
      linkedin,
      twitter,
    } = req.body;

    let profile = await Profile.findOne({ where: { adminId: req.admin.adminId } });

    if (!profile) {
      profile = await Profile.create({
        adminId: req.admin.adminId,
        fullName,
        age,
        profession,
        description,
        whatsapp,
        email,
        github,
        linkedin,
        twitter,
      });
    } else {
      profile.fullName = fullName || profile.fullName;
      profile.age = age || profile.age;
      profile.profession = profession || profile.profession;
      profile.description = description || profile.description;
      profile.whatsapp = whatsapp || profile.whatsapp;
      profile.email = email || profile.email;
      profile.github = github || profile.github;
      profile.linkedin = linkedin || profile.linkedin;
      profile.twitter = twitter || profile.twitter;
      await profile.save();
    }

    publicContentNotifier.broadcast({ type: 'profile' });
    res.json({ message: 'Profile updated successfully', profile });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    let profile = await Profile.findOne({ where: { adminId: req.admin.adminId } });

    if (!profile) {
      profile = await Profile.create({
        adminId: req.admin.adminId,
        fullName: 'Admin',
      });
    }

    // Delete old profile picture if exists
    if (profile.profilePicture) {
      const oldFilePath = path.join(
        path.dirname(import.meta.url).replace('file:///', ''),
        `../../uploads/${path.basename(profile.profilePicture)}`
      );
      if (fs.existsSync(oldFilePath)) {
        fs.unlinkSync(oldFilePath);
      }
    }

    profile.profilePicture = `/uploads/${req.file.filename}`;
    await profile.save();

    publicContentNotifier.broadcast({ type: 'profile' });
    res.json({ message: 'Profile picture uploaded', profile });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const uploadCV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    let profile = await Profile.findOne({ where: { adminId: req.admin.adminId } });

    if (!profile) {
      profile = await Profile.create({
        adminId: req.admin.adminId,
        fullName: 'Admin',
      });
    }

    // Delete old CV if exists
    if (profile.cvFile) {
      const oldFilePath = path.join(
        path.dirname(import.meta.url).replace('file:///', ''),
        `../../uploads/${path.basename(profile.cvFile)}`
      );
      if (fs.existsSync(oldFilePath)) {
        fs.unlinkSync(oldFilePath);
      }
    }

    profile.cvFile = `/uploads/${req.file.filename}`;
    await profile.save();

    publicContentNotifier.broadcast({ type: 'profile' });
    res.json({ message: 'CV uploaded successfully', profile });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
