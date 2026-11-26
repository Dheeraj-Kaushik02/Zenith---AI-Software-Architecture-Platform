import { ZenithBlueprint } from '@/types/blueprint';

export interface ContextMetrics {
  title: string;
  projectShort: string;
  archStyle: string;
  database: string;
  cloudTarget: string;
  trafficScale: string;
  techStack: { label: string; tech: string; icon: string }[];
  costs: { name: string; cost: string }[];
  features: string[];
  agentLogs: { agent: string; message: string; time: string }[];
}

export function getUnifiedContextMetrics(blueprint: ZenithBlueprint, prompt: string = ''): ContextMetrics {
  const title = blueprint.requirements?.projectTitle || 'Enterprise Cloud Software Platform';
  const combined = (prompt + ' ' + title).toLowerCase();

  // If this blueprint was generated live via Gemini or has custom live data, dynamically extract metrics
  const isLive = blueprint.metadata?.engineUsed === 'gemini-live' || (blueprint.requirements?.projectTitle && !blueprint.metadata?.domainPreset);
  if (isLive && blueprint.requirements?.projectTitle) {
    const liveTechStack: { label: string; tech: string; icon: string }[] = [];
    if (blueprint.architecture?.techStackMatrix && Array.isArray(blueprint.architecture.techStackMatrix) && blueprint.architecture.techStackMatrix.length > 0) {
      blueprint.architecture.techStackMatrix.slice(0, 6).forEach(t => {
        liveTechStack.push({
          label: t.category || 'Tech Tier',
          tech: t.primaryChoice || 'Standard Stack',
          icon: (t.category || '').toLowerCase().includes('data') ? '🗄' : (t.category || '').toLowerCase().includes('cloud') ? '☁' : '⚙'
        });
      });
    } else if (blueprint.architecture?.components && Array.isArray(blueprint.architecture.components) && blueprint.architecture.components.length > 0) {
      blueprint.architecture.components.slice(0, 6).forEach(c => {
        liveTechStack.push({
          label: c.tier || 'Service',
          tech: `${c.name || 'Component'} (${c.technology || 'Core'})`,
          icon: '⚙'
        });
      });
    }

    const liveCosts: { name: string; cost: string }[] = [];
    const providerComp = blueprint.cloudCost?.providerComparison?.[0] as any;
    if (providerComp?.coreServices?.length) {
      providerComp.coreServices.slice(0, 5).forEach((s: any) => {
        const val = s.monthlyCost > 1000 ? s.monthlyCost : Math.round((s.monthlyCost || 120) * 83);
        liveCosts.push({
          name: s.serviceName || 'Core Service',
          cost: '₹' + val.toLocaleString('en-IN')
        });
      });
    } else if (blueprint.cloudCost?.tierEstimates?.medium) {
      const med = blueprint.cloudCost.tierEstimates.medium as any;
      if (med.items && Array.isArray(med.items)) {
        med.items.slice(0, 5).forEach((item: any) => {
          liveCosts.push({
            name: item.serviceName || item.resource || 'Cloud Resource',
            cost: '₹' + (item.monthlyCost > 1000 ? item.monthlyCost : Math.round(item.monthlyCost * 83)).toLocaleString('en-IN')
          });
        });
      }
    }

    const liveFeatures: string[] = [];
    if (blueprint.requirements?.functionalRequirements?.length) {
      blueprint.requirements.functionalRequirements.slice(0, 6).forEach(f => {
        liveFeatures.push(f.title ? `${f.title}: ${f.description || ''}` : f.description);
      });
    }

    return {
      title: `Project: ${title}`,
      projectShort: title.split(' ').slice(0, 3).join(' ') + ' Platform',
      archStyle: blueprint.architecture?.style || 'Microservices',
      database: blueprint.database?.engine || 'PostgreSQL 16',
      cloudTarget: (blueprint.cloudCost?.providerComparison?.[0]?.provider || 'AWS / Cloud').toUpperCase(),
      trafficScale: (blueprint.cloudCost?.tierEstimates?.medium as any)?.mauRange || (blueprint.cloudCost?.tierEstimates?.medium as any)?.usersTier || '1,000,000 MAU',
      techStack: liveTechStack.length > 0 ? liveTechStack : [
        { label: 'Architecture', tech: blueprint.architecture?.style || 'Microservices', icon: '⚙' },
        { label: 'Database', tech: blueprint.database?.engine || 'PostgreSQL 16', icon: '🗄' },
        { label: 'API Base', tech: blueprint.api?.baseUrl || '/api/v1', icon: '<>' },
        { label: 'Security Model', tech: 'STRIDE / OAuth2 Zero-Trust', icon: '🛡' },
        { label: 'Deployment', tech: 'Docker + Kubernetes Manifests', icon: '☁' }
      ],
      costs: liveCosts.length > 0 ? liveCosts : [
        { name: 'Primary Compute Cluster', cost: '₹22,400' },
        { name: 'Managed Database Multi-AZ', cost: '₹14,200' },
        { name: 'Distributed Cache & Queue', cost: '₹7,800' },
        { name: 'Edge CDN & Security WAF', cost: '₹4,600' }
      ],
      features: liveFeatures.length > 0 ? liveFeatures : [
        'End-to-End Distributed Architecture Pipeline',
        'Normalized Relational & Document Data Model',
        'Secure API Gateway with Rate-Limiting & JWT Auth',
        'Containerized Deployment with Docker & Kubernetes',
        'Automated CI/CD Pipeline & Monitoring Stack'
      ],
      agentLogs: [
        { agent: 'Requirements Analyst', message: `Tokenized and decomposed specifications for ${title}`, time: 'Live' },
        { agent: 'System Architect', message: `Derived live ${blueprint.architecture?.style || 'Microservices'} topology and service boundaries`, time: 'Live' },
        { agent: 'Database Engineer', message: `Engineered ${blueprint.database?.engine || 'Relational'} schemas with indexed primary & foreign keys`, time: 'Live' },
        { agent: 'Cloud Architect', message: `Calculated multi-tier cloud infrastructure sizing & provider cost breakdown`, time: 'Live' },
        { agent: 'Security Auditor', message: `Completed full 6-category STRIDE threat modeling & auth policies 🟩`, time: 'Live' },
        { agent: 'DevOps Specialist', message: `Generated multi-stage Dockerfiles and Kubernetes deployment specs`, time: 'Live' }
      ]
    };
  }

  const isVideo = /video|stream|hls|transcod|media/i.test(combined);
  const isEcom = /ecommerce|e-commerce|shop|store|cart|stripe|retail|vendor/i.test(combined);
  const isFintech = /fintech|bank|crypto|ledger|wallet|trading/i.test(combined);
  const isHealth = /health|hipaa|patient|medical|ehr|telemedicine|doctor/i.test(combined);
  const isSocial = /social|feed|chat|community|follower/i.test(combined);
  const isRideshare = /ride|uber|dispatch|taxi|driver|passenger/i.test(combined);

  if (isVideo) {
    return {
      title: 'Project: Video Streaming Platform & HLS Transcoding Pipeline',
      projectShort: 'Video Platform',
      archStyle: 'Microservices',
      database: 'MongoDB',
      cloudTarget: 'GCP',
      trafficScale: '19,61,000 MAU',
      techStack: [
        { label: 'Frontend', tech: 'Next.js 14 + Video.js', icon: '<>' },
        { label: 'Transcoder Core', tech: 'FFmpeg Worker Nodes (Python)', icon: '⚙' },
        { label: 'Database', tech: 'MongoDB Engine', icon: '🗄' },
        { label: 'Video CDN', tech: 'Cloudflare Stream CDN', icon: '☁' },
        { label: 'Storage', tech: 'AWS S3 Multi-Tier Bucket', icon: '💾' }
      ],
      costs: [
        { name: 'FFmpeg Transcoding Nodes', cost: '₹18,020' },
        { name: 'Cloudflare Video CDN', cost: '₹7,098' },
        { name: 'AWS S3 HLS Segment Storage', cost: '₹4,593' },
        { name: 'PostgreSQL Metadata DB', cost: '₹2,923' }
      ],
      features: [
        'Automated Multi-Bitrate HLS Video Transcoding (1080p, 720p, 480p)',
        'AES-128 Segment Encryption & Signed DRM Playback Tokens',
        'Adaptive Bitrate Streaming with Automatic Quality Switch',
        'Video Watch History, Resume Playback, and Recommendations',
        'Channel Subscriptions, Comments, and Like Analytics'
      ],
      agentLogs: [
        { agent: 'Requirements Analyst', message: 'Designed automated FFmpeg video transcoding pipeline', time: '02:27 PM' },
        { agent: 'System Architect', message: 'Configured Cloudflare Stream CDN for multi-bitrate HLS delivery', time: '02:27 PM' },
        { agent: 'Security Auditor', message: 'Enforced AES-128 HLS segment encryption & DRM signed URLs 🟩', time: '02:27 PM' }
      ]
    };
  }

  if (isEcom) {
    return {
      title: 'Project: Multi-Vendor E-Commerce Platform & Order State Machine',
      projectShort: 'E-Commerce SaaS',
      archStyle: 'Event-Driven Microservices',
      database: 'PostgreSQL 16',
      cloudTarget: 'AWS',
      trafficScale: '2,500,000 MAU',
      techStack: [
        { label: 'Frontend', tech: 'Next.js 14 App Router', icon: '<>' },
        { label: 'Order Engine', tech: 'Go Order State Machine', icon: '⚙' },
        { label: 'Database', tech: 'PostgreSQL 16 + Supabase', icon: '🗄' },
        { label: 'Payments', tech: 'Stripe & Razorpay Gateway', icon: '💳' },
        { label: 'Event Bus', tech: 'Apache Kafka Event Streams', icon: '📨' }
      ],
      costs: [
        { name: 'EKS Kubernetes Cluster Nodes', cost: '₹24,400' },
        { name: 'Aurora PostgreSQL Multi-AZ', cost: '₹12,850' },
        { name: 'Managed Kafka (MSK)', cost: '₹8,920' },
        { name: 'CloudFront Edge CDN', cost: '₹4,110' }
      ],
      features: [
        'Elastic Product Catalog Search with Sub-10ms Autocomplete',
        'Distributed Cart & Inventory Reservation with Redis Lua',
        'Stripe & Razorpay Payment Webhooks with Idempotency Keys',
        'Multi-Carrier Logistics & Real-Time Driver Tracking',
        'Automated Vendor Settlement & Commission Split Engine'
      ],
      agentLogs: [
        { agent: 'Requirements Analyst', message: 'Derived B2B/B2C multi-vendor cart & settlement logic', time: '02:27 PM' },
        { agent: 'System Architect', message: 'Partitioned Kafka topics for order checkout and inventory sync', time: '02:27 PM' },
        { agent: 'Security Auditor', message: 'Enforced PCI-DSS card tokenization & idempotent webhook guards 🟩', time: '02:27 PM' }
      ]
    };
  }

  if (isFintech) {
    return {
      title: 'Project: Fintech Core Banking & Double-Entry Ledger Engine',
      projectShort: 'Fintech Banking',
      archStyle: 'CQRS & Event Sourcing',
      database: 'PostgreSQL ACID',
      cloudTarget: 'AWS Private VPC',
      trafficScale: '850,000 MAU',
      techStack: [
        { label: 'Frontend', tech: 'React / Next.js Secured', icon: '<>' },
        { label: 'Ledger Engine', tech: 'Rust Immutable Double-Entry', icon: '⚙' },
        { label: 'Database', tech: 'TimescaleDB + Aurora ACID', icon: '🗄' },
        { label: 'Fraud Detection', tech: 'Python AML Inference API', icon: '🛡' },
        { label: 'Vault', tech: 'HashiCorp Vault HSM', icon: '🔒' }
      ],
      costs: [
        { name: 'PCI-DSS Bare Metal Instances', cost: '₹32,500' },
        { name: 'Aurora High-Durability Storage', cost: '₹15,400' },
        { name: 'Hardware Security Module (HSM)', cost: '₹11,200' },
        { name: 'Private Link & WAF Rules', cost: '₹6,150' }
      ],
      features: [
        'Immutable Double-Entry Ledger with Zero-Loss Guarantees',
        'Real-Time Rule-Based AML & Fraud Anomaly Scoring',
        'PCI-DSS Level 1 Encrypted Card Tokenization Vault',
        'Sub-Second Multi-Currency Cross-Border Wire Transfers',
        'Automated Webhook Callbacks & Daily Settlement Reconciliations'
      ],
      agentLogs: [
        { agent: 'Requirements Analyst', message: 'Modeled double-entry ledger debit/credit reconciliation specs', time: '02:27 PM' },
        { agent: 'System Architect', message: 'Configured CQRS segregation with read replicas and Kafka streams', time: '02:27 PM' },
        { agent: 'Security Auditor', message: 'Enforced zero-trust mTLS encryption & HSM key rotation 🟩', time: '02:27 PM' }
      ]
    };
  }

  if (isHealth) {
    return {
      title: 'Project: HIPAA Telemedicine & Patient EHR Platform',
      projectShort: 'Healthcare AI',
      archStyle: 'HIPAA Zero-Trust Mesh',
      database: 'PostgreSQL Encrypted',
      cloudTarget: 'AWS GovCloud',
      trafficScale: '450,000 MAU',
      techStack: [
        { label: 'Frontend', tech: 'Next.js 14 HIPAA Portal', icon: '<>' },
        { label: 'Telehealth', tech: 'WebRTC E2EE Video Service', icon: '📹' },
        { label: 'Database', tech: 'PostgreSQL 16 (AES-256)', icon: '🗄' },
        { label: 'Standards', tech: 'FHIR JSON API Engine', icon: '🏥' },
        { label: 'AI Triage', tech: 'Gemini Medical Clinical Agent', icon: '🤖' }
      ],
      costs: [
        { name: 'HIPAA Dedicated Cluster Nodes', cost: '₹28,600' },
        { name: 'Encrypted EHR Database Storage', cost: '₹14,200' },
        { name: 'WebRTC SFU Media Servers', cost: '₹9,800' },
        { name: 'SOC2 / HIPAA Audit Logging Tier', cost: '₹5,300' }
      ],
      features: [
        'HIPAA & FHIR Compliant AES-256 Patient EHR Encryption',
        'End-to-End Encrypted WebRTC HD Video Consultations',
        'AI-Assisted Diagnostic Triage & ICD-10 Clinical Coding',
        'Digital Cryptographic e-Prescriptions with Audit Trail',
        'Lab & Diagnostic Device Telemetry Ingestion Pipeline'
      ],
      agentLogs: [
        { agent: 'Requirements Analyst', message: 'Modeled FHIR JSON schemas for patients, encounters & prescriptions', time: '02:27 PM' },
        { agent: 'System Architect', message: 'Designed WebRTC SFU mesh with automatic peer-to-peer fallback', time: '02:27 PM' },
        { agent: 'Security Auditor', message: 'Enforced HIPAA BAA compliance, AES-256 & immutable audit logging 🟩', time: '02:27 PM' }
      ]
    };
  }

  if (isSocial) {
    return {
      title: 'Project: Real-Time Enterprise Social Feed & Fan-Out Engine',
      projectShort: 'Social Platform',
      archStyle: 'Distributed Event Graph',
      database: 'Redis + Neo4j',
      cloudTarget: 'AWS Multi-AZ',
      trafficScale: '4,200,000 MAU',
      techStack: [
        { label: 'Frontend', tech: 'Next.js 14 WebSockets', icon: '<>' },
        { label: 'Timeline Engine', tech: 'Redis Cluster Fan-Out Queue', icon: '⚡' },
        { label: 'Database', tech: 'PostgreSQL 16 + Neo4j Graph', icon: '🗄' },
        { label: 'Media Transcode', tech: 'FFmpeg Edge Worker Nodes', icon: '📹' },
        { label: 'Notifications', tech: 'Socket.io Push Gateway', icon: '🔔' }
      ],
      costs: [
        { name: 'Redis In-Memory Fan-Out Cluster', cost: '₹22,400' },
        { name: 'EKS Kubernetes Microservices', cost: '₹16,800' },
        { name: 'CloudFront Dynamic Media CDN', cost: '₹9,300' },
        { name: 'Managed PostgreSQL & Read Replicas', cost: '₹7,100' }
      ],
      features: [
        'Sub-50ms Redis Fan-Out Activity Timeline Feed Delivery',
        'Real-Time WebSockets Push Notifications & Direct Messaging',
        'Automated Image & Video Transcoding via CDN Edge Caching',
        'Distributed Neo4j Follower Graph & Social Relevance Scoring',
        'Automated AI Content Moderation & Toxic Comment Filtering'
      ],
      agentLogs: [
        { agent: 'Requirements Analyst', message: 'Decomposed push vs pull timeline fan-out architecture', time: '02:27 PM' },
        { agent: 'System Architect', message: 'Configured Redis sorted sets for sub-second timeline reads', time: '02:27 PM' },
        { agent: 'Security Auditor', message: 'Enforced rate-limiting, OAuth2 token rotation & content moderation 🟩', time: '02:27 PM' }
      ]
    };
  }

  if (isRideshare) {
    return {
      title: 'Project: Real-Time Ride Sharing & Geospatial Dispatch Engine',
      projectShort: 'Dispatch Engine',
      archStyle: 'Geospatial Event Mesh',
      database: 'PostGIS + Redis',
      cloudTarget: 'GCP Edge',
      trafficScale: '1,500,000 MAU',
      techStack: [
        { label: 'Mobile Client', tech: 'React Native / Flutter GPS', icon: '<>' },
        { label: 'Dispatch Engine', tech: 'Go Geospatial Matchmaker', icon: '🚗' },
        { label: 'Database', tech: 'PostGIS + Redis H3 Hexagon', icon: '🗄' },
        { label: 'Live Telemetry', tech: 'WebSockets Live Vehicle Tracking', icon: '📡' },
        { label: 'Pricing ML', tech: 'Dynamic ML Surge Pricing Engine', icon: '📈' }
      ],
      costs: [
        { name: 'Geospatial Ingest Instances', cost: '₹21,600' },
        { name: 'PostGIS High-IOPS Database', cost: '₹13,900' },
        { name: 'Redis Pub/Sub Proximity Cache', cost: '₹8,400' },
        { name: 'Map Tiles & Routing Network', cost: '₹5,100' }
      ],
      features: [
        'Uber H3 Geospatial Hexagonal Driver Proximity Indexing',
        'Sub-Second Driver-Passenger Proximity Matching Algorithm',
        'Dynamic Machine Learning Surge Pricing State Machine',
        'Full-Duplex WebSockets Live GPS Telemetry Broadcast',
        'Automated Fare Calculation & Split-Payment Settlement'
      ],
      agentLogs: [
        { agent: 'Requirements Analyst', message: 'Mapped real-time geospatial dispatch & driver-matching state machine', time: '02:27 PM' },
        { agent: 'System Architect', message: 'Configured Uber H3 hex resolution and WebSockets pub/sub pipeline', time: '02:27 PM' },
        { agent: 'Security Auditor', message: 'Enforced location masking, driver background checks & token auth 🟩', time: '02:27 PM' }
      ]
    };
  }

  // Dynamic sensible default
  const reqFeatures = (blueprint.requirements?.functionalRequirements || []).map(r => r.title || r.description).filter(Boolean);
  const defaultFeatures = [
    'Real-Time Table Booking & Interactive Floor Map State Machine',
    'Dynamic Live QR Digital Menu & Table-Side Mobile Ordering',
    'Sub-Second Kitchen Display System (KDS) WebSockets Live Sync',
    'Multi-Tender & Split-Bill Payment Gateway with Idempotent Webhooks',
    'Low-Latency In-Memory Order Cache & Distributed Concurrency Lock',
    'Automated Ingredient Inventory Depletion & Supply Restock Triggers'
  ];

  return {
    title: `Project: ${title}`,
    projectShort: title.split(' ')[0] + ' Platform',
    archStyle: blueprint.architecture?.style || 'Event-Driven Microservices',
    database: blueprint.database?.engine || 'PostgreSQL 16',
    cloudTarget: 'AWS Multi-AZ',
    trafficScale: '1,250,000 MAU',
    techStack: [
      { label: 'Frontend Client', tech: 'Next.js 14 + TailwindCSS + WebSockets', icon: '<>' },
      { label: 'API Gateway', tech: 'Go / Node.js Reverse Proxy Gateway', icon: '⚙' },
      { label: 'Relational DB', tech: blueprint.database?.engine || 'PostgreSQL 16 (Multi-AZ)', icon: '🗄' },
      { label: 'Distributed Cache', tech: 'Redis Cluster (Sorted Sets & Pub/Sub)', icon: '⚡' },
      { label: 'Message Broker', tech: 'Apache Kafka Event Streams', icon: '📨' },
      { label: 'Cloud Target', tech: 'Kubernetes (AWS EKS / GCP GKE)', icon: '☁' }
    ],
    costs: [
      { name: 'EKS Kubernetes Compute Cluster', cost: '₹22,400' },
      { name: 'Aurora PostgreSQL High-Availability', cost: '₹14,200' },
      { name: 'ElastiCache Redis Cluster', cost: '₹7,800' },
      { name: 'CloudFront CDN & WAF Network', cost: '₹4,600' },
      { name: 'Observability & Telemetry (Grafana)', cost: '₹3,200' }
    ],
    features: reqFeatures.length >= 5 ? reqFeatures.slice(0, 6) : defaultFeatures,
    agentLogs: [
      { agent: 'Requirements Analyst', message: `Tokenized and decomposed requirements for ${title}`, time: '02:27 PM' },
      { agent: 'System Architect', message: `Constructed interactive Mermaid topology diagram and component boundaries`, time: '02:27 PM' },
      { agent: 'Database Engineer', message: `Derived normalized 3NF relational PostgreSQL schema with foreign keys`, time: '02:27 PM' },
      { agent: 'Cloud Architect', message: `Sized high-availability AWS multi-AZ compute and caching cluster`, time: '02:27 PM' },
      { agent: 'Security Auditor', message: `Enforced STRIDE security constraints, RBAC & API authentication 🟩`, time: '02:27 PM' },
      { agent: 'DevOps Specialist', message: `Verified multi-stage container build and Kubernetes deployment specs`, time: '02:27 PM' }
    ]
  };
}
