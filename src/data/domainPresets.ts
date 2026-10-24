import { ZenithBlueprint } from '@/types/blueprint';
export { RESTAURANT_BLUEPRINT } from './restaurantBlueprint';

export interface DomainPresetMeta {
  id: string;
  name: string;
  category: string;
  badge: string;
  description: string;
  prompt: string;
}

export const DOMAIN_PRESETS_META: DomainPresetMeta[] = [
  {
    id: 'restaurant-app',
    name: 'Restaurant App & Live Table Booking',
    category: 'FoodTech & Hospitality',
    badge: 'Featured Showcase',
    description: 'Live QR ordering, table booking, PostgreSQL schemas, Redis pub/sub kitchen display & Stripe.',
    prompt: 'Build a restaurant app with live ordering and table booking.'
  },
  {
    id: 'hostel-mgmt',
    name: 'Smart University Hostel Management',
    category: 'Campus & Education',
    badge: 'PIET Showcase',
    description: 'Student registration, room allocation, visitor pass, mess menu, fee payment & biometric integration.',
    prompt: 'Build a Smart University Hostel Management System with student registration, room allocation, visitor approval, complaint management, mess menu, fee payment, biometric attendance integration, emergency SOS, and notifications. Support Students, Wardens, Security Guards, and Administrators. Include role-based access control, analytics, and cloud deployment planning.'
  },
  {
    id: 'ecommerce',
    name: 'E-Commerce Marketplace',
    category: 'Retail & Commerce',
    badge: 'High Throughput',
    description: 'Multi-vendor catalog, real-time inventory locking, checkout pipeline, payment webhook & order tracking.',
    prompt: 'Build a high-scale B2C/B2B Multi-Vendor E-Commerce Platform featuring elastic product catalog search, real-time distributed cart and inventory reservation, Stripe/Razorpay payment gateway integration, order orchestration state machine, vendor settlement engine, and automated logistics tracking.'
  },
  {
    id: 'fintech',
    name: 'Fintech & Digital Ledger',
    category: 'Banking & Financial',
    badge: 'Zero-Loss Ledger',
    description: 'Double-entry accounting, wallet balances, fraud detection, PCI-DSS compliance & high-frequency settlement.',
    prompt: 'Design a high-security Fintech Core Banking and Digital Wallet Platform featuring immutable double-entry ledger bookkeeping, ACID multi-currency transaction processing, real-time rule-based AML/fraud anomaly detection, PCI-DSS certified tokenization, and instant webhook settlements.'
  },
  {
    id: 'saas',
    name: 'B2B SaaS Multi-Tenant Analytics',
    category: 'Enterprise SaaS',
    badge: 'Multi-Tenant',
    description: 'Row-level security, tenant isolation, subscription billing, API rate limiting & event stream telemetry.',
    prompt: 'Design an enterprise Multi-Tenant B2B SaaS Collaboration and Analytics Platform with schema-per-tenant or row-level tenant isolation, Stripe subscription billing, RBAC/SAML SSO authentication, rate-limited public developer API, and real-time dashboard analytics pipeline.'
  },
  {
    id: 'healthcare',
    name: 'Healthcare AI & Telemedicine',
    category: 'HealthTech & AI',
    badge: 'HIPAA Compliant',
    description: 'FHIR compliant health records, encrypted video consultations, symptom triage AI & e-prescriptions.',
    prompt: 'Architect a HIPAA and FHIR compliant Healthcare AI and Telemedicine Platform with end-to-end encrypted WebRTC doctor consultations, patient electronic health records (EHR), automated AI-assisted diagnostic symptom triage, digital e-prescription signing, and lab integration.'
  },
  {
    id: 'ridesharing',
    name: 'Ride Sharing & Geo-Dispatch',
    category: 'Mobility & Logistics',
    badge: 'Real-Time Geo',
    description: 'H3 geospatial indexing, sub-second driver matching, dynamic surge pricing & live GPS tracking.',
    prompt: 'Architect a real-time On-Demand Ride Sharing and Logistics Dispatch System with geospatial indexing using Uber H3/PostGIS, sub-second driver-passenger proximity matching, dynamic machine-learning surge pricing, WebSockets live GPS vehicle tracking, and automated trip fare calculation.'
  },
  {
    id: 'videostreaming',
    name: 'Video Streaming & Content Delivery',
    category: 'Media & Entertainment',
    badge: 'Adaptive Bitrate',
    description: 'HLS/DASH video ingestion, distributed FFmpeg transcoding, edge caching & personalized recommendation.',
    prompt: 'Build an ultra-low latency Video-on-Demand (VOD) and Live Streaming Platform with distributed FFmpeg transcode workers, HLS/DASH adaptive bitrate packaging, global CDN edge caching, DRM token verification, and collaborative recommendation feeds.'
  }
];

export const HOSTEL_BLUEPRINT: ZenithBlueprint = {
  metadata: {
    blueprintId: 'zenith-hostel-g32-001',
    createdAt: new Date().toISOString(),
    ideaPrompt: 'Build a Smart University Hostel Management System with student registration, room allocation, visitor approval, complaint management, mess menu, fee payment, biometric attendance integration, emergency SOS, and notifications. Support Students, Wardens, Security Guards, and Administrators. Include role-based access control, analytics, and cloud deployment planning.',
    domainPreset: 'hostel-mgmt',
    engineUsed: 'deterministic-fallback',
    version: '2.1.0',
    institution: 'Panipat Institute of Engineering & Technology (PIET)',
    team: 'Group G-32 (Dheeraj Kaushik & Komal)'
  },
  requirements: {
    projectTitle: 'Smart University Hostel Management & Security Platform',
    tagline: 'Automated Room Allocation, Biometric Attendance, Visitor Gate Pass & Incident Tracking',
    domain: 'Higher Education Campus Infrastructure',
    problemStatement: 'Campus residential hostels suffer from fragmented manual logbooks, opaque room allocations, unverified visitor access, delayed maintenance resolutions, and disconnected fee ledgers.',
    solutionOverview: 'A unified campus residential operating platform integrating role-based web portals with IoT biometric turnstiles, automated room inventory workflows, real-time emergency SOS broadcast, and digital mess ticketing.',
    targetUsers: [
      {
        role: 'Hostel Student',
        description: 'Resident student pursuing degree at PIET',
        responsibilities: ['Submit room preference', 'Log maintenance complaints', 'Generate digital gate passes', 'Pay hostel & mess dues', 'Trigger SOS alerts'],
        accessLevel: 'User',
        authMethod: 'OAuth2 / Student ID + JWT Session'
      },
      {
        role: 'Hostel Warden',
        description: 'Faculty in charge of hostel blocks',
        responsibilities: ['Approve/reject room allocations', 'Review disciplinary incidents', 'Authorize overnight leaves', 'Monitor daily curfew attendance'],
        accessLevel: 'Privileged',
        authMethod: 'MFA (Email OTP + Password)'
      },
      {
        role: 'Security Guard',
        description: 'Main campus gate and hostel gate personnel',
        responsibilities: ['Scan visitor QR codes', 'Verify student biometric checkout/checkin', 'Receive instant emergency SOS alerts'],
        accessLevel: 'Privileged',
        authMethod: 'Hardware Terminal PIN / Web Tablet JWT'
      },
      {
        role: 'Chief Administrator',
        description: 'Director of Student Welfare and Finance Office',
        responsibilities: ['Configure room inventories and fee schedules', 'Access campus-wide compliance audits', 'Manage staff roles'],
        accessLevel: 'Admin',
        authMethod: 'Hardware Security Key / TOTP Authenticator'
      }
    ],
    functionalRequirements: [
      { id: 'FR-01', module: 'Onboarding & Allocation', title: 'Automated Room Allocation Engine', description: 'Students select preferences; system matches available capacity based on academic year and gender with warden approval.', priority: 'Must Have', userRole: 'Hostel Student' },
      { id: 'FR-02', module: 'Access Control', title: 'IoT Biometric Attendance Sync', description: 'Biometric turnstile hardware pushes timestamped entry/exit logs via secure MQTT/HTTPS webhook to detect curfew breaches.', priority: 'Must Have', userRole: 'Security Guard' },
      { id: 'FR-03', module: 'Visitor Management', title: 'Visitor Pass with Dynamic QR Code', description: 'Students register visitors; warden approves; visitor receives time-bound QR code scanned at security checkpoint.', priority: 'Must Have', userRole: 'Hostel Student' },
      { id: 'FR-04', module: 'Maintenance & Facilities', title: 'SLA-Tracked Complaint Ticketing', description: 'Lodge plumbing, electrical, or internet issues with photo attachments and track plumber/electrician resolution SLA.', priority: 'Should Have', userRole: 'Hostel Student' },
      { id: 'FR-05', module: 'Finance & Dining', title: 'Mess Menu & Digital Meal QR Token', description: 'Weekly dynamic dietary menu display with QR-based meal redemption to eliminate dining hall food wastage.', priority: 'Should Have', userRole: 'Hostel Student' },
      { id: 'FR-06', module: 'Emergency Operations', title: 'One-Touch Instant SOS Broadcast', description: 'Instant geolocation and room beacon push to wardens, security guard desk, and campus medical response team within 2 seconds.', priority: 'Must Have', userRole: 'Hostel Student' }
    ],
    nonFunctionalRequirements: [
      { category: 'Performance', metric: 'p95 API Latency', target: '< 180ms', rationale: 'Critical for high-frequency morning/evening biometric attendance gate synchronization.' },
      { category: 'Availability', metric: 'Uptime SLA', target: '99.9%', rationale: 'Access control and emergency SOS systems must operate reliably 24/7/365.' },
      { category: 'Security', metric: 'Data Encryption', target: 'AES-256 at rest, TLS 1.3 in transit', rationale: 'Student PII, guardian contact info, and biometric hash vectors must be rigorously protected.' },
      { category: 'Scalability', metric: 'Concurrent Gate Scans', target: '1,500 requests/minute', rationale: 'Curfew rush hour between 8:00 PM and 8:30 PM across all hostel blocks.' },
      { category: 'Compliance', metric: 'Campus Safety & Audit', target: '100% Immutable visitor log retention for 365 days', rationale: 'University statutory safety audits and law-enforcement compliance.' }
    ],
    constraints: [
      'Zero central database for the planning engine itself (Zenith operates in-memory per session).',
      'The planned hostel software requires integration with legacy ZKTeco/Hikvision biometric hardware via edge gateway.',
      'Offline caching on security guard handheld tablets in case of campus Wi-Fi blips.'
    ],
    assumptions: [
      'Campus network provides at least 50 Mbps dedicated backhaul to hostel blocks.',
      'Every resident student possesses a smartphone or RFID-enabled smart campus card.'
    ],
    acceptanceCriteria: [
      'Curfew non-return report automatically generated for wardens at 8:35 PM daily.',
      'Room allocation prevents overbooking through database row-level locking (SELECT FOR UPDATE).',
      'Gate pass QR codes expire after single scan or 30 minutes past departure window.'
    ]
  },
  architecture: {
    style: 'Event-Driven Architecture',
    summary: 'A resilient event-driven microservices architecture separating synchronous web traffic from asynchronous IoT biometric streams, payment webhooks, and push notification dispatches.',
    diagramMermaid: `flowchart TB
    subgraph Clients["Client Tier"]
      A[Student Web & Mobile PWA]
      B[Warden & Admin Dashboard]
      C[Security Guard Tablet UI]
      D[Biometric IoT Turnstile Gateways]
    end

    subgraph Gateway["Edge & Gateway Tier"]
      E[Cloudflare Edge CDN / WAF]
      F[Envoy API Gateway & Rate Limiter]
    end

    subgraph Services["Core Microservices Tier"]
      G[Auth & RBAC Service]
      H[Student & Room Allocation Service]
      I[Attendance & Biometric Processor]
      J[Visitor Pass Service]
      K[Complaint & SLA Tracker]
      L[Emergency SOS Dispatcher]
    end

    subgraph Messaging["Event Streaming & Queue Tier"]
      M[(Apache Kafka / RabbitMQ Event Bus)]
      N[Notification Worker - FCM / SMS]
    end

    subgraph DataTier["Data & Cache Tier"]
      O[(PostgreSQL 16 Primary DB)]
      P[(Redis Cluster - Session & Token Cache)]
      Q[(MinIO / S3 - Photo & Doc Storage)]
    end

    Clients --> E
    E --> F
    F --> G
    F --> H
    F --> I
    F --> J
    F --> K
    F --> L

    I --> M
    L --> M
    M --> N

    G --> P
    H --> O
    I --> O
    J --> O
    K --> O
    K --> Q
    L --> P`,
    components: [
      { name: 'Student & Warden Web App', tier: 'Client', technology: 'Next.js 16, React, Tailwind CSS', responsibility: 'Responsive responsive portals for students, wardens, and campus administration.', scalingStrategy: 'Static CDN assets with serverless edge rendering.' },
      { name: 'Envoy API Gateway', tier: 'API Gateway', technology: 'Envoy Proxy / Traefik', responsibility: 'SSL termination, JWT validation, IP rate limiting, and reverse proxy routing.', scalingStrategy: 'Horizontal autoscaling behind AWS Application Load Balancer.' },
      { name: 'Biometric Attendance Ingestion Engine', tier: 'Core Service', technology: 'Node.js / Go microservice', responsibility: 'Ingests high-frequency TCP/MQTT biometric logs from turnstile controllers.', scalingStrategy: 'Autoscales up during peak morning and curfew hours (7:30 - 8:30 PM).' },
      { name: 'Room Allocation & Lease Service', tier: 'Core Service', technology: 'NestJS / TypeScript', responsibility: 'Maintains room inventory, bed occupancy state, and roommate compatibility matching.', scalingStrategy: 'Standard horizontal pod autoscaling (HPA) on Kubernetes.' },
      { name: 'PostgreSQL Relational DB', tier: 'Data Storage', technology: 'PostgreSQL 16 with TimescaleDB extension', responsibility: 'ACID store for student profiles, room allocations, financial ledger, and time-series attendance records.', scalingStrategy: 'Primary-Replica configuration with PgBouncer connection pooling.' },
      { name: 'Redis Cache & Event Broker', tier: 'Cache', technology: 'Redis 7.2 Cluster', responsibility: 'Token blacklisting, active session storage, turnstile status heartbeat, and real-time SOS pub/sub.', scalingStrategy: 'Multi-AZ replication with automatic failover.' }
    ],
    dataFlowSteps: [
      { step: 1, from: 'Student App', to: 'API Gateway', protocol: 'HTTPS / REST', payload: 'POST /api/v1/gate-passes with visitor details' },
      { step: 2, from: 'API Gateway', to: 'Visitor Pass Service', protocol: 'gRPC', payload: 'Validated JWT claims + visitor request payload' },
      { step: 3, from: 'Visitor Pass Service', to: 'Kafka Event Bus', protocol: 'AMQP / TCP', payload: 'VisitorPassCreatedEvent (triggers warden approval push)' },
      { step: 4, from: 'Warden App', to: 'Visitor Pass Service', protocol: 'HTTPS / REST', payload: 'PATCH /api/v1/gate-passes/:id/approve' },
      { step: 5, from: 'Visitor Pass Service', to: 'Security Guard Tablet', protocol: 'WebSocket', payload: 'QR payload broadcast with gate authorization pass' }
    ],
    techStackMatrix: [
      { category: 'Frontend Web & PWA', primaryChoice: 'Next.js 16 + React + Tailwind CSS', alternatives: ['Vite + React SPA', 'Flutter Web'], justification: 'App Router provides fast server-side rendering for administrative dashboards and lightweight PWA bundling for student mobile access.' },
      { category: 'Backend Application', primaryChoice: 'Node.js with TypeScript & NestJS', alternatives: ['Go (Golang)', 'Python Fastify'], justification: 'Enterprise modular structure, strong TypeScript typing shared with frontend, and native microservice transport decorators.' },
      { category: 'Primary Database', primaryChoice: 'PostgreSQL 16', alternatives: ['MySQL 8.4', 'MongoDB'], justification: 'Strict ACID relational integrity required for room allocations, foreign key enforcement, and JSONB flexibility for dynamic forms.' },
      { category: 'Cache & Pub/Sub', primaryChoice: 'Redis Cluster 7.2', alternatives: ['Memcached', 'AWS ElastiCache'], justification: 'Sub-millisecond latency for token verification and built-in pub/sub primitives for instant emergency SOS alerts.' },
      { category: 'Containerization & Orchestration', primaryChoice: 'Docker + Kubernetes (K8s)', alternatives: ['AWS ECS Fargate', 'Docker Swarm'], justification: 'Standard industry portability allowing deployment on local campus bare-metal servers or cloud providers (AWS/GCP).' }
    ],
    keyDesignDecisions: [
      { decision: 'Decoupled Biometric Stream via Kafka', justification: 'Hardware biometric turnstiles generate bursts of hundreds of logs per minute during curfew. Decoupling protects the main database from connection spikes.', tradeOff: 'Introduces minor eventual consistency (< 500ms) for dashboard reporting.' },
      { decision: 'Row-Level Locking on Bed Allocations', justification: 'Prevents race conditions where two students simultaneously reserve the last remaining single-occupancy hostel room.', tradeOff: 'Slightly higher transaction latency during initial semester room selection rush.' }
    ]
  },
  database: {
    engine: 'PostgreSQL',
    summary: 'A 3NF normalized relational schema enforcing foreign-key integrity between hostel blocks, rooms, student tenancies, biometric attendance logs, and financial ledger payments.',
    normalizationLevel: 'Third Normal Form (3NF) with optimized index paths for time-series attendance queries.',
    indexingStrategy: 'B-Tree indexes on all foreign keys; Compound index on (student_id, scanned_at) for rapid attendance history; Unique index on (room_id, bed_number) to prevent double occupancy.',
    diagramMermaid: `erDiagram
    HOSTEL_BLOCK ||--o{ ROOM : contains
    ROOM ||--o{ BED : contains
    STUDENT ||--o| BED : occupies
    STUDENT ||--o{ ATTENDANCE_LOG : records
    STUDENT ||--o{ GATE_PASS : requests
    STUDENT ||--o{ COMPLAINT : submits
    STUDENT ||--o{ FEE_PAYMENT : makes
    WARDEN ||--o{ HOSTEL_BLOCK : manages
    SECURITY_GUARD ||--o{ ATTENDANCE_LOG : audits

    HOSTEL_BLOCK {
        uuid id PK
        varchar block_name
        varchar gender_type
        int total_floors
        int total_rooms
        uuid warden_id FK
    }

    ROOM {
        uuid id PK
        uuid block_id FK
        varchar room_number
        int floor_number
        int capacity
        varchar room_type
    }

    BED {
        uuid id PK
        uuid room_id FK
        varchar bed_number
        varchar status
        uuid student_id FK
    }

    STUDENT {
        uuid id PK
        varchar roll_number UK
        varchar full_name
        varchar email UK
        varchar phone_number
        varchar guardian_phone
        varchar biometric_hash
        boolean is_active
    }

    ATTENDANCE_LOG {
        uuid id PK
        uuid student_id FK
        varchar checkpoint_type
        timestamp scanned_at
        varchar status
        uuid verified_by FK
    }

    GATE_PASS {
        uuid id PK
        uuid student_id FK
        varchar visitor_name
        varchar pass_type
        timestamp valid_from
        timestamp valid_until
        varchar approval_status
        uuid approved_by FK
    }

    COMPLAINT {
        uuid id PK
        uuid student_id FK
        varchar category
        text description
        varchar priority
        varchar status
        timestamp resolved_at
    }

    FEE_PAYMENT {
        uuid id PK
        uuid student_id FK
        decimal amount
        varchar transaction_ref UK
        varchar payment_status
        timestamp paid_at
    }`,
    tables: [
      {
        name: 'hostel_blocks',
        description: 'Physical campus residential buildings (e.g. Block A - Boys, Block B - Girls)',
        columns: [
          { name: 'id', type: 'UUID', isPrimary: true, isForeign: false, isNullable: false, defaultValue: 'gen_random_uuid()', description: 'Unique block identifier' },
          { name: 'block_name', type: 'VARCHAR(64)', isPrimary: false, isForeign: false, isNullable: false, description: 'Display name e.g. Aravali Boys Hostel' },
          { name: 'gender_type', type: 'VARCHAR(16)', isPrimary: false, isForeign: false, isNullable: false, description: 'MALE, FEMALE, or CO-ED' },
          { name: 'warden_id', type: 'UUID', isPrimary: false, isForeign: true, references: 'wardens(id)', isNullable: true, description: 'Faculty warden assigned to block' }
        ],
        indexes: [{ name: 'idx_blocks_name', columns: ['block_name'], type: 'UNIQUE' }],
        relationships: [{ type: '1:N', targetTable: 'rooms', foreignKey: 'block_id', onDelete: 'CASCADE' }]
      },
      {
        name: 'rooms',
        description: 'Individual residential units inside a hostel block',
        columns: [
          { name: 'id', type: 'UUID', isPrimary: true, isForeign: false, isNullable: false, defaultValue: 'gen_random_uuid()', description: 'Unique room ID' },
          { name: 'block_id', type: 'UUID', isPrimary: false, isForeign: true, references: 'hostel_blocks(id)', isNullable: false, description: 'Hostel block reference' },
          { name: 'room_number', type: 'VARCHAR(16)', isPrimary: false, isForeign: false, isNullable: false, description: 'Room identifier (e.g. 304-B)' },
          { name: 'capacity', type: 'INT', isPrimary: false, isForeign: false, isNullable: false, defaultValue: '2', description: 'Maximum student capacity' },
          { name: 'room_type', type: 'VARCHAR(32)', isPrimary: false, isForeign: false, isNullable: false, defaultValue: "'DOUBLE_SHARING'", description: 'AC, Non-AC, Deluxe' }
        ],
        indexes: [{ name: 'idx_rooms_block_num', columns: ['block_id', 'room_number'], type: 'UNIQUE' }],
        relationships: [{ type: '1:N', targetTable: 'beds', foreignKey: 'room_id', onDelete: 'CASCADE' }]
      },
      {
        name: 'students',
        description: 'Enrolled students currently or previously residing in campus hostels',
        columns: [
          { name: 'id', type: 'UUID', isPrimary: true, isForeign: false, isNullable: false, defaultValue: 'gen_random_uuid()', description: 'Unique student UUID' },
          { name: 'roll_number', type: 'VARCHAR(32)', isPrimary: false, isForeign: false, isNullable: false, description: 'PIET University Roll Number' },
          { name: 'full_name', type: 'VARCHAR(128)', isPrimary: false, isForeign: false, isNullable: false, description: 'Full legal name' },
          { name: 'email', type: 'VARCHAR(128)', isPrimary: false, isForeign: false, isNullable: false, description: 'Campus email address' },
          { name: 'guardian_phone', type: 'VARCHAR(20)', isPrimary: false, isForeign: false, isNullable: false, description: 'Emergency guardian contact' },
          { name: 'biometric_hash', type: 'VARCHAR(256)', isPrimary: false, isForeign: false, isNullable: true, description: 'Secure non-reversible biometric template hash' }
        ],
        indexes: [
          { name: 'idx_students_roll', columns: ['roll_number'], type: 'UNIQUE' },
          { name: 'idx_students_email', columns: ['email'], type: 'UNIQUE' }
        ],
        relationships: [
          { type: '1:N', targetTable: 'attendance_logs', foreignKey: 'student_id', onDelete: 'RESTRICT' },
          { type: '1:N', targetTable: 'gate_passes', foreignKey: 'student_id', onDelete: 'CASCADE' }
        ]
      },
      {
        name: 'attendance_logs',
        description: 'Biometric and turnstile gate entry/exit event records',
        columns: [
          { name: 'id', type: 'UUID', isPrimary: true, isForeign: false, isNullable: false, defaultValue: 'gen_random_uuid()', description: 'Log UUID' },
          { name: 'student_id', type: 'UUID', isPrimary: false, isForeign: true, references: 'students(id)', isNullable: false, description: 'Student identifier' },
          { name: 'checkpoint', type: 'VARCHAR(32)', isPrimary: false, isForeign: false, isNullable: false, description: 'MAIN_GATE, HOSTEL_ENTRY, MESS_GATE' },
          { name: 'direction', type: 'VARCHAR(8)', isPrimary: false, isForeign: false, isNullable: false, description: 'IN or OUT' },
          { name: 'scanned_at', type: 'TIMESTAMPTZ', isPrimary: false, isForeign: false, isNullable: false, defaultValue: 'CURRENT_TIMESTAMP', description: 'Exact scan timestamp' },
          { name: 'is_curfew_breach', type: 'BOOLEAN', isPrimary: false, isForeign: false, isNullable: false, defaultValue: 'false', description: 'Flagged if logged after 8:00 PM' }
        ],
        indexes: [
          { name: 'idx_attendance_student_time', columns: ['student_id', 'scanned_at'], type: 'BTREE' },
          { name: 'idx_attendance_curfew', columns: ['is_curfew_breach', 'scanned_at'], type: 'BTREE' }
        ],
        relationships: []
      }
    ],
    rawSqlDDL: `-- ZENITH Generated DDL for Smart University Hostel Management System
-- Database Engine: PostgreSQL 16+

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table: hostel_blocks
CREATE TABLE hostel_blocks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    block_name VARCHAR(64) NOT NULL UNIQUE,
    gender_type VARCHAR(16) NOT NULL CHECK (gender_type IN ('MALE', 'FEMALE', 'CO-ED')),
    total_floors INT NOT NULL DEFAULT 4,
    total_rooms INT NOT NULL DEFAULT 60,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Table: rooms
CREATE TABLE rooms (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    block_id UUID NOT NULL REFERENCES hostel_blocks(id) ON DELETE CASCADE,
    room_number VARCHAR(16) NOT NULL,
    floor_number INT NOT NULL,
    capacity INT NOT NULL DEFAULT 2,
    room_type VARCHAR(32) NOT NULL DEFAULT 'DOUBLE_SHARING',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_block_room UNIQUE (block_id, room_number)
);

-- Table: students
CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    roll_number VARCHAR(32) NOT NULL UNIQUE,
    full_name VARCHAR(128) NOT NULL,
    email VARCHAR(128) NOT NULL UNIQUE,
    phone_number VARCHAR(20) NOT NULL,
    guardian_phone VARCHAR(20) NOT NULL,
    biometric_hash VARCHAR(256),
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Table: beds (Allocations)
CREATE TABLE beds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
    bed_number VARCHAR(8) NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'VACANT' CHECK (status IN ('VACANT', 'OCCUPIED', 'MAINTENANCE')),
    student_id UUID REFERENCES students(id) ON DELETE SET NULL,
    allocated_at TIMESTAMPTZ,
    CONSTRAINT uq_room_bed UNIQUE (room_id, bed_number)
);

-- Table: attendance_logs
CREATE TABLE attendance_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
    checkpoint VARCHAR(32) NOT NULL,
    direction VARCHAR(8) NOT NULL CHECK (direction IN ('IN', 'OUT')),
    scanned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_curfew_breach BOOLEAN NOT NULL DEFAULT false,
    device_id VARCHAR(64)
);

CREATE INDEX idx_att_student_time ON attendance_logs(student_id, scanned_at DESC);
CREATE INDEX idx_att_curfew ON attendance_logs(is_curfew_breach, scanned_at DESC);

-- Table: gate_passes
CREATE TABLE gate_passes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    pass_type VARCHAR(16) NOT NULL CHECK (pass_type IN ('DAY_OUTING', 'NIGHT_LEAVE', 'EMERGENCY')),
    reason TEXT NOT NULL,
    valid_from TIMESTAMPTZ NOT NULL,
    valid_until TIMESTAMPTZ NOT NULL,
    qr_token VARCHAR(256) UNIQUE,
    approval_status VARCHAR(16) NOT NULL DEFAULT 'PENDING' CHECK (approval_status IN ('PENDING', 'APPROVED', 'REJECTED', 'EXPIRED')),
    approved_by UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Table: complaints
CREATE TABLE complaints (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    room_id UUID REFERENCES rooms(id) ON DELETE SET NULL,
    category VARCHAR(32) NOT NULL CHECK (category IN ('ELECTRICAL', 'PLUMBING', 'CARPENTRY', 'INTERNET', 'CLEANLINESS', 'OTHER')),
    title VARCHAR(128) NOT NULL,
    description TEXT NOT NULL,
    priority VARCHAR(16) NOT NULL DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'EMERGENCY')),
    status VARCHAR(16) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMPTZ
);

-- Table: emergency_alerts (SOS)
CREATE TABLE emergency_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    location_details VARCHAR(128) NOT NULL,
    alert_type VARCHAR(32) NOT NULL DEFAULT 'MEDICAL',
    status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'DISPATCHED', 'RESOLVED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);`
  },
  api: {
    baseUrl: 'https://api.zenith-hostel.piet.edu/v1',
    version: 'v1.0.0',
    summary: 'RESTful API specifications for campus hostel management with JWT authentication and role-based route guards.',
    authStrategy: 'Authorization: Bearer <JWT> with RS256 signing and Redis token blacklist validation.',
    rateLimitPolicy: '100 requests per minute per IP for public endpoints; 600 requests per minute for authenticated hardware turnstile gateways.',
    endpoints: [
      {
        id: 'ep-01',
        method: 'POST',
        path: '/api/v1/auth/login',
        summary: 'Authenticate student, warden, or administrator',
        tag: 'Authentication',
        authRequired: false,
        authType: 'None',
        requestHeaders: { 'Content-Type': 'application/json' },
        requestBodySchema: '{\n  "rollNumberOrEmail": "string",\n  "password": "string"\n}',
        sampleRequestBody: { rollNumberOrEmail: '2823923@piet.edu', password: '••••••••••••' },
        sampleResponseStatus: 200,
        sampleResponseBody: {
          success: true,
          token: 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIyODIzOTIzIiwicm9sZSI6IlNUVURFTlQifQ...',
          expiresIn: 86400,
          user: { id: 'usr-923', name: 'Dheeraj Kaushik', role: 'STUDENT', hostelBlock: 'Block-A', roomNumber: '304' }
        },
        curlExample: 'curl -X POST https://api.zenith-hostel.piet.edu/v1/auth/login \\\n  -H "Content-Type: application/json" \\\n  -d \'{"rollNumberOrEmail":"2823923@piet.edu","password":"secret"}\''
      },
      {
        id: 'ep-02',
        method: 'GET',
        path: '/api/v1/rooms/availability',
        summary: 'Query real-time vacant rooms and beds filtered by hostel block',
        tag: 'Room Allocation',
        authRequired: true,
        authType: 'Bearer JWT',
        parameters: [
          { name: 'blockId', in: 'query', required: false, type: 'string', description: 'Filter by hostel block UUID' },
          { name: 'roomType', in: 'query', required: false, type: 'string', description: 'DOUBLE_SHARING or SINGLE' }
        ],
        sampleResponseStatus: 200,
        sampleResponseBody: {
          totalRooms: 60,
          vacantRooms: 12,
          availableBeds: 24,
          rooms: [
            { id: 'rm-301', block: 'Block-A', roomNumber: '301', floor: 3, capacity: 2, vacantBeds: ['Bed-A'] },
            { id: 'rm-302', block: 'Block-A', roomNumber: '302', floor: 3, capacity: 2, vacantBeds: ['Bed-A', 'Bed-B'] }
          ]
        },
        curlExample: 'curl -X GET "https://api.zenith-hostel.piet.edu/v1/rooms/availability?blockId=blk-a" \\\n  -H "Authorization: Bearer <TOKEN>"'
      },
      {
        id: 'ep-03',
        method: 'POST',
        path: '/api/v1/gate-passes/request',
        summary: 'Student requests a digital day or night leave gate pass',
        tag: 'Visitor & Gate Pass',
        authRequired: true,
        authType: 'Bearer JWT',
        requestHeaders: { 'Content-Type': 'application/json' },
        requestBodySchema: '{\n  "passType": "NIGHT_LEAVE" | "DAY_OUTING",\n  "reason": "string",\n  "validFrom": "ISO-8601",\n  "validUntil": "ISO-8601"\n}',
        sampleRequestBody: {
          passType: 'NIGHT_LEAVE',
          reason: 'Weekend visit home to Panipat with guardian consent',
          validFrom: '2026-10-24T18:00:00Z',
          validUntil: '2026-10-26T08:00:00Z'
        },
        sampleResponseStatus: 201,
        sampleResponseBody: {
          passId: 'gp-77491',
          status: 'PENDING_WARDEN_APPROVAL',
          requestedAt: '2026-10-23T15:00:00Z',
          qrToken: 'ZENITH-GP-8839-VERIFIED'
        },
        curlExample: 'curl -X POST https://api.zenith-hostel.piet.edu/v1/gate-passes/request \\\n  -H "Authorization: Bearer <TOKEN>" \\\n  -H "Content-Type: application/json" \\\n  -d \'{"passType":"NIGHT_LEAVE","reason":"Weekend visit","validFrom":"2026-10-24T18:00:00Z","validUntil":"2026-10-26T08:00:00Z"}\''
      },
      {
        id: 'ep-04',
        method: 'POST',
        path: '/api/v1/biometric/sync',
        summary: 'IoT edge turnstile submits batch biometric attendance timestamps',
        tag: 'Biometric Attendance',
        authRequired: true,
        authType: 'API Key',
        requestHeaders: { 'X-Device-Api-Key': 'key_live_turnstile_gate_01', 'Content-Type': 'application/json' },
        sampleRequestBody: {
          deviceId: 'TURNSTILE-GATE-NORTH-01',
          batchTimestamp: 1761213000,
          events: [
            { biometricHash: 'hash_99a8b1', direction: 'IN', scannedAt: '2026-10-23T20:04:12Z' },
            { biometricHash: 'hash_33c2e4', direction: 'IN', scannedAt: '2026-10-23T20:05:02Z' }
          ]
        },
        sampleResponseStatus: 200,
        sampleResponseBody: {
          processedEvents: 2,
          curfewBreachesDetected: 1,
          notificationsDispatched: ['WARDEN_SMS_ALERT']
        },
        curlExample: 'curl -X POST https://api.zenith-hostel.piet.edu/v1/biometric/sync \\\n  -H "X-Device-Api-Key: sec_gate_xyz" \\\n  -H "Content-Type: application/json" \\\n  -d \'{"deviceId":"GATE-01","events":[{"biometricHash":"h123","direction":"IN"}]}\''
      },
      {
        id: 'ep-05',
        method: 'POST',
        path: '/api/v1/sos/trigger',
        summary: 'Emergency SOS panic alert triggered by resident student',
        tag: 'Emergency SOS',
        authRequired: true,
        authType: 'Bearer JWT',
        sampleRequestBody: {
          alertType: 'MEDICAL_EMERGENCY',
          location: 'Block A, 3rd Floor, Room 304',
          details: 'Acute breathing difficulty reported'
        },
        sampleResponseStatus: 201,
        sampleResponseBody: {
          alertId: 'sos-9912',
          broadcastDispatched: true,
          notifiedUnits: ['Hostel Warden', 'Chief Security Desk', 'Campus Ambulance Team'],
          etaMinutes: 3
        },
        curlExample: 'curl -X POST https://api.zenith-hostel.piet.edu/v1/sos/trigger \\\n  -H "Authorization: Bearer <TOKEN>" \\\n  -d \'{"alertType":"MEDICAL","location":"Room 304"}\''
      }
    ]
  },
  cloudCost: {
    currency: 'USD ($)',
    pricingFormula: 'C_total = ∑_{i ∈ {compute, db, cache}} (N_i × R_i) + (V_out × R_bw) + C_base',
    formulaVariables: {
      N_i: 'Number of provisioned compute instances, container replicas, and managed DB nodes.',
      R_i: 'Hourly billing rate per provisioned resource based on cloud tier specifications.',
      V_out: 'Outgoing bandwidth egress in gigabytes (photo uploads, real-time WebSocket traffic).',
      R_bw: 'Cloud egress networking rate ($0.09 per GB standard AWS/GCP pricing).',
      C_base: 'Fixed baseline networking costs (Application Load Balancer + NAT Gateway: ~$35/mo).'
    },
    providerComparison: [
      {
        provider: 'aws',
        providerName: 'Amazon Web Services (AWS)',
        estimatedMonthlyCost: 114.50,
        pros: ['Native IoT Core MQTT gateway for biometric hardware', 'Managed Aurora Serverless PostgreSQL', 'Widespread Indian region availability (ap-south-1 Mumbai)'],
        cons: ['NAT Gateway fixed costs ($32.40/mo) add baseline overhead']
      },
      {
        provider: 'gcp',
        providerName: 'Google Cloud Platform (GCP)',
        estimatedMonthlyCost: 98.20,
        pros: ['Google Cloud Run provides scale-to-zero serverless microservices', 'Managed Cloud SQL for PostgreSQL with automatic backups'],
        cons: ['Egress network costs can increase with continuous CCTV photo streaming']
      },
      {
        provider: 'azure',
        providerName: 'Microsoft Azure',
        estimatedMonthlyCost: 108.00,
        pros: ['Azure Container Apps offers easy KEDA-based queue scaling', 'Seamless Azure Active Directory / campus SSO federation'],
        cons: ['Slightly higher storage rates for managed Redis']
      }
    ],
    tierEstimates: {
      low: {
        tier: 'low',
        label: 'Pilot Campus Deployment (1 Hostel Block)',
        mauRange: '500 - 1,000 Students',
        computeCost: 28.00,
        databaseCost: 25.00,
        cacheCost: 12.00,
        bandwidthCost: 6.50,
        storageAndOtherCost: 12.50,
        totalMonthlyCost: 84.00,
        totalAnnualCost: 1008.00,
        items: [
          { resource: 'API Compute', serviceName: 'AWS ECS Fargate (2 tasks, 0.5 vCPU, 1GB RAM)', quantity: '730 hrs', unitCost: '$0.019/hr', monthlyCost: 28.00, annualCost: 336.00 },
          { resource: 'Managed DB', serviceName: 'AWS RDS PostgreSQL (db.t4g.micro, 20GB gp3)', quantity: '1 node', unitCost: '$0.034/hr', monthlyCost: 25.00, annualCost: 300.00 },
          { resource: 'In-Memory Cache', serviceName: 'AWS ElastiCache Redis (cache.t4g.micro)', quantity: '1 node', unitCost: '$0.016/hr', monthlyCost: 12.00, annualCost: 144.00 },
          { resource: 'Egress Bandwidth', serviceName: 'AWS Data Transfer Out', quantity: '70 GB', unitCost: '$0.09/GB', monthlyCost: 6.50, annualCost: 78.00 },
          { resource: 'Document Storage', serviceName: 'Amazon S3 (Student ID & Gate Pass Photos)', quantity: '50 GB', unitCost: '$0.023/GB', monthlyCost: 1.15, annualCost: 13.80 },
          { resource: 'Static Edge / CDN', serviceName: 'Cloudflare Free Tier + AWS ALB Base', quantity: '1 ALB', unitCost: 'Flat baseline', monthlyCost: 11.35, annualCost: 136.20 }
        ]
      },
      medium: {
        tier: 'medium',
        label: 'Standard Campus Scale (4-6 Hostel Blocks)',
        mauRange: '2,500 - 5,000 Students',
        computeCost: 74.00,
        databaseCost: 58.00,
        cacheCost: 24.00,
        bandwidthCost: 22.00,
        storageAndOtherCost: 34.00,
        totalMonthlyCost: 212.00,
        totalAnnualCost: 2544.00,
        items: [
          { resource: 'API Compute', serviceName: 'AWS ECS Fargate (4 tasks, 1 vCPU, 2GB RAM)', quantity: '730 hrs', unitCost: '$0.05/hr', monthlyCost: 74.00, annualCost: 888.00 },
          { resource: 'Managed DB', serviceName: 'AWS RDS PostgreSQL (db.t4g.small Multi-AZ, 100GB gp3)', quantity: 'Multi-AZ', unitCost: '$0.079/hr', monthlyCost: 58.00, annualCost: 696.00 },
          { resource: 'In-Memory Cache', serviceName: 'AWS ElastiCache Redis (cache.t4g.small)', quantity: '1 node', unitCost: '$0.033/hr', monthlyCost: 24.00, annualCost: 288.00 },
          { resource: 'Egress Bandwidth', serviceName: 'AWS CloudFront + Data Transfer Out', quantity: '250 GB', unitCost: '$0.088/GB', monthlyCost: 22.00, annualCost: 264.00 },
          { resource: 'S3 & Media', serviceName: 'Amazon S3 Standard Storage + Glacier Archive', quantity: '350 GB', unitCost: '$0.023/GB', monthlyCost: 8.05, annualCost: 96.60 },
          { resource: 'Networking', serviceName: 'AWS NAT Gateway + Application Load Balancer', quantity: '1 ALB + 1 NAT', unitCost: 'Hourly baseline', monthlyCost: 25.95, annualCost: 311.40 }
        ]
      },
      high: {
        tier: 'high',
        label: 'Multi-Campus University System (All Hostels)',
        mauRange: '15,000+ Students & Staff',
        computeCost: 210.00,
        databaseCost: 165.00,
        cacheCost: 68.00,
        bandwidthCost: 72.00,
        storageAndOtherCost: 95.00,
        totalMonthlyCost: 610.00,
        totalAnnualCost: 7320.00,
        items: [
          { resource: 'Kubernetes Cluster', serviceName: 'AWS EKS + 3x c6g.xlarge EC2 Worker Nodes', quantity: '3 nodes', unitCost: '$0.136/hr', monthlyCost: 210.00, annualCost: 2520.00 },
          { resource: 'High-Availability DB', serviceName: 'AWS Aurora PostgreSQL (db.r6g.large Multi-AZ, 500GB)', quantity: 'Cluster', unitCost: '$0.22/hr', monthlyCost: 165.00, annualCost: 1980.00 },
          { resource: 'Redis Cluster', serviceName: 'AWS ElastiCache Cluster (2 nodes, cache.m6g.large)', quantity: '2 nodes', unitCost: '$0.093/hr', monthlyCost: 68.00, annualCost: 816.00 },
          { resource: 'Bandwidth & CDN', serviceName: 'CloudFront Worldwide CDN Egress', quantity: '900 GB', unitCost: '$0.08/GB', monthlyCost: 72.00, annualCost: 864.00 },
          { resource: 'Storage & Logs', serviceName: 'S3 Standard + CloudWatch Audit Logs', quantity: '1.2 TB', unitCost: 'Tiered', monthlyCost: 45.00, annualCost: 540.00 },
          { resource: 'Security & WAF', serviceName: 'AWS WAF + Route53 + Shield Standard', quantity: 'Full Suite', unitCost: 'Flat baseline', monthlyCost: 50.00, annualCost: 600.00 }
        ]
      }
    },
    costSavingStrategies: [
      'Implement Cloudflare edge caching for static assets, saving up to 80% on AWS bandwidth egress costs.',
      'Utilize AWS Graviton3 (ARM64) instances for ECS tasks and RDS PostgreSQL to save 20% on compute billing.',
      'Automate staging environment shutdown outside campus working hours (10:00 PM - 7:00 AM) to cut dev costs by 35%.'
    ],
    pricingAssumptions: [
      'All estimates reflect published AWS ap-south-1 (Mumbai) on-demand pricing as of 2026.',
      'Hardware turnstile edge controllers do not incur cloud hosting charges (on-premise campus LAN).',
      'Does not include third-party SMS gateway fees (e.g. Twilio or MSG91 at ~$0.003/SMS).'
    ]
  },
  security: {
    summary: 'Comprehensive threat modeling using Microsoft STRIDE framework covering campus IoT risks, student credential theft, and unauthorized gate-pass tampering.',
    disclaimer: 'Note: AI-generated STRIDE threat modeling provides architectural risk assessments and baseline mitigations. A formal human security audit is required before connecting physical campus turnstiles.',
    threats: [
      {
        id: 'STRIDE-S-01',
        category: 'Spoofing',
        title: 'RFID / QR Code Student Impersonation',
        affectedComponent: 'Turnstile Scanner & Gate Pass Validator',
        riskLevel: 'High',
        attackVector: 'A student takes a screenshot of a peer\'s approved digital gate-pass QR code to leave campus during curfew hours.',
        impact: 'Unauthorized campus exit leading to safety liability and disciplinary evasion.',
        mitigation: 'Implement dynamic, cryptographically signed TOTP QR codes that refresh every 30 seconds with animated in-app watermarks, paired with biometric fingerprint/face verification.',
        complianceRef: 'OWASP Top 10 A01:2021-Broken Access Control'
      },
      {
        id: 'STRIDE-T-01',
        category: 'Tampering',
        title: 'Biometric MQTT Packet Tampering on Campus LAN',
        affectedComponent: 'Biometric Hardware Ingestion Gateway',
        riskLevel: 'Critical',
        attackVector: 'Attacker performs ARP poisoning on the hostel subnet to inject forged attendance confirmation packets.',
        impact: 'Falsified attendance logs concealing student absenteeism.',
        mitigation: 'Enforce mutual TLS (mTLS) with client certificate pinning between turnstile edge gateways and the ingestion server; sign payload bodies with HMAC-SHA256.',
        complianceRef: 'OWASP IoT Top 10 I02: Insecure Network Services'
      },
      {
        id: 'STRIDE-R-01',
        category: 'Repudiation',
        title: 'Denial of Complaint Resolution or Disciplinary Actions',
        affectedComponent: 'Complaint & Incident Ledger Service',
        riskLevel: 'Medium',
        attackVector: 'Staff or warden closes a hazardous maintenance ticket or disciplinary report without an auditable digital trail.',
        impact: 'Hostel authorities cannot identify which personnel neglected an emergency or approved a contested room transfer.',
        mitigation: 'Append-only audit logging in PostgreSQL with tamper-evident cryptographic hash chains on all administrative mutation operations.',
        complianceRef: 'ISO/IEC 27001 Control A.12.4.1 (Event Logging)'
      },
      {
        id: 'STRIDE-I-01',
        category: 'Information Disclosure',
        title: 'Student PII & Biometric Template Exposure',
        affectedComponent: 'Student Profile Database & Cloud Backups',
        riskLevel: 'Critical',
        attackVector: 'Unencrypted database backup leaked or SQL injection flaw exposing student room numbers, guardian phone numbers, and raw biometric hashes.',
        impact: 'Severe breach of student physical privacy and violation of digital personal data protection laws.',
        mitigation: 'AES-GCM-256 column-level encryption for guardian contacts; store irreversible 512-bit biometric embeddings rather than raw biometric images; enforce prepared statements.',
        complianceRef: 'Digital Personal Data Protection (DPDP) Act 2023 / GDPR Art. 9'
      },
      {
        id: 'STRIDE-D-01',
        category: 'Denial of Service',
        title: 'Curfew Rush Hour Gate Check-In Flood',
        affectedComponent: 'Biometric Attendance Ingestion API',
        riskLevel: 'High',
        attackVector: '1,500 students return simultaneously at 7:55 PM, flooding turnstile gateway endpoints with concurrent biometric sync requests.',
        impact: 'API gateway timeout causing physical turnstile gates to freeze and human crowding at campus checkpoints.',
        mitigation: 'Buffering turnstile inputs via local SQLite edge queues on hardware controllers, backed by Envoy rate limiting and Redis sliding-window token buckets.',
        complianceRef: 'OWASP Top 10 A04:2021-Insecure Design'
      },
      {
        id: 'STRIDE-E-01',
        category: 'Elevation of Privilege',
        title: 'IDOR in Room Allocation & Gate Pass Approval',
        affectedComponent: 'Warden Action Controller',
        riskLevel: 'High',
        attackVector: 'Student modifies the `approvedBy` payload or target `studentId` in the gate pass approval request to self-approve unauthorized night leaves.',
        impact: 'Complete bypass of hostel warden disciplinary oversight.',
        mitigation: 'Enforce strict server-side claims verification: extract caller identity strictly from validated JWT claims; forbid passing authority roles in request bodies.',
        complianceRef: 'OWASP Top 10 A01:2021-Broken Access Control'
      }
    ],
    authPolicies: [
      { name: 'Role-Based Access Control (RBAC)', description: 'Strict permission boundary separating Student, Warden, Security, and Admin scopes.', implementation: 'Enforced at API Gateway and controller middleware using claims embedded in RS256 JWT tokens.' },
      { name: 'Hardware Mutual TLS (mTLS)', description: 'Turnstile gate controllers authenticate using X.509 device certificates.', implementation: 'Nginx / Envoy terminates mTLS before routing to the internal biometric ingestion cluster.' }
    ],
    rateLimitingSpec: {
      window: '60 seconds',
      maxRequests: 120,
      storage: 'Redis Token Bucket',
      actionOnBreach: 'HTTP 429 Too Many Requests with Retry-After header and security incident log.'
    },
    complianceMapping: [
      { standard: 'OWASP Top 10', coverageNotes: 'All input parameters parameterized; JWT RS256 validation; CORS restricted to trusted campus domain origins.' },
      { standard: 'GDPR', coverageNotes: 'Data minimization applied; biometric templates hashed and non-reversible; right to erasure supported upon student graduation.' }
    ]
  },
  devOps: {
    summary: 'Containerized multi-stage Docker deployment with Kubernetes horizontal autoscaling, Prometheus/Grafana monitoring, and GitHub Actions CI/CD pipeline.',
    dockerfile: `# Multi-stage Production Dockerfile for ZENITH - Hostel Platform
# Build Stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --prefer-offline --no-audit
COPY . .
RUN npm run build

# Production Runner Stage
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000

# Create non-root system user for security
RUN addgroup --system --gid 1001 nodejs && \\
    adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \\
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/api/health || exit 1

CMD ["node", "server.js"]`,
    dockerCompose: `version: '3.8'

services:
  zenith-app:
    build:
      context: .
      dockerfile: Dockerfile
    restart: always
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://zenith_user:zenith_secret@postgres:5432/zenith_hostel?schema=public
      - REDIS_URL=redis://redis:6379
      - JWT_SECRET=piet_g32_super_secure_jwt_token_2026
    depends_on:
      - postgres
      - redis

  postgres:
    image: postgres:16-alpine
    restart: always
    environment:
      POSTGRES_DB: zenith_hostel
      POSTGRES_USER: zenith_user
      POSTGRES_PASSWORD: zenith_secret
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

  redis:
    image: redis:7.2-alpine
    restart: always
    ports:
      - "6379:6379"
    volumes:
      - redisdata:/data

volumes:
  pgdata:
  redisdata:`,
    kubernetesManifest: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: zenith-hostel-api
  namespace: campus-production
  labels:
    app: zenith-hostel
spec:
  replicas: 3
  selector:
    matchLabels:
      app: zenith-hostel
  template:
    metadata:
      labels:
        app: zenith-hostel
    spec:
      containers:
      - name: hostel-api
        image: ghcr.io/group-g32/zenith-hostel:latest
        imagePullPolicy: IfNotPresent
        ports:
        - containerPort: 3000
        resources:
          requests:
            cpu: "250m"
            memory: "512Mi"
          limits:
            cpu: "1000m"
            memory: "1024Mi"
        livenessProbe:
          httpGet:
            path: /api/health
            port: 3000
          initialDelaySeconds: 15
          periodSeconds: 20
---
apiVersion: v1
kind: Service
metadata:
  name: zenith-hostel-svc
  namespace: campus-production
spec:
  type: ClusterIP
  ports:
  - port: 80
    targetPort: 3000
  selector:
    app: zenith-hostel`,
    ciCdPipeline: `name: ZENITH CI/CD Pipeline - Group G-32

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  validate-and-test:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Source Code
        uses: actions/checkout@v4

      - name: Setup Node.js 20.x
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'

      - name: Install Dependencies
        run: npm ci

      - name: Run Type Checking & Lint
        run: |
          npm run lint
          npx tsc --noEmit

      - name: Run Unit & API Integration Tests
        run: npm test --if-present

  build-and-package:
    needs: validate-and-test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - name: Checkout Code
        uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Log in to GitHub Container Registry
        uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: \${{ github.actor }}
          password: \${{ secrets.GITHUB_TOKEN }}

      - name: Build & Push Production Docker Image
        uses: docker/build-push-action@v5
        with:
          context: .
          push: true
          tags: ghcr.io/\${{ github.repository }}:latest`,
    environmentVariables: [
      { key: 'DATABASE_URL', description: 'PostgreSQL connection string', required: true, sampleValue: 'postgresql://zenith_user:pass@db.internal:5432/hostel_db', environment: 'both' },
      { key: 'REDIS_URL', description: 'Redis connection string for token blacklisting & session caching', required: true, sampleValue: 'redis://cache.internal:6379', environment: 'both' },
      { key: 'JWT_SECRET', description: '256-bit cryptographic secret for signing authentication tokens', required: true, sampleValue: 'piet_g32_super_secret_signing_key_replace_in_prod', environment: 'production' },
      { key: 'GEMINI_API_KEY', description: 'Google GenAI Gemini API key for live blueprint synthesis', required: false, sampleValue: 'AIzaSyYourGeminiApiKeyHere', environment: 'both' }
    ],
    monitoringStack: [
      { tool: 'Prometheus', purpose: 'Scrapes HTTP request rates, gate sync throughput, and error status distributions.', metricsTracked: ['http_requests_total', 'turnstile_sync_latency_seconds', 'db_pool_utilization'] },
      { tool: 'Grafana', purpose: 'Visual telemetry dashboards for system latency, curfew spikes, and active container pods.', metricsTracked: ['p95/p99 response latency', 'Active WebSocket connections', 'Node CPU/Memory'] },
      { tool: 'Sentry', purpose: 'Real-time exception tracking and crash reporting across client and backend.', metricsTracked: ['Unhandled JS exceptions', 'Database transaction rollback events'] }
    ],
    backupAndRollbackStrategy: {
      backupFrequency: 'Automated daily snapshots at 02:00 AM IST with point-in-time recovery (PITR) for 30 days.',
      rpo: '15 minutes (Recovery Point Objective)',
      rto: '30 minutes (Recovery Time Objective)',
      rollbackProcedure: 'Instant deployment rollback via Kubernetes rolling update undo: `kubectl rollout undo deployment/zenith-hostel-api`.'
    }
  }
};
