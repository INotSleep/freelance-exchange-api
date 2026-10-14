-- From the database course project: migrations/000002_initial_data.sql (core tables of the exchange)

-- Profiles
INSERT INTO profiles (user_login, alt_name, name, type, description, country, status, created_at, updated_at) VALUES
    ('alex_dev', 'Alex Backend', 'Alex Developer', 'INDIVIDUAL', 'Backend developer specializing in PostgreSQL, Go and API integrations.', 'Germany', 'VERIFIED', '2026-01-15 09:20:00', '2026-03-05 12:00:00'),
    ('studio_nova', 'Nova Studio', 'Studio Nova GmbH', 'COMPANY', 'Small digital studio creating websites, dashboards and brand systems.', 'Germany', 'VERIFIED', '2026-01-16 11:40:00', '2026-03-01 10:00:00'),
    ('kate_design', 'Kate UI', 'Kate Morozova', 'INDIVIDUAL', 'UI/UX designer focused on clean web and mobile interfaces.', 'Poland', 'VERIFIED', '2026-01-20 14:00:00', '2026-02-26 15:15:00'),
    ('denis_copy', 'Den Copy', 'Denis Orlov', 'INDIVIDUAL', 'Copywriter for landing pages, product descriptions and support texts.', 'Ukraine', 'UNVERIFIED', '2026-01-22 18:20:00', '2026-01-22 18:20:00'),
    ('webcraft_agency', 'WebCraft', 'WebCraft Agency LLC', 'COMPANY', 'Agency building commercial websites, CRM systems and automation tools.', 'Netherlands', 'VERIFIED', '2026-01-25 10:10:00', '2026-03-09 09:45:00'),
    ('olga_pm', 'Olga PM', 'Olga Nikolaeva', 'INDIVIDUAL', 'Project manager helping teams plan releases and organize communication.', 'Latvia', 'UNVERIFIED', '2026-01-28 15:45:00', '2026-01-28 15:45:00'),
    ('max_mobile', 'Max Android', 'Maxim Kovalenko', 'INDIVIDUAL', 'Mobile developer working with Android, Kotlin and cross-platform integrations.', 'Czech Republic', 'VERIFIED', '2026-02-01 13:00:00', '2026-03-10 13:00:00'),
    ('fintech_lab', 'FinTech Lab', 'FinTech Lab OÜ', 'COMPANY', 'Prototype team for payment dashboards and financial automation.', 'Estonia', 'UNVERIFIED', '2026-02-04 08:45:00', '2026-02-25 16:00:00'),
    ('ira_qa', 'Ira QA', 'Irina Smirnova', 'INDIVIDUAL', 'Manual and automation QA engineer for web applications.', 'Lithuania', 'VERIFIED', '2026-02-08 18:05:00', '2026-03-11 11:30:00'),
    ('content_team', 'Content Team', 'Content Team s.r.o.', 'COMPANY', 'Team producing technical articles, documentation and product content.', 'Slovakia', 'UNVERIFIED', '2026-02-12 09:30:00', '2026-02-12 09:30:00');

-- Skills
INSERT INTO skills (name, description) VALUES
    ('PostgreSQL', 'Database schema design, query optimization and migrations.'),
    ('Go', 'Backend development and service tooling.'),
    ('JavaScript', 'Frontend and backend development with modern JavaScript.'),
    ('TypeScript', 'Typed application development for web systems.'),
    ('UI/UX', 'Interface design, usability and product flows.'),
    ('Copywriting', 'Commercial texts, landing pages and documentation.'),
    ('Project Management', 'Planning, communication and delivery control.'),
    ('Android', 'Native Android application development.'),
    ('QA', 'Manual testing, test cases and automation basics.'),
    ('Figma', 'Interface mockups, prototypes and design systems.'),
    ('Docker', 'Containerization and deployment workflows.'),
    ('API Design', 'REST API planning, documentation and integration.');

-- Profile skills
INSERT INTO profiles_skills (profile_login, skill_name) VALUES
    ('alex_dev', 'PostgreSQL'),
    ('alex_dev', 'Go'),
    ('alex_dev', 'Docker'),
    ('alex_dev', 'API Design'),
    ('studio_nova', 'JavaScript'),
    ('studio_nova', 'TypeScript'),
    ('studio_nova', 'UI/UX'),
    ('studio_nova', 'Figma'),
    ('kate_design', 'UI/UX'),
    ('kate_design', 'Figma'),
    ('denis_copy', 'Copywriting'),
    ('webcraft_agency', 'JavaScript'),
    ('webcraft_agency', 'TypeScript'),
    ('webcraft_agency', 'Docker'),
    ('olga_pm', 'Project Management'),
    ('max_mobile', 'Android'),
    ('max_mobile', 'API Design'),
    ('fintech_lab', 'PostgreSQL'),
    ('fintech_lab', 'API Design'),
    ('ira_qa', 'QA'),
    ('ira_qa', 'JavaScript'),
    ('content_team', 'Copywriting'),
    ('content_team', 'Project Management');

-- Tasks
INSERT INTO tasks (
    id,
    customer_profile_login,
    title,
    description,
    budget,
    deadline,
    status,
    created_at,
    completed_at
) VALUES
    ('70000000-0000-0000-0000-000000000001', 'studio_nova', 'Build PostgreSQL schema review report', 'Review the existing database schema and prepare a short report with risky relations and suggested indexes.', 450.00, '2026-03-15', 'COMPLETED', '2026-02-15 10:00:00', '2026-02-25 18:00:00'),
    ('70000000-0000-0000-0000-000000000002', 'webcraft_agency', 'Create landing page design', 'Design a responsive landing page for a B2B SaaS product with pricing and contact blocks.', 900.00, '2026-03-20', 'IN_PROGRESS', '2026-02-18 11:30:00', NULL),
    ('70000000-0000-0000-0000-000000000003', 'fintech_lab', 'Prototype Android payment dashboard', 'Create an Android prototype for transaction overview and payment status tracking.', 1300.00, '2026-03-28', 'OPEN', '2026-02-20 13:00:00', NULL),
    ('70000000-0000-0000-0000-000000000004', 'content_team', 'Write documentation for API endpoints', 'Prepare concise documentation for authentication, payments and task management endpoints.', 600.00, '2026-03-18', 'OPEN', '2026-02-22 15:45:00', NULL),
    ('70000000-0000-0000-0000-000000000005', 'studio_nova', 'QA checklist for release', 'Prepare smoke and regression checklist for a web release.', 350.00, '2026-03-12', 'COMPLETED', '2026-02-24 09:25:00', '2026-03-05 12:30:00'),
    ('70000000-0000-0000-0000-000000000006', 'webcraft_agency', 'Docker deployment cleanup', 'Audit Docker Compose setup and propose cleanup for volumes, networks and service naming.', 500.00, '2026-03-25', 'CANCELLED', '2026-02-27 17:00:00', NULL);

-- Task bids
INSERT INTO task_bids (
    task_id,
    executor_profile_login,
    proposal_text,
    proposed_amount,
    submitted_at,
    status,
    decided_at
) VALUES
    ('70000000-0000-0000-0000-000000000001', 'alex_dev', 'I can review the schema, FK behavior and produce a clean report.', 420.00, '2026-02-15 11:00:00', 'ACCEPTED', '2026-02-15 15:00:00'),
    ('70000000-0000-0000-0000-000000000001', 'ira_qa', 'I can check the schema from a testing and data consistency perspective.', 390.00, '2026-02-15 12:10:00', 'REJECTED', '2026-02-15 15:05:00'),
    ('70000000-0000-0000-0000-000000000002', 'kate_design', 'I will create desktop and mobile layouts in Figma.', 870.00, '2026-02-18 12:00:00', 'ACCEPTED', '2026-02-18 16:30:00'),
    ('70000000-0000-0000-0000-000000000002', 'studio_nova', 'We can support design system preparation if needed.', 950.00, '2026-02-18 14:40:00', 'WITHDRAWN', '2026-02-19 09:10:00'),
    ('70000000-0000-0000-0000-000000000003', 'max_mobile', 'I can make the Android prototype with mock screens and navigation.', 1250.00, '2026-02-20 14:00:00', 'PENDING', NULL),
    ('70000000-0000-0000-0000-000000000003', 'alex_dev', 'I can help with backend mock API for the prototype.', 500.00, '2026-02-20 15:20:00', 'PENDING', NULL),
    ('70000000-0000-0000-0000-000000000004', 'denis_copy', 'I will write clear endpoint documentation and examples.', 580.00, '2026-02-22 16:20:00', 'PENDING', NULL),
    ('70000000-0000-0000-0000-000000000004', 'content_team', 'Our team can prepare documentation and review terminology.', 620.00, '2026-02-22 17:30:00', 'PENDING', NULL),
    ('70000000-0000-0000-0000-000000000005', 'ira_qa', 'I will prepare the release checklist and smoke tests.', 330.00, '2026-02-24 10:00:00', 'ACCEPTED', '2026-02-24 13:15:00'),
    ('70000000-0000-0000-0000-000000000006', 'alex_dev', 'I can audit the Compose setup and document cleanup steps.', 480.00, '2026-02-27 18:00:00', 'REJECTED', '2026-02-28 10:00:00');

-- Reviews
INSERT INTO reviews (
    id,
    recipient_profile_login,
    author_profile_login,
    task_id,
    rating,
    review_text,
    created_at
) VALUES
    ('a0000000-0000-0000-0000-000000000001', 'alex_dev', 'studio_nova', '70000000-0000-0000-0000-000000000001', 5, 'Good schema review with clear notes about constraints and risks.', '2026-02-26 10:00:00'),
    ('a0000000-0000-0000-0000-000000000002', 'studio_nova', 'alex_dev', '70000000-0000-0000-0000-000000000001', 5, 'Clear task requirements and fast communication.', '2026-02-26 10:30:00'),
    ('a0000000-0000-0000-0000-000000000003', 'ira_qa', 'studio_nova', '70000000-0000-0000-0000-000000000005', 4, 'Checklist was useful and delivered on time.', '2026-03-05 13:00:00'),
    ('a0000000-0000-0000-0000-000000000004', 'studio_nova', 'ira_qa', '70000000-0000-0000-0000-000000000005', 5, 'Good client, clear requirements and quick replies.', '2026-03-05 13:30:00');
