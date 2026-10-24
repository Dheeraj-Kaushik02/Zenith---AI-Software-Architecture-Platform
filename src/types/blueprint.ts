export type ArchitectureStyle = 
  | 'Microservices' 
  | 'Event-Driven Architecture' 
  | 'Modular Monolith' 
  | 'Serverless Architecture' 
  | 'CQRS & Event Sourcing';

export type TrafficTier = 'low' | 'medium' | 'high';
export type CloudProvider = 'aws' | 'gcp' | 'azure';
export type RiskLevel = 'Critical' | 'High' | 'Medium' | 'Low';
export type StrideCategory = 
  | 'Spoofing' 
  | 'Tampering' 
  | 'Repudiation' 
  | 'Information Disclosure' 
  | 'Denial of Service' 
  | 'Elevation of Privilege';

export interface UserRole {
  role: string;
  description: string;
  responsibilities: string[];
  accessLevel: 'Admin' | 'Privileged' | 'User' | 'Public';
  authMethod: string;
}

export interface FunctionalRequirement {
  id: string;
  module: string;
  title: string;
  description: string;
  priority: 'Must Have' | 'Should Have' | 'Could Have';
  userRole: string;
}

export interface NonFunctionalRequirement {
  category: 'Performance' | 'Scalability' | 'Security' | 'Availability' | 'Compliance';
  metric: string;
  target: string;
  rationale: string;
}

export interface RequirementSpec {
  projectTitle: string;
  tagline: string;
  problemStatement: string;
  solutionOverview: string;
  domain: string;
  targetUsers: UserRole[];
  functionalRequirements: FunctionalRequirement[];
  nonFunctionalRequirements: NonFunctionalRequirement[];
  constraints: string[];
  assumptions: string[];
  acceptanceCriteria: string[];
}

export interface ArchitectureComponent {
  name: string;
  tier: 'Client' | 'API Gateway' | 'Core Service' | 'Data Storage' | 'Async / Queue' | 'Cache' | 'External Integration' | 'Security';
  technology: string;
  responsibility: string;
  scalingStrategy: string;
}

export interface ArchitectureSpec {
  style: ArchitectureStyle;
  summary: string;
  diagramMermaid: string;
  components: ArchitectureComponent[];
  dataFlowSteps: { step: number; from: string; to: string; protocol: string; payload: string }[];
  techStackMatrix: {
    category: string;
    primaryChoice: string;
    alternatives: string[];
    justification: string;
  }[];
  keyDesignDecisions: { decision: string; justification: string; tradeOff: string }[];
}

export interface ColumnDefinition {
  name: string;
  type: string;
  isPrimary: boolean;
  isForeign: boolean;
  references?: string;
  isNullable: boolean;
  defaultValue?: string;
  description: string;
}

export interface TableDefinition {
  name: string;
  description: string;
  columns: ColumnDefinition[];
  indexes: { name: string; columns: string[]; type: 'BTREE' | 'HASH' | 'GIN' | 'UNIQUE' }[];
  relationships: {
    type: '1:1' | '1:N' | 'N:M';
    targetTable: string;
    foreignKey: string;
    onDelete: 'CASCADE' | 'SET NULL' | 'RESTRICT';
  }[];
}

export interface RedisCacheKey {
  key: string;
  ttl: string;
  description: string;
  icon?: string;
  type?: 'session' | 'queue' | 'cache' | 'pubsub';
}

export interface DatabaseSpec {
  engine: 'PostgreSQL' | 'MySQL' | 'MongoDB' | 'Hybrid Relational/NoSQL';
  summary: string;
  diagramMermaid: string;
  tables: TableDefinition[];
  redisCacheKeys?: RedisCacheKey[];
  rawSqlDDL: string;
  normalizationLevel: string;
  indexingStrategy: string;
}

export interface ApiEndpoint {
  id: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  summary: string;
  tag: string;
  authRequired: boolean;
  authType?: 'Bearer JWT' | 'API Key' | 'OAuth2' | 'None';
  parameters?: {
    name: string;
    in: 'query' | 'path' | 'header';
    required: boolean;
    type: string;
    description: string;
  }[];
  requestHeaders?: Record<string, string>;
  requestBodySchema?: string;
  sampleRequestBody?: Record<string, any>;
  sampleResponseStatus: number;
  sampleResponseBody: Record<string, any>;
  curlExample: string;
}

export interface ApiSpec {
  baseUrl: string;
  version: string;
  summary: string;
  endpoints: ApiEndpoint[];
  authStrategy: string;
  rateLimitPolicy: string;
}

export interface StrideThreat {
  id: string;
  category: StrideCategory;
  title: string;
  affectedComponent: string;
  riskLevel: RiskLevel;
  impact: string;
  attackVector: string;
  mitigation: string;
  complianceRef: string;
}

export interface SecuritySpec {
  summary: string;
  threats: StrideThreat[];
  authPolicies: {
    name: string;
    description: string;
    implementation: string;
  }[];
  rateLimitingSpec: {
    window: string;
    maxRequests: number;
    storage: string;
    actionOnBreach: string;
  };
  complianceMapping: {
    standard: 'OWASP Top 10' | 'GDPR' | 'HIPAA' | 'PCI-DSS';
    coverageNotes: string;
  }[];
  disclaimer: string;
}

export interface CostItem {
  resource: string;
  serviceName: string;
  quantity: string;
  unitCost: string;
  monthlyCost: number;
  annualCost: number;
}

export interface TierCostEstimate {
  tier: TrafficTier;
  label: string;
  mauRange: string;
  computeCost: number;
  databaseCost: number;
  cacheCost: number;
  bandwidthCost: number;
  storageAndOtherCost: number;
  totalMonthlyCost: number;
  totalAnnualCost: number;
  items: CostItem[];
}

export interface CloudCostSpec {
  currency: string;
  pricingFormula: string;
  formulaVariables: {
    N_i: string;
    R_i: string;
    V_out: string;
    R_bw: string;
    C_base: string;
  };
  providerComparison: {
    provider: CloudProvider;
    providerName: string;
    estimatedMonthlyCost: number;
    pros: string[];
    cons: string[];
  }[];
  tierEstimates: {
    low: TierCostEstimate;
    medium: TierCostEstimate;
    high: TierCostEstimate;
  };
  costSavingStrategies: string[];
  pricingAssumptions: string[];
}

export interface DevOpsSpec {
  summary: string;
  dockerfile: string;
  dockerCompose: string;
  kubernetesManifest: string;
  ciCdPipeline: string;
  environmentVariables: {
    key: string;
    description: string;
    required: boolean;
    sampleValue: string;
    environment: 'development' | 'production' | 'both';
  }[];
  monitoringStack: {
    tool: string;
    purpose: string;
    metricsTracked: string[];
  }[];
  backupAndRollbackStrategy: {
    backupFrequency: string;
    rpo: string;
    rto: string;
    rollbackProcedure: string;
  };
}

export interface ZenithBlueprint {
  metadata: {
    blueprintId: string;
    createdAt: string;
    ideaPrompt: string;
    domainPreset?: string;
    engineUsed: 'gemini-live' | 'deterministic-fallback';
    version: string;
    institution: string;
    team: string;
  };
  requirements: RequirementSpec;
  architecture: ArchitectureSpec;
  database: DatabaseSpec;
  api: ApiSpec;
  cloudCost: CloudCostSpec;
  security: SecuritySpec;
  devOps: DevOpsSpec;
}

export type ActiveTab = 
  | 'projects'
  | 'dashboard'
  | 'requirements' 
  | 'architecture' 
  | 'database' 
  | 'api-endpoints'
  | 'api' 
  | 'costs' 
  | 'deployment'
  | 'security' 
  | 'devops' 
  | 'export';

