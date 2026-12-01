import React from 'react';
import {
  Camera,
  Users,
  GraduationCap,
  Award,
  Gift,
  Calendar,
  BookOpen,
  ArrowRight,
  Check,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

const CAMPUS_FEATURES = [
  { icon: Camera, label: 'Campus Friendship Gifts' },
  { icon: GraduationCap, label: 'Department Memories' },
  { icon: Award, label: 'Faculty Appreciation Combos' },
  { icon: Users, label: 'Framed Group Photos' },
  { icon: Gift, label: 'Polaroids & Photo Strips' },
  { icon: BookOpen, label: 'Hardcover Batch Albums' },
  { icon: Calendar, label: '3-Page & 6-Page Calendars' },
];

export function CampusMemoryWeek() {
  const { campaign, exploreComboCollection } = useStore();

  const offers =
    campaign?.offers?.length > 0
      ? campaign.offers
      : [
          'Matching frame sets, Polaroid strings & photo strips for friends',
          'Faculty appreciation frames, calendars & album tributes',
          'Express 24–72 hour campus delivery for events & farewells',
        ];

  return (
    <section id="campus-week" className="campus-section">
      <div className="container">
        <div className="campus-banner-grid reveal">
          <div className="campus-copy">
            <span className="hero-campaign-pill">
              <GraduationCap size={15} />
              <span>{campaign?.badge || 'Exclusive Campus Campaign 2026'}</span>
            </span>

            <h1 className="campus-headline">
              {campaign?.headline || 'Your Campus. Your People. Your Memories.'}
            </h1>
            <p className="campus-slogan">
              {campaign?.name || 'CAMPUS MEMORY WEEK'} —{' '}
              {campaign?.slogan || 'A Week to Celebrate Relationships Through Memories.'}
            </p>
            <p className="campus-body">
              {campaign?.description ||
                'Turn college friendships, fest nights, and department milestones into tangible keepsakes.'}
            </p>

            {(campaign?.startDate || campaign?.endDate) && (
              <p className="campus-dates-line">
                Campaign Window: {campaign.startDate} to {campaign.endDate}
              </p>
            )}

            <div className="campus-tags-grid">
              {CAMPUS_FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.label} className="campus-feature-pill">
                    <Icon size={15} />
                    <span>{feat.label}</span>
                  </div>
                );
              })}
            </div>

            <div className="campus-benefits-box">
              <h4>Student, Faculty &amp; Department Highlights</h4>
              <ul>
                {offers.map((offer, idx) => (
                  <li key={idx}>
                    <Check size={14} /> {offer}
                  </li>
                ))}
              </ul>
            </div>

            <div className="campus-cta-row">
              <button
                type="button"
                className="btn btn-cream"
                onClick={() => exploreComboCollection('Campus & Department')}
              >
                <span>{campaign?.cta || 'Explore Campus Collections'}</span>
                <ArrowRight size={17} />
              </button>
              <button
                type="button"
                className="btn btn-outline-beige"
                onClick={() => exploreComboCollection("Teacher's Memories")}
              >
                <span>Faculty Appreciation Gifts</span>
              </button>
            </div>
          </div>

          <div className="campus-visual-collage">
            <div className="campus-photo-tall">
              <img
                src={campaign?.bannerImage || '/images/gift-set-campus-wall.jpg'}
                alt="12x18 framed campus group photo with hanging Polaroids"
              />
              <div className="campus-photo-label">
                <span>My Gang Wall Frame + 20 Polaroids</span>
                <strong>₹749</strong>
              </div>
            </div>

            <div className="campus-photo-stack">
              <div className="campus-photo-card">
                <img
                  src="/images/gift-set-department.jpg"
                  alt="Department Chronicles 12x18 Frame and 80 Photos Album"
                />
                <div className="campus-photo-label">
                  <span>Department Chronicles</span>
                  <strong>From ₹2,699</strong>
                </div>
              </div>

              <div className="campus-photo-card">
                <img
                  src="/images/gift-set-teacher.jpg"
                  alt="Teacher's Memories Album, Frame & Calendar gift combo"
                />
                <div className="campus-photo-label">
                  <span>Teacher&apos;s Memories</span>
                  <strong>From ₹849</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
