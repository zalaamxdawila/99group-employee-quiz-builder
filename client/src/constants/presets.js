export const TOPIC_PRESETS = [
  {
    label: 'Top skills of a property agent in 2026',
    topic: 'Top skills of a property agent in 2026',
    recommendedRole: 'Sales/Agent',
  },
  {
    label: 'Property Market Updates in Jakarta & KPR Trends',
    topic: 'Property Market Updates in Jakarta & KPR Trends',
    recommendedRole: 'Sales/Agent',
  },
  {
    label: 'Rumah123 Verified Listing & Anti-Fraud Standards',
    topic: 'Rumah123 Verified Listing & Anti-Fraud Standards',
    recommendedRole: 'All Staff',
  },
  {
    label: 'High-Intent Lead Funnel & PropTech SEO/SEM',
    topic: 'High-Intent Lead Funnel & PropTech SEO/SEM',
    recommendedRole: 'Marketing',
  },
];

export const TARGET_DEPARTMENTS = [
  { value: 'All Staff', label: 'All Staff' },
  { value: 'Sales/Agent', label: 'Sales / Agent' },
  { value: 'Marketing', label: 'Marketing' },
  { value: 'Product/Tech', label: 'Product / Tech' },
];

export const DIFFICULTY_LEVELS = [
  { value: 'Beginner', label: 'Beginner' },
  { value: 'Intermediate', label: 'Intermediate' },
  { value: 'Advanced', label: 'Advanced' },
];

export const LANGUAGES = [
  { value: 'English', label: 'English' },
  { value: 'Bahasa Indonesia', label: 'Bahasa Indonesia' },
];

export const SAMPLE_DEMO_QUIZ = {
  quiz_title: 'Jakarta Property Market & KPR Trends Readiness Quiz',
  topic: 'Property Market Updates in Jakarta & KPR Trends',
  target_role: 'Sales/Agent',
  difficulty: 'Intermediate',
  questions: [
    {
      question:
        'A first-time homebuyer in South Jakarta is comparing a subsidized-rate fixed KPR promo (first 3 years) with a floating-rate transition in Year 4. What should a Rumah123-certified agent advise first during consultation?',
      options: [
        'Focus solely on the Year 1 promotional installment to close the booking fee faster',
        "Stress-test the buyer's monthly Debt Service Ratio (DSR) against projected floating rates after the fixed period ends",
        'Recommend taking the longest possible 30-year tenor without checking total interest cost',
        'Advise the buyer to apply to five banks simultaneously on the same day without pre-screening SLIK OJK',
      ],
      correct_index: 1,
      explanation:
        'At 99 Group / Rumah123, consultative selling requires protecting long-term buyer affordability. Stress-testing DSR against post-promo floating rates prevents payment shock and reduces KPR rejection or cancellation risk.',
      category_tag: 'KPR Consultation',
    },
    {
      question:
        'When marketing landed residential projects in Jabodetabek corridors with newly opened LRT or MRT access, which buyer segment typically shows the strongest conversion on Rumah123?',
      options: [
        'End-user commuters prioritizing door-to-station travel time and transparent total monthly outlay',
        'Ultra-luxury cash buyers seeking only beachfront villas outside Java',
        'Commercial warehouse tenants requiring heavy-truck loading docks',
        'Short-term vacation renters looking exclusively for 3-night stays',
      ],
      correct_index: 0,
      explanation:
        'Transit-Oriented Development (TOD) corridors around Jakarta strongly attract end-user professionals balancing housing price with commute reliability. Highlighting verified station distance and KPR simulations on Rumah123 listings directly drives qualified leads.',
      category_tag: 'Jakarta Market Trends',
    },
    {
      question:
        'Why is responding to a Rumah123 KPR-ready inquiry within 15 minutes critical for Jakarta secondary property conversions?',
      options: [
        'Portal algorithms automatically delete listings that receive no reply within 20 minutes',
        'High-intent buyers typically inquire across 3–5 listings in one session, and the first responsive agent anchors the viewing schedule',
        'Banks only lock KPR interest rates if an agent replies within 15 minutes of a portal click',
        'Response speed legally waives the requirement for a signed brokerage agreement',
      ],
      correct_index: 1,
      explanation:
        'PropTech marketplace data consistently shows sharp lead decay after the first 15–30 minutes because active Jakarta buyers contact multiple listings at once. Fast, structured follow-up with KPR readiness questions turns portal clicks into booked viewings.',
      category_tag: 'Lead Conversion',
    },
  ],
};
