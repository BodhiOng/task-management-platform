# Full-Stack Developer Technical Assessment

## Overview

This assessment evaluates your ability to design and build a full-stack web application using **Next.js** and **NestJS**.

You have **4–6 hours** to complete this task. You are expected to make your own architecture, data modeling, and implementation based on what you consider best practice.

---

## Project Goal: Task Management Platform

Build a task management web application that supports user authentication, role-based access, task workflows, and website event tracking.

### Core Tech Stack

- **Frontend**: Next.js (TypeScript/JavaScript)
- **Backend**: NestJS (TypeScript/JavaScript)
- **Databases**: Both a **SQL** database (PostgreSQL, MySQL, or SQL Server) and a **NoSQL** database (MongoDB)
- **Version Control**: Git

---

## Requirements

### 1. Database Design

- Use both a relational (SQL) and a non-relational (NoSQL) database where each fits best.
- Design the data models, relationships, and optimizations needed to support users, tasks, comments, and event tracking.
- Provide schema/migration files and sample seed data so the app can be tested easily.

### 2. Backend (NestJS)

- Design and build RESTful APIs to support the application's core workflows.
- Implement user authentication and authorization (different user roles should have appropriate access levels).
- Support managing tasks and comments, including pagination, filtering, searching, and sorting.
- Support collecting and reviewing website event tracking data.
- Apply practices that keep the backend secure, maintainable, and performant.

### 3. Frontend (Next.js)

- Build a clean, responsive, and user-friendly interface across desktop and mobile screens.
- Support user login/registration and protected pages.
- Provide a task management interface covering creating, viewing, updating, deleting, filtering, searching, and commenting on tasks.
- Implement website event tracking for meaningful user actions, and include a way to verify that events are being captured accurately.

### 4. Code Quality, Testing & Documentation

- Use Git throughout your work so your development process is easy to follow.
- Add tests for the areas of the backend and frontend you consider most important.
- Include a `README.md` with clear instructions on how to set up and run the project, databases, and tests.
- Provide API documentation and a short summary of your key design decisions, trade-offs, and how event tracking can be verified.

---

## Optional

If you have extra time, you may explore any of the following:

- Performance, caching, or scalability improvements
- Additional security enhancements
- Demonstrating familiarity with **PHP (e.g., Laravel)** or integrating with a legacy system
- Demonstrating familiarity with another frontend framework (**Vue.js** or **Angular**)

---

## Submission

Please submit:
A Git repository link (or archive with `.git` history included) containing your source code, database files/seeders, and documentation.

---

_Note: Focus on clean, working, maintainable code rather than trying to build everything. If you make trade-offs due to time constraints, briefly note them in your documentation._
