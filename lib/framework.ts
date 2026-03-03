export type InputType = 'text' | 'textarea' | 'choice' | 'slider' | 'pickOne';

export type Question = {
  id: string;
  prompt: string;
  inputType: InputType;
  options?: string[];
  slider?: { min: number; max: number; step: number; labels?: [string, string] };
  helpText?: string;
};

export type Section = {
  chapter: string;
  section: string;
  primary: Question;
  followUps: Question[];
  helperChoice?: Question;
};

const makeText = (id: string, prompt: string, helpText?: string): Question => ({
  id,
  prompt,
  inputType: 'textarea',
  helpText
});

export const framework: Section[] = [
  { chapter: 'Foundations', section: 'Business Overview', primary: makeText('business_overview', 'In one paragraph, what does your business do, for whom, and why now?'), followUps: [makeText('business_overview_follow', 'What stage are you at (idea, early traction, scaling), and what changed recently?')] },
  { chapter: 'Foundations', section: 'Competitive Landscape', primary: makeText('competitive_landscape', 'Who are your top 3 alternatives customers consider?'), followUps: [makeText('competitive_follow', 'What do they do well, and where do they disappoint?')] },
  { chapter: 'Foundations', section: 'Category Definition', primary: makeText('category_definition', 'What category should customers place you in?'), followUps: [{ id: 'category_slider', prompt: 'How established is this category?', inputType: 'slider', slider: { min: 1, max: 5, step: 1, labels: ['Brand-new', 'Very established'] } }] },
  { chapter: 'Foundations', section: 'Ideal Client', primary: makeText('ideal_client', 'Describe your ideal client in plain language.'), followUps: [makeText('ideal_client_follow', 'What should we exclude? If you are tempted to say "everyone", narrow it down to a specific segment.')] },

  { chapter: 'The Core', section: 'Brand Insight', primary: makeText('brand_insight', 'What customer truth do others ignore but you deeply understand?'), followUps: [makeText('brand_insight_follow', 'Give one real-world moment that proves this insight.')] },
  { chapter: 'The Core', section: 'Brand Purpose', primary: makeText('brand_purpose', 'Beyond profit, why should this brand exist?'), followUps: [] },
  { chapter: 'The Core', section: 'Brand Vision', primary: makeText('brand_vision', 'What future do you want to help create?'), followUps: [] },
  { chapter: 'The Core', section: 'Brand Mission', primary: makeText('brand_mission', 'What do you do every day to move toward that vision?'), followUps: [] },
  { chapter: 'The Core', section: 'Brand Ambition', primary: makeText('brand_ambition', 'What bold but believable milestone will define success?'), followUps: [] },
  { chapter: 'The Core', section: 'Brand Promise', primary: makeText('brand_promise', 'What specific outcome do you promise customers every time?'), followUps: [makeText('brand_promise_follow', 'What evidence or proof makes this promise believable?')] },
  { chapter: 'The Core', section: 'Founders Story', primary: makeText('founders_story', 'What personal story led you to build this brand?'), followUps: [] },

  { chapter: 'The Positioning', section: 'Value Proposition', primary: makeText('value_prop', 'What practical value do customers get that is worth paying for?'), followUps: [] },
  { chapter: 'The Positioning', section: 'Emotional USP', primary: makeText('emotional_usp', 'How do customers feel after choosing you?'), followUps: [] },
  { chapter: 'The Positioning', section: 'X-Factor', primary: makeText('x_factor', 'What unique trait cannot be easily copied?'), followUps: [] },
  { chapter: 'The Positioning', section: 'Source of Advantage', primary: makeText('source_advantage', 'What capabilities, assets, or insight create a durable edge?'), followUps: [] },
  { chapter: 'The Positioning', section: 'Differentiating Activities', primary: makeText('diff_activities', 'What 2-4 activities do you do differently from competitors?'), followUps: [] },
  { chapter: 'The Positioning', section: 'Proof Points', primary: makeText('proof_points', 'List proof points: data, testimonials, outcomes, credentials.'), followUps: [] },
  { chapter: 'The Positioning', section: 'Anti-Brand', primary: makeText('anti_brand', 'What are you explicitly NOT as a brand?'), followUps: [] },

  { chapter: 'The Human Layer', section: 'Persona 1', primary: makeText('persona_1', 'Describe your primary persona: role, pains, priorities.'), followUps: [] },
  { chapter: 'The Human Layer', section: 'Persona 2', primary: makeText('persona_2', 'Describe your secondary persona.'), followUps: [] },
  { chapter: 'The Human Layer', section: 'Brand Attributes', primary: { id: 'brand_attributes', prompt: 'Pick the attribute set that sounds most like your brand.', inputType: 'pickOne', options: ['Bold + Practical', 'Warm + Expert', 'Premium + Minimal', 'Playful + Smart'] }, followUps: [makeText('brand_attributes_follow', 'Add up to 3 custom attributes in your own words.')] },
  { chapter: 'The Human Layer', section: 'Brand Archetype', primary: { id: 'brand_archetype', prompt: 'Choose the archetype that best fits your brand.', inputType: 'choice', options: ['Sage', 'Hero', 'Creator', 'Caregiver', 'Explorer', 'Magician'] }, followUps: [] },

  { chapter: 'The System', section: 'Brand Architecture', primary: makeText('brand_arch', 'How are your offers/brands structured today and in the near future?'), followUps: [] },
  { chapter: 'The System', section: 'Offer Ladder', primary: makeText('offer_ladder', 'List your offers from easiest entry point to premium outcome.'), followUps: [] },
  { chapter: 'The System', section: 'Messaging Hierarchy', primary: makeText('messaging_hierarchy', 'What are your top 3 message pillars, and one supporting point each?'), followUps: [] },

  { chapter: 'The Expression', section: 'Experience Principles', primary: makeText('experience_principles', 'What principles should shape customer experience at every touchpoint?'), followUps: [] },
  { chapter: 'The Expression', section: 'Tone of Voice', primary: makeText('tone_voice', 'Describe your voice: how should you sound and how should you never sound?'), followUps: [] },
  { chapter: 'The Expression', section: 'Visual Strategy Principles', primary: makeText('visual_principles', 'What visual cues should your brand consistently use?'), followUps: [] },
  { chapter: 'The Expression', section: 'Guardrails', primary: makeText('guardrails', 'What should never happen in messaging/design/experience?'), followUps: [] },

  { chapter: 'The Horizon', section: '5-10 Year Brand Vision', primary: makeText('horizon_vision', 'Imagine 5-10 years out. What does your brand become?'), followUps: [] },
  { chapter: 'The Horizon', section: 'Brand Health Metrics', primary: makeText('health_metrics', 'Which metrics will tell you brand health is improving?'), followUps: [] }
];

export const chapterOrder = [...new Set(framework.map((s) => s.chapter))];

export const sectionOrder = framework.map((s) => ({ chapter: s.chapter, section: s.section }));
