import type { Finding, QuoteItem, Severity } from '@/types';

/** Mechanic-recorded inspection evidence for the demo car (23-point digital check). */
export const FINDINGS: Finding[] = [
  {
    id: 'f-brake',
    title: 'Front brake pads',
    location: 'Front axle, both sides',
    severity: 'critical',
    measurement: '2 mm',
    reference: 'New is 12 mm, replace at 3 mm',
    explanation:
      'The front pads are down to 2 mm and will be unsafe within about 500 km. Braking takes longer, and the metal backing will start to scratch the discs.',
    ifWait: 'The discs may need replacing too, which adds ₾380.',
    media: 'video',
    durationSec: 18,
    art: 'brake',
    recId: 'r-brake',
  },
  {
    id: 'f-leak',
    title: 'Coolant hose leak',
    location: 'Lower radiator hose clamp',
    severity: 'recommended',
    measurement: '5 ml a day',
    reference: 'Should be dry',
    explanation:
      'A slow coolant drip where the lower radiator hose is clamped. Not urgent today, but on long summer drives it can lead to overheating.',
    ifWait: 'Safe for 2–3 months if you top up coolant monthly.',
    media: 'photo',
    art: 'leak',
    recId: 'r-leak',
  },
  {
    id: 'f-tire',
    title: 'Rear tyre tread',
    location: 'Rear axle, inner edges',
    severity: 'recommended',
    measurement: '3.1 mm',
    reference: 'Legal minimum is 1.6 mm',
    explanation:
      'Tread is legal but wearing faster on the inner edge because your wheels are slightly out of alignment. Grip in rain drops noticeably below 3 mm.',
    ifWait: 'Tyres keep wearing about 20% faster until the wheels are aligned.',
    media: 'video',
    durationSec: 12,
    art: 'tire',
    recId: 'r-align',
  },
  {
    id: 'f-battery',
    title: 'Battery health',
    location: 'Engine bay',
    severity: 'healthy',
    measurement: '12.6 V',
    reference: 'Healthy above 12.4 V',
    explanation: 'Battery holds its charge well and passed the cranking test. Nothing to do.',
    media: 'photo',
    art: 'battery',
  },
  {
    id: 'f-shock',
    title: 'Shock absorbers',
    location: 'All four corners',
    severity: 'healthy',
    measurement: 'No leaks',
    reference: 'Rebound test passed',
    explanation: 'No oil leaks and normal rebound on all four corners. Ride and handling are as they should be.',
    media: 'photo',
    art: 'shock',
  },
];

export const FINDING_MAP = Object.fromEntries(FINDINGS.map((f) => [f.id, f])) as Record<string, Finding>;

/** Recommended additions, parts and labour itemised separately. */
export const RECOMMENDATIONS: QuoteItem[] = [
  {
    id: 'r-brake',
    title: 'Front brake pad set',
    findingId: 'f-brake',
    severity: 'critical',
    parts: 165,
    labor: 75,
    addMin: 35,
    stock: 'In stock',
  },
  {
    id: 'r-leak',
    title: 'Hose clamp and coolant top-up',
    findingId: 'f-leak',
    severity: 'recommended',
    parts: 38,
    labor: 45,
    addMin: 20,
    stock: 'In stock',
  },
  {
    id: 'r-align',
    title: 'Four-wheel alignment',
    findingId: 'f-tire',
    severity: 'recommended',
    parts: 0,
    labor: 90,
    addMin: 30,
    stock: 'Alignment rig free 15:00–17:00',
  },
];

export const SEVERITY_LABEL: Record<Severity, string> = {
  critical: 'Critical',
  recommended: 'Recommended',
  healthy: 'Healthy',
};
