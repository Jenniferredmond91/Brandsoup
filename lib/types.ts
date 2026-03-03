import { framework } from './framework';

export type SectionKey = `${string}::${string}`;

export type SectionState = {
  answers: Record<string, string | number>;
  generated: string;
  confidence: number;
  completed: boolean;
};

export type AssetState = {
  primaryLogo?: string;
  secondaryLogo?: string;
  imagery: string[];
  colors: string;
};

export type WorkshopState = {
  currentSectionIndex: number;
  introDone: boolean;
  sections: Record<SectionKey, SectionState>;
  chat: { role: 'assistant' | 'user' | 'system'; text: string }[];
  assets: AssetState;
};

export const keyFor = (chapter: string, section: string): SectionKey => `${chapter}::${section}`;

export const createInitialState = (): WorkshopState => {
  const sections = framework.reduce<Record<SectionKey, SectionState>>((acc, s) => {
    acc[keyFor(s.chapter, s.section)] = {
      answers: {},
      generated: '',
      confidence: 0,
      completed: false
    };
    return acc;
  }, {});

  return {
    currentSectionIndex: 0,
    introDone: false,
    sections,
    chat: [
      {
        role: 'assistant',
        text: "Welcome to your brand strategy sprint. I'll guide you like an executive consultant, step by step."
      }
    ],
    assets: {
      imagery: [],
      colors: ''
    }
  };
};
