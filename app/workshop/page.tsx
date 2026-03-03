'use client';

import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import jsPDF from 'jspdf';
import { chapterOrder, framework, Question } from '@/lib/framework';
import { completionStats, hydrateDerived, shouldClarify, toMarkdown } from '@/lib/synthesis';
import { createInitialState, keyFor, WorkshopState } from '@/lib/types';

const STORAGE_KEY = 'brandsoup_mvp_state_v1';

const chapterIndexMap = chapterOrder.reduce<Record<string, number>>((acc, c, i) => {
  acc[c] = i;
  return acc;
}, {});

const assistantTone = [
  'Great momentum. Let’s sharpen this into executive-ready language.',
  'Nice. I’m going to challenge this slightly so your strategy is clear and defensible.',
  'Strong direction. Let’s make this concrete and useful for your team.'
];

const demoAnswers: Record<string, string> = {
  'Foundations::Business Overview': 'LumenDesk builds AI-powered workflow software for boutique creative agencies that need enterprise-level project clarity without complexity.',
  'Foundations::Competitive Landscape': 'Asana, Monday, and Notion templates are common alternatives; they are flexible but often too generic for agency workflows.',
  'Foundations::Category Definition': 'We define ourselves as a Creative Operations Platform designed for agency delivery teams.',
  'Foundations::Ideal Client': '10-75 person creative agencies with recurring retainer work and growth pressure.',
  'The Core::Brand Insight': 'Agency owners do not need more tools; they need confidence that delivery will not break as clients scale.',
  'The Core::Brand Purpose': 'Help creative agencies scale without burning out teams or compromising craft quality.',
  'The Core::Brand Vision': 'Become the operating layer that powers the next generation of independent agencies globally.',
  'The Core::Brand Mission': 'Ship practical workflow systems, coaching, and product updates that remove delivery friction every week.',
  'The Core::Brand Ambition': 'Enable 5,000 agencies to improve profitability and delivery predictability in five years.',
  'The Core::Brand Promise': 'We promise every agency clearer workload visibility and fewer delivery surprises within 30 days.',
  'The Core::Founders Story': 'After watching agency teams miss deadlines due to fragmented tools, the founders built a platform from their own delivery playbook.',
  'The Positioning::Value Proposition': 'Faster client delivery, better resource planning, and healthier margins with minimal training.',
  'The Positioning::Emotional USP': 'Customers feel calm, in control, and proud of how their team operates.',
  'The Positioning::X-Factor': 'Pre-built agency-specific workflows and data dashboards adapted from real delivery teams.',
  'The Positioning::Source of Advantage': 'Deep domain expertise from former agency operators and proprietary workflow benchmarks.',
  'The Positioning::Differentiating Activities': 'Weekly implementation clinics, role-specific onboarding, and live margin-impact reporting.',
  'The Positioning::Proof Points': '97% onboarding completion, 28% average reduction in missed deadlines, and multiple case studies.',
  'The Positioning::Anti-Brand': 'Not bloated, not generic, and not built for giant enterprise IT teams.',
  'The Human Layer::Persona 1': 'Agency owner: wants scale and margin without chaos; pain points include opaque capacity and delivery risk.',
  'The Human Layer::Persona 2': 'Operations lead: needs predictable team allocation and better cross-project visibility.',
  'The Human Layer::Brand Attributes': 'Bold + Practical with calm authority and direct clarity.',
  'The Human Layer::Brand Archetype': 'Sage',
  'The System::Brand Architecture': 'Single master brand with modular product tiers and service add-ons.',
  'The System::Offer Ladder': 'Free templates -> Starter software plan -> Growth plan -> Enterprise advisory layer.',
  'The System::Messaging Hierarchy': '1) Predictable delivery, 2) Healthier margins, 3) Team confidence.',
  'The Expression::Experience Principles': 'Clarity first, decision speed, and always show next-best action.',
  'The Expression::Tone of Voice': 'Confident, warm, direct. Never fluffy, overhyped, or condescending.',
  'The Expression::Visual Strategy Principles': 'High-contrast data visuals, editorial photography, and minimal but energetic accent color.',
  'The Expression::Guardrails': 'No manipulative urgency language; no vanity metrics without business context.',
  'The Horizon::5-10 Year Brand Vision': 'Be the default operations OS for independent agencies in major global markets.',
  'The Horizon::Brand Health Metrics': 'Unaided awareness, referral rate, NPS, retention, and average client profitability uplift.'
};

export default function WorkshopPage() {
  const [state, setState] = useState<WorkshopState>(createInitialState());
  const [answer, setAnswer] = useState('');
  const [showExport, setShowExport] = useState(false);
  const [showRecap, setShowRecap] = useState(false);
  const [recapChapter, setRecapChapter] = useState('');
  const chatBottomRef = useRef<HTMLDivElement>(null);

  const section = framework[state.currentSectionIndex];
  const sectionKey = keyFor(section.chapter, section.section);
  const sectionState = state.sections[sectionKey];
  const stats = useMemo(() => completionStats(state), [state]);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      setState(JSON.parse(raw));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state]);

  const currentQuestion: Question = section.primary;

  const onSubmitAnswer = () => {
    if (!String(answer).trim()) return;

    const clarify = shouldClarify(answer);

    setState((prev) => {
      const next = structuredClone(prev);
      const key = keyFor(section.chapter, section.section);
      next.sections[key].answers[currentQuestion.id] = answer;
      next.sections[key].generated = `${section.section}: ${answer}`;
      next.sections[key].confidence = Math.min(1, answer.length / 180);
      next.sections[key].completed = true;
      next.chat.push({ role: 'user', text: answer });

      if (clarify) {
        next.chat.push({ role: 'assistant', text: clarify });
      } else {
        next.chat.push({ role: 'assistant', text: assistantTone[Math.floor(Math.random() * assistantTone.length)] });
        const nextIndex = Math.min(framework.length - 1, prev.currentSectionIndex + 1);
        const nextSection = framework[nextIndex];
        const chapterChanged = nextSection.chapter !== section.chapter;
        next.currentSectionIndex = nextIndex;
        next.chat.push({ role: 'assistant', text: `Next up: ${nextSection.chapter} → ${nextSection.section}. ${nextSection.primary.prompt}` });

        if (chapterChanged) {
          setRecapChapter(nextSection.chapter);
          setShowRecap(true);
        }
      }

      return hydrateDerived(next);
    });

    setAnswer('');
  };

  const handleUpload = (event: ChangeEvent<HTMLInputElement>, asset: 'primaryLogo' | 'secondaryLogo' | 'imagery') => {
    const files = event.target.files;
    if (!files?.length) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const data = String(reader.result);
        setState((prev) => {
          const next = structuredClone(prev);
          if (asset === 'imagery') {
            if (next.assets.imagery.length < 10) next.assets.imagery.push(data);
          } else {
            next.assets[asset] = data;
          }
          return next;
        });
      };
      reader.readAsDataURL(file);
    });
  };

  const exportMarkdown = () => {
    const md = toMarkdown(state);
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'brand-guideline.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPdf = () => {
    const doc = new jsPDF();
    let y = 20;
    doc.setFontSize(20);
    doc.text('Brand Guideline', 14, y);
    y += 10;

    const drawImage = (src?: string) => {
      if (!src || (!src.includes('image/png') && !src.includes('image/jpeg') && !src.includes('image/jpg'))) return;
      try {
        doc.addImage(src, 'PNG', 14, y, 36, 20);
        y += 24;
      } catch {
        // ignore unsupported images
      }
    };

    drawImage(state.assets.primaryLogo);
    drawImage(state.assets.secondaryLogo);

    chapterOrder.forEach((chapter) => {
      doc.setFontSize(14);
      doc.text(chapter, 14, y);
      y += 7;

      framework
        .filter((s) => s.chapter === chapter)
        .forEach((s) => {
          doc.setFontSize(11);
          doc.text(s.section, 14, y);
          y += 5;
          const text = state.sections[keyFor(s.chapter, s.section)].generated || 'Pending';
          const lines = doc.splitTextToSize(text, 180);
          doc.setFontSize(10);
          doc.text(lines, 14, y);
          y += lines.length * 5 + 2;
          if (y > 270) {
            doc.addPage();
            y = 20;
          }
        });
    });

    doc.save('brand-guideline.pdf');
  };

  const resetSession = () => {
    const next = createInitialState();
    setState(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const fillExample = () => {
    setState((prev) => {
      const next = structuredClone(prev);
      framework.forEach((f) => {
        const key = keyFor(f.chapter, f.section);
        const v = demoAnswers[key] ?? '';
        next.sections[key].answers[f.primary.id] = v;
        next.sections[key].generated = `${f.section}: ${v}`;
        next.sections[key].confidence = 0.9;
        next.sections[key].completed = true;
      });
      next.currentSectionIndex = framework.length - 1;
      next.chat.push({ role: 'system', text: 'Example answers loaded for instant demo.' });
      return next;
    });
  };

  return (
    <main className="h-screen p-3 md:p-5 bg-gradient-to-br from-bg to-slate-950">
      <div className="h-full grid grid-cols-1 lg:grid-cols-2 gap-3">
        <section className="bg-panel rounded-2xl flex flex-col overflow-hidden">
          <header className="p-4 border-b border-white/10 flex flex-wrap items-center gap-2 justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-soft">Chapter {chapterIndexMap[section.chapter] + 1} / {chapterOrder.length}</p>
              <h2 className="font-semibold">{section.chapter} · {section.section}</h2>
            </div>
            <div className="text-sm text-slate-300">Overall {stats.pct}%</div>
          </header>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {state.chat.map((msg, i) => (
              <div key={i} className={`rounded-xl p-3 max-w-[90%] ${msg.role === 'user' ? 'bg-accent ml-auto' : msg.role === 'system' ? 'bg-emerald-700/70' : 'bg-slate-800'}`}>
                {msg.text}
              </div>
            ))}
            <div className="bg-slate-800 rounded-xl p-3">
              <p className="text-soft text-sm">Consultant prompt</p>
              <p className="font-medium">{currentQuestion.prompt}</p>
              {currentQuestion.helpText && <p className="text-xs text-slate-400 mt-1">{currentQuestion.helpText}</p>}
            </div>
            <div ref={chatBottomRef} />
          </div>

          <div className="p-4 border-t border-white/10 space-y-2">
            <InputByType question={currentQuestion} answer={answer} setAnswer={setAnswer} />
            <div className="flex gap-2 flex-wrap">
              <button onClick={onSubmitAnswer} className="px-4 py-2 bg-accent rounded-lg font-semibold">Submit</button>
              <button onClick={() => setShowExport(true)} className="px-4 py-2 bg-slate-700 rounded-lg">Export</button>
              <button onClick={fillExample} className="px-4 py-2 bg-indigo-700 rounded-lg">Example answers</button>
              <button onClick={resetSession} className="px-4 py-2 bg-rose-700 rounded-lg">Reset/New Session</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
              <label className="bg-slate-900 p-2 rounded">Primary logo<input type="file" accept="image/png,image/jpeg,image/jpg,image/svg+xml" onChange={(e) => handleUpload(e, 'primaryLogo')} className="block text-xs mt-1" /></label>
              <label className="bg-slate-900 p-2 rounded">Secondary logo<input type="file" accept="image/png,image/jpeg,image/jpg,image/svg+xml" onChange={(e) => handleUpload(e, 'secondaryLogo')} className="block text-xs mt-1" /></label>
              <label className="bg-slate-900 p-2 rounded md:col-span-2">Brand imagery (up to 10)<input type="file" multiple accept="image/png,image/jpeg,image/jpg,image/svg+xml" onChange={(e) => handleUpload(e, 'imagery')} className="block text-xs mt-1" /></label>
              <input placeholder="Optional brand hex colors (comma separated)" className="bg-slate-900 p-2 rounded" value={state.assets.colors} onChange={(e) => setState((prev) => ({ ...prev, assets: { ...prev.assets, colors: e.target.value } }))} />
            </div>
          </div>
        </section>

        <section className="bg-panel rounded-2xl overflow-y-auto p-4">
          <h3 className="text-xl font-bold mb-3">Live Guideline Preview</h3>
          {state.assets.primaryLogo && <img src={state.assets.primaryLogo} alt="Primary logo" className="h-14 object-contain mb-2" />}
          {state.assets.secondaryLogo && <img src={state.assets.secondaryLogo} alt="Secondary logo" className="h-12 object-contain mb-4" />}
          {chapterOrder.map((chapter, idx) => (
            <div key={chapter} className="mb-6">
              <h4 className="text-lg font-semibold text-soft mb-2">{idx + 1}) {chapter}</h4>
              {framework.filter((f) => f.chapter === chapter).map((f) => {
                const s = state.sections[keyFor(f.chapter, f.section)];
                return (
                  <div key={f.section} className="mb-2 bg-slate-900/60 rounded-lg p-3">
                    <div className="flex justify-between gap-3 text-sm">
                      <p className="font-semibold">{f.section}</p>
                      <p className="text-xs">Confidence {(s.confidence * 100).toFixed(0)}%</p>
                    </div>
                    <p className="text-sm text-slate-200">{s.generated || 'Pending...'}</p>
                  </div>
                );
              })}
            </div>
          ))}
        </section>
      </div>

      {showRecap && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur flex items-center justify-center z-40">
          <div className="bg-gradient-to-br from-indigo-700 to-purple-700 rounded-2xl p-10 text-center max-w-xl">
            <p className="uppercase text-xs tracking-[0.2em] mb-3">Chapter Recap</p>
            <h3 className="text-4xl font-bold mb-3">Now entering {recapChapter}</h3>
            <p className="text-slate-100 mb-6">Excellent progress. You’re building a strategy document that reads like a top-tier consultancy output.</p>
            <button onClick={() => setShowRecap(false)} className="px-6 py-3 bg-white text-slate-900 rounded-full font-semibold">Continue Workshop</button>
          </div>
        </div>
      )}

      {showExport && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-40 p-4">
          <div className="bg-panel rounded-2xl p-6 w-full max-w-xl">
            <h3 className="text-2xl font-bold mb-2">Export Brand Guideline</h3>
            <p className="text-slate-300 mb-4">Completion: {stats.completed}/{stats.total} sections</p>
            <ul className="text-sm text-slate-300 mb-4 max-h-40 overflow-auto">
              {framework.filter((f) => !state.sections[keyFor(f.chapter, f.section)].completed).map((f) => <li key={f.section}>• {f.chapter} → {f.section}</li>)}
            </ul>
            <div className="flex gap-2 flex-wrap">
              <button onClick={exportPdf} className="px-4 py-2 bg-accent rounded-lg">Export PDF</button>
              <button onClick={exportMarkdown} className="px-4 py-2 bg-indigo-700 rounded-lg">Export Markdown</button>
              <button onClick={() => setShowExport(false)} className="px-4 py-2 bg-slate-700 rounded-lg">Close</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function InputByType({ question, answer, setAnswer }: { question: Question; answer: string; setAnswer: (v: string) => void }) {
  if (question.inputType === 'choice' || question.inputType === 'pickOne') {
    return (
      <div className="flex flex-wrap gap-2">
        {question.options?.map((opt) => (
          <button
            key={opt}
            onClick={() => setAnswer(opt)}
            className={`px-3 py-2 rounded-lg border ${answer === opt ? 'border-accent bg-accent/30' : 'border-slate-600'}`}
          >
            {opt}
          </button>
        ))}
      </div>
    );
  }

  if (question.inputType === 'slider') {
    const value = answer || String(question.slider?.min ?? 1);
    return (
      <div>
        <input
          type="range"
          min={question.slider?.min}
          max={question.slider?.max}
          step={question.slider?.step}
          value={value}
          onChange={(e) => setAnswer(e.target.value)}
          className="w-full"
        />
        <p className="text-sm">Selected: {value}</p>
      </div>
    );
  }

  return (
    <textarea
      value={answer}
      onChange={(e) => setAnswer(e.target.value)}
      rows={3}
      placeholder="Type your answer..."
      className="w-full bg-slate-900 rounded-lg p-3 border border-slate-700"
    />
  );
}
