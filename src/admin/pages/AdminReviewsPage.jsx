import React, { useEffect, useState } from 'react';
import { Check, X, EyeOff, Star, Trash2 } from 'lucide-react';
import { useAdmin } from '../AdminContext';
import { useStore } from '../../context/StoreContext';

export function AdminReviewsPage() {
  const { get, put, del, adminNotify } = useAdmin();
  const { refreshStorefront } = useStore();
  const [reviews, setReviews] = useState([]);

  const loadReviews = async () => {
    const res = await get('/reviews');
    setReviews(res.reviews || []);
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const updateReview = async (id, patch, msg) => {
    await put(`/reviews/${id}`, patch);
    adminNotify(msg);
    await Promise.all([loadReviews(), refreshStorefront()]);
  };

  const deleteReview = async (id) => {
    if (!window.confirm('Delete this review?')) return;
    await del(`/reviews/${id}`);
    adminNotify('Review deleted');
    await Promise.all([loadReviews(), refreshStorefront()]);
  };

  return (
    <div className="admin-page container">
      <div className="admin-page-header">
        <div>
          <span className="eyebrow-dark">Moderation Queue</span>
          <h1>Reviews &amp; Testimonials</h1>
        </div>
      </div>

      <div className="admin-card table-scroll">
        {reviews.length === 0 ? (
          <p className="admin-empty-note">
            No customer reviews submitted yet. Approved reviews automatically appear on the public
            About &amp; Product pages.
          </p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Product</th>
                <th>Rating</th>
                <th>Comment</th>
                <th>Status</th>
                <th>Featured</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.authorName}</strong></td>
                  <td>{r.productName}</td>
                  <td>{r.rating} / 5</td>
                  <td style={{ maxWidth: '300px' }}>{r.comment}</td>
                  <td><span className="admin-badge">{r.status}</span></td>
                  <td>
                    <button
                      type="button"
                      className={`admin-toggle-btn ${r.isFeatured ? 'on' : 'off'}`}
                      onClick={() =>
                        updateReview(r.id, { isFeatured: !r.isFeatured }, 'Featured flag updated')
                      }
                    >
                      <Star size={12} /> {r.isFeatured ? 'Featured' : 'Normal'}
                    </button>
                  </td>
                  <td>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="btn-icon-dark"
                        title="Approve"
                        onClick={() => updateReview(r.id, { status: 'approved' }, 'Review approved')}
                      >
                        <Check size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon-dark"
                        title="Reject"
                        onClick={() => updateReview(r.id, { status: 'rejected' }, 'Review rejected')}
                      >
                        <X size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon-dark"
                        title="Hide"
                        onClick={() => updateReview(r.id, { status: 'hidden' }, 'Review hidden')}
                      >
                        <EyeOff size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon-dark"
                        title="Delete"
                        onClick={() => deleteReview(r.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
