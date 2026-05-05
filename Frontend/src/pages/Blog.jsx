import React from 'react';
import './CommonPages.css';

const Blog = () => {
    const posts = [
        {
            id: 1,
            title: 'The Evolution of Modern Streetwear',
            excerpt: 'How urban culture transformed the global fashion industry over the last decade...',
            category: 'Fashion',
            date: 'Oct 12, 2024',
            image: 'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 2,
            title: 'Sustainable Fabrics: Why It Matters',
            excerpt: 'Exploring the impact of organic cotton and recycled materials on our planet...',
            category: 'Sustainability',
            date: 'Sep 28, 2024',
            image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 3,
            title: '5 Tips for Crafting the Perfect Outfit',
            excerpt: 'Our lead designers share their secrets to matching colors and textures effortlessly...',
            category: 'Guide',
            date: 'Sep 15, 2024',
            image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80'
        },
        {
            id: 4,
            title: 'Behind the Scenes: Black Cat Winter Collection',
            excerpt: 'A first look at the sketches and samples from our upcoming seasonal drop...',
            category: 'Inside Look',
            date: 'Aug 30, 2024',
            image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80'
        }
    ];

    return (
        <div className="blog-page">
            <div className="page-header">
                <h1>Black Cat Journal</h1>
                <p>Stories about style, sustainability, and the culture that inspires everything we create.</p>
            </div>

            <div className="section-container">
                <div className="blog-grid">
                    {posts.map(post => (
                        <div key={post.id} className="blog-post">
                            <div className="blog-img">
                                <img src={post.image} alt={post.title} />
                            </div>
                            <div className="blog-content">
                                <span className="blog-meta">{post.category} — {post.date}</span>
                                <h2>{post.title}</h2>
                                <p>{post.excerpt}</p>
                                <a href="#" style={{ color: 'var(--accent-violet)', fontWeight: '700', fontSize: '0.9rem', textDecoration: 'underline' }}>Read Full Article</a>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Blog;
