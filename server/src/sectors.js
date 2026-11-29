// Niches per focus sector. The value is the niche's group: niches in the same group are related,
// so a backend student and a full-stack mentor still score partly (server/src/matching.js).
// The same ids and labels are in the platform (client/src/content/sectors.ts) and the database check (migration 0016).
export const NICHES = {
  ict: {
    frontend: 'software', backend: 'software', fullstack: 'software', mobile: 'software',
    'data-analysis': 'data', 'data-science': 'data', 'ai-ml': 'data',
    'cloud-devops': 'infra', networking: 'infra', 'it-support': 'infra',
    cybersecurity: 'security',
    'ux-design': 'design',
    'qa-testing': 'quality',
  },
  healthcare: {
    nursing: 'care', 'elderly-care': 'care', 'disability-care': 'care',
    'mental-health': 'mental',
    pharmacy: 'clinical', 'lab-diagnostics': 'clinical', 'medical-imaging': 'clinical',
    physiotherapy: 'allied', 'nutrition-dietetics': 'allied',
    'healthcare-management': 'organisation', 'health-tech': 'organisation',
  },
  engineering: {
    mechanical: 'mechanical', 'industrial-design': 'mechanical',
    electrical: 'electrical', 'automation-robotics': 'electrical', embedded: 'electrical',
    civil: 'built', 'building-services': 'built',
    'process-chemical': 'process', 'energy-sustainability': 'process',
    'production-quality': 'operations', 'maintenance-asset': 'operations',
  },
}

export const ALL_NICHES = new Set(Object.values(NICHES).flatMap((niches) => Object.keys(niches)))

export function nicheGroup(niche) {
  for (const niches of Object.values(NICHES)) if (niche in niches) return niches[niche]
  return null
}

export function nicheLabel(niche) {
  return niche.replace(/-/g, ' ').replace(/\bml\b/, 'ML').replace(/\bai\b/, 'AI').replace(/\bqa\b/, 'QA').replace(/\bux\b/, 'UX')
}
