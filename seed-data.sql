-- Insertar datos de ejemplo para el portafolio

USE portfolio_db;

-- Insertar perfil para el admin
INSERT INTO profiles (admin_id, full_name, age, profession, description, whatsapp, email, github, linkedin, profile_picture, cv_file, created_at, updated_at)
VALUES (
  1,
  'Juan Pérez',
  28,
  'Full Stack Developer',
  'Soy un desarrollador full stack apasionado por la tecnología y la ciberseguridad. Tengo 5+ años de experiencia creando aplicaciones web escalables.',
  '+34 123 456 789',
  'juan@example.com',
  'https://github.com/juanperez',
  'https://linkedin.com/in/juanperez',
  NULL,
  NULL,
  NOW(),
  NOW()
);

-- Insertar habilidades
INSERT INTO skills (name, icon, category, `order`, created_at, updated_at) VALUES
('React', 'FaReact', 'frontend', 1, NOW(), NOW()),
('Vue.js', 'SiVuedotjs', 'frontend', 2, NOW(), NOW()),
('Tailwind CSS', 'SiTailwindcss', 'frontend', 3, NOW(), NOW()),
('JavaScript', 'SiJavascript', 'frontend', 4, NOW(), NOW()),
('TypeScript', 'SiTypescript', 'frontend', 5, NOW(), NOW()),
('Node.js', 'SiNodedotjs', 'backend', 1, NOW(), NOW()),
('Express.js', 'SiExpress', 'backend', 2, NOW(), NOW()),
('Python', 'SiPython', 'backend', 3, NOW(), NOW()),
('MySQL', 'SiMysql', 'database', 1, NOW(), NOW()),
('MongoDB', 'SiMongodb', 'database', 2, NOW(), NOW()),
('PostgreSQL', 'SiPostgresql', 'database', 3, NOW(), NOW()),
('Docker', 'SiDocker', 'tools', 1, NOW(), NOW()),
('Git', 'SiGit', 'tools', 2, NOW(), NOW()),
('Linux', 'SiLinux', 'security', 1, NOW(), NOW()),
('Penetration Testing', 'GiShieldBash', 'security', 2, NOW(), NOW());

-- Insertar certificados
INSERT INTO certificates (title, issuer, issue_date, expiration_date, credential_id, credential_url, certificate_file, certificate_image, description, `order`, created_at, updated_at) VALUES
('AWS Certified Developer Associate', 'Amazon Web Services', '2023-06-15', '2026-06-15', 'AWD-123456', 'https://aws.amazon.com/verify', 'cert_aws.pdf', NULL, 'Certificación en desarrollo con AWS', 1, NOW(), NOW()),
('Certified Ethical Hacker (CEH)', 'EC-Council', '2023-03-20', '2026-03-20', 'CEH-789012', 'https://www.eccouncil.org', 'cert_ceh.pdf', NULL, 'Especialista en seguridad ofensiva', 2, NOW(), NOW()),
('Google Cloud Associate Cloud Engineer', 'Google Cloud', '2024-01-10', '2026-01-10', 'GCP-345678', 'https://cloud.google.com/certification', 'cert_gcp.pdf', NULL, 'Certificación en infraestructura en la nube', 3, NOW(), NOW());

-- Insertar proyectos
INSERT INTO projects (title, description, short_description, cover_image, technologies, github_url, live_url, video_url, video_file, is_pentest, `order`, created_at, updated_at) VALUES
('E-Commerce Platform', 'Plataforma de comercio electrónico completa con carrito de compras, sistema de pago integrado y panel administrativo. Incluye control de inventario en tiempo real.', 'Plataforma e-commerce con React y Node.js', NULL, '["React", "Node.js", "MongoDB", "Stripe"]', 'https://github.com/juanperez/ecommerce', 'https://ecommerce-demo.com', NULL, NULL, 0, 1, NOW(), NOW()),
('Dashboard Analytics', 'Dashboard interactivo para análisis de datos en tiempo real con gráficos dinámicos, filtros avanzados y exportación de reportes en múltiples formatos.', 'Dashboard con visualización de datos', NULL, '["React", "Chart.js", "Express.js", "PostgreSQL"]', 'https://github.com/juanperez/analytics', 'https://analytics-demo.com', NULL, NULL, 0, 2, NOW(), NOW()),
('Security Audit Tool', 'Herramienta de auditoría de seguridad que realiza pruebas de penetración automatizadas, analiza vulnerabilidades y genera reportes detallados.', 'Herramienta de pentesting y auditoría', NULL, '["Python", "Bash", "Linux"]', 'https://github.com/juanperez/security-audit', NULL, NULL, NULL, 1, 3, NOW(), NOW()),
('Mobile App - Fitness Tracker', 'Aplicación móvil para seguimiento de actividad física con registro de entrenamientos, análisis de progreso y comunidad social.', 'App móvil para fitness y salud', NULL, '["React Native", "Firebase", "Node.js"]', 'https://github.com/juanperez/fitness-tracker', 'https://play.google.com/store/apps/details?id=fitness', NULL, NULL, 0, 4, NOW(), NOW());

-- Insertar comentarios de proyectos
INSERT INTO project_comments (project_id, author, email, comment, rating, is_approved, created_at, updated_at) VALUES
(1, 'Carlos Martínez', 'carlos@example.com', 'Excelente plataforma, muy completa y fácil de usar', 5, 1, NOW(), NOW()),
(1, 'María García', 'maria@example.com', 'La mejor solución de e-commerce que he visto', 5, 1, NOW(), NOW()),
(2, 'Pedro López', 'pedro@example.com', 'Dashboard muy intuitivo con excelentes gráficos', 5, 1, NOW(), NOW()),
(3, 'Ana Rodríguez', 'ana@example.com', 'Herramienta de seguridad muy profesional', 5, 1, NOW(), NOW());

-- Insertar testimonios
INSERT INTO testimonials (author_name, author_position, author_image, comment, rating, `order`, created_at, updated_at) VALUES
('Carlos Martínez', 'CEO - Tech Startup', NULL, 'Juan es un desarrollador excepcional. Entregó nuestro proyecto a tiempo y superó todas nuestras expectativas. Altamente recomendado.', 5, 1, NOW(), NOW()),
('María García', 'Product Manager - E-Commerce Co', NULL, 'Su atención al detalle y compromiso con la calidad es impresionante. Trabajar con Juan fue una experiencia muy profesional.', 5, 2, NOW(), NOW()),
('Pedro López', 'CTO - Enterprise Solutions', NULL, 'Experto en full stack y seguridad. Nos ayudó a implementar mejores prácticas en nuestros sistemas. Muy competente.', 5, 3, NOW(), NOW()),
('Ana Rodríguez', 'Directora de Proyecto - Consultora IT', NULL, 'Juan combina conocimiento técnico profundo con excelentes habilidades de comunicación. Un verdadero profesional.', 5, 4, NOW(), NOW());
