import React, { useState } from 'react';
import { PlusCircle, Image as ImageIcon, CheckCircle2, AlertCircle, Trash2 } from 'lucide-react';

const API = 'http://localhost:7000/api/products';
const CATEGORIES = ['Apparel', 'Bottoms', 'Accessories', 'Limited Releases'];

const AdminUpload = () => {
    const [submitLoading, setSubmitLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [form, setForm] = useState({
        name: '',
        description: '',
        price: '',
        category: 'Apparel',
        collectionName: ''
    });
    const [imageFiles, setImageFiles] = useState(Array(6).fill(null));
    const [previewUrls, setPreviewUrls] = useState(Array(6).fill(''));
    const [activeIndex, setActiveIndex] = useState(0);
    const VIEW_LABELS = ['Main View', 'Back Side', 'Left Profile', 'Right Profile', 'Detail View', 'Zoom View'];

    const getTransformStyle = (index) => {
        switch(index) {
            case 1: return { transform: 'scaleX(-1)', filter: 'brightness(0.9)' }; // Back Side (Flipped)
            case 2: return { transform: 'scale(1.2)', objectPosition: 'left center' }; // Left Profile
            case 3: return { transform: 'scale(1.2)', objectPosition: 'right center' }; // Right Profile
            case 4: return { transform: 'scale(1.8)', objectPosition: 'center' }; // Detail View
            case 5: return { transform: 'scale(2.5)', objectPosition: 'top' }; // Zoom View
            default: return { transform: 'scale(1)' };
        }
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleFileChange = (e, index) => {
        const file = e.target.files[0];
        if (file) {
            const newFiles = [...imageFiles];
            const newPreviews = [...previewUrls];
            
            newFiles[index] = file;
            newPreviews[index] = URL.createObjectURL(file);
            
            // Auto-populate other slots if it's the first one and others are empty
            if (index === 0 && newFiles.every((f, i) => i === 0 || f === null)) {
                for (let i = 1; i < 6; i++) {
                    newFiles[i] = file;
                    newPreviews[i] = newPreviews[0];
                }
            }
            
            setImageFiles(newFiles);
            setPreviewUrls(newPreviews);
            setActiveIndex(index);
        }
    };

    const clearSlot = (e, index) => {
        e.stopPropagation();
        const newFiles = [...imageFiles];
        const newPreviews = [...previewUrls];
        newFiles[index] = null;
        newPreviews[index] = '';
        setImageFiles(newFiles);
        setPreviewUrls(newPreviews);
        if (activeIndex === index) {
            const nextIndex = newPreviews.findIndex(p => p !== '');
            setActiveIndex(nextIndex !== -1 ? nextIndex : 0);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitLoading(true);
        setMessage({ type: '', text: '' });

        const validFiles = imageFiles.filter(f => f !== null);
        if (validFiles.length === 0) {
            setMessage({ type: 'error', text: 'Please select at least one product image' });
            setSubmitLoading(false);
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const formData = new FormData();
            formData.append('name', form.name);
            formData.append('description', form.description);
            formData.append('price', form.price);
            formData.append('category', form.category);
            formData.append('collectionName', form.collectionName);
            
            validFiles.forEach(file => {
                formData.append('images', file);
            });

            const res = await fetch(API, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`
                },
                body: formData
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Failed to create product');

            setMessage({ type: 'success', text: `Successfully added "${data.product.name}"` });
            setForm({ name: '', description: '', price: '', category: 'Apparel', collectionName: '' });
            setImageFiles(Array(6).fill(null));
            setPreviewUrls(Array(6).fill(''));
            setActiveIndex(0);
        } catch (err) {
            setMessage({ type: 'error', text: err.message });
        } finally {
            setSubmitLoading(false);
        }
    };

    return (
        <div className="admin-add-product">
            <div className="admin-main-grid" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '25px' }}>
                
                {/* FORM COLUMN */}
                <div className="glass-card">
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <PlusCircle size={20} color="var(--admin-accent)" /> Product Details
                    </h3>

                    {message.text && (
                        <div style={{ 
                            padding: '12px 18px', 
                            borderRadius: '10px', 
                            marginBottom: '20px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            fontSize: '0.9rem',
                            background: message.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                            color: message.type === 'success' ? '#10b981' : '#ef4444',
                            border: `1px solid ${message.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`
                        }}>
                            {message.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
                            {message.text}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        <div className="form-group">
                            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--admin-text-dim)', marginBottom: '8px', fontWeight: 600 }}>Product Name</label>
                            <input 
                                type="text" name="name" value={form.name} onChange={handleChange} required
                                placeholder="Enter product name..."
                                style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--admin-border-light)', borderRadius: '10px', padding: '12px', color: '#fff', outline: 'none' }}
                            />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <div className="form-group">
                                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--admin-text-dim)', marginBottom: '8px', fontWeight: 600 }}>Category</label>
                                <select 
                                    name="category" value={form.category} onChange={handleChange}
                                    style={{ width: '100%', background: '#0a0a0f', border: '1px solid var(--admin-border-light)', borderRadius: '10px', padding: '12px', color: '#fff', outline: 'none' }}
                                >
                                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--admin-text-dim)', marginBottom: '8px', fontWeight: 600 }}>Price (₹)</label>
                                <input 
                                    type="number" name="price" value={form.price} onChange={handleChange} required min="0"
                                    placeholder="0.00"
                                    style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--admin-border-light)', borderRadius: '10px', padding: '12px', color: '#fff', outline: 'none' }}
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--admin-text-dim)', marginBottom: '8px', fontWeight: 600 }}>Description</label>
                            <textarea 
                                name="description" value={form.description} onChange={handleChange} required rows={4}
                                placeholder="Tell us about the product..."
                                style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--admin-border-light)', borderRadius: '10px', padding: '12px', color: '#fff', outline: 'none', resize: 'none' }}
                            />
                        </div>

                        <div className="form-group">
                            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--admin-text-dim)', marginBottom: '8px', fontWeight: 600 }}>Collection (Optional)</label>
                            <input 
                                type="text" name="collectionName" value={form.collectionName} onChange={handleChange}
                                placeholder="e.g. Winter Essentials"
                                style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--admin-border-light)', borderRadius: '10px', padding: '12px', color: '#fff', outline: 'none' }}
                            />
                        </div>

                        <div className="form-group">
                            <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--admin-text-dim)', marginBottom: '8px', fontWeight: 600 }}>Bulk Upload (Optional)</label>
                            <input 
                                type="file" 
                                multiple
                                accept="image/*"
                                onChange={(e) => {
                                    const files = Array.from(e.target.files).slice(0, 6);
                                    const newFiles = [...imageFiles];
                                    const newPreviews = [...previewUrls];
                                    files.forEach((file, i) => {
                                        newFiles[i] = file;
                                        newPreviews[i] = URL.createObjectURL(file);
                                    });
                                    setImageFiles(newFiles);
                                    setPreviewUrls(newPreviews);
                                }}
                                style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--admin-border-light)', borderRadius: '10px', padding: '12px', color: '#fff' }}
                            />
                        </div>

                        <button 
                            type="submit" disabled={submitLoading}
                            style={{ 
                                background: 'var(--admin-accent)', color: '#fff', border: 'none', padding: '14px', borderRadius: '10px', 
                                fontWeight: 700, cursor: 'pointer', marginTop: '10px', opacity: submitLoading ? 0.6 : 1,
                                boxShadow: '0 4px 15px var(--admin-accent-glow)'
                            }}
                        >
                            {submitLoading ? 'Saving...' : 'Publish Product'}
                        </button>
                    </form>
                </div>

                {/* PREVIEW COLUMN */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                    <div className="glass-card">
                        <h3>Product Gallery</h3>
                        {/* Main Preview */}
                        <div style={{ 
                            width: '100%', height: '350px', borderRadius: '12px', border: '2px dashed var(--admin-border-light)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', background: '#0a0a0f',
                            marginBottom: '15px'
                        }}>
                            {previewUrls[activeIndex] ? (
                                <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
                                    <img 
                                        src={previewUrls[activeIndex]} 
                                        alt="Preview" 
                                        style={{ 
                                            width: '100%', height: '100%', objectFit: 'cover',
                                            ...getTransformStyle(activeIndex)
                                        }} 
                                    />
                                    <div style={{ 
                                        position: 'absolute', bottom: '15px', left: '15px', background: 'var(--admin-accent)', 
                                        color: '#fff', padding: '5px 12px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 700,
                                        boxShadow: '0 4px 10px rgba(0,0,0,0.3)'
                                    }}>
                                        {VIEW_LABELS[activeIndex]}
                                    </div>
                                </div>
                            ) : (
                                <div style={{ textAlign: 'center', color: 'var(--admin-text-dim)' }}>
                                    <ImageIcon size={48} style={{ marginBottom: '10px', opacity: 0.5 }} />
                                    <p style={{ fontSize: '0.85rem' }}>Select images to preview</p>
                                </div>
                            )}
                        </div>

                        {/* Thumbnail Row */}
                        <div style={{ 
                            display: 'flex', 
                            gap: '8px', 
                            overflowX: 'auto', 
                            paddingBottom: '10px',
                            scrollbarWidth: 'thin',
                            scrollbarColor: 'var(--admin-accent) transparent'
                        }}>
                            {previewUrls.map((url, i) => (
                                <div 
                                    key={i}
                                    onClick={() => setActiveIndex(i)}
                                    style={{ 
                                        minWidth: '60px',
                                        height: '60px',
                                        borderRadius: '8px', 
                                        border: `2px solid ${activeIndex === i ? 'var(--admin-accent)' : 'var(--admin-border-light)'}`,
                                        overflow: 'hidden',
                                        background: '#0a0a0f',
                                        cursor: 'pointer',
                                        position: 'relative',
                                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                                        flexShrink: 0
                                    }}
                                >
                                    {url ? (
                                        <>
                                            <div style={{ width: '100%', height: '100%', overflow: 'hidden' }}>
                                                <img 
                                                    src={url} 
                                                    alt="" 
                                                    style={{ 
                                                        width: '100%', height: '100%', objectFit: 'cover', 
                                                        opacity: activeIndex === i ? 1 : 0.6,
                                                        ...getTransformStyle(i)
                                                    }} 
                                                />
                                            </div>
                                            <div style={{ position: 'absolute', bottom: 0, left: 0, width: '100%', background: 'rgba(0,0,0,0.5)', color: '#fff', fontSize: '8px', textAlign: 'center', padding: '2px 0' }}>
                                                {VIEW_LABELS[i].split(' ')[0]}
                                            </div>
                                            <button 
                                                type="button"
                                                onClick={(e) => clearSlot(e, i)}
                                                style={{ 
                                                    position: 'absolute', top: '5px', right: '5px', background: 'rgba(0,0,0,0.6)', 
                                                    border: 'none', color: '#fff', borderRadius: '50%', width: '20px', height: '20px', 
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                                                    fontSize: '12px', zIndex: 2
                                                }}
                                            >
                                                ×
                                            </button>
                                        </>
                                    ) : (
                                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.3 }}>
                                            <PlusCircle size={20} />
                                        </div>
                                    )}
                                    <input 
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => handleFileChange(e, i)}
                                        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="glass-card" style={{ background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.1), transparent)' }}>
                        <h3>Quick Stats</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ fontSize: '0.85rem', color: 'var(--admin-text-dim)' }}>Status</span>
                                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#10b981' }}>Active</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ fontSize: '0.85rem', color: 'var(--admin-text-dim)' }}>Visibility</span>
                                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Public</span>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default AdminUpload;
