import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Star, Quote, Sparkles, Send } from 'lucide-react';
import { api } from '../api/client';
import { useStore } from '../context/StoreContext';

export function TestimonialsCarousel() {
  const { reviews, products, user, token, notify } = useStore();
  const [index, setIndex] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [reviewForm, setReviewForm] = useState({
    authorName: user?.name || '',
    productName: products[0]?.name || 'Premium Photo Albums',
    rating: 5,
    comment: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const visible =
    reviews.length > 0
      ? reviews.length === 1
        ? [reviews[0]]
        : [reviews[index % reviews.length], reviews[(index + 1) % reviews.length]]
      : [];

  const prev = () =>
    reviews.length > 0 && setIndex((i) => (i - 1 + reviews.length) % reviews.length);
  const next = () =>
    reviews.length > 0 && setIndex((i) => (i + 1) % reviews.length);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.authorName.trim() || !reviewForm.comment.trim()) {
      notify('Please enter your name and review comment');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.submitReview(reviewForm, token);
      notify(res.message);
      setReviewForm({ ...reviewForm, comment: '' });
      setFormOpen(false);
    } catch (err) {
      notify(err.message || 'Could not submit review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="testimonials" className="section-cream-band">
      <div className="container">
        <div className="section-header reveal">
          <span className="eyebrow">Verified Customer Voices</span>
          <h2 className="section-title">Customer Reviews</h2>
          <div className="accent-divider">
            <span />
            <Sparkles size={15} />
            <span />
          </div>
          <p className="section-subtitle">
            Approved customer reviews from families, students, and graduating cohorts.
          </p>
        </div>

        {visible.length === 0 ? (
          <div className="empty-page-card light-card">
            <Quote size={34} />
            <h3>No Published Reviews Yet</h3>
            <p>Be the first to share your Mindful Memories gift unboxing experience.</p>
          </div>
        ) : (
          <>
            <div className="testimonials-grid reveal">
              {visible.map((t) => (
                <article key={t.id} className="testimonial-card light-card">
                  <Quote size={28} className="testimonial-quote-icon" />

                  <div className="testimonial-stars" aria-label={`${t.rating} out of 5 stars`}>
                    {Array.from({ length: t.rating }).map((_, idx) => (
                      <Star key={idx} size={15} fill="#181818" color="#181818" />
                    ))}
                  </div>

                  <p className="testimonial-text">&ldquo;{t.quote}&rdquo;</p>

                  <div className="testimonial-meta">
                    <strong>{t.name}</strong>
                    <span>Purchased: {t.product}</span>
                  </div>
                </article>
              ))}
            </div>

            {reviews.length > 1 && (
              <div className="testimonial-nav-row">
                <button
                  type="button"
                  className="btn-icon-dark"
                  onClick={prev}
                  aria-label="Previous testimonial"
                >
                  <ChevronLeft size={18} />
                </button>
                <div className="carousel-dots">
                  {reviews.map((t, idx) => (
                    <button
                      key={t.id}
                      type="button"
                      aria-label={`Show testimonial ${idx + 1}`}
                      className={`carousel-dot btn-dot ${index === idx ? 'active' : ''}`}
                      onClick={() => setIndex(idx)}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  className="btn-icon-dark"
                  onClick={next}
                  aria-label="Next testimonial"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </>
        )}

        <div className="steps-cta-center" style={{ marginTop: '28px' }}>
          <button
            type="button"
            className="btn btn-dark-caviar"
            onClick={() => setFormOpen((v) => !v)}
          >
            {formOpen ? 'Close Review Form' : 'Write a Customer Review'}
          </button>
        </div>

        {formOpen && (
          <form className="review-submit-box light-card" onSubmit={handleSubmitReview}>
            <h3>Share Your Memory Experience</h3>
            <p className="section-subtitle" style={{ marginBottom: '14px' }}>
              Submitted reviews appear publicly once approved by our studio team.
            </p>
            <div className="control-two-col">
              <input
                type="text"
                required
                placeholder="Your Name *"
                value={reviewForm.authorName}
                onChange={(e) => setReviewForm({ ...reviewForm, authorName: e.target.value })}
              />
              <select
                value={reviewForm.productName}
                onChange={(e) => setReviewForm({ ...reviewForm, productName: e.target.value })}
              >
                {products.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="control-two-col" style={{ marginTop: '10px' }}>
              <select
                value={reviewForm.rating}
                onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} Stars
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={3}
              required
              style={{ marginTop: '10px' }}
              placeholder="Write your feedback..."
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
            />
            <button
              type="submit"
              disabled={submitting}
              className="btn btn-dark-caviar"
              style={{ marginTop: '12px' }}
            >
              <Send size={15} />
              <span>{submitting ? 'Submitting...' : 'Submit Review'}</span>
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
