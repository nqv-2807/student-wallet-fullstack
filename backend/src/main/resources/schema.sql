-- ============================================================
-- Student Wallet — MySQL 8.0 Schema
-- Dữ liệu động: categories & semesters là bảng riêng
-- ============================================================

CREATE DATABASE IF NOT EXISTS student_wallet
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE student_wallet;

-- ── CATEGORIES ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    code             VARCHAR(50)  NOT NULL UNIQUE COMMENT 'HOC_PHI, TAI_LIEU …',
    name             VARCHAR(100) NOT NULL,
    description      VARCHAR(255),
    color            VARCHAR(10)  DEFAULT '#6B7280',
    icon             VARCHAR(50)  DEFAULT 'tag',
    applicable_type  ENUM('THU','CHI','BOTH') NOT NULL DEFAULT 'BOTH',
    is_system        BOOLEAN NOT NULL DEFAULT TRUE,
    is_active        BOOLEAN NOT NULL DEFAULT TRUE,
    display_order    INT DEFAULT 99,
    created_at       DATETIME(6) NOT NULL,
    INDEX idx_cat_code (code),
    INDEX idx_cat_type (applicable_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── SEMESTERS ───────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS semesters (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    name             VARCHAR(60)  NOT NULL UNIQUE COMMENT 'Học kỳ 1 2026-2027',
    short_name       VARCHAR(20),
    start_date       DATE,
    end_date         DATE,
    academic_year    VARCHAR(20),
    semester_number  INT COMMENT '1=HK1, 2=HK2, 3=Hè',
    is_current       BOOLEAN DEFAULT FALSE,
    created_at       DATETIME(6) NOT NULL,
    INDEX idx_sem_current (is_current)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── STUDENTS ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS students (
    id                     BIGINT AUTO_INCREMENT PRIMARY KEY,
    mssv                   VARCHAR(20)  NOT NULL UNIQUE,
    full_name              VARCHAR(100) NOT NULL,
    email                  VARCHAR(150) NOT NULL UNIQUE,
    password_hash          VARCHAR(255) NOT NULL,
    faculty                VARCHAR(100),
    avatar_index           INT DEFAULT 0,
    email_report_enabled   BOOLEAN DEFAULT TRUE,
    budget_alert_threshold INT DEFAULT 90,
    current_semester_id    BIGINT COMMENT 'FK → semesters.id (học kỳ hiện tại)',
    two_fa_enabled         BOOLEAN DEFAULT FALSE,
    created_at             DATETIME(6) NOT NULL,
    updated_at             DATETIME(6),
    FOREIGN KEY (current_semester_id) REFERENCES semesters(id) ON DELETE SET NULL,
    INDEX idx_stu_mssv  (mssv),
    INDEX idx_stu_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── TRANSACTIONS ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS transactions (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id       BIGINT       NOT NULL,
    semester_id      BIGINT       NOT NULL COMMENT 'FK → semesters.id',
    category_id      BIGINT       NOT NULL COMMENT 'FK → categories.id',
    title            VARCHAR(200) NOT NULL,
    note             TEXT,
    amount           DECIMAL(15,0) NOT NULL COMMENT 'Luôn dương',
    transaction_type ENUM('THU','CHI') NOT NULL,
    transaction_date DATETIME     NOT NULL,
    status           ENUM('COMPLETED','PENDING') NOT NULL DEFAULT 'COMPLETED',
    created_at       DATETIME(6)  NOT NULL,
    updated_at       DATETIME(6),
    FOREIGN KEY (student_id)  REFERENCES students(id)   ON DELETE CASCADE,
    FOREIGN KEY (semester_id) REFERENCES semesters(id)  ON DELETE RESTRICT,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
    INDEX idx_tx_stu_sem  (student_id, semester_id),
    INDEX idx_tx_date     (transaction_date),
    INDEX idx_tx_category (category_id),
    INDEX idx_tx_type     (transaction_type),
    INDEX idx_tx_status   (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ── BUDGET_LIMITS ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS budget_limits (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id    BIGINT NOT NULL,
    category_id   BIGINT NOT NULL,
    semester_id   BIGINT NOT NULL,
    limit_amount  DECIMAL(15,0) NOT NULL,
    created_at    DATETIME(6) NOT NULL,
    updated_at    DATETIME(6),
    FOREIGN KEY (student_id)  REFERENCES students(id)   ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
    FOREIGN KEY (semester_id) REFERENCES semesters(id)  ON DELETE RESTRICT,
    UNIQUE KEY uk_budget (student_id, category_id, semester_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
