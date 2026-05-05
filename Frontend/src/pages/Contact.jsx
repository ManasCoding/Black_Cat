import React from 'react';
import './CommonPages.css';

const Contact = () => {
    return (
        <div className="contact-page">
            <div className="page-header">
                <h1>Contact Us</h1>
                <p>Have a question about an order or just want to say hi? Our team is here to help you 24/7.</p>
            </div>

            <div className="section-container">
                <div className="contact-container">
                    <form className="contact-form" onSubmit={(e) => e.preventDefault()}>
                        <div className="form-field">
                            <label>First Name</label>
                            <input type="text" placeholder="John" />
                        </div>
                        <div className="form-field">
                            <label>Last Name</label>
                            <input type="text" placeholder="Doe" />
                        </div>
                        <div className="form-field full">
                            <label>Email Address</label>
                            <input type="email" placeholder="john@example.com" />
                        </div>
                        <div className="form-field full">
                            <label>Subject</label>
                            <input type="text" placeholder="How can we help?" />
                        </div>
                        <div className="form-field full">
                            <label>Message</label>
                            <textarea rows="6" placeholder="Tell us more about your inquiry..."></textarea>
                        </div>
                        <button type="submit" className="submit-contact">Send Message</button>
                    </form>
                </div>

                <div style={{ marginTop: '6rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '3rem', textAlign: 'center' }}>
                    <div>
                        <h3 style={{ marginBottom: '1rem', color: 'var(--accent-violet)' }}>Visit Us</h3>
                        <p style={{ color: 'var(--text-light)' }}>123 Fashion Ave,<br />New Delhi, India</p>
                    </div>
                    <div>
                        <h3 style={{ marginBottom: '1rem', color: 'var(--accent-violet)' }}>Call Us</h3>
                        <p style={{ color: 'var(--text-light)' }}>+91 98765 43210<br />Mon-Fri, 9am - 6pm</p>
                    </div>
                    <div>
                        <h3 style={{ marginBottom: '1rem', color: 'var(--accent-violet)' }}>Email Us</h3>
                        <p style={{ color: 'var(--text-light)' }}>support@blackcat.com<br />media@blackcat.com</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Contact;
