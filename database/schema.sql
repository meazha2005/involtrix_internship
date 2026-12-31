-- Involtrix Technology Internship Portal Database Schema
-- Uses prefix `involtrix_internship_` to stay completely isolated from both:
--   1. Main involtrix.com site tables (`involtrix_admins`, `involtrix_sessions`, etc.)
--   2. ZTOI internship tables (`internship_*`)
-- Zero existing tables are modified or dropped.

CREATE TABLE IF NOT EXISTS `involtrix_internship_admins` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_inv_int_admins_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `involtrix_internship_domains` (
  `id` tinyint(3) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `required_tasks` tinyint(3) unsigned NOT NULL DEFAULT 2,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_inv_int_domains_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `involtrix_internship_tasks` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `domain_id` tinyint(3) unsigned NOT NULL,
  `title` varchar(200) NOT NULL,
  `description` text NOT NULL,
  `sort_order` tinyint(3) unsigned NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_inv_int_tasks_domain` (`domain_id`),
  CONSTRAINT `fk_inv_int_tasks_domain` FOREIGN KEY (`domain_id`) REFERENCES `involtrix_internship_domains` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `involtrix_internship_students` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `dob` date NOT NULL,
  `college` varchar(200) NOT NULL,
  `address` text NOT NULL,
  `domain_id` tinyint(3) unsigned NOT NULL,
  `photo_path` varchar(500) DEFAULT NULL,
  `referral_code` varchar(50) DEFAULT NULL,
  `referred_by_id` int(10) unsigned DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `email_verified` tinyint(1) NOT NULL DEFAULT 0,
  `status` enum('active','blocked') NOT NULL DEFAULT 'active',
  `tasks_completed` tinyint(3) unsigned NOT NULL DEFAULT 0,
  `certificate_status` enum('locked','payment_pending','under_review','issued') NOT NULL DEFAULT 'locked',
  `completion_email_sent` tinyint(1) unsigned DEFAULT 0,
  `registered_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_inv_int_students_email` (`email`),
  UNIQUE KEY `uq_inv_int_students_referral_code` (`referral_code`),
  KEY `fk_inv_int_students_domain` (`domain_id`),
  KEY `fk_inv_int_students_referred_by` (`referred_by_id`),
  CONSTRAINT `fk_inv_int_students_domain` FOREIGN KEY (`domain_id`) REFERENCES `involtrix_internship_domains` (`id`),
  CONSTRAINT `fk_inv_int_students_referred_by` FOREIGN KEY (`referred_by_id`) REFERENCES `involtrix_internship_students` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `involtrix_internship_student_tasks` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `student_id` int(10) unsigned NOT NULL,
  `task_id` int(10) unsigned NOT NULL,
  `assigned_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_inv_int_student_task` (`student_id`,`task_id`),
  KEY `fk_inv_int_st_task` (`task_id`),
  CONSTRAINT `fk_inv_int_st_student` FOREIGN KEY (`student_id`) REFERENCES `involtrix_internship_students` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_inv_int_st_task` FOREIGN KEY (`task_id`) REFERENCES `involtrix_internship_tasks` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `involtrix_internship_task_submissions` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `student_id` int(10) unsigned NOT NULL,
  `task_id` int(10) unsigned NOT NULL,
  `status` enum('pending','submitted','accepted','rejected') NOT NULL DEFAULT 'pending',
  `file_path` varchar(500) DEFAULT NULL,
  `rejection_reason` text DEFAULT NULL,
  `submitted_at` datetime DEFAULT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  `reviewed_by` int(10) unsigned DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_inv_int_submission_student_task` (`student_id`,`task_id`),
  KEY `idx_inv_int_submissions_status` (`status`),
  KEY `fk_inv_int_submissions_task` (`task_id`),
  KEY `fk_inv_int_submissions_reviewer` (`reviewed_by`),
  CONSTRAINT `fk_inv_int_submissions_reviewer` FOREIGN KEY (`reviewed_by`) REFERENCES `involtrix_internship_admins` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_inv_int_submissions_student` FOREIGN KEY (`student_id`) REFERENCES `involtrix_internship_students` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_inv_int_submissions_task` FOREIGN KEY (`task_id`) REFERENCES `involtrix_internship_tasks` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `involtrix_internship_chat_messages` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `student_id` int(10) unsigned NOT NULL,
  `sender_role` enum('student','admin') NOT NULL,
  `sender_id` int(10) unsigned NOT NULL,
  `content` text NOT NULL,
  `attachment_name` varchar(255) DEFAULT NULL,
  `attachment_path` varchar(500) DEFAULT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `sent_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_inv_int_chat_thread` (`student_id`,`sent_at`),
  KEY `idx_inv_int_chat_unread` (`student_id`,`is_read`),
  CONSTRAINT `fk_inv_int_chat_student` FOREIGN KEY (`student_id`) REFERENCES `involtrix_internship_students` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `involtrix_internship_payments` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `student_id` int(10) unsigned NOT NULL,
  `amount` decimal(10,2) NOT NULL DEFAULT 499.00,
  `razorpay_order_id` varchar(100) NOT NULL,
  `razorpay_payment_id` varchar(100) DEFAULT NULL,
  `razorpay_signature` varchar(100) DEFAULT NULL,
  `status` enum('pending','verified','rejected') NOT NULL DEFAULT 'pending',
  `certificate_generated` tinyint(1) NOT NULL DEFAULT 0,
  `rejection_reason` text DEFAULT NULL,
  `submitted_at` datetime NOT NULL DEFAULT current_timestamp(),
  `reviewed_at` datetime DEFAULT NULL,
  `reviewed_by` int(10) unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_inv_int_payments_order` (`razorpay_order_id`),
  KEY `idx_inv_int_payments_status` (`status`),
  KEY `fk_inv_int_payments_student` (`student_id`),
  KEY `fk_inv_int_payments_reviewer` (`reviewed_by`),
  CONSTRAINT `fk_inv_int_payments_reviewer` FOREIGN KEY (`reviewed_by`) REFERENCES `involtrix_internship_admins` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_inv_int_payments_student` FOREIGN KEY (`student_id`) REFERENCES `involtrix_internship_students` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `involtrix_internship_certificates` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `student_id` int(10) unsigned NOT NULL,
  `payment_id` int(10) unsigned NOT NULL,
  `issued_by` int(10) unsigned DEFAULT NULL,
  `cert_number` varchar(50) NOT NULL,
  `file_path` varchar(500) DEFAULT NULL,
  `issued_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_inv_int_certs_student` (`student_id`),
  UNIQUE KEY `uq_inv_int_certs_payment` (`payment_id`),
  UNIQUE KEY `uq_inv_int_certs_number` (`cert_number`),
  KEY `fk_inv_int_certs_admin` (`issued_by`),
  CONSTRAINT `fk_inv_int_certs_admin` FOREIGN KEY (`issued_by`) REFERENCES `involtrix_internship_admins` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_inv_int_certs_payment` FOREIGN KEY (`payment_id`) REFERENCES `involtrix_internship_payments` (`id`),
  CONSTRAINT `fk_inv_int_certs_student` FOREIGN KEY (`student_id`) REFERENCES `involtrix_internship_students` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `involtrix_internship_sessions` (
  `id` varchar(128) NOT NULL,
  `user_type` enum('student','admin') NOT NULL,
  `user_id` int(10) unsigned NOT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` varchar(300) DEFAULT NULL,
  `expires_at` datetime NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `idx_inv_int_sessions_user` (`user_type`,`user_id`),
  KEY `idx_inv_int_sessions_expiry` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
