import React from 'react';
import { Smile, BookHeart, HeartHandshake, GraduationCap } from 'lucide-react';

const HIGHLIGHTS = [
  {
    icon: Smile,
    title: 'Create Smiles',
    desc: 'Turn everyday camera-roll snapshots into heartfelt unboxing moments for the people who matter most.',
  },
  {
    icon: BookHeart,
    title: 'Preserve Memories',
    desc: 'Archival waterproof prints, gold-embossed bindings, and protective finishes made to last generations.',
  },
  {
    icon: HeartHandshake,
    title: 'Strengthen Relationships',
    desc: 'Thoughtfully curated keepsake sets celebrating parents, mentors, best friends, and lifelong bonds.',
  },
  {
    icon: GraduationCap,
    title: 'Build Campus Connections',
    desc: 'Designed for Campus Memory Week—honoring classmates, college fests, faculty, and department cohorts.',
  },
];

export function BrandHighlights() {
  return (
    <section className="highlights-strip">
      <div className="container">
        <div className="highlights-grid">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="highlight-card reveal">
                <div className="highlight-icon-ring">
                  <Icon size={24} strokeWidth={1.6} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
