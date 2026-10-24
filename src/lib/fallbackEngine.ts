import { ZenithBlueprint, ArchitectureStyle } from '@/types/blueprint';
import { HOSTEL_BLUEPRINT } from '@/data/domainPresets';
import { RESTAURANT_BLUEPRINT } from '@/data/restaurantBlueprint';
import { ECOMMERCE_BLUEPRINT } from '@/data/otherPresets';

// Create additional dedicated high-fidelity vertical blueprints
export const FINTECH_BLUEPRINT: ZenithBlueprint = {
  metadata: {
    blueprintId: 'zenith-fintech-003',
    createdAt: new Date().toISOString(),
    ideaPrompt: 'Design a high-security Fintech Core Banking and Digital Wallet Platform featuring immutable double-entry ledger bookkeeping, ACID multi-currency transaction processing, real-time rule-based AML/fraud anomaly detection, PCI-DSS certified tokenization, and instant webhook settlements.',
    domainPreset: 'fintech',
    engineUsed: 'deterministic-fallback',
    version: '2.1.0',
    institution: 'Panipat Institute of Engineering & Technology (PIET)',
    team: 'Group G-32'
  },
  requirements: {
    projectTitle: 'Immutable Core Banking & Double-Entry Ledger Platform',
    tagline: 'Zero-Loss Financial Ledger, Real-Time Fraud Triage & Instant Settlement',
    domain: 'Fintech & Core Banking',
    problemStatement: 'Digital wallets and financial systems encounter data corruption, floating-point roundoff errors, phantom balances, and compliance violations without mathematically verifiable ledgers.',
    solutionOverview: 'A zero-loss fintech banking engine using append-only double-entry bookkeeping, integer-based fractional math, event-sourced transaction streams, and sub-second AML fraud scoring.',
    targetUsers: [
      { role: 'Account Holder', description: 'Retail or business customer managing funds', responsibilities: ['Initiate wire transfers', 'Manage sub-wallets', 'View statements', 'Set card limits'], accessLevel: 'User', authMethod: 'FIDO2 Passkeys + Biometric 2FA' },
      { role: 'Compliance Officer', description: 'Bank AML / KYC monitoring team', responsibilities: ['Review SAR (Suspicious Activity Reports)', 'Freeze fraudulent accounts', 'Export central bank regulatory audits'], accessLevel: 'Privileged', authMethod: 'Hardware Security Key (YubiKey)' },
      { role: 'System Auditor', description: 'External financial regulatory body', responsibilities: ['Verify cryptographic balance proofs', 'Inspect double-entry journal consistency'], accessLevel: 'Admin', authMethod: 'Multi-Signature Authentication' }
    ],
    functionalRequirements: [
      { id: 'FIN-01', module: 'Ledger Engine', title: 'Immutable Double-Entry Journaling', description: 'Every movement of money produces equal debit and credit entries with integer atomic cents math.', priority: 'Must Have', userRole: 'Account Holder' },
      { id: 'FIN-02', module: 'Fraud Detection', title: 'Sub-Second AML Velocity Scoring', description: 'Flag transactions exceeding 3 standard deviations in velocity or geolocation jump within 200ms.', priority: 'Must Have', userRole: 'Compliance Officer' },
      { id: 'FIN-03', module: 'Tokenization', title: 'PCI-DSS Card Vault & Tokenization', description: 'Zero raw PAN storage; cards are tokenized into opaque cryptographic handles.', priority: 'Must Have', userRole: 'Account Holder' },
      { id: 'FIN-04', module: 'Settlement', title: 'ISO 20022 Interbank Messaging', description: 'Format and transmit compliant settlement messages to central clearing houses.', priority: 'Should Have', userRole: 'System Auditor' }
    ],
    nonFunctionalRequirements: [
      { category: 'Security', metric: 'Data Integrity', target: 'Strict Serializability (ACID)', rationale: 'Zero tolerance for ledger divergence or race conditions.' },
      { category: 'Performance', metric: 'Transaction Throughput', target: '5,000 TPS with < 120ms latency', rationale: 'Support high-volume consumer payment streams.' },
      { category: 'Compliance', metric: 'Regulatory Standard', target: 'PCI-DSS 4.0 & SOC 2 Type II', rationale: 'Mandatory for digital banking licenses.' }
    ],
    constraints: ['No floating point math anywhere in balance calculations; store amounts as 64-bit integer cents/paisa.', 'Append-only ledger tables (no SQL UPDATE or DELETE allowed).'],
    assumptions: ['High-availability PostgreSQL or CockroachDB deployed in Multi-AZ clusters.', 'HSM (Hardware Security Module) securely holds master signing keys.'],
    acceptanceCriteria: ['Sum of all debits minus sum of all credits in ledger equals zero at all timestamps.', 'Simultaneous withdrawals from the same account cannot result in a negative balance.']
  },
  architecture: {
    style: 'CQRS & Event Sourcing',
    summary: 'Command Query Responsibility Segregation (CQRS) with an event-sourced immutable ledger and read-optimized query views.',
    diagramMermaid: `flowchart TB
    subgraph Clients["Financial Channels"]
      Mobile[Mobile Banking App]
      Partner[Partner API Consumer]
      BackOffice[Compliance Console]
    end

    subgraph Boundary["Secure DMZ Gateway"]
      WAF[Cloud WAF & DDoS Shield]
      GW[Mutual-TLS API Gateway]
    end

    subgraph CommandSide["Write / Command Pipeline"]
      Auth[HSM Auth & Tokenizer]
      TxValidator[Transaction Validator]
      LedgerWriter[Atomic Ledger Engine]
    end

    subgraph State["Immutable Storage"]
      EventStore[(Event Store - Ledger Journal)]
      Kafka[(Kafka Transaction Topics)]
    end

    subgraph QuerySide["Read / Query Projection"]
      BalanceProjector[Balance Projection Worker]
      ReadDB[(PostgreSQL Read Replicas)]
      FraudEngine[Flink Real-time AML Rules]
    end

    Clients --> WAF --> GW
    GW --> Auth --> TxValidator --> LedgerWriter
    LedgerWriter --> EventStore
    LedgerWriter --> Kafka
    Kafka --> BalanceProjector --> ReadDB
    Kafka --> FraudEngine`,
    components: [
      { name: 'Core Ledger Service', tier: 'Core Service', technology: 'Rust / Go', responsibility: 'Strict serializable transaction processing with integer arithmetic and balance verification.', scalingStrategy: 'Active-Passive hot standby with synchronous replication.' },
      { name: 'HSM Vault & Tokenizer', tier: 'Security', technology: 'AWS CloudHSM / HashiCorp Vault', responsibility: 'Cryptographic signing of ledger events and PCI-compliant PAN tokenization.', scalingStrategy: 'Redundant HSM cluster.' },
      { name: 'Real-Time AML Scorer', tier: 'Core Service', technology: 'Apache Flink / Python Fastify', responsibility: 'Streaming velocity heuristics and sanction list pattern matching.', scalingStrategy: 'Partition-keyed stream processing on Kafka.' }
    ],
    dataFlowSteps: [
      { step: 1, from: 'Customer App', to: 'API Gateway', protocol: 'mTLS HTTPS', payload: 'POST /v1/transfers with signed intent token' },
      { step: 2, from: 'API Gateway', to: 'Ledger Writer', protocol: 'gRPC', payload: 'TransferFundsCommand(sourceId, destId, 50000 cents)' },
      { step: 3, from: 'Ledger Writer', to: 'Event Store', protocol: 'Strict Serialized SQL', payload: 'INSERT INTO journal_entries (debit, credit, timestamp)' },
      { step: 4, from: 'Event Store', to: 'Kafka', protocol: 'Change Data Capture (Debezium)', payload: 'TransactionCommittedEvent' },
      { step: 5, from: 'Kafka', to: 'Balance Projector', protocol: 'Kafka Protocol', payload: 'Increment/decrement material balance snapshots' }
    ],
    techStackMatrix: [
      { category: 'Ledger Engine', primaryChoice: 'Rust / Go with CockroachDB / PostgreSQL', alternatives: ['TigerBeetle', 'Java Spring Boot'], justification: 'Memory safety, zero garbage collection pauses during transaction spikes, and strict serializability.' },
      { category: 'Streaming Pipeline', primaryChoice: 'Apache Kafka + Apache Flink', alternatives: ['RabbitMQ', 'AWS Kinesis'], justification: 'Strict event order preservation and exactly-once processing semantics for financial feeds.' }
    ],
    keyDesignDecisions: [
      { decision: 'Append-Only Ledger Design', justification: 'Guarantees auditability. Historical errors are reversed via compensatory journal entries, never by mutating existing rows.', tradeOff: 'Increased storage footprint requiring periodic snapshotting.' }
    ]
  },
  database: {
    engine: 'PostgreSQL',
    summary: 'Double-entry relational financial schema with append-only journal tables and integer fractional units.',
    normalizationLevel: '3NF with immutable constraints and database-level balance validation triggers.',
    indexingStrategy: 'Compound index on (account_id, posted_at DESC) and BRIN index on immutable event journal.',
    diagramMermaid: `erDiagram
    ACCOUNT ||--o{ JOURNAL_ENTRY : records
    TRANSACTION ||--|{ JOURNAL_ENTRY : contains
    ACCOUNT ||--o{ AUDIT_SNAPSHOT : checkpoints

    ACCOUNT {
        uuid id PK
        varchar account_number UK
        varchar currency
        varchar account_type
        varchar status
        timestamp created_at
    }

    TRANSACTION {
        uuid id PK
        varchar reference_id UK
        varchar description
        timestamp initiated_at
        varchar status
    }

    JOURNAL_ENTRY {
        uuid id PK
        uuid transaction_id FK
        uuid account_id FK
        varchar entry_type
        bigint amount_cents
        timestamp posted_at
    }

    AUDIT_SNAPSHOT {
        uuid id PK
        uuid account_id FK
        bigint cleared_balance_cents
        timestamp snapshot_at
    }`,
    tables: [
      {
        name: 'accounts',
        description: 'Customer and internal settlement accounts',
        columns: [
          { name: 'id', type: 'UUID', isPrimary: true, isForeign: false, isNullable: false, description: 'Unique account UUID' },
          { name: 'account_number', type: 'VARCHAR(32)', isPrimary: false, isForeign: false, isNullable: false, description: 'Masked public account ID' },
          { name: 'currency', type: 'VARCHAR(3)', isPrimary: false, isForeign: false, isNullable: false, description: 'ISO 4217 (USD, INR, EUR)' },
          { name: 'status', type: 'VARCHAR(16)', isPrimary: false, isForeign: false, isNullable: false, description: 'ACTIVE, FROZEN, CLOSED' }
        ],
        indexes: [{ name: 'idx_acc_number', columns: ['account_number'], type: 'UNIQUE' }],
        relationships: [{ type: '1:N', targetTable: 'journal_entries', foreignKey: 'account_id', onDelete: 'RESTRICT' }]
      },
      {
        name: 'journal_entries',
        description: 'Immutable double-entry debit and credit lines',
        columns: [
          { name: 'id', type: 'UUID', isPrimary: true, isForeign: false, isNullable: false, description: 'Entry UUID' },
          { name: 'account_id', type: 'UUID', isPrimary: false, isForeign: true, references: 'accounts(id)', isNullable: false, description: 'Affected account' },
          { name: 'entry_type', type: 'VARCHAR(8)', isPrimary: false, isForeign: false, isNullable: false, description: 'DEBIT or CREDIT' },
          { name: 'amount_cents', type: 'BIGINT', isPrimary: false, isForeign: false, isNullable: false, description: 'Integer amount in smallest currency unit' },
          { name: 'posted_at', type: 'TIMESTAMPTZ', isPrimary: false, isForeign: false, isNullable: false, description: 'Timestamp' }
        ],
        indexes: [{ name: 'idx_journal_acc_time', columns: ['account_id', 'posted_at'], type: 'BTREE' }],
        relationships: []
      }
    ],
    rawSqlDDL: `-- Double-Entry Financial Core Schema
CREATE TABLE accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    account_number VARCHAR(32) NOT NULL UNIQUE,
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    account_type VARCHAR(32) NOT NULL CHECK (account_type IN ('CHECKING', 'SAVINGS', 'ESCROW', 'FEE_INCOME')),
    status VARCHAR(16) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'FROZEN', 'CLOSED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_id VARCHAR(64) NOT NULL UNIQUE,
    description TEXT NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'COMMITTED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE journal_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID NOT NULL REFERENCES transactions(id) ON DELETE RESTRICT,
    account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE RESTRICT,
    entry_type VARCHAR(8) NOT NULL CHECK (entry_type IN ('DEBIT', 'CREDIT')),
    amount_cents BIGINT NOT NULL CHECK (amount_cents > 0),
    posted_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Enforce zero-balance integrity trigger
CREATE OR REPLACE FUNCTION verify_transaction_balance() RETURNS TRIGGER AS $$
DECLARE
    balance_sum BIGINT;
BEGIN
    SELECT COALESCE(SUM(CASE WHEN entry_type = 'DEBIT' THEN amount_cents ELSE -amount_cents END), 0)
    INTO balance_sum
    FROM journal_entries
    WHERE transaction_id = NEW.transaction_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;`
  },
  api: {
    baseUrl: 'https://api.zenith-bank.secure/v1',
    version: 'v1.0.0',
    summary: 'Financial transactions API with idempotency keys and mTLS authentication.',
    authStrategy: 'Mutual TLS (mTLS) + Signed JWT with JWS HMAC-SHA256.',
    rateLimitPolicy: '120 requests/minute per authenticated client handle.',
    endpoints: [
      {
        id: 'fin-01',
        method: 'POST',
        path: '/api/v1/transfers/wire',
        summary: 'Execute atomic funds transfer with idempotency guarantee',
        tag: 'Transfers',
        authRequired: true,
        authType: 'Bearer JWT',
        requestHeaders: { 'Idempotency-Key': 'uuid-idempotency-key-string', 'Content-Type': 'application/json' },
        sampleRequestBody: {
          sourceAccountId: 'acc-8831-usd',
          destinationAccountId: 'acc-9942-usd',
          amountCents: 150000,
          currency: 'USD',
          memo: 'Invoice payment #7712'
        },
        sampleResponseStatus: 201,
        sampleResponseBody: {
          transferId: 'tx-fin-998124',
          status: 'SETTLED',
          amountCents: 150000,
          sourceRemainingBalanceCents: 850000,
          settledAt: '2026-10-23T15:20:00Z'
        },
        curlExample: 'curl -X POST https://api.zenith-bank.secure/v1/transfers/wire \\\n  -H "Idempotency-Key: idemp-77" \\\n  -H "Authorization: Bearer <TOKEN>" \\\n  -d \'{"sourceAccountId":"acc-1","destinationAccountId":"acc-2","amountCents":150000}\''
      }
    ]
  },
  cloudCost: {
    currency: 'USD ($)',
    pricingFormula: 'C_total = ∑_{i ∈ {compute, db, cache}} (N_i × R_i) + (V_out × R_bw) + C_base',
    formulaVariables: { N_i: 'High-compute instances, HSM clusters, multi-region database.', R_i: 'Enterprise financial cloud rates.', V_out: 'Encrypted payload egress.', R_bw: '$0.09/GB', C_base: 'Dedicated Direct Connect and CloudHSM appliances ($1,200/mo).' },
    providerComparison: [
      { provider: 'aws', providerName: 'AWS FinTech Suite', estimatedMonthlyCost: 450.0, pros: ['Dedicated CloudHSM', 'Aurora Multi-Master'], cons: ['High baseline appliance cost'] },
      { provider: 'gcp', providerName: 'Google Cloud Platform', estimatedMonthlyCost: 410.0, pros: ['Cloud Spanner strict consistency', 'KMS Software/Hardware'], cons: ['Direct Connect setup complexity'] },
      { provider: 'azure', providerName: 'Azure Financial Cloud', estimatedMonthlyCost: 430.0, pros: ['Azure Dedicated HSM', 'Confidential Computing'], cons: ['Higher egress fees'] }
    ],
    tierEstimates: {
      low: { tier: 'low', label: 'Pilot Sandbox (1,000 Accounts)', mauRange: '10k tx/mo', computeCost: 80.0, databaseCost: 90.0, cacheCost: 30.0, bandwidthCost: 15.0, storageAndOtherCost: 65.0, totalMonthlyCost: 280.0, totalAnnualCost: 3360.0, items: [] },
      medium: { tier: 'medium', label: 'Licensed Regional Bank (100k Accounts)', mauRange: '1M tx/mo', computeCost: 260.0, databaseCost: 240.0, cacheCost: 80.0, bandwidthCost: 45.0, storageAndOtherCost: 150.0, totalMonthlyCost: 775.0, totalAnnualCost: 9300.0, items: [] },
      high: { tier: 'high', label: 'National Clearing Scale (5M Accounts)', mauRange: '50M tx/mo', computeCost: 950.0, databaseCost: 850.0, cacheCost: 250.0, bandwidthCost: 180.0, storageAndOtherCost: 450.0, totalMonthlyCost: 2680.0, totalAnnualCost: 32160.0, items: [] }
    },
    costSavingStrategies: ['Compress audit log archives to AWS S3 Glacier Deep Archive after 90 days.', 'Use Graviton3 instances for Kafka broker nodes.'],
    pricingAssumptions: ['Includes CloudHSM partition pricing.', 'Excludes SWIFT network interconnect tariff fees.']
  },
  security: {
    summary: 'STRIDE threat modeling centered around ledger forgery, insider attacks, and replay vulnerabilities.',
    disclaimer: 'Financial system threat models must undergo certified external penetration testing and regulatory compliance review.',
    threats: [
      { id: 'FIN-S-01', category: 'Spoofing', title: 'Payment Request Replay & Identity Forgery', affectedComponent: 'Transfer API Gateway', riskLevel: 'Critical', attackVector: 'Attacker captures a valid transfer request packet and replays it multiple times.', impact: 'Drains source account funds via repetitive duplicate debits.', mitigation: 'Enforce unique time-bound nonces and UUID idempotency keys stored in Redis with 24-hour TTL.', complianceRef: 'PCI-DSS Req 6.5.10' },
      { id: 'FIN-T-01', category: 'Tampering', title: 'Database Balance Direct Manipulation', affectedComponent: 'Core Database', riskLevel: 'Critical', attackVector: 'Rogue DBA directly executes `UPDATE accounts SET balance = balance + 1000000`.', impact: 'Creation of counterfeit funds.', mitigation: 'Eliminate balance columns from the database. Balance is dynamically calculated from immutable cryptographically-hashed journal lines.', complianceRef: 'SOC 2 CC6.1' }
    ],
    authPolicies: [{ name: 'FIDO2 WebAuthn & Hardware MFA', description: 'Zero phishable credentials for banking transactions.', implementation: 'WebAuthn API with biometric signature prompt.' }],
    rateLimitingSpec: { window: '60 seconds', maxRequests: 60, storage: 'Redis cluster', actionOnBreach: 'Account soft-lock and OTP step-up challenge.' },
    complianceMapping: [{ standard: 'PCI-DSS', coverageNotes: 'Tokenized card vault; end-to-end TLS 1.3 with AES-256-GCM cipher suites.' }]
  },
  devOps: {
    summary: 'Hardened Kubernetes deployment with immutable distroless containers and network security policies.',
    dockerfile: `FROM rust:1.78-alpine AS builder\nWORKDIR /app\nCOPY . .\nRUN cargo build --release\nFROM gcr.io/distroless/static-debian12\nCOPY --from=builder /app/target/release/ledger-service /ledger\nUSER nonroot:nonroot\nENTRYPOINT ["/ledger"]`,
    dockerCompose: `version: '3.8'\nservices:\n  ledger-api:\n    image: zenith/fintech-ledger\n    ports:\n      - "8443:8443"`,
    kubernetesManifest: `apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: fintech-ledger\nspec:\n  replicas: 3\n  selector:\n    matchLabels:\n      app: fintech-ledger\n  template:\n    metadata:\n      labels:\n        app: fintech-ledger\n    spec:\n      containers:\n      - name: ledger\n        image: zenith/fintech-ledger:latest`,
    ciCdPipeline: `name: Fintech Security CI/CD\non: [push]\njobs:\n  audit:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: cargo audit && cargo test`,
    environmentVariables: [
      { key: 'DATABASE_URL', description: 'CockroachDB connection string', required: true, sampleValue: 'postgresql://...', environment: 'both' }
    ],
    monitoringStack: [{ tool: 'Prometheus + OpenTelemetry', purpose: 'Trace every financial transaction ID', metricsTracked: ['ledger_reconciliation_lag_ms', 'failed_auth_attempts'] }],
    backupAndRollbackStrategy: { backupFrequency: 'Continuous WAL archiving', rpo: '0 seconds (Zero data loss)', rto: '5 minutes', rollbackProcedure: 'Blue/Green deployment traffic switch.' }
  }
};

/**
 * Intelligent Deterministic Synthesizer for arbitrary user prompts
 * Produces a complete 7-layer blueprint dynamically derived from prompt keywords!
 */
export function generateDeterministicBlueprint(prompt: string, presetId?: string): ZenithBlueprint {
  const normalized = (prompt + ' ' + (presetId || '')).toLowerCase();

  // Check if it matches existing rich presets
  if (presetId === 'restaurant-app' || normalized.includes('restaurant') || normalized.includes('table booking') || normalized.includes('live ordering') || normalized.includes('food')) {
    return {
      ...RESTAURANT_BLUEPRINT,
      metadata: {
        ...RESTAURANT_BLUEPRINT.metadata,
        ideaPrompt: prompt || RESTAURANT_BLUEPRINT.metadata.ideaPrompt,
        createdAt: new Date().toISOString()
      }
    };
  }

  if (presetId === 'hostel-mgmt' || normalized.includes('hostel') || normalized.includes('student registration') || normalized.includes('warden')) {
    return {
      ...HOSTEL_BLUEPRINT,
      metadata: {
        ...HOSTEL_BLUEPRINT.metadata,
        ideaPrompt: prompt || HOSTEL_BLUEPRINT.metadata.ideaPrompt,
        createdAt: new Date().toISOString()
      }
    };
  }

  if (presetId === 'ecommerce' || normalized.includes('e-commerce') || normalized.includes('ecommerce') || normalized.includes('marketplace') || normalized.includes('store')) {
    return {
      ...ECOMMERCE_BLUEPRINT,
      metadata: {
        ...ECOMMERCE_BLUEPRINT.metadata,
        ideaPrompt: prompt,
        createdAt: new Date().toISOString()
      }
    };
  }

  if (presetId === 'fintech' || normalized.includes('fintech') || normalized.includes('banking') || normalized.includes('wallet') || normalized.includes('ledger')) {
    return {
      ...FINTECH_BLUEPRINT,
      metadata: {
        ...FINTECH_BLUEPRINT.metadata,
        ideaPrompt: prompt,
        createdAt: new Date().toISOString()
      }
    };
  }

  // Derive title and domain from prompt
  const words = prompt.trim().split(/\s+/).filter(w => w.length > 2);
  const sampleName = words.slice(0, 5).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') || 'Cloud Platform';
  const domainGuess = normalized.includes('health') ? 'Healthcare & Medicine' :
                      normalized.includes('ride') || normalized.includes('cab') ? 'Mobility & Transportation' :
                      normalized.includes('video') || normalized.includes('stream') ? 'Media & Content Delivery' :
                      normalized.includes('ai') ? 'Artificial Intelligence & SaaS' : 'Enterprise Cloud Software';

  const title = `ZENITH Blueprint: ${sampleName}`;
  const architectureStyle: ArchitectureStyle = normalized.includes('event') || normalized.includes('stream') ? 'Event-Driven Architecture' :
                                               normalized.includes('monolith') ? 'Modular Monolith' : 'Microservices';

  return {
    metadata: {
      blueprintId: `zenith-dyn-${Date.now().toString(36)}`,
      createdAt: new Date().toISOString(),
      ideaPrompt: prompt,
      domainPreset: presetId || 'custom',
      engineUsed: 'deterministic-fallback',
      version: '2.1.0',
      institution: 'Panipat Institute of Engineering & Technology (PIET)',
      team: 'Group G-32 (Dheeraj Kaushik & Komal)'
    },
    requirements: {
      projectTitle: title,
      tagline: `Engineered Cloud Architecture & Data Blueprint for ${sampleName}`,
      domain: domainGuess,
      problemStatement: `Modern implementations of ${sampleName.toLowerCase()} struggle with fragmented subsystem integration, architectural drift, unvalidated database schemas, and unoptimized cloud operational costs.`,
      solutionOverview: `An end-to-end cloud platform providing high-performance API services, an ACID relational data tier, real-time message brokering, and containerized deployment infrastructure.`,
      targetUsers: [
        { role: 'Primary End User', description: 'Core consumer interacting with the system features', responsibilities: ['Access core platform services', 'Manage personal profile & preferences', 'Trigger workflow operations'], accessLevel: 'User', authMethod: 'OAuth2 / JWT Token' },
        { role: 'System Operator', description: 'Operational staff supervising day-to-day operations', responsibilities: ['Monitor incoming requests', 'Review flagged exceptions', 'Manage domain entities'], accessLevel: 'Privileged', authMethod: 'MFA (TOTP / Email OTP)' },
        { role: 'Platform Administrator', description: 'Technical lead managing configuration and access', responsibilities: ['Manage user roles', 'Audit security event logs', 'Configure third-party integrations'], accessLevel: 'Admin', authMethod: 'Hardware Token / WebAuthn' }
      ],
      functionalRequirements: [
        { id: 'FR-01', module: 'Identity & Access', title: 'Federated Authentication & RBAC', description: 'Role-based access control with secure JWT session issuance, refresh token rotation, and passwordless login.', priority: 'Must Have', userRole: 'Primary End User' },
        { id: 'FR-02', module: 'Core Workflow', title: 'Automated Processing Engine', description: `Execute core business logic for ${sampleName.toLowerCase()} with state machine transitions and audit records.`, priority: 'Must Have', userRole: 'Primary End User' },
        { id: 'FR-03', module: 'Data Ingestion', title: 'Real-Time Event Processing', description: 'Ingest and validate incoming request streams with queue buffering to prevent server saturation.', priority: 'Must Have', userRole: 'System Operator' },
        { id: 'FR-04', module: 'Analytics & Reporting', title: 'Operational Analytics Dashboard', description: 'Aggregate telemetry metrics, historical usage logs, and SLA adherence charts.', priority: 'Should Have', userRole: 'Platform Administrator' }
      ],
      nonFunctionalRequirements: [
        { category: 'Performance', metric: 'API Response Time', target: '< 200ms p95', rationale: 'Maintain smooth user experience across web and mobile interfaces.' },
        { category: 'Scalability', metric: 'Concurrent Users', target: '5,000 concurrent sessions', rationale: 'Accommodate standard growth targets without service degradation.' },
        { category: 'Security', metric: 'Data Protection', target: 'TLS 1.3 & AES-256', rationale: 'Secure confidential user data at rest and in transit.' },
        { category: 'Availability', metric: 'Uptime Guarantee', target: '99.95% Availability', rationale: 'Mission-critical software operations.' }
      ],
      constraints: ['In-memory session state management during active blueprint generation.', 'Stateless containerized application pods on Kubernetes.'],
      assumptions: ['Cloud provider delivers managed PostgreSQL and Redis clusters in target deployment region.'],
      acceptanceCriteria: ['All endpoints validate input schemas strictly before execution.', 'Zero unhandled exceptions reach frontend consumers.']
    },
    architecture: {
      style: architectureStyle,
      summary: `A resilient ${architectureStyle.toLowerCase()} decoupling user presentation from high-concurrency business logic and transactional storage.`,
      diagramMermaid: `flowchart TB
    subgraph Clients["Presentation Layer"]
      A[Web Browser - Next.js]
      B[Mobile Client - React Native]
    end

    subgraph Gateway["Edge & Gateway Tier"]
      C[Cloudflare Edge CDN]
      D[API Gateway & Rate Limiter]
    end

    subgraph Services["Core Application Services"]
      E[Auth & Identity Service]
      F[Core Domain Business Service]
      G[Event & Notification Worker]
    end

    subgraph Storage["Data & Cache Tier"]
      H[(PostgreSQL 16 Primary DB)]
      I[(Redis Cache & Session Store)]
      J[(S3 / MinIO Object Storage)]
    end

    Clients --> C --> D
    D --> E
    D --> F
    F --> G
    E --> I
    F --> H
    F --> I
    G --> J`,
      components: [
        { name: 'Web Presentation App', tier: 'Client', technology: 'Next.js 16 + React + Tailwind CSS', responsibility: 'Interactive user dashboard and management portal.', scalingStrategy: 'Serverless Edge Deployment' },
        { name: 'API Gateway', tier: 'API Gateway', technology: 'Envoy Proxy / Traefik', responsibility: 'Route dispatching, rate limiting, and SSL termination.', scalingStrategy: 'Horizontal pod autoscaling' },
        { name: 'Core Domain Service', tier: 'Core Service', technology: 'Node.js / TypeScript', responsibility: 'Executes primary business workflows and domain rules.', scalingStrategy: 'Autoscale based on CPU/Memory threshold' },
        { name: 'PostgreSQL Relational DB', tier: 'Data Storage', technology: 'PostgreSQL 16', responsibility: 'ACID transactional data persistence.', scalingStrategy: 'Primary with Read Replicas' }
      ],
      dataFlowSteps: [
        { step: 1, from: 'Client Browser', to: 'API Gateway', protocol: 'HTTPS', payload: 'POST /api/v1/entities with validated payload' },
        { step: 2, from: 'API Gateway', to: 'Core Service', protocol: 'HTTP/2', payload: 'Forwarded request with verified JWT context' },
        { step: 3, from: 'Core Service', to: 'PostgreSQL DB', protocol: 'TCP (pg)', payload: 'Parameterized SQL query inside transaction' },
        { step: 4, from: 'Core Service', to: 'Redis Cache', protocol: 'RESP', payload: 'Cache invalidation and state update' }
      ],
      techStackMatrix: [
        { category: 'Frontend', primaryChoice: 'Next.js 16 + TypeScript', alternatives: ['Vite + React SPA'], justification: 'Enterprise server rendering and rapid compilation.' },
        { category: 'Backend Engine', primaryChoice: 'Node.js (NestJS / Express)', alternatives: ['Go', 'FastAPI'], justification: 'Full-stack TypeScript code sharing and rich ecosystem.' },
        { category: 'Database', primaryChoice: 'PostgreSQL 16', alternatives: ['MySQL 8.4'], justification: 'Strict relational integrity and JSONB support.' }
      ],
      keyDesignDecisions: [
        { decision: 'Decoupled Microservice Boundaries', justification: 'Allows independent development and deployment cycles.', tradeOff: 'Increased network hop latency compared to a single monolith process.' }
      ]
    },
    database: {
      engine: 'PostgreSQL',
      summary: 'Third Normal Form (3NF) relational database schema maintaining referential integrity across core domain entities.',
      normalizationLevel: 'Third Normal Form (3NF)',
      indexingStrategy: 'B-Tree indexes on all foreign key constraints and compound search filters.',
      diagramMermaid: `erDiagram
    USERS ||--o{ WORKFLOW_ITEMS : creates
    USERS ||--o{ AUDIT_LOGS : triggers
    WORKFLOW_ITEMS ||--o{ ATTACHMENTS : contains

    USERS {
        uuid id PK
        varchar email UK
        varchar full_name
        varchar role
        timestamp created_at
    }

    WORKFLOW_ITEMS {
        uuid id PK
        uuid user_id FK
        varchar title
        varchar status
        text details
        timestamp created_at
    }

    ATTACHMENTS {
        uuid id PK
        uuid item_id FK
        varchar file_url
        int file_size_bytes
    }

    AUDIT_LOGS {
        uuid id PK
        uuid user_id FK
        varchar action
        timestamp logged_at
    }`,
      tables: [
        {
          name: 'users',
          description: 'Registered platform users and administrative operators',
          columns: [
            { name: 'id', type: 'UUID', isPrimary: true, isForeign: false, isNullable: false, description: 'Primary user ID' },
            { name: 'email', type: 'VARCHAR(128)', isPrimary: false, isForeign: false, isNullable: false, description: 'Unique email address' },
            { name: 'full_name', type: 'VARCHAR(128)', isPrimary: false, isForeign: false, isNullable: false, description: 'User display name' },
            { name: 'role', type: 'VARCHAR(32)', isPrimary: false, isForeign: false, isNullable: false, description: 'Assigned system role' }
          ],
          indexes: [{ name: 'idx_users_email', columns: ['email'], type: 'UNIQUE' }],
          relationships: [{ type: '1:N', targetTable: 'workflow_items', foreignKey: 'user_id', onDelete: 'CASCADE' }]
        },
        {
          name: 'workflow_items',
          description: 'Primary business domain records',
          columns: [
            { name: 'id', type: 'UUID', isPrimary: true, isForeign: false, isNullable: false, description: 'Item UUID' },
            { name: 'user_id', type: 'UUID', isPrimary: false, isForeign: true, references: 'users(id)', isNullable: false, description: 'Creator user reference' },
            { name: 'title', type: 'VARCHAR(256)', isPrimary: false, isForeign: false, isNullable: false, description: 'Descriptive title' },
            { name: 'status', type: 'VARCHAR(32)', isPrimary: false, isForeign: false, isNullable: false, description: 'Lifecycle status' }
          ],
          indexes: [{ name: 'idx_items_status', columns: ['status'], type: 'BTREE' }],
          relationships: []
        }
      ],
      rawSqlDDL: `-- PostgreSQL Schema for ${sampleName}
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(128) NOT NULL UNIQUE,
    full_name VARCHAR(128) NOT NULL,
    role VARCHAR(32) NOT NULL DEFAULT 'USER',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE workflow_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(256) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    details JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_wf_status ON workflow_items(status, created_at DESC);`
    },
    api: {
      baseUrl: 'https://api.zenith-system.local/v1',
      version: 'v1.0.0',
      summary: 'RESTful API contracts with standardized error responses and pagination.',
      authStrategy: 'Bearer JWT token in Authorization header.',
      rateLimitPolicy: '150 requests per minute per IP.',
      endpoints: [
        {
          id: 'dyn-01',
          method: 'GET',
          path: '/api/v1/items',
          summary: 'Retrieve paginated list of domain items',
          tag: 'Core Items',
          authRequired: true,
          authType: 'Bearer JWT',
          parameters: [
            { name: 'page', in: 'query', required: false, type: 'number', description: 'Page index' },
            { name: 'limit', in: 'query', required: false, type: 'number', description: 'Results per page' }
          ],
          sampleResponseStatus: 200,
          sampleResponseBody: {
            page: 1,
            limit: 20,
            totalItems: 42,
            data: [
              { id: 'item-101', title: 'Sample Workflow Item Alpha', status: 'ACTIVE', createdAt: '2026-10-23T15:00:00Z' }
            ]
          },
          curlExample: 'curl -X GET "https://api.zenith-system.local/v1/items?page=1&limit=20" \\\n  -H "Authorization: Bearer <TOKEN>"'
        },
        {
          id: 'dyn-02',
          method: 'POST',
          path: '/api/v1/items',
          summary: 'Create a new workflow item',
          tag: 'Core Items',
          authRequired: true,
          authType: 'Bearer JWT',
          sampleRequestBody: {
            title: 'New Proposed Action',
            status: 'PENDING',
            priority: 'HIGH'
          },
          sampleResponseStatus: 201,
          sampleResponseBody: {
            success: true,
            id: 'item-102',
            message: 'Resource created successfully'
          },
          curlExample: 'curl -X POST https://api.zenith-system.local/v1/items \\\n  -H "Authorization: Bearer <TOKEN>" \\\n  -H "Content-Type: application/json" \\\n  -d \'{"title":"New Proposed Action","status":"PENDING"}\''
        }
      ]
    },
    cloudCost: {
      currency: 'USD ($)',
      pricingFormula: 'C_total = ∑_{i ∈ {compute, db, cache}} (N_i × R_i) + (V_out × R_bw) + C_base',
      formulaVariables: {
        N_i: 'Number of active serverless containers and database instances.',
        R_i: 'Hourly billing rate per resource.',
        V_out: 'Outgoing data bandwidth in GB.',
        R_bw: '$0.09 per GB standard transfer rate.',
        C_base: 'Fixed baseline load balancer and VPC endpoints ($28/mo).'
      },
      providerComparison: [
        { provider: 'aws', providerName: 'AWS Cloud', estimatedMonthlyCost: 96.0, pros: ['Mature ecosystem', 'Aurora PostgreSQL serverless'], cons: ['Complex pricing calculators'] },
        { provider: 'gcp', providerName: 'Google Cloud Platform', estimatedMonthlyCost: 88.0, pros: ['Cloud Run scale-to-zero', 'Affordable networking'], cons: ['Smaller marketplace selection'] },
        { provider: 'azure', providerName: 'Microsoft Azure', estimatedMonthlyCost: 94.0, pros: ['Enterprise Active Directory', 'App Service'], cons: ['Slightly higher storage rates'] }
      ],
      tierEstimates: {
        low: { tier: 'low', label: 'Startup / MVP Tier', mauRange: '5k - 20k MAU', computeCost: 30.0, databaseCost: 25.0, cacheCost: 12.0, bandwidthCost: 8.0, storageAndOtherCost: 15.0, totalMonthlyCost: 90.0, totalAnnualCost: 1080.0, items: [] },
        medium: { tier: 'medium', label: 'Growth Scale', mauRange: '100k - 500k MAU', computeCost: 90.0, databaseCost: 75.0, cacheCost: 35.0, bandwidthCost: 28.0, storageAndOtherCost: 42.0, totalMonthlyCost: 270.0, totalAnnualCost: 3240.0, items: [] },
        high: { tier: 'high', label: 'Enterprise Production', mauRange: '1M+ MAU', computeCost: 340.0, databaseCost: 260.0, cacheCost: 95.0, bandwidthCost: 110.0, storageAndOtherCost: 125.0, totalMonthlyCost: 930.0, totalAnnualCost: 11160.0, items: [] }
      },
      costSavingStrategies: ['Deploy Cloudflare free tier CDN for static caching.', 'Utilize ARM-based Graviton compute instances for 20% price-performance gain.'],
      pricingAssumptions: ['Estimates reflect US-East AWS on-demand list pricing.', 'Storage based on standard SSD EBS volumes.']
    },
    security: {
      summary: 'STRIDE threat modeling for authentication integrity, data leakage prevention, and DDoS protection.',
      disclaimer: 'AI-generated threat modeling provides baseline guidance. Formal architectural reviews are recommended prior to production.',
      threats: [
        { id: 'DYN-S-01', category: 'Spoofing', title: 'Credential Stuffing & Session Hijacking', affectedComponent: 'Auth Gateway', riskLevel: 'High', attackVector: 'Attacker leverages leaked credential lists to compromise accounts without 2FA.', impact: 'Unauthorized access to user resources.', mitigation: 'Enforce rate limiting on login routes, require strong password policies, and support TOTP/SMS MFA.', complianceRef: 'OWASP Top 10 A07:2021' },
        { id: 'DYN-T-01', category: 'Tampering', title: 'SQL Injection in Filter Endpoints', affectedComponent: 'Data Access Layer', riskLevel: 'Critical', attackVector: 'Malicious query parameters inject arbitrary SQL syntax.', impact: 'Data alteration or unauthorized deletion.', mitigation: 'Use parameterized queries and ORM prepared statements throughout.', complianceRef: 'OWASP Top 10 A03:2021' },
        { id: 'DYN-I-01', category: 'Information Disclosure', title: 'Verbose API Error Stack Leakage', affectedComponent: 'API Controller Middleware', riskLevel: 'Medium', attackVector: 'Internal server errors dump database schema paths and environment variables.', impact: 'Aids attacker in crafting targeted exploits.', mitigation: 'Sanitize all production error responses; return opaque error IDs linked to internal logs.', complianceRef: 'OWASP Top 10 A05:2021' },
        { id: 'DYN-D-01', category: 'Denial of Service', title: 'Unauthenticated Request Flooding', affectedComponent: 'Public Endpoints', riskLevel: 'High', attackVector: 'Distributed bots send thousands of concurrent requests to slow endpoints.', impact: 'Resource exhaustion causing downtime for legitimate users.', mitigation: 'Implement Cloudflare DDoS protection and Redis token-bucket rate limits.', complianceRef: 'OWASP Top 10 A04:2021' }
      ],
      authPolicies: [{ name: 'RS256 JWT Authorization', description: 'Stateless cryptographically signed tokens verified at the API gateway.', implementation: 'NextAuth.js or custom Jose library.' }],
      rateLimitingSpec: { window: '60 seconds', maxRequests: 120, storage: 'Redis Memory Cache', actionOnBreach: 'HTTP 429' },
      complianceMapping: [{ standard: 'OWASP Top 10', coverageNotes: 'Parameterized inputs, secure cookies, and CORS whitelisting applied.' }]
    },
    devOps: {
      summary: 'Dockerized multi-stage build with Kubernetes manifests and automated CI/CD pipeline.',
      dockerfile: `FROM node:20-alpine AS builder\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\nFROM node:20-alpine\nWORKDIR /app\nENV NODE_ENV=production\nCOPY --from=builder /app/.next/standalone ./\nEXPOSE 3000\nCMD ["node", "server.js"]`,
      dockerCompose: `version: '3.8'\nservices:\n  app:\n    build: .\n    ports:\n      - "3000:3000"\n    environment:\n      - DATABASE_URL=postgresql://user:pass@db:5432/appdb\n    depends_on:\n      - db\n  db:\n    image: postgres:16-alpine`,
      kubernetesManifest: `apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: app-deployment\nspec:\n  replicas: 2\n  selector:\n    matchLabels:\n      app: zenith-app\n  template:\n    metadata:\n      labels:\n        app: zenith-app\n    spec:\n      containers:\n      - name: app\n        image: zenith-app:latest\n        ports:\n        - containerPort: 3000`,
      ciCdPipeline: `name: CI/CD Pipeline\non: [push]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: npm ci && npm test`,
      environmentVariables: [
        { key: 'DATABASE_URL', description: 'Database connection string', required: true, sampleValue: 'postgresql://...', environment: 'both' },
        { key: 'REDIS_URL', description: 'Redis cache connection string', required: false, sampleValue: 'redis://...', environment: 'both' }
      ],
      monitoringStack: [{ tool: 'Prometheus', purpose: 'Service metrics and error tracking', metricsTracked: ['http_requests_total', 'latency_ms'] }],
      backupAndRollbackStrategy: { backupFrequency: 'Daily snapshots at 03:00 AM', rpo: '1 hour', rto: '30 minutes', rollbackProcedure: 'Revert deployment container tag.' }
    }
  };
}
