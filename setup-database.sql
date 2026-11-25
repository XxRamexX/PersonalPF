# Script SQL para crear la base de datos

CREATE DATABASE IF NOT EXISTS portfolio_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE portfolio_db;

-- Esta tabla será creada automáticamente por Sequelize
-- pero aquí está la estructura de referencia

CREATE TABLE IF NOT EXISTS admins (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL, --cambiar por hash de bcrypt
  email VARCHAR(255) UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS profiles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  admin_id INT NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  age INT,--cambiar a fecha de nacimiento
  profession VARCHAR(255),
  description TEXT,
  whatsapp VARCHAR(20),
  email VARCHAR(255),
  github VARCHAR(255),
  linkedin VARCHAR(255),
  profile_picture VARCHAR(255),
  cv_file VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS skills (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) UNIQUE NOT NULL,
  icon VARCHAR(255),
  category ENUM('frontend', 'backend', 'database', 'tools', 'security', 'other'),
  `order` INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS certificates (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  issuer VARCHAR(255) NOT NULL,
  issue_date DATE,
  expiration_date DATE,
  credential_id VARCHAR(255),
  credential_url VARCHAR(500),
  certificate_file VARCHAR(255) NOT NULL,
  certificate_image VARCHAR(255),
  description TEXT,
  `order` INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS projects (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  short_description VARCHAR(500),
  cover_image VARCHAR(255),
  technologies JSON,
  github_url VARCHAR(500),
  live_url VARCHAR(500),
  video_url VARCHAR(500),
  video_file VARCHAR(255),
  is_pentest BOOLEAN DEFAULT FALSE,
  `order` INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS project_comments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  project_id INT NOT NULL,
  author VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  comment TEXT NOT NULL,
  rating INT CHECK (rating >= 1 AND rating <= 5),
  is_approved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS testimonials (
  id INT PRIMARY KEY AUTO_INCREMENT,
  author_name VARCHAR(255) NOT NULL,
  author_position VARCHAR(255) NOT NULL,
  author_image VARCHAR(255),
  comment TEXT NOT NULL,
  rating INT CHECK (rating >= 1 AND rating <= 5),
  `order` INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Índices para mejor rendimiento
CREATE INDEX idx_admin_id ON profiles(admin_id);
CREATE INDEX idx_project_id ON project_comments(project_id);
CREATE INDEX idx_skill_order ON skills(`order`);
CREATE INDEX idx_cert_order ON certificates(`order`);
CREATE INDEX idx_project_order ON projects(`order`);
CREATE INDEX idx_testimonial_order ON testimonials(`order`);

-- El administrador se crea desde la API con las credenciales configuradas
-- en server/.env; la contraseña se almacena con bcrypt.
-- INSERT INTO admins (username, password, email) VALUES 
-- ('admin', '$2b$10$...', 'admin@portfolio.com');

SHOW TABLES;
SHOW DATABASES;
