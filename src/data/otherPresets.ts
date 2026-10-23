import { ZenithBlueprint } from '@/types/blueprint';

export const ECOMMERCE_BLUEPRINT: ZenithBlueprint = {
  metadata: {
    blueprintId: 'zenith-ecom-002',
    createdAt: new Date().toISOString(),
    ideaPrompt: 'Build a high-scale B2C/B2B Multi-Vendor E-Commerce Platform featuring elastic product catalog search, real-time distributed cart and inventory reservation, Stripe/Razorpay payment gateway integration, order orchestration state machine, vendor settlement engine, and automated logistics tracking.',
    domainPreset: 'ecommerce',
    engineUsed: 'deterministic-fallback',
    version: '2.1.0',
    institution: 'Panipat Institute of Engineering & Technology (PIET)',
    team: 'Group G-32'
  },
  requirements: {
    projectTitle: 'Distributed Multi-Vendor E-Commerce Marketplace',
    tagline: 'High-Concurrency Catalog, Distributed Inventory Reservation & Automated Settlement',
    domain: 'Retail & Multi-Vendor Commerce',
    problemStatement: 'E-commerce platforms frequently encounter flash-sale inventory race conditions, checkout drop-offs, delayed multi-vendor payouts, and uncoordinated carrier deliveries.',
    solutionOverview: 'A microservices-based commerce engine featuring distributed 2-phase inventory locking, event-driven order state machines, automated split-payout escrow, and real-time shipment webhooks.',
    targetUsers: [
      { role: 'Shopper / Customer', description: 'Consumer browsing and purchasing products', responsibilities: ['Search catalog', 'Manage cart', 'Pay securely', 'Track delivery', 'Submit reviews'], accessLevel: 'User', authMethod: 'Passwordless OTP / OAuth2' },
      { role: 'Marketplace Vendor', description: 'Third-party seller managing store inventory', responsibilities: ['Upload SKUs', 'Fulfill orders', 'View revenue analytics', 'Request payout disbursements'], accessLevel: 'Privileged', authMethod: 'MFA (TOTP / SMS)' },
      { role: 'Platform Admin', description: 'Marketplace operator supervising operations', responsibilities: ['Audit vendor compliance', 'Resolve disputes', 'Configure commission rates'], accessLevel: 'Admin', authMethod: 'FIDO2 WebAuthn' }
    ],
    functionalRequirements: [
      { id: 'ECOM-01', module: 'Catalog Search', title: 'Elastic SKU Filtering & Full-Text Search', description: 'Sub-50ms search with typo tolerance, faceted filtering by brand/price, and dynamic ranking.', priority: 'Must Have', userRole: 'Shopper / Customer' },
      { id: 'ECOM-02', module: 'Cart & Inventory', title: 'Distributed Inventory Lock (Hold Window)', description: 'Reserve stock for 10 minutes upon entering checkout to eliminate double-selling during flash sales.', priority: 'Must Have', userRole: 'Shopper / Customer' },
      { id: 'ECOM-03', module: 'Payments', title: 'Idempotent Payment Webhook Processing', description: 'Zero double-charge guarantee via distributed idempotency keys in Redis and Stripe signature verification.', priority: 'Must Have', userRole: 'Shopper / Customer' },
      { id: 'ECOM-04', module: 'Settlement', title: 'Automated Vendor Escrow Split', description: 'Splits order total minus 8% platform take rate, holding funds until buyer confirmation or 7-day return period.', priority: 'Should Have', userRole: 'Marketplace Vendor' }
    ],
    nonFunctionalRequirements: [
      { category: 'Performance', metric: 'Cart Checkout Latency', target: '< 250ms p99', rationale: 'Prevent bounce rates during high-traffic promotional campaigns.' },
      { category: 'Scalability', metric: 'Peak Throughput', target: '10,000 orders/minute', rationale: 'Survive Black Friday and festive shopping spikes.' },
      { category: 'Security', metric: 'PCI-DSS Compliance', target: 'Level 1 SAQ-A', rationale: 'No plaintext credit card details stored on marketplace servers.' }
    ],
    constraints: ['Zero raw card numbers stored in application database.', 'Read replicas for heavy catalog browsing traffic.'],
    assumptions: ['Cloudflare or Fastly CDN acts as edge reverse proxy.', 'Third-party logistics APIs handle physical shipment tracking.'],
    acceptanceCriteria: ['Inventory count never drops below zero.', 'Failed payments immediately release held stock back to available pool.']
  },
  architecture: {
    style: 'Microservices',
    summary: 'Decoupled domain-driven microservices architecture communicating via asynchronous Kafka event topics and synchronous gRPC/REST APIs.',
    diagramMermaid: `flowchart TB
    subgraph Clients["User Channels"]
      W[Web Next.js Storefront]
      M[Mobile iOS/Android App]
      V[Vendor Admin Portal]
    end

    subgraph Edge["Edge Layer"]
      CDN[Cloudflare CDN]
      GW[Kong API Gateway & Rate Limiter]
    end

    subgraph Services["Microservices"]
      S_CAT[Catalog & Search Service]
      S_CART[Cart & Reservation Service]
      S_ORD[Order Orchestrator]
      S_PAY[Payment & Escrow Service]
      S_VEND[Vendor Settlement Service]
    end

    subgraph State["Databases & Queues"]
      ES[(Elasticsearch - Catalog)]
      P_ORD[(PostgreSQL - Orders)]
      R_CART[(Redis Cluster - Carts & Locks)]
      KAFKA[(Apache Kafka Topics)]
    end

    Clients --> CDN --> GW
    GW --> S_CAT
    GW --> S_CART
    GW --> S_ORD
    GW --> S_PAY
    GW --> S_VEND

    S_CAT --> ES
    S_CART --> R_CART
    S_ORD --> P_ORD
    S_ORD --> KAFKA
    KAFKA --> S_PAY
    KAFKA --> S_VEND`,
    components: [
      { name: 'Storefront Web App', tier: 'Client', technology: 'Next.js 16 + Tailwind CSS', responsibility: 'Responsive product discovery, real-time cart, and secure checkout UI.', scalingStrategy: 'Vercel Edge Network / AWS CloudFront' },
      { name: 'Kong API Gateway', tier: 'API Gateway', technology: 'Kong Gateway Enterprise', responsibility: 'JWT token verification, SSL termination, and rate-limiting abusive scrapers.', scalingStrategy: 'Kubernetes horizontal scaling behind AWS ALB' },
      { name: 'Catalog & Search Engine', tier: 'Core Service', technology: 'Go + Elasticsearch 8', responsibility: 'High-speed faceted filtering and sub-50ms catalog query processing.', scalingStrategy: '3-node Elasticsearch cluster with read replica sharding' },
      { name: 'Cart & Inventory Reservation', tier: 'Core Service', technology: 'Node.js / Redis Redlock', responsibility: 'Atomic stock hold leases with automatic expiration countdowns.', scalingStrategy: 'Clustered Redis with Multi-AZ replication' },
      { name: 'Order State Machine', tier: 'Core Service', technology: 'Java Spring Boot / Temporal', responsibility: 'Saga pattern orchestration for multi-step order placement and compensations.', scalingStrategy: 'Stateless Kubernetes deployment' }
    ],
    dataFlowSteps: [
      { step: 1, from: 'Shopper', to: 'Cart Service', protocol: 'REST', payload: 'POST /api/v1/cart/items with SKU & quantity' },
      { step: 2, from: 'Cart Service', to: 'Redis', protocol: 'TCP/RESP', payload: 'Acquire Redlock on SKU inventory counter' },
      { step: 3, from: 'Order Orchestrator', to: 'Kafka', protocol: 'Kafka Protocol', payload: 'Publish OrderCreatedEvent to payment topic' },
      { step: 4, from: 'Payment Webhook', to: 'Payment Service', protocol: 'HTTPS', payload: 'Stripe charge.succeeded callback with signature' },
      { step: 5, from: 'Payment Service', to: 'Vendor Service', protocol: 'Kafka', payload: 'Publish PaymentSettledEvent to credit vendor ledger' }
    ],
    techStackMatrix: [
      { category: 'Frontend', primaryChoice: 'Next.js 16 (React 19)', alternatives: ['Nuxt 3', 'Remix'], justification: 'Incremental Static Regeneration (ISR) delivers instant page loads for millions of product URLs.' },
      { category: 'Search Engine', primaryChoice: 'Elasticsearch / OpenSearch', alternatives: ['Algolia', 'PostgreSQL pgvector'], justification: 'Faceted search, fuzziness, and geospatial supplier matching at enterprise scale.' },
      { category: 'Primary Database', primaryChoice: 'PostgreSQL 16', alternatives: ['CockroachDB', 'MySQL 8.4'], justification: 'Robust ACID transaction semantics for financial and order consistency.' }
    ],
    keyDesignDecisions: [
      { decision: 'Saga Orchestration for Checkout', justification: 'Replaces distributed 2PC transactions across payment and inventory services, avoiding distributed deadlocks.', tradeOff: 'Requires explicit compensating transactions when payment fails.' }
    ]
  },
  database: {
    engine: 'PostgreSQL',
    summary: 'Multi-schema relational database modeling vendors, catalog SKUs, orders, ledger splits, and inventory holds.',
    normalizationLevel: '3NF for transactional records; JSONB attributes for flexible product specifications.',
    indexingStrategy: 'B-Tree on foreign keys and compound indexes on (vendor_id, status) and (customer_id, created_at).',
    diagramMermaid: `erDiagram
    VENDOR ||--o{ PRODUCT : owns
    PRODUCT ||--o{ SKU : contains
    CUSTOMER ||--o{ ORDER_HEADER : places
    ORDER_HEADER ||--o{ ORDER_LINE : includes
    SKU ||--o{ ORDER_LINE : ordered_in
    ORDER_HEADER ||--o| PAYMENT_TRANSACTION : pays
    VENDOR ||--o{ VENDOR_PAYOUT : receives

    VENDOR {
        uuid id PK
        varchar store_name
        varchar email UK
        decimal commission_rate
        varchar payout_account_id
    }

    PRODUCT {
        uuid id PK
        uuid vendor_id FK
        varchar title
        text description
        varchar category
        boolean is_active
    }

    SKU {
        uuid id PK
        uuid product_id FK
        varchar sku_code UK
        decimal price
        int stock_quantity
        int reserved_quantity
    }

    CUSTOMER {
        uuid id PK
        varchar full_name
        varchar email UK
        varchar phone
    }

    ORDER_HEADER {
        uuid id PK
        uuid customer_id FK
        varchar status
        decimal subtotal
        decimal tax
        decimal total_amount
        timestamp created_at
    }

    ORDER_LINE {
        uuid id PK
        uuid order_id FK
        uuid sku_id FK
        int quantity
        decimal unit_price
    }

    PAYMENT_TRANSACTION {
        uuid id PK
        uuid order_id FK
        varchar gateway_provider
        varchar payment_intent_id UK
        varchar status
        decimal amount
    }`,
    tables: [
      {
        name: 'vendors',
        description: 'Approved marketplace sellers',
        columns: [
          { name: 'id', type: 'UUID', isPrimary: true, isForeign: false, isNullable: false, description: 'Vendor UUID' },
          { name: 'store_name', type: 'VARCHAR(128)', isPrimary: false, isForeign: false, isNullable: false, description: 'Public shop name' },
          { name: 'email', type: 'VARCHAR(128)', isPrimary: false, isForeign: false, isNullable: false, description: 'Primary contact email' },
          { name: 'commission_rate', type: 'DECIMAL(5,2)', isPrimary: false, isForeign: false, isNullable: false, defaultValue: '8.00', description: 'Platform percentage take rate' }
        ],
        indexes: [{ name: 'idx_vendor_email', columns: ['email'], type: 'UNIQUE' }],
        relationships: [{ type: '1:N', targetTable: 'products', foreignKey: 'vendor_id', onDelete: 'RESTRICT' }]
      },
      {
        name: 'products',
        description: 'Catalog items created by vendors',
        columns: [
          { name: 'id', type: 'UUID', isPrimary: true, isForeign: false, isNullable: false, description: 'Product UUID' },
          { name: 'vendor_id', type: 'UUID', isPrimary: false, isForeign: true, references: 'vendors(id)', isNullable: false, description: 'Owning vendor' },
          { name: 'title', type: 'VARCHAR(256)', isPrimary: false, isForeign: false, isNullable: false, description: 'Product title' },
          { name: 'category', type: 'VARCHAR(64)', isPrimary: false, isForeign: false, isNullable: false, description: 'Category taxonomic path' }
        ],
        indexes: [{ name: 'idx_prod_vendor', columns: ['vendor_id'], type: 'BTREE' }],
        relationships: [{ type: '1:N', targetTable: 'skus', foreignKey: 'product_id', onDelete: 'CASCADE' }]
      }
    ],
    rawSqlDDL: `-- Multi-Vendor E-Commerce Schema
CREATE TABLE vendors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    store_name VARCHAR(128) NOT NULL,
    email VARCHAR(128) NOT NULL UNIQUE,
    commission_rate DECIMAL(5,2) NOT NULL DEFAULT 8.00,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vendor_id UUID NOT NULL REFERENCES vendors(id) ON DELETE RESTRICT,
    title VARCHAR(256) NOT NULL,
    category VARCHAR(64) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE skus (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    sku_code VARCHAR(64) NOT NULL UNIQUE,
    price DECIMAL(10,2) NOT NULL,
    stock_quantity INT NOT NULL CHECK (stock_quantity >= 0),
    reserved_quantity INT NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0)
);

CREATE TABLE order_headers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING_PAYMENT',
    total_amount DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_orders_status ON order_headers(status, created_at DESC);`
  },
  api: {
    baseUrl: 'https://api.zenith-store.io/v1',
    version: 'v1.0.0',
    summary: 'Public REST API for shoppers and authenticated GraphQL/REST API for vendors.',
    authStrategy: 'Bearer JWT for shopper sessions, HMAC-SHA256 signature for vendor webhooks.',
    rateLimitPolicy: '300 requests/minute for shoppers, 1,000 requests/minute for vendor bulk feeds.',
    endpoints: [
      {
        id: 'ec-01',
        method: 'GET',
        path: '/api/v1/catalog/search',
        summary: 'Elastic search across active products with faceted aggregations',
        tag: 'Catalog',
        authRequired: false,
        parameters: [
          { name: 'q', in: 'query', required: true, type: 'string', description: 'Search keywords' },
          { name: 'category', in: 'query', required: false, type: 'string', description: 'Category filter' },
          { name: 'maxPrice', in: 'query', required: false, type: 'number', description: 'Upper budget limit' }
        ],
        sampleResponseStatus: 200,
        sampleResponseBody: {
          totalMatches: 482,
          results: [
            { id: 'sku-889', title: 'Noise Cancelling Wireless Headphones', price: 149.99, rating: 4.8, inStock: true },
            { id: 'sku-901', title: 'Pro Studio Monitoring Headphones', price: 219.00, rating: 4.9, inStock: true }
          ]
        },
        curlExample: 'curl -X GET "https://api.zenith-store.io/v1/catalog/search?q=headphones&maxPrice=250"'
      },
      {
        id: 'ec-02',
        method: 'POST',
        path: '/api/v1/cart/checkout-lock',
        summary: 'Acquire 10-minute inventory hold lease for checkout',
        tag: 'Checkout',
        authRequired: true,
        authType: 'Bearer JWT',
        sampleRequestBody: {
          items: [{ skuId: 'sku-889', quantity: 1 }]
        },
        sampleResponseStatus: 200,
        sampleResponseBody: {
          holdReservationId: 'lock-994821',
          expiresInSeconds: 600,
          reservationStatus: 'CONFIRMED'
        },
        curlExample: 'curl -X POST https://api.zenith-store.io/v1/cart/checkout-lock \\\n  -H "Authorization: Bearer <TOKEN>" \\\n  -d \'{"items":[{"skuId":"sku-889","quantity":1}]}\''
      }
    ]
  },
  cloudCost: {
    currency: 'USD ($)',
    pricingFormula: 'C_total = ∑_{i ∈ {compute, db, cache}} (N_i × R_i) + (V_out × R_bw) + C_base',
    formulaVariables: {
      N_i: 'App runners, Elasticsearch nodes, and PostgreSQL Multi-AZ replica instances.',
      R_i: 'Hourly billing rates for cloud compute and managed storage services.',
      V_out: 'Product images, catalog responses, and checkout payloads.',
      R_bw: '$0.085/GB outbound traffic rate.',
      C_base: 'ALB load balancers, Cloudflare Enterprise WAF, and NAT gateways ($65/mo).'
    },
    providerComparison: [
      { provider: 'aws', providerName: 'AWS', estimatedMonthlyCost: 195.00, pros: ['Managed OpenSearch Service', 'Aurora Global Database'], cons: ['Cross-AZ data transfer charges'] },
      { provider: 'gcp', providerName: 'GCP', estimatedMonthlyCost: 172.00, pros: ['Google Cloud Run concurrency', 'Memorystore for Redis'], cons: ['Slightly lower multi-region IOPS'] },
      { provider: 'azure', providerName: 'Azure', estimatedMonthlyCost: 188.00, pros: ['Azure Cosmos DB multi-master', 'Front Door CDN'], cons: ['Complex RBAC permissions'] }
    ],
    tierEstimates: {
      low: { tier: 'low', label: 'MVP Marketplace (1,000 Orders/mo)', mauRange: '10k MAU', computeCost: 45.0, databaseCost: 40.0, cacheCost: 15.0, bandwidthCost: 18.0, storageAndOtherCost: 20.0, totalMonthlyCost: 138.0, totalAnnualCost: 1656.0, items: [] },
      medium: { tier: 'medium', label: 'Growth Scale (50,000 Orders/mo)', mauRange: '300k MAU', computeCost: 135.0, databaseCost: 95.0, cacheCost: 35.0, bandwidthCost: 55.0, storageAndOtherCost: 45.0, totalMonthlyCost: 365.0, totalAnnualCost: 4380.0, items: [] },
      high: { tier: 'high', label: 'Enterprise Flash Sale (1M Orders/mo)', mauRange: '5M MAU', computeCost: 480.0, databaseCost: 320.0, cacheCost: 110.0, bandwidthCost: 190.0, storageAndOtherCost: 150.0, totalMonthlyCost: 1250.0, totalAnnualCost: 15000.0, items: [] }
    },
    costSavingStrategies: ['Cache product catalog images at Cloudflare CDN edge (92% cache hit ratio).', 'Use Spot/Preemptible instances for background image resizing workers.'],
    pricingAssumptions: ['Pricing calculated using US-East AWS on-demand rates.', 'Payment processing fees (2.9% + 30¢) are deducted from gross merchandise value, not cloud hosting.']
  },
  security: {
    summary: 'STRIDE threat modeling for payment gateways, inventory race conditions, and account takeover prevention.',
    disclaimer: 'AI-generated threat modeling provides baseline guidance. Payment flows require formal PCI-DSS audit.',
    threats: [
      { id: 'ECOM-S-01', category: 'Spoofing', title: 'Payment Webhook Forgery', affectedComponent: 'Payment Receiver API', riskLevel: 'Critical', attackVector: 'Attacker sends spoofed POST webhook pretending Stripe confirmed an unpaid $1,000 order.', impact: 'Merchandise shipped with zero revenue collected.', mitigation: 'Verify cryptographic HMAC-SHA256 webhook signatures using secret signing keys stored in AWS KMS.', complianceRef: 'PCI-DSS Req 6.5' },
      { id: 'ECOM-T-01', category: 'Tampering', title: 'Client-Side Price Parameter Modification', affectedComponent: 'Cart & Checkout Service', riskLevel: 'Critical', attackVector: 'User intercepts checkout request and changes item price from $299 to $0.01.', impact: 'Underpriced sales causing severe platform loss.', mitigation: 'Never trust client prices; fetch canonical SKU price strictly from backend database within the transaction.', complianceRef: 'OWASP Top 10 A04: Insecure Design' }
    ],
    authPolicies: [{ name: 'OAuth2 with PKCE', description: 'Shopper authentication via mobile and web SPA without client secret exposure.', implementation: 'NextAuth.js with JWT session tokens.' }],
    rateLimitingSpec: { window: '60 seconds', maxRequests: 200, storage: 'Redis Cluster', actionOnBreach: 'HTTP 429 Too Many Requests' },
    complianceMapping: [{ standard: 'PCI-DSS', coverageNotes: 'Tokenized credit cards via Stripe Elements; zero card data touches application servers.' }]
  },
  devOps: {
    summary: 'Containerized Kubernetes microservices pipeline with blue-green zero-downtime deployments.',
    dockerfile: `FROM node:20-alpine AS builder\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\nFROM node:20-alpine\nWORKDIR /app\nENV NODE_ENV=production\nCOPY --from=builder /app/.next/standalone ./\nEXPOSE 3000\nCMD ["node", "server.js"]`,
    dockerCompose: `version: '3.8'\nservices:\n  ecommerce-api:\n    build: .\n    ports:\n      - "3000:3000"\n    environment:\n      - DATABASE_URL=postgresql://user:pass@db:5432/ecommerce\n    depends_on:\n      - db\n      - redis\n  db:\n    image: postgres:16-alpine\n  redis:\n    image: redis:7-alpine`,
    kubernetesManifest: `apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: ecommerce-api\nspec:\n  replicas: 4\n  selector:\n    matchLabels:\n      app: ecommerce-api\n  template:\n    metadata:\n      labels:\n        app: ecommerce-api\n    spec:\n      containers:\n      - name: api\n        image: ghcr.io/zenith/ecommerce-api:latest\n        ports:\n        - containerPort: 3000`,
    ciCdPipeline: `name: E-Commerce CI/CD\non: [push]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm ci && npm test`,
    environmentVariables: [
      { key: 'DATABASE_URL', description: 'Postgres connection', required: true, sampleValue: 'postgresql://...', environment: 'both' },
      { key: 'STRIPE_SECRET_KEY', description: 'Stripe API key', required: true, sampleValue: 'sk_live_...', environment: 'production' }
    ],
    monitoringStack: [{ tool: 'Datadog', purpose: 'APM tracing across microservices', metricsTracked: ['p99 checkout latency', 'Cart abandonment rates'] }],
    backupAndRollbackStrategy: { backupFrequency: 'Hourly automated snapshots', rpo: '5 minutes', rto: '15 minutes', rollbackProcedure: 'Helm rollback to previous release revision.' }
  }
};
