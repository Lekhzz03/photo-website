import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Upload,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Move,
  Eye,
  ShoppingBag,
  Sparkles,
  Check,
  ImagePlus,
  LayoutGrid,
  Layers,
  X,
  ArrowRight,
} from 'lucide-react';
import {
  STUDIO_SAMPLE_PHOTOS,
  getCollectionCustomizationProfile,
} from '../data/catalogue';
import { api } from '../api/client';
import { useStore, formatPrice } from '../context/StoreContext';

const TEMPLATE_OPTIONS = [
  { id: 'single', label: 'Frame Hero', slots: 1, modelClass: '' },
  { id: 'duo', label: 'Album Duo', slots: 2, modelClass: '' },
  { id: 'grid4', label: '4-Photo Grid', slots: 4, modelClass: '' },
  { id: 'polaroid', label: 'Polaroid Trio', slots: 3, modelClass: '' },
  { id: 'strip', label: '3-Frame Strip', slots: 3, modelClass: 'model-strip' },
  { id: 'keychain', label: 'Keychain Charm', slots: 1, modelClass: 'model-keychain' },
];

const FINISH_STYLES = [
  { id: 'caviar-matte', label: 'Caviar Black Matte', frameClass: 'style-caviar' },
  { id: 'charcoal-satin', label: 'Charcoal Satin', frameClass: 'style-charcoal' },
  { id: 'beige-linen', label: 'Soft Beige Linen', frameClass: 'style-beige' },
  { id: 'ivory-linen', label: 'Cream Archival', frameClass: 'style-ivory' },
];

export function CustomizeStudio() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    products,
    collections,
    selectedCustomizerProductId,
    selectedCollectionId,
    setSelectedCollectionId,
    exploreComboCollection,
    addToCart,
    user,
    notify,
  } = useStore();

  const urlCollectionId = searchParams.get('collection') || '';
  const activeCollectionId = urlCollectionId || selectedCollectionId || '';

  useEffect(() => {
    if (urlCollectionId && urlCollectionId !== selectedCollectionId) {
      setSelectedCollectionId(urlCollectionId);
    }
  }, [urlCollectionId, selectedCollectionId, setSelectedCollectionId]);

  const activeCollection = useMemo(() => {
    if (!activeCollectionId) return null;
    return (
      collections.find(
        (c) =>
          c.id === activeCollectionId ||
          c.title.toLowerCase() === activeCollectionId.toLowerCase()
      ) || null
    );
  }, [collections, activeCollectionId]);

  const collectionProfile = useMemo(
    () => getCollectionCustomizationProfile(activeCollection || activeCollectionId),
    [activeCollection, activeCollectionId]
  );

  const customizableProducts = useMemo(
    () => products.filter((p) => p.customizable && p.active !== false),
    [products]
  );

  const recommendedProducts = useMemo(() => {
    if (!collectionProfile?.recommendedProductIds?.length) return [];
    const lookup = new Map(customizableProducts.map((p) => [p.id, p]));
    return collectionProfile.recommendedProductIds.map((id) => lookup.get(id)).filter(Boolean);
  }, [collectionProfile, customizableProducts]);

  const [productId, setProductId] = useState(selectedCustomizerProductId || 'prod-frames');
  const currentProduct =
    customizableProducts.find((p) => p.id === productId) ||
    customizableProducts[0] || {
      id: 'prod-frames',
      name: 'Photo Frames',
      image: '/images/product-frames.jpg',
      variants: [{ id: 'frame-12x8', label: '12 × 8 Frame', price: 399, photos: 1 }],
    };

  const [variantId, setVariantId] = useState(currentProduct.variants?.[0]?.id || '');
  const [photoCount, setPhotoCount] = useState(currentProduct.variants?.[0]?.photos || 1);
  const [uploadedPhotos, setUploadedPhotos] = useState(
    STUDIO_SAMPLE_PHOTOS.map((s) => s.url)
  );
  const [userUploadedUrls, setUserUploadedUrls] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);

  const [layout, setLayout] = useState('single');
  const [finishStyle, setFinishStyle] = useState('caviar-matte');
  const [recipientName, setRecipientName] = useState('');
  const [caption, setCaption] = useState('Creating Smiles. Preserving Relationships.');
  const [memoryDate, setMemoryDate] = useState('');
  const [notes, setNotes] = useState('');
  const [previewMode, setPreviewMode] = useState(false);

  // Sync product when selectedCustomizerProductId changes
  useEffect(() => {
    const matched = customizableProducts.find((p) => p.id === selectedCustomizerProductId);
    if (matched) {
      setProductId(matched.id);
      const firstVar = matched.variants?.[0];
      if (firstVar) {
        setVariantId(firstVar.id);
        setPhotoCount(firstVar.photos || 1);
      }
      if (!collectionProfile) {
        if (matched.id === 'gift-keychains') setLayout('keychain');
        else if (matched.id === 'gift-photo-strips') setLayout('strip');
        else if (matched.id === 'prod-polaroids') setLayout('polaroid');
        else setLayout('single');
      }
    }
  }, [selectedCustomizerProductId, customizableProducts, collectionProfile]);

  // Apply contextual collection profile defaults when collection changes
  useEffect(() => {
    if (!collectionProfile) return;
    if (collectionProfile.defaultLayout) {
      setLayout(collectionProfile.defaultLayout);
    }
    if (collectionProfile.defaultFinish) {
      setFinishStyle(collectionProfile.defaultFinish);
    }
    if (collectionProfile.defaultCaption) {
      setCaption(collectionProfile.defaultCaption);
    }
    if (collectionProfile.samplePhotoUrl) {
      setUploadedPhotos((prev) => {
        const filtered = prev.filter((u) => u !== collectionProfile.samplePhotoUrl);
        return [collectionProfile.samplePhotoUrl, ...filtered];
      });
      setActivePhotoIndex(0);
    }
    if (collectionProfile.defaultProductId) {
      const targetProd = customizableProducts.find(
        (p) => p.id === collectionProfile.defaultProductId
      );
      if (targetProd && !selectedCustomizerProductId) {
        setProductId(targetProd.id);
        const firstVar = targetProd.variants?.[0];
        if (firstVar) {
          setVariantId(firstVar.id);
          setPhotoCount(firstVar.photos || 1);
        }
      }
    }
  }, [collectionProfile, customizableProducts, selectedCustomizerProductId]);

  const handleSelectCollection = (col) => {
    if (!col) {
      setSelectedCollectionId('');
      setSearchParams({});
      return;
    }
    const profile = getCollectionCustomizationProfile(col);
    setSelectedCollectionId(col.id);
    setSearchParams({ collection: col.id });
    if (profile?.defaultProductId) {
      const targetProd = customizableProducts.find((p) => p.id === profile.defaultProductId);
      if (targetProd) {
        setProductId(targetProd.id);
        if (targetProd.variants?.[0]) {
          setVariantId(targetProd.variants[0].id);
          setPhotoCount(targetProd.variants[0].photos || 1);
        }
      }
    }
  };

  const activeVariant =
    (currentProduct.variants || []).find((v) => v.id === variantId) ||
    currentProduct.variants?.[0];

  const handleProductChange = (newId) => {
    setProductId(newId);
    const prod = customizableProducts.find((p) => p.id === newId);
    if (prod && prod.variants?.[0]) {
      setVariantId(prod.variants[0].id);
      setPhotoCount(prod.variants[0].photos || 1);
    }
    if (newId === 'gift-keychains') setLayout('keychain');
    else if (newId === 'gift-photo-strips') setLayout('strip');
    else if (newId === 'prod-polaroids') setLayout('polaroid');
    else if (collectionProfile?.defaultLayout) setLayout(collectionProfile.defaultLayout);
    else setLayout('single');
  };

  const handleVariantChange = (newVarId) => {
    setVariantId(newVarId);
    const v = (currentProduct.variants || []).find((item) => item.id === newVarId);
    if (v) setPhotoCount(v.photos || 1);
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const res = await api.uploadPhotos(files);
      const urls = res.files.map((f) => f.url);
      setUserUploadedUrls((prev) => [...urls, ...prev]);
      setUploadedPhotos((prev) => [...urls, ...prev]);
      setActivePhotoIndex(0);
      setZoom(1);
      setRotation(0);
      setPanX(0);
      setPanY(0);
      notify(`Uploaded ${urls.length} photo${urls.length > 1 ? 's' : ''} to studio storage`);
    } catch (err) {
      notify(err.message || 'Photo upload failed. Use JPG, PNG, or WebP under 8MB.');
    } finally {
      setUploading(false);
    }
  };

  const resetTransform = () => {
    setZoom(1);
    setRotation(0);
    setPanX(0);
    setPanY(0);
  };

  const selectedFinish =
    FINISH_STYLES.find((f) => f.id === finishStyle) || FINISH_STYLES[0];
  const selectedLayout =
    TEMPLATE_OPTIONS.find((l) => l.id === layout) || TEMPLATE_OPTIONS[0];

  const buildCustomPayload = () => ({
    collectionId: activeCollection?.id || activeCollectionId || '',
    collectionTitle: activeCollection?.title || '',
    layout: selectedLayout.label,
    finishStyle: selectedFinish.label,
    photoCount,
    recipientName,
    caption,
    memoryDate,
    notes,
    transform: { zoom, rotation, panX, panY },
    previewPhoto: uploadedPhotos[activePhotoIndex] || uploadedPhotos[0],
    uploadedImages:
      userUploadedUrls.length > 0
        ? userUploadedUrls
        : [uploadedPhotos[activePhotoIndex] || uploadedPhotos[0]],
  });

  const handleAddCustomizedToCart = async () => {
    const prefix = activeCollection ? `${activeCollection.title} · ` : '';
    await addToCart({
      id: currentProduct.id,
      itemType: 'product',
      variantId: activeVariant?.id || '',
      name: `${prefix}${currentProduct.name} (Customized)`,
      variantLabel: `${activeVariant?.label || 'Standard'} · ${selectedFinish.label}`,
      price: activeVariant?.price ?? currentProduct.basePrice ?? null,
      image: uploadedPhotos[activePhotoIndex] || currentProduct.image,
      quantity: 1,
      customization: buildCustomPayload(),
    });
  };

  const handleProceedOrder = async () => {
    const resolvedPrice = activeVariant?.price ?? currentProduct.basePrice ?? null;
    if (resolvedPrice === null) {
      await handleAddCustomizedToCart();
      return;
    }
    await handleAddCustomizedToCart();
    if (!user) {
      notify('Please sign in to proceed with your customized order.');
      navigate('/login?redirect=/checkout');
    } else {
      navigate('/checkout');
    }
  };

  const previewSlots = Array.from({ length: selectedLayout.slots }).map(
    (_, idx) => uploadedPhotos[(activePhotoIndex + idx) % uploadedPhotos.length]
  );

  return (
    <section id="customize" className="section-dark">
      <div className="container">
        <div className="section-header reveal">
          <span className="eyebrow">
            {collectionProfile?.eyebrow || 'Interactive Gift Personalization'}
          </span>
          <h1 className="section-title">
            {collectionProfile?.heading || 'Customize Your Memory'}
          </h1>
          <div className="accent-divider">
            <span />
            <Sparkles size={15} />
            <span />
          </div>
          <p className="section-subtitle">
            {collectionProfile?.description ||
              'Choose any Mindful Memories product model, upload your own photos, fit them into templates, crop, rotate, reposition, add names and dates, preview live, and order.'}
          </p>
        </div>

        {/* Collection Switcher Pills + Active Context Banner */}
        <div className="customizer-context-bar reveal">
          <div className="context-collection-pills" role="tablist" aria-label="Customize collection theme">
            <button
              type="button"
              className={`context-pill ${!activeCollectionId ? 'active' : ''}`}
              onClick={() => handleSelectCollection(null)}
            >
              <Layers size={13} />
              <span>All Products</span>
            </button>
            {collections.map((col) => (
              <button
                key={col.id}
                type="button"
                className={`context-pill ${activeCollection?.id === col.id ? 'active' : ''}`}
                onClick={() => handleSelectCollection(col)}
              >
                <span>{col.title}</span>
              </button>
            ))}
          </div>

          {activeCollection && (
            <div className="context-active-card">
              <img src={activeCollection.image} alt={activeCollection.title} />
              <div className="context-active-info">
                <span className="context-active-tag">{activeCollection.badge || 'Selected Collection'}</span>
                <strong>{activeCollection.title} Theme Active</strong>
                <p>{activeCollection.shortDesc}</p>
              </div>
              <div className="context-active-actions">
                <button
                  type="button"
                  className="btn btn-outline-beige btn-sm"
                  onClick={() =>
                    exploreComboCollection(activeCollection.targetComboFilter || 'All Combos')
                  }
                >
                  <span>Matching Combos</span>
                  <ArrowRight size={13} />
                </button>
                <button
                  type="button"
                  className="icon-clear-btn"
                  aria-label="Clear collection theme"
                  onClick={() => handleSelectCollection(null)}
                >
                  <X size={15} />
                </button>
              </div>
            </div>
          )}

          {recommendedProducts.length > 0 && (
            <div className="context-recommended-strip">
              <span className="recommended-label">Recommended for this collection:</span>
              <div className="recommended-chips">
                {recommendedProducts.map((rp) => (
                  <button
                    key={rp.id}
                    type="button"
                    className={`recommended-prod-chip ${currentProduct.id === rp.id ? 'active' : ''}`}
                    onClick={() => handleProductChange(rp.id)}
                  >
                    <span>{rp.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="customizer-shell reveal">
          <div className="customizer-controls">
            <div className="control-group">
              <label htmlFor="custom-product-select">1. Select Product Model &amp; Size</label>
              <div className="control-two-col">
                <select
                  id="custom-product-select"
                  value={currentProduct.id}
                  onChange={(e) => handleProductChange(e.target.value)}
                >
                  {customizableProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Select product variant"
                  value={activeVariant?.id || ''}
                  onChange={(e) => handleVariantChange(e.target.value)}
                >
                  {(currentProduct.variants || []).map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label} — {v.price !== null ? formatPrice(v.price) : 'Quote'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="control-group">
              <label>2. Upload Photos &amp; Fit Into Template</label>
              <div className="upload-row">
                <label className="upload-drop-btn">
                  <Upload size={16} />
                  <span>{uploading ? 'Uploading...' : 'Upload Your Photos'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={uploading}
                    onChange={handleFileUpload}
                    hidden
                  />
                </label>

                <div className="photo-count-box">
                  <span>Count:</span>
                  <select
                    aria-label="Number of photos"
                    value={photoCount}
                    onChange={(e) => setPhotoCount(Number(e.target.value))}
                  >
                    {[1, 3, 4, 5, 6, 10, 15, 20, 80, 100, 150, 200].map((cnt) => (
                      <option key={cnt} value={cnt}>
                        {cnt} {cnt === 1 ? 'Photo' : 'Photos'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="thumb-strip">
                {uploadedPhotos.slice(0, 8).map((url, idx) => (
                  <button
                    key={`${url}-${idx}`}
                    type="button"
                    className={`thumb-btn ${activePhotoIndex === idx ? 'active' : ''}`}
                    onClick={() => {
                      setActivePhotoIndex(idx);
                      resetTransform();
                    }}
                    title={`Select photo ${idx + 1}`}
                  >
                    <img src={url} alt={`Uploaded slot ${idx + 1}`} />
                  </button>
                ))}
                <label className="thumb-add-btn" title="Add more photos">
                  <ImagePlus size={18} />
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    onChange={handleFileUpload}
                    hidden
                  />
                </label>
              </div>
            </div>

            <div className="control-group">
              <label>3. Crop, Rotate &amp; Reposition</label>
              <div className="transform-toolbar">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.8, +(z - 0.1).toFixed(2)))}
                >
                  <ZoomOut size={15} />
                  <span>Out</span>
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.1).toFixed(2)))}
                >
                  <ZoomIn size={15} />
                  <span>Zoom ({Math.round(zoom * 100)}%)</span>
                </button>
                <button type="button" onClick={() => setRotation((r) => r - 90)}>
                  <RotateCcw size={15} />
                  <span>-90°</span>
                </button>
                <button type="button" onClick={() => setRotation((r) => r + 90)}>
                  <RotateCw size={15} />
                  <span>+90°</span>
                </button>
              </div>

              <div className="pan-sliders">
                <div className="slider-field">
                  <span>
                    <Move size={13} /> Horizontal ({panX}px)
                  </span>
                  <input
                    type="range"
                    min="-45"
                    max="45"
                    value={panX}
                    onChange={(e) => setPanX(Number(e.target.value))}
                  />
                </div>
                <div className="slider-field">
                  <span>
                    <Move size={13} /> Vertical ({panY}px)
                  </span>
                  <input
                    type="range"
                    min="-45"
                    max="45"
                    value={panY}
                    onChange={(e) => setPanY(Number(e.target.value))}
                  />
                </div>
              </div>
            </div>

            <div className="control-group">
              <label>4. Select Template &amp; Material Finish</label>
              <div className="chip-grid">
                {TEMPLATE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`studio-chip ${layout === opt.id ? 'active' : ''}`}
                    onClick={() => setLayout(opt.id)}
                  >
                    <LayoutGrid size={13} />
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>

              <div className="chip-grid style-chips">
                {FINISH_STYLES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    className={`studio-chip ${finishStyle === st.id ? 'active' : ''}`}
                    onClick={() => setFinishStyle(st.id)}
                  >
                    {finishStyle === st.id && <Check size={13} />}
                    <span>{st.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="control-group">
              <label>5. Add Names, Dates &amp; Custom Text</label>
              <div className="control-two-col">
                <input
                  type="text"
                  placeholder={collectionProfile?.titlePlaceholder || 'Recipient / Title Name'}
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                />
                <input
                  type="text"
                  placeholder={collectionProfile?.datePlaceholder || 'Date / Occasion'}
                  value={memoryDate}
                  onChange={(e) => setMemoryDate(e.target.value)}
                />
              </div>
              <input
                type="text"
                className="mt-8"
                placeholder="Printed Caption / Subtitle"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
              />
              <textarea
                rows={2}
                className="mt-8"
                placeholder="Customization notes (e.g. cover embossing, gift wrap note, keychain text)..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="customizer-preview-pane">
            <div className="preview-top-bar">
              <div>
                <span className="preview-badge">
                  {activeCollection ? `${activeCollection.title} Preview` : 'Live Product Preview'}
                </span>
                <h4>{currentProduct.name}</h4>
                <small>
                  {activeVariant?.label} · {photoCount} Photos · {selectedFinish.label}
                </small>
              </div>

              <button
                type="button"
                className={`btn btn-sm ${previewMode ? 'btn-cream' : 'btn-outline-beige'}`}
                onClick={() => setPreviewMode((v) => !v)}
              >
                <Eye size={14} />
                <span>{previewMode ? 'Exit Preview' : 'Preview Product'}</span>
              </button>
            </div>

            <div className={`studio-canvas-stage ${previewMode ? 'studio-full-mode' : ''}`}>
              <div
                className={`mockup-frame ${selectedFinish.frameClass} ${selectedLayout.modelClass}`}
              >
                <div className="mockup-mat">
                  <div className={`mockup-photo-grid layout-${layout}`}>
                    {previewSlots.map((imgUrl, idx) => {
                      const isPrimary = idx === 0;
                      const style = isPrimary
                        ? {
                            transform: `translate(${panX}px, ${panY}px) scale(${zoom}) rotate(${rotation}deg)`,
                          }
                        : undefined;
                      return (
                        <div key={idx} className="mockup-slot">
                          <img src={imgUrl} alt={`Template slot ${idx + 1}`} style={style} />
                        </div>
                      );
                    })}
                  </div>

                  <div className="mockup-engraving">
                    <strong>
                      {recipientName ||
                        (activeCollection
                          ? `${activeCollection.title} Keepsake`
                          : 'Your Custom Title')}
                    </strong>
                    <span>
                      {caption || 'Creating Smiles. Preserving Relationships.'}
                      {memoryDate ? ` · ${memoryDate}` : ''}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="preview-summary-bar">
              <div className="preview-price-block">
                <span>Configured Total</span>
                <strong>
                  {(activeVariant?.price ?? currentProduct.basePrice) !== null
                    ? formatPrice(activeVariant?.price ?? currentProduct.basePrice)
                    : 'Price on Request'}
                </strong>
              </div>

              <div className="preview-cta-group">
                <button
                  type="button"
                  className="btn btn-outline-beige"
                  onClick={handleAddCustomizedToCart}
                >
                  <ShoppingBag size={16} />
                  <span>Add to Cart</span>
                </button>
                <button type="button" className="btn btn-cream" onClick={handleProceedOrder}>
                  <span>Proceed to Order</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
