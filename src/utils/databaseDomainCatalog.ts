export type DatabaseEngine = 'postgresql' | 'mysql' | 'supabase' | 'mongodb' | 'redis';

export interface DatabaseField {
  name: string;
  datatype: string;
  constraint: string; // 'PK' | 'FK' | 'NOT NULL' | 'NULL' | 'UNIQUE'
  description?: string;
}

export interface DatabaseTable {
  name: string;
  fieldsCount: number;
  fields: DatabaseField[];
  description?: string;
}

export interface DomainDatabaseSchema {
  domainKey: string;
  domainTitle: string;
  tables: DatabaseTable[];
  erDiagram: string;
  sqlDdl: string;
  mongoScript?: string;
  redisStructures?: {
    key: string;
    type: 'HASH' | 'SORTED SET' | 'STRING' | 'STREAM' | 'LIST' | 'SET';
    ttl: string;
    description: string;
    sample: string;
  }[];
}

// 1. VIDEO STREAMING & SOCIAL (Matches User's Photos 2 & 3 Exactly)
export const VIDEO_STREAMING_SCHEMA: DomainDatabaseSchema = {
  domainKey: 'video-streaming',
  domainTitle: 'High-Concurrency Video Streaming & Media Platform',
  tables: [
    {
      name: 'channels',
      fieldsCount: 4,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Unique channel identifier' },
        { name: 'channel_name', datatype: 'VARCHAR(100)', constraint: 'NOT NULL', description: 'Creator handle / brand name' },
        { name: 'subscribers_count', datatype: 'INT', constraint: 'NULL', description: 'Cached subscriber tally' },
        { name: 'created_at', datatype: 'TIMESTAMP', constraint: 'NULL', description: 'Channel creation timestamp' }
      ]
    },
    {
      name: 'videos',
      fieldsCount: 8,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Video primary key' },
        { name: 'channel_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Owning channel reference' },
        { name: 'title', datatype: 'VARCHAR(200)', constraint: 'NOT NULL', description: 'Video title' },
        { name: 'description', datatype: 'TEXT', constraint: 'NULL', description: 'Long description / metadata' },
        { name: 'hls_manifest_url', datatype: 'TEXT', constraint: 'NOT NULL', description: 'Cloudflare / S3 m3u8 playlist URL' },
        { name: 'duration_seconds', datatype: 'INT', constraint: 'NOT NULL', description: 'Runtime duration' },
        { name: 'views_count', datatype: 'INT', constraint: 'NULL', description: 'Aggregated view counter' },
        { name: 'created_at', datatype: 'TIMESTAMP', constraint: 'NULL', description: 'Upload timestamp' }
      ]
    },
    {
      name: 'video_renditions',
      fieldsCount: 5,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Rendition UUID' },
        { name: 'video_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Parent video relation' },
        { name: 'resolution', datatype: 'VARCHAR(20)', constraint: 'NOT NULL', description: '1080p, 720p, 480p, 4K' },
        { name: 'bitrate_kbps', datatype: 'INT', constraint: 'NOT NULL', description: 'Encoding target bitrate' },
        { name: 'segment_url', datatype: 'TEXT', constraint: 'NOT NULL', description: 'HLS segment storage URI' }
      ]
    },
    {
      name: 'watch_history',
      fieldsCount: 5,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'History event UUID' },
        { name: 'video_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Viewed video' },
        { name: 'user_id', datatype: 'UUID', constraint: 'NOT NULL', description: 'Viewer UUID' },
        { name: 'last_position_sec', datatype: 'INT', constraint: 'NOT NULL', description: 'Resume playback timestamp' },
        { name: 'updated_at', datatype: 'TIMESTAMP', constraint: 'NULL', description: 'Last active watch timestamp' }
      ]
    },
    {
      name: 'video_comments',
      fieldsCount: 5,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Comment UUID' },
        { name: 'video_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Target video' },
        { name: 'user_id', datatype: 'UUID', constraint: 'NOT NULL', description: 'Author UUID' },
        { name: 'comment_text', datatype: 'TEXT', constraint: 'NOT NULL', description: 'UTF-8 comment body' },
        { name: 'created_at', datatype: 'TIMESTAMP', constraint: 'NULL', description: 'Comment publication time' }
      ]
    },
    {
      name: 'subscriptions',
      fieldsCount: 4,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Subscription record UUID' },
        { name: 'channel_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Followed channel' },
        { name: 'user_id', datatype: 'UUID', constraint: 'NOT NULL', description: 'Subscribing user' },
        { name: 'subscribed_at', datatype: 'TIMESTAMP', constraint: 'NULL', description: 'Subscription date' }
      ]
    }
  ],
  erDiagram: `---
config:
  layoutDirection: "LR"
  er:
    layoutDirection: "LR"
---
erDiagram
    direction LR
    channels ||--o{ subscriptions : "has"
    channels ||--o{ videos : "owns"
    videos ||--o{ video_renditions : "encodes_to"
    videos ||--o{ watch_history : "tracks"
    videos ||--o{ video_comments : "receives"

    channels {
      uuid id PK
      varchar channel_name
      int subscribers_count
      timestamp created_at
    }

    videos {
      uuid id PK
      uuid channel_id FK
      varchar title
      text description
      text hls_manifest_url
      int duration_seconds
      int views_count
      timestamp created_at
    }

    video_renditions {
      uuid id PK
      uuid video_id FK
      varchar resolution
      int bitrate_kbps
      text segment_url
    }

    watch_history {
      uuid id PK
      uuid video_id FK
      uuid user_id
      int last_position_sec
      timestamp updated_at
    }

    video_comments {
      uuid id PK
      uuid video_id FK
      uuid user_id
      text comment_text
      timestamp created_at
    }

    subscriptions {
      uuid id PK
      uuid channel_id FK
      uuid user_id
      timestamp subscribed_at
    }`,
  sqlDdl: `-- VIDEO STREAMING & BROADCAST MEDIA SCHEMA
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE channels (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    channel_name VARCHAR(100) NOT NULL UNIQUE,
    subscribers_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE videos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    channel_id UUID NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    hls_manifest_url TEXT NOT NULL,
    duration_seconds INT NOT NULL,
    views_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE video_renditions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    resolution VARCHAR(20) NOT NULL,
    bitrate_kbps INT NOT NULL,
    segment_url TEXT NOT NULL
);

CREATE TABLE watch_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    last_position_sec INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE video_comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    comment_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    channel_id UUID NOT NULL REFERENCES channels(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(channel_id, user_id)
);

CREATE INDEX idx_videos_channel ON videos(channel_id);
CREATE INDEX idx_watch_history_user ON watch_history(user_id);
CREATE INDEX idx_comments_video ON video_comments(video_id);`,
  redisStructures: [
    {
      key: 'video:playback_session:{user_id}:{video_id}',
      type: 'HASH',
      ttl: 'TTL: 24 Hours',
      description: 'Real-time resume bookmark and playback buffer checkpoint',
      sample: 'HSET video:playback_session:u123:v999 last_pos 420 quality "1080p"'
    },
    {
      key: 'channel:subscriber_feed:{channel_id}',
      type: 'STREAM',
      ttl: 'TTL: 7 Days',
      description: 'Pub/Sub live streaming event broker for subscriber push alerts',
      sample: 'XADD channel:subscriber_feed:c456 * event "LIVE_STREAM_STARTED"'
    },
    {
      key: 'trending:leaderboard:hourly',
      type: 'SORTED SET',
      ttl: 'TTL: 1 Hour',
      description: 'ZSET of trending videos scored by velocity of views and watch completion',
      sample: 'ZINCRBY trending:leaderboard:hourly 1.0 "v_9876"'
    }
  ]
};

// 2. E-COMMERCE & RETAIL
export const ECOMMERCE_SCHEMA: DomainDatabaseSchema = {
  domainKey: 'ecommerce',
  domainTitle: 'Multi-Vendor E-Commerce & Marketplace Architecture',
  tables: [
    {
      name: 'users',
      fieldsCount: 6,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Customer identifier' },
        { name: 'email', datatype: 'VARCHAR(128)', constraint: 'NOT NULL', description: 'Login email address' },
        { name: 'full_name', datatype: 'VARCHAR(100)', constraint: 'NOT NULL', description: 'Customer legal name' },
        { name: 'password_hash', datatype: 'VARCHAR(255)', constraint: 'NOT NULL', description: 'Argon2id secure hash' },
        { name: 'role', datatype: 'VARCHAR(20)', constraint: 'NOT NULL', description: 'CUSTOMER, VENDOR, ADMIN' },
        { name: 'created_at', datatype: 'TIMESTAMP', constraint: 'NULL', description: 'Account registration time' }
      ]
    },
    {
      name: 'vendors',
      fieldsCount: 5,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Vendor account UUID' },
        { name: 'store_name', datatype: 'VARCHAR(128)', constraint: 'NOT NULL', description: 'Public marketplace storefront' },
        { name: 'business_email', datatype: 'VARCHAR(128)', constraint: 'NOT NULL', description: 'Vendor billing email' },
        { name: 'commission_rate', datatype: 'DECIMAL(5,2)', constraint: 'NOT NULL', description: 'Marketplace take rate' },
        { name: 'verified_at', datatype: 'TIMESTAMP', constraint: 'NULL', description: 'KYB verification timestamp' }
      ]
    },
    {
      name: 'products',
      fieldsCount: 6,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Catalog item UUID' },
        { name: 'vendor_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Vendor who published product' },
        { name: 'title', datatype: 'VARCHAR(256)', constraint: 'NOT NULL', description: 'Product title' },
        { name: 'sku', datatype: 'VARCHAR(64)', constraint: 'NOT NULL', description: 'Stock keeping unit barcode' },
        { name: 'price', datatype: 'DECIMAL(10,2)', constraint: 'NOT NULL', description: 'Unit selling price' },
        { name: 'stock_quantity', datatype: 'INT', constraint: 'NOT NULL', description: 'Available warehouse inventory' }
      ]
    },
    {
      name: 'orders',
      fieldsCount: 6,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Order master UUID' },
        { name: 'user_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Purchasing customer relation' },
        { name: 'order_status', datatype: 'VARCHAR(32)', constraint: 'NOT NULL', description: 'PENDING, PAID, SHIPPED, DELIVERED' },
        { name: 'total_amount', datatype: 'DECIMAL(10,2)', constraint: 'NOT NULL', description: 'Gross order invoice value' },
        { name: 'shipping_address', datatype: 'TEXT', constraint: 'NOT NULL', description: 'Physical shipping destination' },
        { name: 'created_at', datatype: 'TIMESTAMP', constraint: 'NULL', description: 'Checkout order timestamp' }
      ]
    },
    {
      name: 'order_items',
      fieldsCount: 5,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Line item UUID' },
        { name: 'order_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Parent order master' },
        { name: 'product_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Purchased product item' },
        { name: 'quantity', datatype: 'INT', constraint: 'NOT NULL', description: 'Item quantity purchased' },
        { name: 'unit_price', datatype: 'DECIMAL(10,2)', constraint: 'NOT NULL', description: 'Price locked at purchase time' }
      ]
    },
    {
      name: 'payments',
      fieldsCount: 6,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Payment gateway transaction' },
        { name: 'order_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Settled customer order' },
        { name: 'payment_intent_id', datatype: 'VARCHAR(128)', constraint: 'NOT NULL', description: 'Stripe / Adyen intent ID' },
        { name: 'provider', datatype: 'VARCHAR(32)', constraint: 'NOT NULL', description: 'STRIPE, PAYPAL, APPLE_PAY' },
        { name: 'amount', datatype: 'DECIMAL(10,2)', constraint: 'NOT NULL', description: 'Captured amount in USD' },
        { name: 'payment_status', datatype: 'VARCHAR(32)', constraint: 'NOT NULL', description: 'SUCCEEDED, REFUNDED, FAILED' }
      ]
    }
  ],
  erDiagram: `---
config:
  layoutDirection: "LR"
  er:
    layoutDirection: "LR"
---
erDiagram
    direction LR
    users ||--o{ orders : "places"
    vendors ||--o{ products : "supplies"
    orders ||--o{ order_items : "contains"
    products ||--o{ order_items : "purchased_as"
    orders ||--|| payments : "settled_via"

    users {
      uuid id PK
      varchar email
      varchar full_name
      varchar password_hash
      varchar role
      timestamp created_at
    }

    vendors {
      uuid id PK
      varchar store_name
      varchar business_email
      decimal commission_rate
      timestamp verified_at
    }

    products {
      uuid id PK
      uuid vendor_id FK
      varchar title
      varchar sku
      decimal price
      int stock_quantity
    }

    orders {
      uuid id PK
      uuid user_id FK
      varchar order_status
      decimal total_amount
      text shipping_address
      timestamp created_at
    }

    order_items {
      uuid id PK
      uuid order_id FK
      uuid product_id FK
      int quantity
      decimal unit_price
    }

    payments {
      uuid id PK
      uuid order_id FK
      varchar payment_intent_id
      varchar provider
      decimal amount
      varchar payment_status
    }`,
  sqlDdl: `-- E-COMMERCE & DISTRIBUTED CART DDL
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(128) NOT NULL UNIQUE,
    full_name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'CUSTOMER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE vendors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_name VARCHAR(128) NOT NULL,
    business_email VARCHAR(128) NOT NULL UNIQUE,
    commission_rate DECIMAL(5,2) NOT NULL DEFAULT 8.00,
    verified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vendor_id UUID NOT NULL REFERENCES vendors(id),
    title VARCHAR(256) NOT NULL,
    sku VARCHAR(64) NOT NULL UNIQUE,
    price DECIMAL(10,2) NOT NULL,
    stock_quantity INT NOT NULL CHECK (stock_quantity >= 0)
);

CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    order_status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    total_amount DECIMAL(10,2) NOT NULL,
    shipping_address TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10,2) NOT NULL
);

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id),
    payment_intent_id VARCHAR(128) NOT NULL UNIQUE,
    provider VARCHAR(32) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_status VARCHAR(32) NOT NULL DEFAULT 'SUCCEEDED'
);`
};

// 3. FINTECH & CORE BANKING
export const FINTECH_SCHEMA: DomainDatabaseSchema = {
  domainKey: 'fintech',
  domainTitle: 'High-Security Fintech & Immutable Ledger Platform',
  tables: [
    {
      name: 'customers',
      fieldsCount: 6,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Customer identifier' },
        { name: 'kyc_status', datatype: 'VARCHAR(20)', constraint: 'NOT NULL', description: 'TIER_1_VERIFIED, PENDING, REJECTED' },
        { name: 'full_name', datatype: 'VARCHAR(128)', constraint: 'NOT NULL', description: 'Legal identity' },
        { name: 'tax_id_hash', datatype: 'VARCHAR(64)', constraint: 'NOT NULL', description: 'HMAC blind index of SSN/Tax ID' },
        { name: 'risk_score', datatype: 'INT', constraint: 'NOT NULL', description: 'Real-time fraud risk score (0-1000)' },
        { name: 'created_at', datatype: 'TIMESTAMP', constraint: 'NULL', description: 'Onboarding timestamp' }
      ]
    },
    {
      name: 'accounts',
      fieldsCount: 6,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Account UUID' },
        { name: 'customer_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Account holder customer' },
        { name: 'account_number', datatype: 'VARCHAR(34)', constraint: 'NOT NULL', description: 'IBAN / Routing account number' },
        { name: 'currency', datatype: 'VARCHAR(3)', constraint: 'NOT NULL', description: 'USD, EUR, GBP' },
        { name: 'balance', datatype: 'DECIMAL(18,4)', constraint: 'NOT NULL', description: 'Settled balance' },
        { name: 'account_status', datatype: 'VARCHAR(20)', constraint: 'NOT NULL', description: 'ACTIVE, FROZEN, CLOSED' }
      ]
    },
    {
      name: 'transactions',
      fieldsCount: 6,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Transaction idempotency ID' },
        { name: 'account_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Target banking account' },
        { name: 'transaction_type', datatype: 'VARCHAR(32)', constraint: 'NOT NULL', description: 'WIRE, ACH, CARD_PURCHASE, P2P' },
        { name: 'amount', datatype: 'DECIMAL(18,4)', constraint: 'NOT NULL', description: 'Signed amount transfer' },
        { name: 'fee', datatype: 'DECIMAL(10,2)', constraint: 'NOT NULL', description: 'Interchange fee' },
        { name: 'transaction_status', datatype: 'VARCHAR(32)', constraint: 'NOT NULL', description: 'SETTLED, PENDING, CLEARED' }
      ]
    },
    {
      name: 'ledger_entries',
      fieldsCount: 6,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Double-entry line item' },
        { name: 'transaction_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Associated transaction' },
        { name: 'account_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Debited or credited account' },
        { name: 'entry_type', datatype: 'VARCHAR(10)', constraint: 'NOT NULL', description: 'DEBIT or CREDIT' },
        { name: 'amount', datatype: 'DECIMAL(18,4)', constraint: 'NOT NULL', description: 'Absolute transaction volume' },
        { name: 'posted_at', datatype: 'TIMESTAMP', constraint: 'NOT NULL', description: 'Immutable ledger commit time' }
      ]
    },
    {
      name: 'payment_cards',
      fieldsCount: 6,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Card record' },
        { name: 'account_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Linked funded account' },
        { name: 'card_token', datatype: 'VARCHAR(64)', constraint: 'NOT NULL', description: 'PCI-DSS tokenized card PAN' },
        { name: 'card_brand', datatype: 'VARCHAR(20)', constraint: 'NOT NULL', description: 'VISA, MASTERCARD' },
        { name: 'expiry_month', datatype: 'VARCHAR(7)', constraint: 'NOT NULL', description: 'MM/YYYY format' },
        { name: 'card_status', datatype: 'VARCHAR(20)', constraint: 'NOT NULL', description: 'ACTIVE, LOCKED, TERMINATED' }
      ]
    },
    {
      name: 'aml_compliance_flags',
      fieldsCount: 6,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'AML audit alert ID' },
        { name: 'customer_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Flagged individual' },
        { name: 'rule_triggered', datatype: 'VARCHAR(128)', constraint: 'NOT NULL', description: 'STRUCTURING_OVER_10K, SANCTION_MATCH' },
        { name: 'severity', datatype: 'VARCHAR(16)', constraint: 'NOT NULL', description: 'CRITICAL, HIGH, MEDIUM' },
        { name: 'resolution', datatype: 'VARCHAR(32)', constraint: 'NULL', description: 'CLEARED, SAR_FILED' },
        { name: 'logged_at', datatype: 'TIMESTAMP', constraint: 'NOT NULL', description: 'Incident timestamp' }
      ]
    }
  ],
  erDiagram: `---
config:
  layoutDirection: "LR"
  er:
    layoutDirection: "LR"
---
erDiagram
    direction LR
    customers ||--o{ accounts : "owns"
    accounts ||--o{ transactions : "executes"
    accounts ||--o{ payment_cards : "issues"
    transactions ||--|{ ledger_entries : "produces_double_entry"
    customers ||--o{ aml_compliance_flags : "monitored_by"

    customers {
      uuid id PK
      varchar kyc_status
      varchar full_name
      varchar tax_id_hash
      int risk_score
      timestamp created_at
    }

    accounts {
      uuid id PK
      uuid customer_id FK
      varchar account_number
      varchar currency
      decimal balance
      varchar account_status
    }

    transactions {
      uuid id PK
      uuid account_id FK
      varchar transaction_type
      decimal amount
      decimal fee
      varchar transaction_status
    }

    ledger_entries {
      uuid id PK
      uuid transaction_id FK
      uuid account_id FK
      varchar entry_type
      decimal amount
      timestamp posted_at
    }

    payment_cards {
      uuid id PK
      uuid account_id FK
      varchar card_token
      varchar card_brand
      varchar expiry_month
      varchar card_status
    }

    aml_compliance_flags {
      uuid id PK
      uuid customer_id FK
      varchar rule_triggered
      varchar severity
      varchar resolution
      timestamp logged_at
    }`,
  sqlDdl: `-- HIGH-SECURITY BANKING DOUBLE-ENTRY LEDGER SCHEMA
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    kyc_status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    full_name VARCHAR(128) NOT NULL,
    tax_id_hash VARCHAR(64) NOT NULL UNIQUE,
    risk_score INT NOT NULL DEFAULT 100,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES customers(id),
    account_number VARCHAR(34) NOT NULL UNIQUE,
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    balance DECIMAL(18,4) NOT NULL DEFAULT 0.0000,
    account_status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
);

CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_id UUID NOT NULL REFERENCES accounts(id),
    transaction_type VARCHAR(32) NOT NULL,
    amount DECIMAL(18,4) NOT NULL,
    fee DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    transaction_status VARCHAR(32) NOT NULL DEFAULT 'SETTLED'
);

CREATE TABLE ledger_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID NOT NULL REFERENCES transactions(id),
    account_id UUID NOT NULL REFERENCES accounts(id),
    entry_type VARCHAR(10) NOT NULL CHECK (entry_type IN ('DEBIT', 'CREDIT')),
    amount DECIMAL(18,4) NOT NULL,
    posted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);`
};

// 4. HEALTHCARE & HIPAA
export const HEALTHCARE_SCHEMA: DomainDatabaseSchema = {
  domainKey: 'healthcare',
  domainTitle: 'HIPAA-Compliant Telehealth & EHR Platform',
  tables: [
    {
      name: 'patients',
      fieldsCount: 6,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Patient surrogate UUID' },
        { name: 'mrn_number', datatype: 'VARCHAR(32)', constraint: 'NOT NULL', description: 'Medical record number' },
        { name: 'first_name_enc', datatype: 'VARCHAR(255)', constraint: 'NOT NULL', description: 'AES-256 encrypted legal first name' },
        { name: 'last_name_enc', datatype: 'VARCHAR(255)', constraint: 'NOT NULL', description: 'AES-256 encrypted legal last name' },
        { name: 'date_of_birth', datatype: 'DATE', constraint: 'NOT NULL', description: 'Birth date' },
        { name: 'created_at', datatype: 'TIMESTAMP', constraint: 'NULL', description: 'Intake timestamp' }
      ]
    },
    {
      name: 'doctors',
      fieldsCount: 6,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Doctor identity UUID' },
        { name: 'license_number', datatype: 'VARCHAR(64)', constraint: 'NOT NULL', description: 'Medical Board license ID' },
        { name: 'full_name', datatype: 'VARCHAR(128)', constraint: 'NOT NULL', description: 'Doctor full name' },
        { name: 'specialization', datatype: 'VARCHAR(64)', constraint: 'NOT NULL', description: 'Cardiology, Oncology, Pediatrics' },
        { name: 'department', datatype: 'VARCHAR(64)', constraint: 'NOT NULL', description: 'Hospital clinical wing' },
        { name: 'is_active', datatype: 'BOOLEAN', constraint: 'NOT NULL', description: 'Active practicing status' }
      ]
    },
    {
      name: 'appointments',
      fieldsCount: 6,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Encounter consultation UUID' },
        { name: 'patient_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Registered patient' },
        { name: 'doctor_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Attending physician' },
        { name: 'scheduled_at', datatype: 'TIMESTAMP', constraint: 'NOT NULL', description: 'Slot start timestamp' },
        { name: 'status', datatype: 'VARCHAR(24)', constraint: 'NOT NULL', description: 'CONFIRMED, COMPLETED, CANCELLED' },
        { name: 'room_url', datatype: 'TEXT', constraint: 'NULL', description: 'Encrypted WebRTC consultation room' }
      ]
    },
    {
      name: 'medical_records',
      fieldsCount: 6,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'EHR chart encounter' },
        { name: 'patient_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Patient owner of clinical history' },
        { name: 'doctor_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Authoring doctor' },
        { name: 'diagnosis_code', datatype: 'VARCHAR(16)', constraint: 'NOT NULL', description: 'ICD-10 clinical diagnosis code' },
        { name: 'clinical_notes_enc', datatype: 'TEXT', constraint: 'NOT NULL', description: 'SOAP encounter notes encrypted' },
        { name: 'recorded_at', datatype: 'TIMESTAMP', constraint: 'NULL', description: 'Chart locking timestamp' }
      ]
    },
    {
      name: 'prescriptions',
      fieldsCount: 6,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Rx digital prescription' },
        { name: 'record_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Associated medical consultation' },
        { name: 'patient_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Receiving patient' },
        { name: 'medication_name', datatype: 'VARCHAR(128)', constraint: 'NOT NULL', description: 'Generic / brand pharmaceutical' },
        { name: 'dosage', datatype: 'VARCHAR(64)', constraint: 'NOT NULL', description: 'Dosage instructions (e.g. 500mg)' },
        { name: 'frequency', datatype: 'VARCHAR(64)', constraint: 'NOT NULL', description: 'Twice daily with meals' }
      ]
    },
    {
      name: 'audit_logs',
      fieldsCount: 6,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'HIPAA immutable trail entry' },
        { name: 'user_id', datatype: 'UUID', constraint: 'NOT NULL', description: 'Accessing user identity' },
        { name: 'action', datatype: 'VARCHAR(32)', constraint: 'NOT NULL', description: 'PHI_READ, EHR_EXPORT, VIDEO_JOIN' },
        { name: 'resource_type', datatype: 'VARCHAR(64)', constraint: 'NOT NULL', description: 'Target entity' },
        { name: 'ip_address', datatype: 'VARCHAR(45)', constraint: 'NOT NULL', description: 'Network IP of accessor' },
        { name: 'created_at', datatype: 'TIMESTAMP', constraint: 'NOT NULL', description: 'Append-only event clock' }
      ]
    }
  ],
  erDiagram: `---
config:
  layoutDirection: "LR"
  er:
    layoutDirection: "LR"
---
erDiagram
    direction LR
    patients ||--o{ appointments : "books"
    doctors ||--o{ appointments : "attends"
    patients ||--o{ medical_records : "owns"
    doctors ||--o{ medical_records : "authors"
    medical_records ||--o{ prescriptions : "prescribes"
    patients ||--o{ audit_logs : "subject_of"

    patients {
      uuid id PK
      varchar mrn_number
      varchar first_name_enc
      varchar last_name_enc
      date date_of_birth
      timestamp created_at
    }

    doctors {
      uuid id PK
      varchar license_number
      varchar full_name
      varchar specialization
      varchar department
      boolean is_active
    }

    appointments {
      uuid id PK
      uuid patient_id FK
      uuid doctor_id FK
      timestamp scheduled_at
      varchar status
      text room_url
    }

    medical_records {
      uuid id PK
      uuid patient_id FK
      uuid doctor_id FK
      varchar diagnosis_code
      text clinical_notes_enc
      timestamp recorded_at
    }

    prescriptions {
      uuid id PK
      uuid record_id FK
      uuid patient_id FK
      varchar medication_name
      varchar dosage
      varchar frequency
    }

    audit_logs {
      uuid id PK
      uuid user_id
      varchar action
      varchar resource_type
      varchar ip_address
      timestamp created_at
    }`,
  sqlDdl: `-- HIPAA COMPLIANT ENCRYPTED EHR SCHEMA
CREATE TABLE patients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mrn_number VARCHAR(32) NOT NULL UNIQUE,
    first_name_enc VARCHAR(255) NOT NULL,
    last_name_enc VARCHAR(255) NOT NULL,
    date_of_birth DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE doctors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    license_number VARCHAR(64) NOT NULL UNIQUE,
    full_name VARCHAR(128) NOT NULL,
    specialization VARCHAR(64) NOT NULL,
    department VARCHAR(64) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true
);

CREATE TABLE appointments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL REFERENCES patients(id),
    doctor_id UUID NOT NULL REFERENCES doctors(id),
    scheduled_at TIMESTAMP NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'CONFIRMED',
    room_url TEXT
);

CREATE TABLE medical_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL REFERENCES patients(id),
    doctor_id UUID NOT NULL REFERENCES doctors(id),
    diagnosis_code VARCHAR(16) NOT NULL,
    clinical_notes_enc TEXT NOT NULL,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`
};

// 5. AI SAAS & VECTOR DATABASE
export const AISAAS_SCHEMA: DomainDatabaseSchema = {
  domainKey: 'ai-saas',
  domainTitle: 'AI Agent & RAG Vector Search Architecture',
  tables: [
    {
      name: 'workspaces',
      fieldsCount: 5,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Tenant workspace UUID' },
        { name: 'owner_id', datatype: 'UUID', constraint: 'NOT NULL', description: 'Account administrator' },
        { name: 'name', datatype: 'VARCHAR(100)', constraint: 'NOT NULL', description: 'Organization workspace name' },
        { name: 'tier', datatype: 'VARCHAR(32)', constraint: 'NOT NULL', description: 'DEVELOPER, ENTERPRISE, PRO' },
        { name: 'created_at', datatype: 'TIMESTAMP', constraint: 'NULL', description: 'Creation date' }
      ]
    },
    {
      name: 'ai_models',
      fieldsCount: 5,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'AI Model configuration' },
        { name: 'model_key', datatype: 'VARCHAR(64)', constraint: 'NOT NULL', description: 'gpt-4o, claude-3-5-sonnet, gemini-1-5-pro' },
        { name: 'provider', datatype: 'VARCHAR(32)', constraint: 'NOT NULL', description: 'OPENAI, ANTHROPIC, GOOGLE' },
        { name: 'context_window', datatype: 'INT', constraint: 'NOT NULL', description: '128000, 200000 tokens' },
        { name: 'cost_per_1k_tokens', datatype: 'DECIMAL(6,4)', constraint: 'NOT NULL', description: 'Inference rate' }
      ]
    },
    {
      name: 'document_chunks',
      fieldsCount: 5,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'RAG Knowledge chunk' },
        { name: 'workspace_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Owning knowledge silo' },
        { name: 'title', datatype: 'VARCHAR(255)', constraint: 'NOT NULL', description: 'Original source document title' },
        { name: 'content_hash', datatype: 'VARCHAR(64)', constraint: 'NOT NULL', description: 'SHA256 deduplication checksum' },
        { name: 'source_url', datatype: 'TEXT', constraint: 'NULL', description: 'Original cloud storage URI' }
      ]
    },
    {
      name: 'vector_embeddings',
      fieldsCount: 6,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Vector embedding record' },
        { name: 'chunk_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Parent document chunk' },
        { name: 'chunk_index', datatype: 'INT', constraint: 'NOT NULL', description: 'Sequence index within article' },
        { name: 'embedding_vector', datatype: 'VECTOR(1536)', constraint: 'NOT NULL', description: 'pgvector / pinecone cosine array' },
        { name: 'token_count', datatype: 'INT', constraint: 'NOT NULL', description: 'Chunk token size' },
        { name: 'created_at', datatype: 'TIMESTAMP', constraint: 'NULL', description: 'Vector indexing time' }
      ]
    },
    {
      name: 'inference_sessions',
      fieldsCount: 6,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'Agent chat execution trace' },
        { name: 'workspace_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Tenant workspace' },
        { name: 'model_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Invoked foundational model' },
        { name: 'total_prompt_tokens', datatype: 'INT', constraint: 'NOT NULL', description: 'Input token consumption' },
        { name: 'completion_tokens', datatype: 'INT', constraint: 'NOT NULL', description: 'Generated token output' },
        { name: 'latency_ms', datatype: 'INT', constraint: 'NOT NULL', description: 'Time to first token latency' }
      ]
    },
    {
      name: 'api_tokens',
      fieldsCount: 5,
      fields: [
        { name: 'id (PK)', datatype: 'UUID', constraint: 'PK', description: 'API Key identity' },
        { name: 'workspace_id (FK)', datatype: 'UUID', constraint: 'FK', description: 'Target workspace authorization' },
        { name: 'token_hash', datatype: 'VARCHAR(64)', constraint: 'NOT NULL', description: 'Hashed API token key' },
        { name: 'rate_limit_rpm', datatype: 'INT', constraint: 'NOT NULL', description: 'Max allowed RPM' },
        { name: 'last_used_at', datatype: 'TIMESTAMP', constraint: 'NULL', description: 'Last active HTTP request' }
      ]
    }
  ],
  erDiagram: `---
config:
  layoutDirection: "LR"
  er:
    layoutDirection: "LR"
---
erDiagram
    direction LR
    workspaces ||--o{ document_chunks : "stores"
    workspaces ||--o{ inference_sessions : "executes"
    workspaces ||--o{ api_tokens : "provisions"
    document_chunks ||--o{ vector_embeddings : "vectorized_into"
    ai_models ||--o{ inference_sessions : "powers"

    workspaces {
      uuid id PK
      uuid owner_id
      varchar name
      varchar tier
      timestamp created_at
    }

    ai_models {
      uuid id PK
      varchar model_key
      varchar provider
      int context_window
      decimal cost_per_1k_tokens
    }

    document_chunks {
      uuid id PK
      uuid workspace_id FK
      varchar title
      varchar content_hash
      text source_url
    }

    vector_embeddings {
      uuid id PK
      uuid chunk_id FK
      int chunk_index
      vector embedding_vector
      int token_count
      timestamp created_at
    }

    inference_sessions {
      uuid id PK
      uuid workspace_id FK
      uuid model_id FK
      int total_prompt_tokens
      int completion_tokens
      int latency_ms
    }

    api_tokens {
      uuid id PK
      uuid workspace_id FK
      varchar token_hash
      int rate_limit_rpm
      timestamp last_used_at
    }`,
  sqlDdl: `-- AI SAAS & PGVECTOR VECTOR EMBEDDINGS SCHEMA
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE workspaces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id UUID NOT NULL,
    name VARCHAR(100) NOT NULL,
    tier VARCHAR(32) NOT NULL DEFAULT 'PRO',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ai_models (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    model_key VARCHAR(64) NOT NULL UNIQUE,
    provider VARCHAR(32) NOT NULL,
    context_window INT NOT NULL,
    cost_per_1k_tokens DECIMAL(6,4) NOT NULL
);

CREATE TABLE document_chunks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id),
    title VARCHAR(255) NOT NULL,
    content_hash VARCHAR(64) NOT NULL,
    source_url TEXT
);

CREATE TABLE vector_embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chunk_id UUID NOT NULL REFERENCES document_chunks(id) ON DELETE CASCADE,
    chunk_index INT NOT NULL,
    embedding_vector VECTOR(1536) NOT NULL,
    token_count INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_vector_cosine ON vector_embeddings USING ivfflat (embedding_vector vector_cosine_ops);`
};

// HELPER: Map SQL types to MongoDB BSON/Mongoose types
export function convertToMongoFields(fields: DatabaseField[]): DatabaseField[] {
  return fields.map(f => {
    let datatype = 'String';
    const originalType = f.datatype.toUpperCase();

    if (f.name.includes('(PK)') || f.name.toLowerCase() === 'id') {
      datatype = 'ObjectId';
    } else if (originalType.includes('INT') || originalType.includes('DECIMAL') || originalType.includes('FLOAT')) {
      datatype = 'Number';
    } else if (originalType.includes('TIMESTAMP') || originalType.includes('DATE')) {
      datatype = 'ISODate';
    } else if (originalType.includes('BOOL')) {
      datatype = 'Boolean';
    } else if (originalType.includes('JSON')) {
      datatype = 'Object';
    } else if (originalType.includes('VECTOR')) {
      datatype = 'Array<Number>';
    }

    let constraint = 'Optional';
    if (f.constraint === 'PK') constraint = '_id (ObjectId)';
    else if (f.constraint === 'FK') constraint = 'Ref (ObjectId)';
    else if (f.constraint.includes('NOT NULL')) constraint = 'Required';
    else if (f.constraint.includes('UNIQUE')) constraint = 'Unique Index';

    return {
      name: f.name.replace(' (PK)', '').replace(' (FK)', ''),
      datatype,
      constraint,
      description: f.description
    };
  });
}

// HELPER: Map SQL types to MySQL types
export function convertToMySqlFields(fields: DatabaseField[]): DatabaseField[] {
  return fields.map(f => {
    let datatype = f.datatype;
    if (datatype.includes('UUID')) datatype = 'VARCHAR(36)';
    if (datatype.includes('TIMESTAMPTZ')) datatype = 'DATETIME';
    if (datatype.includes('JSONB')) datatype = 'JSON';
    if (datatype.includes('VECTOR')) datatype = 'BLOB';
    return { ...f, datatype };
  });
}

// HELPER: Generate full MongoDB Mongoose schema code
export function generateMongoScript(schema: DomainDatabaseSchema): string {
  return `// MongoDB Collections & Mongoose Schemas for ${schema.domainTitle}
const mongoose = require('mongoose');
const { Schema } = mongoose;

${schema.tables
  .map(table => {
    const fieldsCode = table.fields
      .filter(f => !f.name.includes('(PK)') && f.name.toLowerCase() !== 'id')
      .map(f => {
        const cleanName = f.name.replace(' (FK)', '');
        let type = 'String';
        if (f.datatype.includes('INT') || f.datatype.includes('DECIMAL')) type = 'Number';
        if (f.datatype.includes('TIMESTAMP') || f.datatype.includes('DATE')) type = 'Date';
        if (f.datatype.includes('BOOLEAN')) type = 'Boolean';
        if (f.constraint === 'FK') return `  ${cleanName}: { type: Schema.Types.ObjectId, ref: '${cleanName.replace('_id', '')}', required: true }`;
        return `  ${cleanName}: { type: ${type}, required: ${f.constraint.includes('NOT NULL')} }`;
      })
      .join(',\n');

    return `// ${table.name.toUpperCase()} COLLECTION
const ${table.name}Schema = new Schema({\n${fieldsCode}\n}, { timestamps: true });\n
const ${table.name.charAt(0).toUpperCase() + table.name.slice(1)} = mongoose.model('${table.name}', ${table.name}Schema);`;
  })
  .join('\n\n')}

module.exports = { ${schema.tables.map(t => t.name.charAt(0).toUpperCase() + t.name.slice(1)).join(', ')} };`;
}

// MAIN RESOLVER: Detect prompt keywords and return exact matching domain schema
export function resolveDomainDatabaseSchema(prompt: string = '', projectName: string = ''): DomainDatabaseSchema {
  const combined = `${prompt} ${projectName}`.toLowerCase();

  // 1. Video Streaming / Channels / Videos / Media / Social
  if (/video|stream|streaming|youtube|twitch|channel|hls|media|broadcast|rendition|subscriber/i.test(combined)) {
    return VIDEO_STREAMING_SCHEMA;
  }

  // 2. Healthcare / HIPAA / Clinic / Patient / Doctor
  if (/health|hipaa|patient|doctor|telehealth|telemedicine|medical|clinic|ehr|hospital|pharma/i.test(combined)) {
    return HEALTHCARE_SCHEMA;
  }

  // 3. Fintech / Bank / Ledger / Payment / Crypto
  if (/fintech|bank|crypto|ledger|wallet|wire|aml|fraud|trading|card|accounting|revolut/i.test(combined)) {
    return FINTECH_SCHEMA;
  }

  // 4. AI SaaS / Vector / RAG / Pinecone / Embeddings
  if (/ai|llm|rag|vector|embedding|pinecone|openai|agent|model|inference/i.test(combined)) {
    return AISAAS_SCHEMA;
  }

  // 5. Default to E-Commerce (or E-Commerce matches)
  return ECOMMERCE_SCHEMA;
}
