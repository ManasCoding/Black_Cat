import React from 'react';
import { Package, Construction } from 'lucide-react';

const PlaceholderSection = ({ name }) => {
    return (
        <div style={{ 
            height: '60vh', 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center',
            textAlign: 'center',
            color: 'var(--admin-text-dim)'
        }}>
            <Construction size={64} style={{ marginBottom: '20px', opacity: 0.2 }} />
            <h2 style={{ color: '#fff', marginBottom: '10px' }}>{name}</h2>
            <p>We're currently building this section of the dashboard.<br/>Stay tuned for updates!</p>
        </div>
    );
};

export default PlaceholderSection;
