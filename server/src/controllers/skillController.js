import Skill from '../models/Skill.js';
import skillNotifier from '../utils/skillNotifier.js';

// Mapping from skill display name to react-icons identifier (Si/Fa/Gi)
const ICON_MAP = {
  'React': 'FaReact',
  'Vue.js': 'SiVuedotjs',
  'Vue': 'SiVuedotjs',
  'Node.js': 'SiNodedotjs',
  'Node': 'SiNodedotjs',
  'JavaScript': 'SiJavascript',
  'TypeScript': 'SiTypescript',
  'Python': 'SiPython',
  'MySQL': 'SiMysql',
  'MongoDB': 'SiMongodb',
  'PostgreSQL': 'SiPostgresql',
  'Tailwind CSS': 'SiTailwindcss',
  'Tailwind': 'SiTailwindcss',
  'Docker': 'SiDocker',
  'Git': 'SiGit',
  'GitHub': 'FaGithub',
  'Linux': 'SiLinux',
  'Express.js': 'SiExpress',
  'Express': 'SiExpress',
  'HTML': 'SiHtml5',
  'CSS': 'SiCss3',
  'Mongo': 'SiMongodb',
};

export const getAllSkills = async (req, res) => {
  try {
    const skills = await Skill.findAll({
      order: [['order', 'ASC']],
    });

    // Preserve external icon URLs so the client can render uploaded or linked icon images directly.
    // If skill.icon is a react-icon identifier, the client will still render it correctly.
    res.json(skills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createSkill = async (req, res) => {
  try {
    const { name, icon, category } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Skill name is required' });
    }

    const skill = await Skill.create({
      name,
      icon,
      category,
    });
      // Broadcast creation
      skillNotifier.broadcast({ type: 'skills', action: 'created', skill });

      res.status(201).json({ message: 'Skill created', skill });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateSkill = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, icon, category, order } = req.body;

    const skill = await Skill.findByPk(id);

    if (!skill) {
      return res.status(404).json({ message: 'Skill not found' });
    }

    skill.name = name || skill.name;
    // Allow explicit null to clear the icon; only fallback when `icon` is undefined
    skill.icon = (icon === undefined) ? skill.icon : icon;
    skill.category = category || skill.category;
    if (order !== undefined) skill.order = order;
    await skill.save();
    // Broadcast update
    skillNotifier.broadcast({ type: 'skills', action: 'updated', skill });

    res.json({ message: 'Skill updated', skill });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteSkill = async (req, res) => {
  try {
    const { id } = req.params;

    const skill = await Skill.findByPk(id);

    if (!skill) {
      return res.status(404).json({ message: 'Skill not found' });
    }

    await skill.destroy();
    // Broadcast deletion
    skillNotifier.broadcast({ type: 'skills', action: 'deleted', id });

    res.json({ message: 'Skill deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
