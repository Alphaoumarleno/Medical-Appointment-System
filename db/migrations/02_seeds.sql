-- ============================================================
-- Medical Appointment App — Seed Data
-- Run AFTER 01_migrations.sql
-- ============================================================

-- ============================================================
-- MEDICAL CENTERS
-- ============================================================

INSERT INTO medical_centers (id, name, address, contact) VALUES
    ('11111111-0000-0000-0000-000000000001', 'Centre Médical République',  '15 Place de la République, 75011 Paris',   '01 42 00 11 11'),
    ('11111111-0000-0000-0000-000000000002', 'Clinique des Lilas',          '8 Rue des Lilas, 69003 Lyon',              '04 72 00 22 22'),
    ('11111111-0000-0000-0000-000000000003', 'Polyclinique du Sud',         '42 Avenue du Prado, 13008 Marseille',      '04 91 00 33 33');

-- ============================================================
-- SPECIALTIES
-- ============================================================

INSERT INTO specialties (id, name, description) VALUES
    ('22222222-0000-0000-0000-000000000001', 'Médecine générale',    'Soins primaires et suivi de santé général'),
    ('22222222-0000-0000-0000-000000000002', 'Cardiologie',          'Maladies du cœur et du système cardiovasculaire'),
    ('22222222-0000-0000-0000-000000000003', 'Dermatologie',         'Maladies de la peau, des cheveux et des ongles'),
    ('22222222-0000-0000-0000-000000000004', 'Pédiatrie',            'Soins médicaux dédiés aux enfants'),
    ('22222222-0000-0000-0000-000000000005', 'Orthopédie',           'Troubles musculo-squelettiques et traumatologie');

-- ============================================================
-- DOCTORS
-- ============================================================

INSERT INTO doctors (id, center_id, specialty_id, first_name, last_name, email) VALUES
    -- Centre Médical République
    ('33333333-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000001', 'Sophie',   'Martin',   'sophie.martin@centre-republique.fr'),
    ('33333333-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000002', 'Julien',   'Dupont',   'julien.dupont@centre-republique.fr'),
    ('33333333-0000-0000-0000-000000000003', '11111111-0000-0000-0000-000000000001', '22222222-0000-0000-0000-000000000003', 'Marie',    'Leroy',    'marie.leroy@centre-republique.fr'),
    -- Clinique des Lilas
    ('33333333-0000-0000-0000-000000000004', '11111111-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000001', 'Pierre',   'Bernard',  'pierre.bernard@clinique-lilas.fr'),
    ('33333333-0000-0000-0000-000000000005', '11111111-0000-0000-0000-000000000002', '22222222-0000-0000-0000-000000000004', 'Claire',   'Moreau',   'claire.moreau@clinique-lilas.fr'),
    -- Polyclinique du Sud
    ('33333333-0000-0000-0000-000000000006', '11111111-0000-0000-0000-000000000003', '22222222-0000-0000-0000-000000000005', 'Thomas',   'Petit',    'thomas.petit@polyclinique-sud.fr'),
    ('33333333-0000-0000-0000-000000000007', '11111111-0000-0000-0000-000000000003', '22222222-0000-0000-0000-000000000002', 'Isabelle', 'Simon',    'isabelle.simon@polyclinique-sud.fr');

-- ============================================================
-- DOCTOR SCHEDULES (weekly recurring availability)
-- day_of_week: 0=Lundi … 4=Vendredi
-- ============================================================

INSERT INTO doctor_schedules (doctor_id, day_of_week, start_time, end_time, slot_duration_min) VALUES
    -- Dr. Martin (Lun, Mer, Ven — slots 30min)
    ('33333333-0000-0000-0000-000000000001', 0, '09:00', '17:00', 30),
    ('33333333-0000-0000-0000-000000000001', 2, '09:00', '17:00', 30),
    ('33333333-0000-0000-0000-000000000001', 4, '09:00', '13:00', 30),
    -- Dr. Dupont (Lun–Jeu — slots 45min, cardio)
    ('33333333-0000-0000-0000-000000000002', 0, '08:30', '16:30', 45),
    ('33333333-0000-0000-0000-000000000002', 1, '08:30', '16:30', 45),
    ('33333333-0000-0000-0000-000000000002', 2, '08:30', '16:30', 45),
    ('33333333-0000-0000-0000-000000000002', 3, '08:30', '16:30', 45),
    -- Dr. Leroy (Mar, Jeu — slots 30min)
    ('33333333-0000-0000-0000-000000000003', 1, '10:00', '18:00', 30),
    ('33333333-0000-0000-0000-000000000003', 3, '10:00', '18:00', 30),
    -- Dr. Bernard (Lun–Ven — slots 30min)
    ('33333333-0000-0000-0000-000000000004', 0, '08:00', '16:00', 30),
    ('33333333-0000-0000-0000-000000000004', 1, '08:00', '16:00', 30),
    ('33333333-0000-0000-0000-000000000004', 2, '08:00', '16:00', 30),
    ('33333333-0000-0000-0000-000000000004', 3, '08:00', '16:00', 30),
    ('33333333-0000-0000-0000-000000000004', 4, '08:00', '12:00', 30),
    -- Dr. Moreau (Lun, Mer, Ven — pédiatrie, slots 30min)
    ('33333333-0000-0000-0000-000000000005', 0, '09:00', '17:00', 30),
    ('33333333-0000-0000-0000-000000000005', 2, '09:00', '17:00', 30),
    ('33333333-0000-0000-0000-000000000005', 4, '09:00', '17:00', 30),
    -- Dr. Petit (Lun–Ven — orthopédie, slots 60min)
    ('33333333-0000-0000-0000-000000000006', 0, '08:00', '17:00', 60),
    ('33333333-0000-0000-0000-000000000006', 1, '08:00', '17:00', 60),
    ('33333333-0000-0000-0000-000000000006', 2, '08:00', '17:00', 60),
    ('33333333-0000-0000-0000-000000000006', 3, '08:00', '17:00', 60),
    ('33333333-0000-0000-0000-000000000006', 4, '08:00', '12:00', 60),
    -- Dr. Simon (Mer, Ven — cardio, slots 45min)
    ('33333333-0000-0000-0000-000000000007', 2, '09:00', '17:00', 45),
    ('33333333-0000-0000-0000-000000000007', 4, '09:00', '17:00', 45);

-- ============================================================
-- ABSENCES (current / upcoming for realistic test data)
-- Use relative dates to keep seeds always fresh
-- ============================================================

INSERT INTO absences (doctor_id, start_date, end_date, reason, notes) VALUES
    -- Dr. Dupont en congés cette semaine
    ('33333333-0000-0000-0000-000000000002',
        CURRENT_DATE,
        CURRENT_DATE + INTERVAL '5 days',
        'congés',
        'Vacances d''été'),
    -- Dr. Leroy malade demain
    ('33333333-0000-0000-0000-000000000003',
        CURRENT_DATE + INTERVAL '1 day',
        CURRENT_DATE + INTERVAL '2 days',
        'maladie',
        NULL),
    -- Dr. Moreau absent la semaine prochaine
    ('33333333-0000-0000-0000-000000000005',
        CURRENT_DATE + INTERVAL '7 days',
        CURRENT_DATE + INTERVAL '11 days',
        'autre',
        'Formation continue');

-- ============================================================
-- USERS (bonus: authentication)
-- Passwords are bcrypt hashes of 'password123'
-- ============================================================

INSERT INTO users (id, email, hashed_password, full_name, role) VALUES
    ('44444444-0000-0000-0000-000000000001',
        'admin@medical-app.fr',
        '$2b$12$IbJVSzmkvNEEcHbcTfYyY.2uw8u68ZEGTrf9TjpA7MomYECf8SC.C',
        'Admin Système',
        'admin'),
    ('44444444-0000-0000-0000-000000000002',
        'patient@example.fr',
        '$2b$12$IbJVSzmkvNEEcHbcTfYyY.2uw8u68ZEGTrf9TjpA7MomYECf8SC.C',
        'Jean Dupuis',
        'patient');

-- ============================================================
-- SAMPLE APPOINTMENTS
-- ============================================================

INSERT INTO appointments (doctor_id, patient_name, patient_email, patient_phone, appointment_datetime, status) VALUES
    ('33333333-0000-0000-0000-000000000001',
        'Alice Fontaine', 'alice.fontaine@email.fr', '06 12 34 56 78',
        CURRENT_TIMESTAMP + INTERVAL '2 days' + INTERVAL '9 hours',
        'confirmed'),
    ('33333333-0000-0000-0000-000000000001',
        'Bob Renard', 'bob.renard@email.fr', NULL,
        CURRENT_TIMESTAMP + INTERVAL '2 days' + INTERVAL '9 hours 30 minutes',
        'pending'),
    ('33333333-0000-0000-0000-000000000004',
        'Lucie Garnier', 'lucie.garnier@email.fr', '07 98 76 54 32',
        CURRENT_TIMESTAMP + INTERVAL '3 days' + INTERVAL '10 hours',
        'confirmed'),
    ('33333333-0000-0000-0000-000000000006',
        'Marc Tissot', 'marc.tissot@email.fr', '06 55 44 33 22',
        CURRENT_TIMESTAMP + INTERVAL '5 days' + INTERVAL '8 hours',
        'pending');

