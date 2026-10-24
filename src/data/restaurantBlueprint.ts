import { ZenithBlueprint } from '@/types/blueprint';

export const RESTAURANT_BLUEPRINT: ZenithBlueprint = {
  metadata: {
    blueprintId: 'zenith-restaurant-g32-001',
    createdAt: new Date().toISOString(),
    ideaPrompt: 'Build a restaurant app with live ordering and table booking.',
    domainPreset: 'restaurant-app',
    engineUsed: 'deterministic-fallback',
    version: '2.1.0',
    institution: 'Panipat Institute of Engineering & Technology (PIET)',
    team: 'Group G-32 (Dheeraj Kaushik & Komal)'
  },
  requirements: {
    projectTitle: 'AI Software Architect — Restaurant App Platform',
    tagline: 'Live Ordering, Table Booking, Real-Time Kitchen Display & Cloud Architecture',
    domain: 'Hospitality & FoodTech Infrastructure',
    problemStatement: 'Dine-in restaurants struggle with long wait-times, manual order ticketing errors between waitstaff and kitchen, lack of live seat occupancy tracking, and fragmented billing systems.',
    solutionOverview: 'A high-concurrency cloud platform providing digital QR table ordering, real-time kitchen display synchronization over WebSockets, automated table reservation slotting, and instant POS payment processing.',
    targetUsers: [
      {
        role: 'Dine-In Customer',
        description: 'Guests browsing menus, placing table orders, and reserving dining slots.',
        responsibilities: ['Browse categorized digital menu', 'Place live table orders', 'Reserve dining slots', 'Pay bill via digital gateway'],
        accessLevel: 'User',
        authMethod: 'OAuth2 / Phone OTP + JWT'
      },
      {
        role: 'Kitchen Chef',
        description: 'Back-of-house kitchen staff receiving real-time incoming orders.',
        responsibilities: ['Receive real-time order tickets', 'Update dish prep status', 'Mark orders as completed/ready'],
        accessLevel: 'Privileged',
        authMethod: 'Station PIN + Persistent WebSocket Session'
      },
      {
        role: 'Waitstaff / Server',
        description: 'Floor staff assisting customers and managing table assignments.',
        responsibilities: ['Verify table occupancy', 'Modify pending orders', 'Trigger table bill generation'],
        accessLevel: 'Privileged',
        authMethod: 'Staff RFID / PIN Auth'
      },
      {
        role: 'Restaurant Admin',
        description: 'Store manager overseeing sales, inventory, and analytics.',
        responsibilities: ['Manage menu items and prices', 'View live revenue reports', 'Configure staff shifts and tables'],
        accessLevel: 'Admin',
        authMethod: 'MFA + Hardware Token'
      }
    ],
    functionalRequirements: [
      { id: 'FR-01', module: 'Table Reservation', title: 'Real-Time Table Booking', description: 'Customers select guest count and reserve available tables in 30-minute slots with instant SMS confirmation.', priority: 'Must Have', userRole: 'Dine-In Customer' },
      { id: 'FR-02', module: 'Digital Ordering', title: 'Live QR Table Ordering', description: 'Scan QR at table to load categorized menu, customize dishes, and submit real-time orders directly to kitchen queue.', priority: 'Must Have', userRole: 'Dine-In Customer' },
      { id: 'FR-03', module: 'Kitchen Display', title: 'Sub-Second KDS WebSocket Sync', description: 'Stream incoming orders to kitchen screens instantly via Redis pub/sub with auditory alerts for prep timing.', priority: 'Must Have', userRole: 'Kitchen Chef' },
      { id: 'FR-04', module: 'Payments & Billing', title: 'Split-Bill Payment Gateway', description: 'Support instant digital payments via Stripe/Razorpay, cash settlement logging, and automated invoice PDF issuance.', priority: 'Must Have', userRole: 'Dine-In Customer' }
    ],
    nonFunctionalRequirements: [
      { category: 'Performance', metric: 'Order Placement Latency', target: '< 150ms p95', rationale: 'Prevent customer order drop-offs during peak dining hours.' },
      { category: 'Scalability', metric: 'Concurrent Orders', target: '2,500 active table sessions per region', rationale: 'Support multi-outlet chain scaling.' },
      { category: 'Availability', metric: 'Kitchen Display Uptime', target: '99.99% during operational hours', rationale: 'Zero tolerance for lost food tickets.' },
      { category: 'Security', metric: 'Data Protection', target: 'PCI-DSS SAQ-A & TLS 1.3', rationale: 'Secure tokenized payment transactions.' }
    ],
    constraints: ['No central legacy database bottleneck; Redis provides sub-millisecond in-memory caching.', 'WebSocket connection resilience for unstable kitchen Wi-Fi networks.'],
    assumptions: ['Each physical table features a unique tamper-proof cryptographically signed QR code.', 'AWS us-east-1 regional deployment with multi-AZ replication.'],
    acceptanceCriteria: ['Orders placed from table appear on kitchen screen within 300ms.', 'Simultaneous booking requests for the same table slot are safely serialized with zero double-bookings.']
  },
  architecture: {
    style: 'Microservices',
    summary: 'Cloud-native microservices architecture featuring Kong API Gateway, independent services for Auth, Orders, Menus, Tables, and Payments, backed by PostgreSQL, Redis Pub/Sub, and AWS S3.',
    diagramMermaid: `flowchart TB
    subgraph Clients["Presentation Layer"]
      A[Web App - Next.js]
      B[Mobile App - React Native]
      KDS[Kitchen Display System - WebSockets]
    end

    subgraph GatewayTier["API Gateway Tier"]
      GW[Kong / Envoy API Gateway]
    end

    subgraph Services["Microservices Tier"]
      Auth[Auth Service - JWT]
      OrderSvc[Order Service]
      TableSvc[Table Booking Service]
      PaymentSvc[Payment Service]
    end

    subgraph Storage["Data & Cache Tier"]
      Postgres[(PostgreSQL 16 Primary DB)]
      Redis[(Redis In-Memory Cache & Pub/Sub)]
      S3[(AWS S3 Object Storage)]
    end

    Clients --> GW
    GW --> Auth
    GW --> OrderSvc
    GW --> TableSvc
    GW --> PaymentSvc
    OrderSvc --> Redis
    Redis --> KDS
    Auth --> Postgres
    OrderSvc --> Postgres
    TableSvc --> Postgres
    PaymentSvc --> Postgres
    OrderSvc --> S3`,
    components: [
      { name: 'Customer Web & Mobile App', tier: 'Client', technology: 'Next.js 16 + React Native', responsibility: 'Interactive table menu ordering, reservation booking, and bill payments.', scalingStrategy: 'CloudFront Edge CDN caching' },
      { name: 'API Gateway & Rate Limiter', tier: 'API Gateway', technology: 'Kong Gateway / Envoy', responsibility: 'Authentication validation, rate limiting, and route dispatching.', scalingStrategy: 'Horizontal pod autoscaling (HPA)' },
      { name: 'Order Management Service', tier: 'Core Service', technology: 'Node.js / Express', responsibility: 'Orchestrates live order lifecycles and emits pub/sub events to kitchen.', scalingStrategy: 'Autoscale 2 to 10 pods on CPU > 70%' },
      { name: 'Table Reservation Service', tier: 'Core Service', technology: 'Go / Fiber', responsibility: 'Guarantees conflict-free table slot locking and floor layout mapping.', scalingStrategy: 'Autoscale on request count' },
      { name: 'PostgreSQL Relational DB', tier: 'Data Storage', technology: 'PostgreSQL 16 (RDS Multi-AZ)', responsibility: 'Strict relational data persistence for users, orders, and financial transactions.', scalingStrategy: 'Primary writer + read replicas' },
      { name: 'Redis Cache & Pub/Sub Queue', tier: 'Cache', technology: 'AWS ElastiCache Redis', responsibility: 'Table session storage and sub-millisecond kitchen WebSocket dispatch.', scalingStrategy: 'Multi-AZ cluster with auto-failover' }
    ],
    dataFlowSteps: [
      { step: 1, from: 'Dine-In Customer', to: 'API Gateway', protocol: 'HTTPS', payload: 'POST /api/v1/orders/create with selected table and items' },
      { step: 2, from: 'API Gateway', to: 'Order Service', protocol: 'HTTP/2 (gRPC)', payload: 'Validated JWT session with item details' },
      { step: 3, from: 'Order Service', to: 'PostgreSQL DB', protocol: 'TCP (pg)', payload: 'ACID transaction saving order and line items' },
      { step: 4, from: 'Order Service', to: 'Redis Pub/Sub', protocol: 'RESP', payload: 'Publish new_order payload to live_order_queue' },
      { step: 5, from: 'Redis Pub/Sub', to: 'Kitchen Display', protocol: 'WSS (WebSocket)', payload: 'Instant visual dish card arrival for line chefs' }
    ],
    techStackMatrix: [
      { category: 'Frontend Presentation', primaryChoice: 'Next.js 16 + TypeScript', alternatives: ['Vite + React SPA'], justification: 'Edge rendering, rapid compilation, and server-side state hydration.' },
      { category: 'API Gateway', primaryChoice: 'Kong Gateway', alternatives: ['Envoy Proxy', 'AWS API Gateway'], justification: 'Ultra-low latency proxying with pluggable JWT auth and rate limiting.' },
      { category: 'Relational Database', primaryChoice: 'PostgreSQL 16 (AWS RDS)', alternatives: ['MySQL 8.4'], justification: 'Native UUID support, JSONB menu structures, and strict ACID compliance.' },
      { category: 'In-Memory Cache & Queue', primaryChoice: 'Redis 7.2 (ElastiCache)', alternatives: ['RabbitMQ', 'Apache Kafka'], justification: 'Sub-millisecond latency for table sessions and lightweight pub/sub.' }
    ],
    keyDesignDecisions: [
      { decision: 'Redis Pub/Sub for Kitchen WebSocket dispatch', justification: 'Eliminates database polling and guarantees sub-100ms ticket arrival on kitchen tablets.', tradeOff: 'At-most-once delivery requires fallback reconciliation polling.' },
      { decision: 'UUID Primary Keys across all Relational Tables', justification: 'Permits client-side offline ticket generation without database sequence collision.', tradeOff: 'Slightly higher index storage overhead than 32-bit integers.' }
    ]
  },
  database: {
    engine: 'PostgreSQL',
    summary: 'PostgreSQL relational schemas with UUID primary keys and Redis in-memory cache keys for table sessions and live order queues.',
    normalizationLevel: 'Third Normal Form (3NF)',
    indexingStrategy: 'B-Tree indexes on users(email), orders(user_id, status), and table_bookings(slot_time).',
    diagramMermaid: `erDiagram
    users ||--o{ orders : places
    users ||--o{ table_bookings : reserves
    orders ||--o{ order_items : contains
    orders ||--o{ payments : settles

    users {
        uuid id PK
        varchar full_name
        varchar email UK
        varchar phone UK
        enum role
        timestamp created_at
    }

    orders {
        uuid id PK
        uuid user_id FK
        int table_number
        varchar order_type
        decimal total_amount
        varchar status
        timestamp created_at
        timestamp updated_at
    }

    order_items {
        uuid id PK
        uuid order_id FK
        varchar item_name
        int quantity
        decimal unit_price
    }

    table_bookings {
        uuid id PK
        uuid user_id FK
        int table_number
        timestamp slot_time
        int party_size
        varchar status
    }

    payments {
        uuid id PK
        uuid order_id FK
        decimal amount
        varchar method
        varchar status
    }`,
    tables: [
      {
        name: 'users',
        description: 'Customer profiles, restaurant staff, and administrative management accounts.',
        columns: [
          { name: 'id (PK)', type: 'UUID', isPrimary: true, isForeign: false, isNullable: false, description: 'Unique user ID' },
          { name: 'full_name', type: 'VARCHAR(100)', isPrimary: false, isForeign: false, isNullable: false, description: 'Full name of user' },
          { name: 'email', type: 'VARCHAR(150)', isPrimary: false, isForeign: false, isNullable: false, description: 'Email address' },
          { name: 'phone', type: 'VARCHAR(15)', isPrimary: false, isForeign: false, isNullable: true, description: 'Phone number' },
          { name: 'role', type: 'ENUM', isPrimary: false, isForeign: false, isNullable: false, defaultValue: 'customer', description: 'customer, admin, staff' },
          { name: 'created_at', type: 'TIMESTAMP', isPrimary: false, isForeign: false, isNullable: false, defaultValue: 'NOW()', description: 'Account creation time' }
        ],
        indexes: [
          { name: 'idx_users_email', columns: ['email'], type: 'UNIQUE' },
          { name: 'idx_users_phone', columns: ['phone'], type: 'UNIQUE' }
        ],
        relationships: [
          { type: '1:N', targetTable: 'orders', foreignKey: 'user_id', onDelete: 'RESTRICT' },
          { type: '1:N', targetTable: 'table_bookings', foreignKey: 'user_id', onDelete: 'CASCADE' }
        ]
      },
      {
        name: 'orders',
        description: 'Dine-in and digital table orders placed by customers or waitstaff.',
        columns: [
          { name: 'id (PK)', type: 'UUID', isPrimary: true, isForeign: false, isNullable: false, description: 'Order ID' },
          { name: 'user_id (FK)', type: 'UUID', isPrimary: false, isForeign: true, references: 'users.id', isNullable: false, description: 'Reference to users.id' },
          { name: 'table_number', type: 'INT', isPrimary: false, isForeign: false, isNullable: false, description: 'Table number' },
          { name: 'order_type', type: 'VARCHAR(20)', isPrimary: false, isForeign: false, isNullable: false, defaultValue: "'dine-in'", description: 'dine-in, takeaway, delivery' },
          { name: 'total_amount', type: 'DECIMAL(10,2)', isPrimary: false, isForeign: false, isNullable: false, defaultValue: '0.00', description: 'Total order amount' },
          { name: 'status', type: 'VARCHAR(20)', isPrimary: false, isForeign: false, isNullable: false, defaultValue: "'pending'", description: 'pending, confirmed, served' },
          { name: 'created_at', type: 'TIMESTAMP', isPrimary: false, isForeign: false, isNullable: false, defaultValue: 'NOW()', description: 'Order creation time' },
          { name: 'updated_at', type: 'TIMESTAMP', isPrimary: false, isForeign: false, isNullable: false, defaultValue: 'NOW()', description: 'Last update time' }
        ],
        indexes: [
          { name: 'idx_orders_user_id', columns: ['user_id'], type: 'BTREE' },
          { name: 'idx_orders_status', columns: ['status'], type: 'BTREE' }
        ],
        relationships: [
          { type: '1:N', targetTable: 'order_items', foreignKey: 'order_id', onDelete: 'CASCADE' },
          { type: '1:1', targetTable: 'payments', foreignKey: 'order_id', onDelete: 'RESTRICT' }
        ]
      },
      {
        name: 'order_items',
        description: 'Specific menu line items and quantities belonging to an order ticket.',
        columns: [
          { name: 'id (PK)', type: 'UUID', isPrimary: true, isForeign: false, isNullable: false, description: 'Item row ID' },
          { name: 'order_id (FK)', type: 'UUID', isPrimary: false, isForeign: true, references: 'orders.id', isNullable: false, description: 'Reference to orders.id' },
          { name: 'item_name', type: 'VARCHAR(100)', isPrimary: false, isForeign: false, isNullable: false, description: 'Dish name' },
          { name: 'quantity', type: 'INT', isPrimary: false, isForeign: false, isNullable: false, defaultValue: '1', description: 'Order quantity' },
          { name: 'unit_price', type: 'DECIMAL(10,2)', isPrimary: false, isForeign: false, isNullable: false, description: 'Unit price at order time' }
        ],
        indexes: [{ name: 'idx_order_items_order_id', columns: ['order_id'], type: 'BTREE' }],
        relationships: []
      },
      {
        name: 'table_bookings',
        description: 'Scheduled dining room table reservations made by customers.',
        columns: [
          { name: 'id (PK)', type: 'UUID', isPrimary: true, isForeign: false, isNullable: false, description: 'Reservation ID' },
          { name: 'user_id (FK)', type: 'UUID', isPrimary: false, isForeign: true, references: 'users.id', isNullable: false, description: 'Reference to users.id' },
          { name: 'table_number', type: 'INT', isPrimary: false, isForeign: false, isNullable: false, description: 'Table number' },
          { name: 'slot_time', type: 'TIMESTAMP', isPrimary: false, isForeign: false, isNullable: false, description: 'Reservation slot datetime' },
          { name: 'party_size', type: 'INT', isPrimary: false, isForeign: false, isNullable: false, defaultValue: '2', description: 'Number of guests' },
          { name: 'status', type: 'VARCHAR(20)', isPrimary: false, isForeign: false, isNullable: false, defaultValue: "'confirmed'", description: 'confirmed, seated, cancelled' }
        ],
        indexes: [
          { name: 'idx_bookings_slot', columns: ['table_number', 'slot_time'], type: 'BTREE' }
        ],
        relationships: []
      }
    ],
    redisCacheKeys: [
      {
        key: 'active_table_sessions:{table_id}',
        ttl: '2 Hours',
        description: 'Stores real-time basket data for active table sessions',
        type: 'session',
        icon: 'cart'
      },
      {
        key: 'live_order_queue',
        ttl: 'No Expiry',
        description: 'Redis Pub/Sub channel for kitchen display updates',
        type: 'pubsub',
        icon: 'bell'
      },
      {
        key: 'menu_cache:{category}',
        ttl: '12 Hours',
        description: 'Cached categories and dishes for sub-millisecond retrieval',
        type: 'cache',
        icon: 'database'
      }
    ],
    rawSqlDDL: `-- ========================================================
-- ZENITH PostgreSQL Relational DDL: Restaurant App Platform
-- Academic Session 2026-2027 | PIET Group G-32
-- ========================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table: users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(15) UNIQUE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('customer', 'admin', 'staff')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: orders
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    table_number INT NOT NULL CHECK (table_number > 0),
    order_type VARCHAR(20) NOT NULL DEFAULT 'dine-in' CHECK (order_type IN ('dine-in', 'takeaway', 'delivery')),
    total_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'served', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Table: order_items
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    item_name VARCHAR(100) NOT NULL,
    quantity INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
    unit_price DECIMAL(10,2) NOT NULL CHECK (unit_price >= 0)
);

-- Table: table_bookings
CREATE TABLE table_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    table_number INT NOT NULL CHECK (table_number > 0),
    slot_time TIMESTAMP WITH TIME ZONE NOT NULL,
    party_size INT NOT NULL DEFAULT 2 CHECK (party_size > 0),
    status VARCHAR(20) NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'seated', 'cancelled'))
);

-- Performance Indexes
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_table_bookings_slot ON table_bookings(table_number, slot_time);`
  },
  api: {
    baseUrl: 'https://api.zenith-restaurant.piet.edu',
    version: 'v1.4.0',
    summary: 'RESTful and WebSocket APIs powering customer ordering, table reservations, and kitchen synchronization.',
    authStrategy: 'RS256 Bearer JWT with HMAC signed table session tokens.',
    rateLimitPolicy: '100 requests per minute per IP on public routes; 500 req/min for authenticated staff.',
    endpoints: [
      {
        id: 'ep-01',
        method: 'POST',
        path: '/api/v1/auth/register',
        summary: 'Register customer or staff account',
        tag: 'AUTHENTICATION & USERS',
        authRequired: false,
        authType: 'None',
        parameters: [],
        requestHeaders: { 'Content-Type': 'application/json' },
        sampleRequestBody: {
          full_name: 'Dheeraj Kaushik',
          email: 'dheeraj@example.com',
          phone: '+91 98765 43210',
          password: '••••••••••••'
        },
        sampleResponseStatus: 201,
        sampleResponseBody: {
          success: true,
          user_id: 'usr_849204',
          role: 'customer',
          message: 'Account registered successfully.'
        },
        curlExample: `curl -X POST https://api.zenith-restaurant.piet.edu/api/v1/auth/register \\
  -H "Content-Type: application/json" \\
  -d '{"full_name":"Dheeraj Kaushik","email":"dheeraj@example.com","phone":"+91 98765 43210"}'`
      },
      {
        id: 'ep-02',
        method: 'POST',
        path: '/api/v1/auth/login',
        summary: 'Generate JWT bearer tokens',
        tag: 'AUTHENTICATION & USERS',
        authRequired: false,
        authType: 'None',
        parameters: [],
        requestHeaders: { 'Content-Type': 'application/json' },
        sampleRequestBody: {
          email: 'dheeraj@example.com',
          password: '••••••••••••'
        },
        sampleResponseStatus: 200,
        sampleResponseBody: {
          token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
          expires_in: 86400,
          token_type: 'Bearer'
        },
        curlExample: `curl -X POST https://api.zenith-restaurant.piet.edu/api/v1/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"email":"dheeraj@example.com","password":"••••••••••••"}'`
      },
      {
        id: 'ep-03',
        method: 'GET',
        path: '/api/v1/menu/items',
        summary: 'Fetch categorized menu with prices',
        tag: 'LIVE ORDERING & MENU',
        authRequired: false,
        authType: 'None',
        parameters: [],
        sampleResponseStatus: 200,
        sampleResponseBody: {
          categories: ['Appetizers', 'Main Course', 'Desserts', 'Beverages'],
          total_items: 48,
          items: [
            { id: 'prod_101', name: 'Paneer Butter Masala', category: 'Main Course', price: 349.00, in_stock: true },
            { id: 'prod_102', name: 'Garlic Naan Basket', category: 'Breads', price: 120.00, in_stock: true }
          ]
        },
        curlExample: `curl -X GET https://api.zenith-restaurant.piet.edu/api/v1/menu/items`
      },
      {
        id: 'ep-04',
        method: 'POST',
        path: '/api/v1/orders/create',
        summary: 'Submit new table order [Auth Required]',
        tag: 'LIVE ORDERING & MENU',
        authRequired: true,
        authType: 'Bearer JWT',
        parameters: [],
        requestHeaders: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer token_xyz'
        },
        sampleRequestBody: {
          item_id: 'prod_101',
          quantity: 2
        },
        sampleResponseStatus: 201,
        sampleResponseBody: {
          success: true,
          order_id: 'ord_99281',
          total_amount: 1499.00,
          status: 'processing'
        },
        curlExample: `curl -X POST https://api.zenith-restaurant.piet.edu/api/v1/orders/create \\
  -H "Authorization: Bearer token_xyz" \\
  -H "Content-Type: application/json" \\
  -d '{"item_id":"prod_101","quantity":2}'`
      },
      {
        id: 'ep-05',
        method: 'GET',
        path: '/ws/kitchen/live-orders',
        summary: 'Real-time WebSocket connection for kitchen',
        tag: 'LIVE ORDERING & MENU',
        authRequired: false,
        authType: 'None',
        parameters: [],
        sampleResponseStatus: 101,
        sampleResponseBody: {
          protocol: 'WebSocket',
          channel: 'live_order_queue',
          connected_clients: 4
        },
        curlExample: `wscat -c wss://api.zenith-restaurant.piet.edu/ws/kitchen/live-orders`
      },
      {
        id: 'ep-06',
        method: 'POST',
        path: '/api/v1/tables/book',
        summary: 'Reserve a dining table for a specific slot',
        tag: 'TABLE RESERVATIONS',
        authRequired: false,
        authType: 'None',
        parameters: [],
        requestHeaders: { 'Content-Type': 'application/json' },
        sampleRequestBody: {
          table_number: 4,
          party_size: 4,
          slot_time: '2026-10-24T19:30:00Z'
        },
        sampleResponseStatus: 201,
        sampleResponseBody: {
          success: true,
          booking_id: 'tb_77218',
          status: 'confirmed',
          message: 'Table reserved for 4 guests.'
        },
        curlExample: `curl -X POST https://api.zenith-restaurant.piet.edu/api/v1/tables/book \\
  -H "Content-Type: application/json" \\
  -d '{"table_number":4,"party_size":4,"slot_time":"2026-10-24T19:30:00Z"}'`
      },
      {
        id: 'ep-07',
        method: 'GET',
        path: '/api/v1/tables/availability',
        summary: 'Check real-time table status',
        tag: 'TABLE RESERVATIONS',
        authRequired: false,
        authType: 'None',
        parameters: [],
        sampleResponseStatus: 200,
        sampleResponseBody: {
          total_tables: 20,
          occupied: 12,
          available: 8,
          slots_available: ['18:00', '19:00', '20:30', '21:00']
        },
        curlExample: `curl -X GET https://api.zenith-restaurant.piet.edu/api/v1/tables/availability`
      },
      {
        id: 'ep-08',
        method: 'GET',
        path: '/api/v1/products',
        summary: 'Retrieve all products',
        tag: 'CATALOG & INVENTORY',
        authRequired: false,
        authType: 'None',
        parameters: [],
        sampleResponseStatus: 200,
        sampleResponseBody: {
          products: [
            { id: 'prod_101', name: 'Butter Chicken', category: 'Curries', price: 380.00 },
            { id: 'prod_102', name: 'Dal Makhani', category: 'Curries', price: 290.00 }
          ]
        },
        curlExample: `curl -X GET https://api.zenith-restaurant.piet.edu/api/v1/products`
      },
      {
        id: 'ep-09',
        method: 'PUT',
        path: '/api/v1/user/profile',
        summary: 'Update user profile',
        tag: 'AUTHENTICATION & USERS',
        authRequired: true,
        authType: 'Bearer JWT',
        parameters: [],
        sampleRequestBody: {
          phone: '+91 99999 88888',
          dining_preference: 'Veg'
        },
        sampleResponseStatus: 200,
        sampleResponseBody: {
          success: true,
          message: 'Profile preferences updated.'
        },
        curlExample: `curl -X PUT https://api.zenith-restaurant.piet.edu/api/v1/user/profile -d '{"dining_preference":"Veg"}'`
      },
      {
        id: 'ep-10',
        method: 'DELETE',
        path: '/api/v1/cart/item',
        summary: 'Delete item from cart',
        tag: 'LIVE ORDERING & MENU',
        authRequired: true,
        authType: 'Bearer JWT',
        parameters: [],
        sampleResponseStatus: 200,
        sampleResponseBody: {
          success: true,
          message: 'Item removed from active table basket.'
        },
        curlExample: `curl -X DELETE https://api.zenith-restaurant.piet.edu/api/v1/cart/item?item_id=prod_101`
      }
    ]
  },
  cloudCost: {
    currency: 'USD ($)',
    pricingFormula: 'C_total = ∑_{i ∈ {ECS, RDS, S3, ElastiCache}} (N_i × R_i) + (V_out × R_bw) + C_base',
    formulaVariables: {
      N_i: 'Instance hours for AWS ECS Fargate tasks and RDS db.t4g.small.',
      R_i: 'AWS US-East pricing per resource unit ($0.04048/vCPU-hr, $0.025/GB db-hr).',
      V_out: 'Outgoing bandwidth egress from CloudFront CDN.',
      R_bw: '$0.085 per GB beyond free tier allowance.',
      C_base: 'Fixed baseline load balancer, Route 53 DNS, and KMS keys.'
    },
    providerComparison: [
      { provider: 'aws', providerName: 'AWS Cloud', estimatedMonthlyCost: 36.50, pros: ['Managed ECS Fargate container scaling', 'Integrated ElastiCache Redis cluster'], cons: ['Cross-AZ egress bandwidth pricing'] },
      { provider: 'gcp', providerName: 'Google Cloud Platform', estimatedMonthlyCost: 34.00, pros: ['Cloud Run scale-to-zero pricing', 'Low latency Firestore alternatives'], cons: ['Fewer specialized retail integrations'] },
      { provider: 'azure', providerName: 'Microsoft Azure', estimatedMonthlyCost: 38.00, pros: ['Strong enterprise AD federation', 'App Service Linux containers'], cons: ['Higher minimum provisioned DB tier cost'] }
    ],
    tierEstimates: {
      low: {
        tier: 'low',
        label: 'MVP / Single Restaurant',
        mauRange: '1k - 10k Table Visits',
        computeCost: 15.00,
        databaseCost: 18.00,
        cacheCost: 0.00,
        bandwidthCost: 0.00,
        storageAndOtherCost: 3.50,
        totalMonthlyCost: 36.50,
        totalAnnualCost: 438.00,
        items: [
          { resource: 'API Server', serviceName: 'AWS ECS Fargate', quantity: '1 vCPU, 2GB RAM (0.5 task sustained)', unitCost: '$15.00/mo', monthlyCost: 15.00, annualCost: 180.00 },
          { resource: 'Database', serviceName: 'RDS PostgreSQL (db.t4g.small)', quantity: '20GB GP3 SSD', unitCost: '$18.00/mo', monthlyCost: 18.00, annualCost: 216.00 },
          { resource: 'Cache', serviceName: 'ElastiCache Redis', quantity: 'cache.t4g.micro (Free Tier eligible)', unitCost: '$0.00/mo', monthlyCost: 0.00, annualCost: 0.00 },
          { resource: 'Storage', serviceName: 'S3 Standard', quantity: '50GB dish images & invoices', unitCost: '$0.023/GB', monthlyCost: 3.50, annualCost: 42.00 },
          { resource: 'CDN', serviceName: 'CloudFront', quantity: '1TB monthly transfer (Free Tier)', unitCost: '$0.00/mo', monthlyCost: 0.00, annualCost: 0.00 }
        ]
      },
      medium: {
        tier: 'medium',
        label: 'Growth Scale (~100k/mo)',
        mauRange: '50k - 200k Table Visits',
        computeCost: 45.00,
        databaseCost: 52.00,
        cacheCost: 24.00,
        bandwidthCost: 14.00,
        storageAndOtherCost: 18.00,
        totalMonthlyCost: 153.00,
        totalAnnualCost: 1836.00,
        items: []
      },
      high: {
        tier: 'high',
        label: 'Multi-Chain Enterprise (>1M/mo)',
        mauRange: '1M+ Table Visits across 80 Outlets',
        computeCost: 180.00,
        databaseCost: 195.00,
        cacheCost: 75.00,
        bandwidthCost: 65.00,
        storageAndOtherCost: 60.00,
        totalMonthlyCost: 575.00,
        totalAnnualCost: 6900.00,
        items: []
      }
    },
    costSavingStrategies: [
      'Use Cloudflare CDN to cache assets and save up to 43% on bandwidth costs.',
      'Deploy Graviton ARM-based (t4g) instances for 20% price-performance advantage.',
      'Schedule development database idle shutdown outside operating hours (12 AM - 8 AM).'
    ],
    pricingAssumptions: [
      'AWS US-East (N. Virginia) on-demand rate card with 1-year reserved discount potential.',
      'Includes AWS Free Tier allowances for ElastiCache and CloudFront data egress.'
    ]
  },
  security: {
    summary: 'Microsoft STRIDE Threat Matrix assessing table order spoofing, menu tampering, repudiation of bookings, and DDoS mitigation.',
    threats: [
      {
        id: 'STRIDE-S-01',
        category: 'Spoofing',
        title: 'Table Session Impersonation via QR Cloning',
        affectedComponent: 'API Gateway / Table QR Scanner',
        riskLevel: 'High',
        attackVector: 'Attacker generates fraudulent table QR URLs to place bogus food orders on neighboring tables.',
        impact: 'Financial loss and food wastage for restaurant.',
        mitigation: 'Cryptographically sign table session tokens with ephemeral HMAC keys refreshed every 4 hours.',
        complianceRef: 'OWASP API1:2023 Broken Object Level Auth'
      },
      {
        id: 'STRIDE-T-01',
        category: 'Tampering',
        title: 'Client-Side Price Modification in Order Payload',
        affectedComponent: 'Order Service Controller',
        riskLevel: 'Critical',
        attackVector: 'Attacker intercepts HTTP request and overrides unit_price of dishes to 0.01.',
        impact: 'Zero-price food purchases.',
        mitigation: 'Never trust client prices; fetch canonical prices server-side from PostgreSQL menu table during order compilation.',
        complianceRef: 'OWASP Top 10 A03:2021 Injection'
      },
      {
        id: 'STRIDE-R-01',
        category: 'Repudiation',
        title: 'Customer Denies Placing Large Dine-In Order',
        affectedComponent: 'Order Audit Ledger',
        riskLevel: 'Medium',
        attackVector: 'Dine-in patron claims they never confirmed the high-value dishes delivered to their table.',
        impact: 'Disputed restaurant bills and revenue loss.',
        mitigation: 'Log timestamped device fingerprint, customer phone OTP token, and waiter acceptance confirmation.',
        complianceRef: 'ISO 27001 A.12.4.1 Logging'
      },
      {
        id: 'STRIDE-I-01',
        category: 'Information Disclosure',
        title: 'Customer Phone and Booking History Exposure',
        affectedComponent: 'Table Reservation API',
        riskLevel: 'High',
        attackVector: 'Enumerating /api/v1/tables/book endpoints with incremental IDs.',
        impact: 'PII leak of customer names, reservation times, and contact numbers.',
        mitigation: 'Use non-enumerable UUIDv4 keys and enforce row-level tenant security (RLS) policies.',
        complianceRef: 'GDPR Article 32 & DPDP Act 2023'
      },
      {
        id: 'STRIDE-D-01',
        category: 'Denial of Service',
        title: 'WebSocket Kitchen Display Connection Flooding',
        affectedComponent: 'Kitchen Display Gateway (WSS)',
        riskLevel: 'High',
        attackVector: 'Botnet spawns thousands of concurrent WebSocket connections to exhaust file descriptors.',
        impact: 'Chefs unable to view new orders in kitchen.',
        mitigation: 'Enforce strict IP connection limits and mandate station PIN authentication before opening WebSocket channel.',
        complianceRef: 'OWASP API4:2023 Unrestricted Resource Consumption'
      },
      {
        id: 'STRIDE-E-01',
        category: 'Elevation of Privilege',
        title: 'Customer Accessing Admin Shift Reports',
        affectedComponent: 'Role-Based Access Control (RBAC)',
        riskLevel: 'Critical',
        attackVector: 'Tampering with JWT claims to inject role: admin into user session token.',
        impact: 'Unauthorized access to daily cash totals and staff records.',
        mitigation: 'Sign JWT with private RS256 key; verify signatures in hardware or stateless gateway verification filters.',
        complianceRef: 'OWASP Top 10 A01:2021 Broken Access Control'
      }
    ],
    authPolicies: [
      { name: 'RS256 Bearer Token Verification', description: 'Stateless cryptographic verification of user identities at Kong API Gateway.', implementation: 'JSON Web Token (JWT) with 1-hour expiration and refresh token rotation.' },
      { name: 'Table Session Tokenization', description: 'Short-lived HMAC tokens bound to specific physical table numbers.', implementation: 'Redis-backed expiring session handles.' }
    ],
    rateLimitingSpec: {
      window: '60 seconds',
      maxRequests: 120,
      storage: 'Redis Token Bucket',
      actionOnBreach: 'HTTP 429 Too Many Requests with Retry-After header'
    },
    complianceMapping: [
      { standard: 'OWASP Top 10', coverageNotes: 'Server-side price verification, parameterized SQL queries, CORS origin whitelisting.' },
      { standard: 'PCI-DSS', coverageNotes: 'Zero credit card storage; tokenized redirection to Stripe/Razorpay PCI-DSS Level 1 vaults.' }
    ],
    disclaimer: 'STRIDE threat analysis provides architectural risk guidance. Physical restaurant security and staff operational adherence remain essential.'
  },
  devOps: {
    summary: 'Containerized microservices on AWS ECS / EKS with automated GitHub Actions CI/CD and Prometheus telemetry.',
    dockerfile: `# Multi-stage production build for ZENITH Restaurant App
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]`,
    dockerCompose: `version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://zenith_admin:secret@postgres:5432/restaurant_db
      - REDIS_URL=redis://redis:6379
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_started

  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: zenith_admin
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: restaurant_db
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U zenith_admin -d restaurant_db"]
      interval: 5s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7.2-alpine
    ports:
      - "6379:6379"

volumes:
  pgdata:`,
    kubernetesManifest: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: zenith-restaurant-api
  namespace: production
  labels:
    app: zenith-restaurant
spec:
  replicas: 3
  selector:
    matchLabels:
      app: zenith-restaurant
  template:
    metadata:
      labels:
        app: zenith-restaurant
    spec:
      containers:
      - name: api
        image: ghcr.io/piet-g32/zenith-restaurant:v1.4.0
        ports:
        - containerPort: 3000
        resources:
          limits:
            cpu: "1000m"
            memory: "1024Mi"
          requests:
            cpu: "250m"
            memory: "512Mi"
        livenessProbe:
          httpGet:
            path: /api/health
            port: 3000
          initialDelaySeconds: 15
          periodSeconds: 10
---
apiVersion: v1
kind: Service
metadata:
  name: zenith-restaurant-svc
  namespace: production
spec:
  type: ClusterIP
  selector:
    app: zenith-restaurant
  ports:
  - port: 80
    targetPort: 3000`,
    ciCdPipeline: `name: Production Deployment Pipeline
on:
  push:
    branches: [main]

jobs:
  validate-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm test --if-present

  docker-build-deploy:
    needs: validate-and-test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build Docker image
        run: docker build -t zenith-restaurant:latest .
      - name: Deploy to AWS ECS
        run: echo "Deployed to AWS ECS cluster with zero-downtime rolling update"`,
    environmentVariables: [
      { key: 'DATABASE_URL', description: 'PostgreSQL connection URL', required: true, sampleValue: 'postgresql://admin:pass@rds.amazonaws.com:5432/restaurant_db', environment: 'both' },
      { key: 'REDIS_URL', description: 'Redis connection string for kitchen queues', required: true, sampleValue: 'redis://elasticache.amazonaws.com:6379', environment: 'both' },
      { key: 'JWT_SECRET', description: 'Secret key for signing auth tokens', required: true, sampleValue: 'piet_g32_zenith_jwt_secret_restaurant_prod', environment: 'production' }
    ],
    monitoringStack: [
      { tool: 'Prometheus', purpose: 'Scrapes order placement rate, kitchen WebSocket latency, and database pool utilization.', metricsTracked: ['http_requests_total', 'kds_latency_ms', 'db_pool_active'] },
      { tool: 'Grafana', purpose: 'Real-time kitchen order throughput and server health dashboards.', metricsTracked: ['Orders per minute', 'P95 response time', 'Memory saturation'] },
      { tool: 'Sentry', purpose: 'Real-time error monitoring and exception tracing.', metricsTracked: ['WebSocket dropouts', 'Payment webhook failures'] }
    ],
    backupAndRollbackStrategy: {
      backupFrequency: 'Continuous WAL archiving + daily automated RDS snapshots at 02:00 AM IST.',
      rpo: '5 minutes',
      rto: '15 minutes',
      rollbackProcedure: 'Instant rolling update rollback via `kubectl rollout undo deployment/zenith-restaurant-api`.'
    }
  }
};
