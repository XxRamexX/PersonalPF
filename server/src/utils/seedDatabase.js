import Profile from '../models/Profile.js';
import Skill from '../models/Skill.js';
import Certificate from '../models/Certificate.js';
import Project from '../models/Project.js';
import ProjectComment from '../models/ProjectComment.js';
import Testimonial from '../models/Testimonial.js';

export const seedDatabase = async (adminId) => {
  try {
    // Crear perfil
    const profileExists = await Profile.findOne({ where: { adminId } });
    
    if (!profileExists) {
      await Profile.create({
        adminId,
        fullName: 'Juan Pérez',
        age: 28,
        profession: 'Full Stack Developer',
        description: 'Soy un desarrollador full stack apasionado por la tecnología y la ciberseguridad. Tengo 5+ años de experiencia creando aplicaciones web escalables.',
        whatsapp: '+34 123 456 789',
        email: 'juan@example.com',
        github: 'https://github.com/juanperez',
        linkedin: 'https://linkedin.com/in/juanperez',
      });
      console.log('✅ Perfil creado');
    }

    // Crear habilidades
    const skillsData = [
      { name: 'React', icon: 'FaReact', category: 'frontend', order: 1 },
      { name: 'Vue.js', icon: 'SiVuedotjs', category: 'frontend', order: 2 },
      { name: 'Tailwind CSS', icon: 'SiTailwindcss', category: 'frontend', order: 3 },
      { name: 'JavaScript', icon: 'SiJavascript', category: 'frontend', order: 4 },
      { name: 'TypeScript', icon: 'SiTypescript', category: 'frontend', order: 5 },
      { name: 'Node.js', icon: 'SiNodedotjs', category: 'backend', order: 1 },
      { name: 'Express.js', icon: 'SiExpress', category: 'backend', order: 2 },
      { name: 'Python', icon: 'SiPython', category: 'backend', order: 3 },
      { name: 'MySQL', icon: 'SiMysql', category: 'database', order: 1 },
      { name: 'MongoDB', icon: 'SiMongodb', category: 'database', order: 2 },
      { name: 'PostgreSQL', icon: 'SiPostgresql', category: 'database', order: 3 },
      { name: 'Docker', icon: 'SiDocker', category: 'tools', order: 1 },
      { name: 'Git', icon: 'SiGit', category: 'tools', order: 2 },
      { name: 'Linux', icon: 'SiLinux', category: 'security', order: 1 },
      { name: 'Penetration Testing', icon: 'GiShieldBash', category: 'security', order: 2 },
    ];

    for (const skill of skillsData) {
      await Skill.findOrCreate({
        where: { name: skill.name },
        defaults: skill,
      });
    }
    console.log('✅ Habilidades creadas');

    // Crear certificados
    const certificatesData = [
      {
        title: 'AWS Certified Developer Associate',
        issuer: 'Amazon Web Services',
        issueDate: new Date('2023-06-15'),
        expirationDate: new Date('2026-06-15'),
        credentialId: 'AWD-123456',
        credentialUrl: 'https://aws.amazon.com/verify',
        certificateFile: 'cert_aws.pdf',
        description: 'Certificación en desarrollo con AWS',
        order: 1,
      },
      {
        title: 'Certified Ethical Hacker (CEH)',
        issuer: 'EC-Council',
        issueDate: new Date('2023-03-20'),
        expirationDate: new Date('2026-03-20'),
        credentialId: 'CEH-789012',
        credentialUrl: 'https://www.eccouncil.org',
        certificateFile: 'cert_ceh.pdf',
        description: 'Especialista en seguridad ofensiva',
        order: 2,
      },
      {
        title: 'Google Cloud Associate Cloud Engineer',
        issuer: 'Google Cloud',
        issueDate: new Date('2024-01-10'),
        expirationDate: new Date('2026-01-10'),
        credentialId: 'GCP-345678',
        credentialUrl: 'https://cloud.google.com/certification',
        certificateFile: 'cert_gcp.pdf',
        description: 'Certificación en infraestructura en la nube',
        order: 3,
      },
    ];

    const existingCerts = await Certificate.count();
    if (existingCerts === 0) {
      await Certificate.bulkCreate(certificatesData);
      console.log('✅ Certificados creados');
    }

    // Crear proyectos
    const projectsData = [
      {
        title: 'E-Commerce Platform',
        description: 'Plataforma de comercio electrónico completa con carrito de compras, sistema de pago integrado y panel administrativo. Incluye control de inventario en tiempo real.',
        shortDescription: 'Plataforma e-commerce con React y Node.js',
        technologies: JSON.stringify(['React', 'Node.js', 'MongoDB', 'Stripe']),
        githubUrl: 'https://github.com/juanperez/ecommerce',
        liveUrl: 'https://ecommerce-demo.com',
        isPentest: false,
        order: 1,
      },
      {
        title: 'Dashboard Analytics',
        description: 'Dashboard interactivo para análisis de datos en tiempo real con gráficos dinámicos, filtros avanzados y exportación de reportes en múltiples formatos.',
        shortDescription: 'Dashboard con visualización de datos',
        technologies: JSON.stringify(['React', 'Chart.js', 'Express.js', 'PostgreSQL']),
        githubUrl: 'https://github.com/juanperez/analytics',
        liveUrl: 'https://analytics-demo.com',
        isPentest: false,
        order: 2,
      },
      {
        title: 'Security Audit Tool',
        description: 'Herramienta de auditoría de seguridad que realiza pruebas de penetración automatizadas, analiza vulnerabilidades y genera reportes detallados.',
        shortDescription: 'Herramienta de pentesting y auditoría',
        technologies: JSON.stringify(['Python', 'Bash', 'Linux']),
        githubUrl: 'https://github.com/juanperez/security-audit',
        isPentest: true,
        order: 3,
      },
      {
        title: 'Mobile App - Fitness Tracker',
        description: 'Aplicación móvil para seguimiento de actividad física con registro de entrenamientos, análisis de progreso y comunidad social.',
        shortDescription: 'App móvil para fitness y salud',
        technologies: JSON.stringify(['React Native', 'Firebase', 'Node.js']),
        githubUrl: 'https://github.com/juanperez/fitness-tracker',
        liveUrl: 'https://play.google.com/store/apps/details?id=fitness',
        isPentest: false,
        order: 4,
      },
    ];

    const existingProjects = await Project.count();
    if (existingProjects === 0) {
      const createdProjects = await Project.bulkCreate(projectsData);
      console.log('✅ Proyectos creados');

      // Crear comentarios de proyectos
      const commentsData = [
        {
          projectId: createdProjects[0].id,
          author: 'Carlos Martínez',
          email: 'carlos@example.com',
          comment: 'Excelente plataforma, muy completa y fácil de usar',
          rating: 5,
          isApproved: true,
        },
        {
          projectId: createdProjects[0].id,
          author: 'María García',
          email: 'maria@example.com',
          comment: 'La mejor solución de e-commerce que he visto',
          rating: 5,
          isApproved: true,
        },
        {
          projectId: createdProjects[1].id,
          author: 'Pedro López',
          email: 'pedro@example.com',
          comment: 'Dashboard muy intuitivo con excelentes gráficos',
          rating: 5,
          isApproved: true,
        },
        {
          projectId: createdProjects[2].id,
          author: 'Ana Rodríguez',
          email: 'ana@example.com',
          comment: 'Herramienta de seguridad muy profesional',
          rating: 5,
          isApproved: true,
        },
      ];

      await ProjectComment.bulkCreate(commentsData);
      console.log('✅ Comentarios de proyectos creados');
    }

    // Crear testimonios
    const testimonialsData = [
      {
        authorName: 'Carlos Martínez',
        authorPosition: 'CEO - Tech Startup',
        comment: 'Juan es un desarrollador excepcional. Entregó nuestro proyecto a tiempo y superó todas nuestras expectativas. Altamente recomendado.',
        rating: 5,
        order: 1,
      },
      {
        authorName: 'María García',
        authorPosition: 'Product Manager - E-Commerce Co',
        comment: 'Su atención al detalle y compromiso con la calidad es impresionante. Trabajar con Juan fue una experiencia muy profesional.',
        rating: 5,
        order: 2,
      },
      {
        authorName: 'Pedro López',
        authorPosition: 'CTO - Enterprise Solutions',
        comment: 'Experto en full stack y seguridad. Nos ayudó a implementar mejores prácticas en nuestros sistemas. Muy competente.',
        rating: 5,
        order: 3,
      },
      {
        authorName: 'Ana Rodríguez',
        authorPosition: 'Directora de Proyecto - Consultora IT',
        comment: 'Juan combina conocimiento técnico profundo con excelentes habilidades de comunicación. Un verdadero profesional.',
        rating: 5,
        order: 4,
      },
    ];

    const existingTestimonials = await Testimonial.count();
    if (existingTestimonials === 0) {
      await Testimonial.bulkCreate(testimonialsData);
      console.log('✅ Testimonios creados');
    }

    return { success: true, message: 'Base de datos poblada con datos de ejemplo' };
  } catch (error) {
    console.error('Error en seed:', error);
    throw error;
  }
};
