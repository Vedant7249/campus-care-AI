export interface UrgentIssueDetection {
  isUrgent: boolean;
  issueType: string;
  keywords: string[];
  message: string;
}

const URGENT_ISSUE_PATTERNS = {
  electricity: {
    keywords: [
      'electricity', 'electric', 'electrical', 'power', 'blackout', 'outage',
      'power cut', 'no power', 'power failure', 'short circuit', 'sparks',
      'wiring', 'wire', 'shock', 'electrocution', 'fuse', 'circuit breaker',
      'voltage', 'transformer', 'power supply'
    ],
    message: 'Electrical issues require immediate professional attention for safety reasons.',
    type: 'Electrical Emergency'
  },
  water: {
    keywords: [
      'water leak', 'leaking', 'leak', 'plumbing', 'pipe burst', 'flooding',
      'flood', 'water damage', 'overflow', 'dripping', 'water flow',
      'tap', 'faucet', 'toilet overflow', 'drain', 'sewage', 'water pipe'
    ],
    message: 'Water leaks can cause significant damage and need urgent repair.',
    type: 'Plumbing Emergency'
  },
  gas: {
    keywords: [
      'gas leak', 'gas smell', 'gas odor', 'lpg', 'natural gas',
      'gas pipe', 'gas line', 'gas cylinder', 'gas stove'
    ],
    message: 'Gas leaks are extremely dangerous. Evacuate immediately and call emergency services.',
    type: 'Gas Emergency'
  },
  fire: {
    keywords: [
      'fire', 'smoke', 'burning', 'flames', 'fire alarm',
      'fire hazard', 'fire risk', 'overheating', 'burnt smell'
    ],
    message: 'Fire hazards require immediate emergency response. Call fire services if active fire.',
    type: 'Fire Emergency'
  },
  structural: {
    keywords: [
      'collapse', 'structural damage', 'crack', 'wall crack', 'ceiling crack',
      'falling', 'unstable', 'dangerous structure', 'building damage',
      'foundation', 'support beam', 'ceiling falling'
    ],
    message: 'Structural issues pose serious safety risks and need immediate inspection.',
    type: 'Structural Emergency'
  },
  hvac: {
    keywords: [
      'ac not working', 'air conditioning', 'heating', 'ventilation',
      'hvac', 'temperature', 'too hot', 'too cold', 'no cooling',
      'no heating', 'thermostat'
    ],
    message: 'HVAC issues affecting comfort and safety need professional service.',
    type: 'HVAC Issue'
  },
  elevator: {
    keywords: [
      'elevator', 'lift', 'stuck in elevator', 'elevator not working',
      'lift stuck', 'elevator breakdown', 'lift malfunction'
    ],
    message: 'Elevator issues require immediate technical support for safety.',
    type: 'Elevator Emergency'
  }
};

export function detectUrgentIssue(
  title: string,
  description: string,
  category?: string
): UrgentIssueDetection {
  const combinedText = `${title} ${description}`.toLowerCase();
  
  // Check for urgent keywords in each category
  for (const [key, pattern] of Object.entries(URGENT_ISSUE_PATTERNS)) {
    const matchedKeywords = pattern.keywords.filter(keyword =>
      combinedText.includes(keyword.toLowerCase())
    );
    
    if (matchedKeywords.length > 0) {
      return {
        isUrgent: true,
        issueType: pattern.type,
        keywords: matchedKeywords,
        message: pattern.message
      };
    }
  }
  
  // Check if category indicates urgency
  if (category === 'safety') {
    return {
      isUrgent: true,
      issueType: 'Safety Concern',
      keywords: ['safety'],
      message: 'Safety concerns require immediate attention from our maintenance team.'
    };
  }
  
  return {
    isUrgent: false,
    issueType: '',
    keywords: [],
    message: ''
  };
}

export const EMERGENCY_HELPLINE = '7249522847';
export const WHATSAPP_NUMBER = '917249522847'; // Include country code (91 for India)

export function getWhatsAppLink(issueType: string, description: string): string {
  const message = encodeURIComponent(
    `🚨 Urgent Issue Report\n\nIssue Type: ${issueType}\n\nDescription: ${description}\n\nPlease assist immediately.`
  );
  
  // Use whatsapp:// protocol for mobile apps, fallback to wa.me for web
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  
  if (isMobile) {
    // Mobile: Try to open WhatsApp app directly
    return `whatsapp://send?phone=${WHATSAPP_NUMBER}&text=${message}`;
  } else {
    // Desktop: Use wa.me web link
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
  }
}
