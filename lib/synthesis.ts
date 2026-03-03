import { framework } from './framework';
import { SectionState, WorkshopState, keyFor } from './types';

const genericPhrases = ['best quality', 'everyone', 'innovative', 'great service', 'trusted'];

export const scoreConfidence = (answers: Record<string, string | number>) => {
  const values = Object.values(answers).map((v) => String(v).trim().toLowerCase());
  if (!values.length) return 0;

  const avgLength = values.reduce((sum, v) => sum + v.length, 0) / values.length;
  const hasGeneric = values.some((v) => genericPhrases.some((g) => v.includes(g)));
  const base = Math.min(1, avgLength / 180);
  return Math.max(0.2, hasGeneric ? base * 0.65 : base);
};

export const synthesizeSection = (sectionName: string, answers: Record<string, string | number>) => {
  const core = Object.values(answers)
    .map((v) => String(v).trim())
    .filter(Boolean)
    .join(' ');

  if (!core) return `Pending input for ${sectionName}.`;

  return `${sectionName}: ${core}`;
};

export const shouldClarify = (text: string) => {
  const t = text.toLowerCase();
  if (!t || t.length < 20) return 'Could you add one concrete example so this becomes actionable?';
  if (t.includes('everyone')) return 'Let\'s narrow this down. Who is the single most valuable customer segment to prioritize first?';
  if (t.includes('generic') || t.includes('best')) return 'Can you make this specific with proof, metrics, or a clear before/after outcome?';
  return '';
};

export const toMarkdown = (state: WorkshopState) => {
  let md = '# Brand Guideline\n\n';

  if (state.assets.primaryLogo) md += `![Primary Logo](${state.assets.primaryLogo})\n\n`;
  if (state.assets.secondaryLogo) md += `![Secondary Logo](${state.assets.secondaryLogo})\n\n`;

  const chapters = [...new Set(framework.map((f) => f.chapter))];
  chapters.forEach((chapter, i) => {
    md += `## ${i + 1}) ${chapter}\n\n`;
    framework
      .filter((f) => f.chapter === chapter)
      .forEach((f) => {
        const sectionState = state.sections[keyFor(f.chapter, f.section)];
        md += `### ${f.section}\n`;
        md += `${sectionState.generated || 'Pending'}\n\n`;
      });
  });

  if (state.assets.imagery.length) {
    md += '## Uploaded Brand Imagery\n\n';
    state.assets.imagery.forEach((img, idx) => {
      md += `![Brand Imagery ${idx + 1}](${img})\n\n`;
    });
  }

  return md;
};

export const completionStats = (state: WorkshopState) => {
  const total = framework.length;
  const completed = framework.reduce((sum, f) => {
    const s = state.sections[keyFor(f.chapter, f.section)];
    return sum + (s.completed ? 1 : 0);
  }, 0);

  return { total, completed, pct: Math.round((completed / total) * 100) };
};

export const hydrateDerived = (state: WorkshopState) => {
  const next = structuredClone(state);
  framework.forEach((f) => {
    const key = keyFor(f.chapter, f.section);
    const sec = next.sections[key] as SectionState;
    sec.generated = synthesizeSection(f.section, sec.answers);
    sec.confidence = scoreConfidence(sec.answers);
    sec.completed = Object.keys(sec.answers).length > 0 && Object.values(sec.answers).some((v) => String(v).trim().length > 0);
  });
  return next;
};
