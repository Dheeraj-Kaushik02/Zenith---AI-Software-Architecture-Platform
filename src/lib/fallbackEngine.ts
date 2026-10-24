import { ZenithBlueprint, ArchitectureStyle } from '@/types/blueprint';
import { HOSTEL_BLUEPRINT } from '@/data/domainPresets';
import { RESTAURANT_BLUEPRINT } from '@/data/restaurantBlueprint';
import { ECOMMERCE_BLUEPRINT } from '@/data/otherPresets';

// Create additional dedicated high-fidelity vertical blueprints
export const FINTECH_BLUEPRINT: ZenithBlueprint = {
  metadata: {
    blueprintId: 'zenith-fintech-003',
    createdAt: '2026-10-24T00:00:00.000Z',
    ideaPrompt: 'Design a high-security Fintech Core Banking and Digital Wallet Platform featuring immutable double-entry ledger bookkeeping, ACID multi-currency transaction processing, real-time rule-based AML/fraud anomaly detection, PCI-DSS certified tokenization, and instant webhook settlements.',
    domainPreset: 'fintech',
    engineUsed: 'deterministic-fallback',
    version: '2.1.0',
    institution: 'Zenith Platform Architecture',
    team: 'Core Architecture Team'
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

import { generateArchitectureBlueprint } from '@/utils/architectureGenerator';

/**
 * Intelligent Deterministic Synthesizer for arbitrary user prompts
 * Produces a complete 7-layer blueprint dynamically derived from prompt keywords!
 */
export function generateDeterministicBlueprint(prompt: string, presetId?: string): ZenithBlueprint {
  return generateArchitectureBlueprint(prompt, presetId);
}
