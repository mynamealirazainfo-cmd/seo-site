export interface AnimatedMetric {
  value: number;
  prefix: string;
  suffix: string;
  label: string;
  decimals?: number;
}

export interface CaseStudy {
  id: number;
  company: string;
  industry: string;
  timeline: string;
  description: string;
  services: string[];
  gradient: string;
  metrics: AnimatedMetric[];
  chartData: { name: string; traffic: number }[]; // For recharts
  beforeAfter: { before: string; after: string; metric: string };
}

export const caseStudies: CaseStudy[] = [
  {
    id: 1,
    company: 'TechFlow Systems',
    industry: 'B2B SaaS',
    timeline: '12 Months',
    description: 'A growing enterprise SaaS needed to pivot from paid acquisition to organic inbound. We built a robust content cluster strategy and technical foundation.',
    services: ['B2B SEO Strategy', 'Content Hubs', 'Technical Audits'],
    gradient: 'from-[#4F46E5] to-[#7C3AED]',
    metrics: [
      { value: 485, prefix: '+', suffix: '%', label: 'Traffic Growth' },
      { value: 92, prefix: '+', suffix: '', label: 'Page 1 Rankings' },
      { value: 2.4, prefix: '$', suffix: 'M', decimals: 1, label: 'Revenue Growth' },
      { value: 65, prefix: '', suffix: 'hrs/mo', label: 'Automation Savings' }
    ],
    chartData: [
      { name: 'Month 1', traffic: 1200 },
      { name: 'Month 3', traffic: 2800 },
      { name: 'Month 6', traffic: 6500 },
      { name: 'Month 9', traffic: 18000 },
      { name: 'Month 12', traffic: 32000 },
    ],
    beforeAfter: { before: 'Paid CAC was unsustainably high.', after: '70% leads generated organically.', metric: 'CPA decreased by 62%' }
  },
  {
    id: 2,
    company: 'Optima Commerce',
    industry: 'E-commerce Retail',
    timeline: '8 Months',
    description: 'An online retailer struggling with index bloat and poor core web vitals. We overhauled the architecture and optimized product pages.',
    services: ['E-commerce SEO', 'CRO', 'Speed Optimization'],
    gradient: 'from-[#10B981] to-[#3B82F6]',
    metrics: [
      { value: 310, prefix: '+', suffix: '%', label: 'Organic Traffic' },
      { value: 45, prefix: '+', suffix: '%', label: 'Conversion Rate' },
      { value: 840, prefix: '$', suffix: 'K', label: 'Sales Increase' },
      { value: 40, prefix: '', suffix: 'ms', label: 'LCP Improvement' }
    ],
    chartData: [
      { name: 'Q1', traffic: 15400 },
      { name: 'Q2', traffic: 22000 },
      { name: 'Q3', traffic: 41000 },
      { name: 'Q4', traffic: 63000 },
    ],
    beforeAfter: { before: 'Product pages had high bounce rates.', after: 'Ranked top 3 for 500+ SKUs.', metric: 'AOV bumped by 18%' }
  },
  {
    id: 3,
    company: 'Local Apex Med',
    industry: 'Healthcare Clinics',
    timeline: '6 Months',
    description: 'A multi-location medical group needed to dominate the local map pack and long-tail service area queries to drive bookings.',
    services: ['Local SEO', 'Reputation AI', 'Content Strategy'],
    gradient: 'from-[#F59E0B] to-[#EF4444]',
    metrics: [
      { value: 245, prefix: '+', suffix: '%', label: 'Customer Engagement' },
      { value: 18, prefix: '+', suffix: '', label: '#1 Map Rankings' },
      { value: 350, prefix: '+', suffix: '%', label: 'Appointment Growth' },
      { value: 120, prefix: '', suffix: 'hrs/mo', label: 'Automation Savings' }
    ],
    chartData: [
      { name: 'Jan', traffic: 800 },
      { name: 'Feb', traffic: 1400 },
      { name: 'Mar', traffic: 2600 },
      { name: 'Apr', traffic: 4100 },
      { name: 'May', traffic: 5800 },
      { name: 'Jun', traffic: 8200 },
    ],
    beforeAfter: { before: 'Invisible in local maps.', after: 'Dominating 3-pack for core keywords.', metric: 'Cost per booking down 44%' }
  }
];
