import { Project, ActionLogEntry } from '../types';

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'p1789623134293',
    name: 'Windows Servers OS Upgrade (Phase 2)',
    department: 'Infra & Ops',
    projectType: 'Key Project',
    sponsor: 'Jeffrey Toh',
    manager: 'Samuel Lim',
    techLead: 'Chong Ai Chung',
    teamMembers: 'Ang Lian Ann, Ramakrishna Annepu, Adlin Huang, Ng Kim Yong, Anton Manoj',
    objective: "Upgrade 184 legacy Windows Servers in 2 Phases (94 x 2016 Servers - Phase 1, 93 x 2019 Servers - Phase 2) to Windows Server 2022/2025, based on compatibility, extending servers' operating system supportability. Strengthen on-prem servers' cybersecurity posture, reduce compliance risks, and enhance infrastructure sustainability.",
    scope: "- Upgrade 93 legacy on-prem 2019 servers to 2022 or 2025\n- Assess infrastructure and application compatibility to determine whether to deploy Windows Server 2022 or 2025\n- Execute upgrades in controlled batches to minimize disruption and isolate failure risk\n- Coordinate with system and application owners to validate readiness and post-upgrade stability.\n- Mitigate cyber risks from unsupported OS lacking security updates\n- Enhance server resiliency and ensure compliance with cybersecurity policies and regulatory standards",
    budget: '$350K',
    actualSpend: '$120K',
    overallStatus: 'On Track',
    activities: [
      {
        id: 'act-ws-1',
        projectId: 'p1789623134293',
        name: 'Phase 1 Audit & Compatibility Assessment',
        startYear: 2026,
        startMonth: 0,
        duration: 2,
        status: 'Completed',
        isMilestone: true,
        category: 'Planning',
        level: 1, // EPIC
        comments: [
          {
            id: 'c-1',
            activityId: 'act-ws-1',
            timestamp: '2026-02-15T09:30:00.000Z',
            userEmail: 'samuel.lim@sph.com.sg',
            commentText: 'All 94 Phase 1 servers verified with application owners.'
          }
        ]
      },
      {
        id: 'act-ws-2',
        projectId: 'p1789623134293',
        name: 'Pilot Batch OS Upgrade (10 Servers)',
        startYear: 2026,
        startMonth: 2,
        duration: 1.5,
        status: 'Completed',
        isMilestone: true,
        category: 'Execution',
        level: 2, // STORY
        parentActivityId: 'act-ws-1',
        comments: []
      },
      {
        id: 'act-ws-2-1',
        projectId: 'p1789623134293',
        name: 'Pre-flight Snapshot & Driver Verification',
        startYear: 2026,
        startMonth: 2,
        duration: 0.75,
        status: 'Completed',
        isMilestone: false,
        category: 'Execution',
        level: 3, // TASK
        parentActivityId: 'act-ws-2',
        comments: []
      },
      {
        id: 'act-ws-3',
        projectId: 'p1789623134293',
        name: 'Phase 2 Batch 1 Deployment (40 Servers)',
        startYear: 2026,
        startMonth: 3.5,
        duration: 3,
        status: 'On Track',
        isMilestone: true,
        category: 'Execution',
        level: 1, // EPIC
        comments: []
      },
      {
        id: 'act-ws-4',
        projectId: 'p1789623134293',
        name: 'Phase 2 Batch 2 & Final Cutover',
        startYear: 2026,
        startMonth: 6.5,
        duration: 3.5,
        status: 'Not Started',
        isMilestone: true,
        category: 'Closing',
        level: 2, // STORY
        parentActivityId: 'act-ws-3',
        comments: []
      }
    ],
    raidItems: [
      {
        id: 'raid-ws-1',
        projectId: 'p1789623134293',
        type: 'Risk',
        description: 'Legacy custom software on 6 DMZ servers may not run smoothly on Server 2025; fallback to 2022 image tested.',
        treatmentAction: 'Baseline on Windows Server 2022 LTS for legacy stack with regression testing sandbox configured.',
        owner: 'Chong Ai Chung',
        status: 'Mitigated',
        startDate: '2026-02-01T00:00:00.000Z',
        endDate: '2026-04-30T00:00:00.000Z',
        comments: [
          {
            id: 'rc-1',
            raidId: 'raid-ws-1',
            timestamp: '2026-02-18T14:15:00.000Z',
            userEmail: 'samuel.lim@sph.com.sg',
            commentText: 'Agreed with Jeffrey Toh to baseline on Server 2022 LTS for legacy stack.'
          }
        ]
      },
      {
        id: 'raid-ws-2',
        projectId: 'p1789623134293',
        type: 'Issue',
        description: 'Maintenance window approval pending for production financial reporting systems.',
        treatmentAction: 'Submitted emergency RFC to CAB; coordinating weekend off-peak 02:00-05:00 window.',
        owner: 'Samuel Lim',
        status: 'Open',
        startDate: '2026-03-01T00:00:00.000Z',
        endDate: '2026-03-25T00:00:00.000Z',
        comments: []
      }
    ],
    tasks: [
      {
        id: 't-ws-1',
        projectId: 'p1789623134293',
        date: new Date().toISOString(),
        name: 'Finalize Batch 1 Window',
        details: 'Confirm change request freeze exemptions with release council',
        status: 'In Progress'
      },
      {
        id: 't-ws-2',
        projectId: 'p1789623134293',
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        name: 'Backup Validation',
        details: 'Run full snapshot testing before weekend patch cluster',
        status: 'Completed'
      }
    ]
  },
  {
    id: 'p1',
    name: 'News Centre Firewalls Tech Refresh',
    department: 'Infra & Ops',
    projectType: 'Key Project',
    sponsor: 'Jeffrey Toh',
    manager: 'Samuel Lim (SL)',
    techLead: 'Wong Yoke How (YH)',
    teamMembers: 'Kyaw Thet (KT), Krisna Karmadwiyarsa (KK)',
    objective: 'Refresh aging News Centre (NC) Firewalls reaching end of life in 2026 and integrate them into a clustered design with Print Centre (PC) Firewalls.',
    scope: 'Procurement and deployment of new 2 units of Firewalls in NC to replace ageing devices nearing end of life.\nMigrate firewall rulesets, configurations, and policies to the new environment.',
    budget: '$495K',
    actualSpend: '$369K',
    overallStatus: 'On Track',
    activities: [
      {
        id: 'a1',
        projectId: 'p1',
        name: 'NM F5 Migration',
        startYear: 2026,
        startMonth: 0,
        duration: 1.5,
        status: 'Completed',
        isMilestone: true,
        category: 'Execution',
        level: 0,
        comments: []
      },
      {
        id: 'a2',
        projectId: 'p1',
        name: 'Firewall Installation and VDOM creation',
        startYear: 2026,
        startMonth: 1.5,
        duration: 3,
        status: 'Completed',
        isMilestone: true,
        category: 'Execution',
        level: 0,
        comments: []
      },
      {
        id: 'a3',
        projectId: 'p1',
        name: 'HA Pair Synchronization & Failover Test',
        startYear: 2026,
        startMonth: 4.5,
        duration: 2.5,
        status: 'On Track',
        isMilestone: true,
        category: 'Monitoring/Testing',
        level: 0,
        comments: []
      }
    ],
    raidItems: [
      {
        id: 'r1',
        projectId: 'p1',
        type: 'Issue',
        description: 'Server delivery delayed by 2 weeks due to customs clearance.',
        treatmentAction: 'Expedited customs clearance with freight forwarder and adjusted staging schedule.',
        owner: 'J. Toh',
        status: 'Mitigated',
        startDate: '2026-01-15T00:00:00.000Z',
        endDate: '2026-01-29T00:00:00.000Z',
        comments: []
      },
      {
        id: 'r2',
        projectId: 'p1',
        type: 'Risk',
        description: 'Potential budget overrun on licensing if FX rates drop.',
        treatmentAction: 'Forward-hedged USD exchange rate through procurement treasury contract.',
        owner: 'S. Lim',
        status: 'Mitigated',
        startDate: '2026-02-01T00:00:00.000Z',
        endDate: '2026-09-30T00:00:00.000Z',
        comments: []
      }
    ],
    tasks: [
      {
        id: 't1',
        projectId: 'p1',
        date: new Date().toISOString(),
        name: 'Submit PO',
        details: 'Submit PO to procurement for secondary firewall power supply',
        status: 'Pending'
      },
      {
        id: 't2',
        projectId: 'p1',
        date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        name: 'Vendor Brief',
        details: 'Walkthrough of constraints with Fortinet specialists',
        status: 'Completed'
      }
    ]
  },
  {
    id: 'p1785997316746',
    name: 'Test CorpSys',
    department: 'Corp Systems',
    projectType: 'Key Project',
    sponsor: 'Jeff',
    manager: 'Sam',
    techLead: 'Suresh',
    teamMembers: 'Finance systems team, DBA team',
    objective: 'This project is to ensure the server and databases are running with cost effective solution.',
    scope: 'Create database\nConsolidate database\nOptimize the licenses',
    budget: '$1,000,000',
    actualSpend: '$650,000',
    overallStatus: 'On Track',
    activities: [
      {
        id: 'act-cs-1',
        projectId: 'p1785997316746',
        name: 'DB Cluster Consolidation Analysis',
        startYear: 2026,
        startMonth: 1,
        duration: 3,
        status: 'Completed',
        isMilestone: true,
        category: 'Planning',
        level: 0,
        comments: []
      },
      {
        id: 'act-cs-2',
        projectId: 'p1785997316746',
        name: 'Core Licensing Optimization & Cloud Shift',
        startYear: 2026,
        startMonth: 4,
        duration: 4,
        status: 'On Track',
        isMilestone: true,
        category: 'Execution',
        level: 0,
        comments: []
      }
    ],
    raidItems: [],
    tasks: []
  },
  {
    id: 'p1786008454868',
    name: 'Test Infra',
    department: 'Infra & Ops',
    projectType: 'Key Project',
    sponsor: 'Test Sponsor',
    manager: 'Test PM',
    techLead: 'Test TL',
    teamMembers: 'Test Member',
    objective: 'Test Infrastructure scalability across datacenter facilities.',
    scope: 'Deploy core switches, routing matrix, and redundant spine-leaf fabric.',
    budget: '$10,000,000',
    actualSpend: '$1,200,000',
    overallStatus: 'At Risk',
    activities: [
      {
        id: 'act-ti-1',
        projectId: 'p1786008454868',
        name: 'Spine-Leaf Architecture Design',
        startYear: 2026,
        startMonth: 2,
        duration: 3,
        status: 'At Risk',
        isMilestone: true,
        category: 'Planning',
        level: 0,
        comments: []
      }
    ],
    raidItems: [
      {
        id: 'raid-ti-1',
        projectId: 'p1786008454868',
        type: 'Risk',
        description: 'Hardware vendor backorder lead time extended from 8 to 16 weeks.',
        treatmentAction: 'Split procurement into two tranches and sourced secondary distributor for critical switches.',
        owner: 'Test PM',
        status: 'Open',
        startDate: '2026-03-01T00:00:00.000Z',
        endDate: '2026-06-30T00:00:00.000Z',
        comments: []
      }
    ],
    tasks: []
  },
  {
    id: 'p1787119912048',
    name: 'IAM Roadmap',
    department: 'Infra & Ops',
    projectType: 'Key Project',
    sponsor: 'Security Council',
    manager: 'Samuel Lim',
    techLead: 'Cyber Team Lead',
    teamMembers: 'Identity architects, Okta engineers',
    objective: 'Unified Identity and Access Management modernization across internal SPH business units.',
    scope: 'SSO consolidation, privileged access management (PAM), and automated onboarding workflows.',
    budget: '$600K',
    actualSpend: '$150K',
    overallStatus: 'On Track',
    activities: [
      {
        id: 'act-iam-1',
        projectId: 'p1787119912048',
        name: 'SSO Directory Federation',
        startYear: 2026,
        startMonth: 1,
        duration: 2.5,
        status: 'Completed',
        isMilestone: true,
        category: 'Execution',
        level: 0,
        comments: []
      },
      {
        id: 'act-iam-2',
        projectId: 'p1787119912048',
        name: 'PAM CyberArk Rollout',
        startYear: 2026,
        startMonth: 3.5,
        duration: 4,
        status: 'On Track',
        isMilestone: true,
        category: 'Execution',
        level: 0,
        comments: []
      }
    ],
    raidItems: [],
    tasks: []
  },
  {
    id: 'p1786002080305',
    name: 'Test DWS',
    department: 'Digital Workspace',
    projectType: 'Key Project',
    sponsor: 'Digital Council',
    manager: 'PM Digital',
    techLead: 'Workspace TL',
    teamMembers: 'Desktop engineers',
    objective: 'Standardize digital workplace tools and virtual desktop infrastructure.',
    scope: 'Workspace tooling alignment and VDI cluster optimization.',
    budget: '$250K',
    actualSpend: '$25K',
    overallStatus: 'Not Started',
    activities: [
      {
        id: 'act-dws-1',
        projectId: 'p1786002080305',
        name: 'VDI Pilot Deployment',
        startYear: 2026,
        startMonth: 5,
        duration: 3,
        status: 'Not Started',
        isMilestone: true,
        category: 'Initiation',
        level: 0,
        comments: []
      }
    ],
    raidItems: [],
    tasks: []
  }
];

export const INITIAL_LOGS: ActionLogEntry[] = [
  {
    timestamp: '2026-03-18T08:12:00.000Z',
    email: 'samuellim@sph.com.sg',
    actionType: 'UPDATE',
    targetName: 'Windows Servers OS Upgrade (Phase 2)',
    details: 'Synced Phase 2 batch schedule and verified milestone tracking.'
  },
  {
    timestamp: '2026-03-17T15:45:00.000Z',
    email: 'samuellim@sph.com.sg',
    actionType: 'CREATE',
    targetName: 'IAM Roadmap',
    details: 'Added project to portfolio with PAM CyberArk milestones.'
  },
  {
    timestamp: '2026-03-16T11:20:00.000Z',
    email: 'jeffrey.toh@sph.com.sg',
    actionType: 'UPDATE',
    targetName: 'News Centre Firewalls Tech Refresh',
    details: 'Marked Firewall Installation and VDOM creation as Completed.'
  }
];
