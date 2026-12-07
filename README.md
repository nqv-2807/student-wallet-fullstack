# Student Wallet — Secured Full-Stack Personal Finance Platform

A full-stack student finance & budget management application built with **Java 17 (Spring Boot 3.2)**, **Spring Security (JWT)**, **MySQL 8.0**, and **Angular 21**.

## Architecture

- **`backend/`**: Spring Boot REST API with dynamic relational schemas (`categories`, `semesters`, `students`, `transactions`, `budget_limits`), stateless JWT authentication, and Apache POI Excel export.
- **`frontend/`**: Angular 21 SPA featuring authentication guards/interceptors, semester-based transaction filtering, analytics charts, and budget limit management.

## Core Features

- **Authentication & Security:** JWT login/profile management (`JwtTokenProvider`, `JwtAuthenticationFilter`, BCrypt password hashing).
- **Dynamic Income/Expense Tracking:** Search, filter, paginate, and categorize transactions by dynamic semesters and custom categories.
- **Analytics & Excel Export:** Monthly bar stats, category breakdown charts, and `.xlsx` export via Apache POI.
- **Budget Limits:** Single and bulk upsert of category spending limits with real-time progress tracking.

## Quick Start

1. **Database & Backend:**
   - Create a MySQL database and update `backend/src/main/resources/application.properties` (see `application.properties.example`) with your MySQL password and JWT secret.
   - Run `mvn spring-boot:run` inside `backend/`.
2. **Frontend:**
   - Run `npm install && npm start` inside `frontend/`.
