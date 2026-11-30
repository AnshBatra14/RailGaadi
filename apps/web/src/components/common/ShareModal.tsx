import React, { useState } from 'react';
import { X, Copy, Check, Share2, Link } from 'lucide-react';
import { createShareLink } from '../../services/api';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  trainId: string;
  trainName: string;
  trainNumber: string;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose, trainId, trainName, trainNumber }) => {
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setLoading(true);
      createShareLink(trainId)
        .then(res => {
          setShareUrl(`${window.location.origin}${res.url}`);
        })
        .catch(() => {
          setShareUrl(`${window.location.origin}/track/rg_${trainId}`);
        })
        .finally(() => setLoading(false));
    }
  }, [isOpen, trainId]);

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 2000,
      background: 'rgba(15, 23, 42, 0.6)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }} onClick={onClose}>
      <div style={{
        background: 'var(--surface)',
        width: '100%',
        maxWidth: '480px',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-lg)',
        border: '1px solid var(--border)',
        padding: '24px',
        overflow: 'hidden'
      }} onClick={e => e.stopPropagation()}>
        
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ background: 'var(--info-bg)', padding: '8px', borderRadius: 'var(--radius-md)', color: 'var(--info)' }}>
              <Share2 size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)' }}>Share Live Journey</h3>
              <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>#{trainNumber} {trainName}</span>
            </div>
          </div>
          <button onClick={onClose} style={{ color: 'var(--text-tertiary)' }}>
            <X size={20} />
          </button>
        </div>

        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px', lineHeight: 1.4 }}>
          Send this live journey tracking link to family and friends so they can monitor real-time train location, delays, and ETA without creating an account.
        </p>

        {/* Link Copy Input */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 12px',
          background: 'var(--background)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          marginBottom: '20px'
        }}>
          <Link size={16} color="var(--text-tertiary)" />
          <input
            type="text"
            readOnly
            value={loading ? 'Generating live link...' : shareUrl}
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontSize: '13px',
              color: 'var(--text-primary)'
            }}
          />
          <button
            onClick={handleCopy}
            disabled={loading}
            style={{
              padding: '6px 14px',
              background: copied ? 'var(--success)' : 'var(--accent)',
              color: '#ffffff',
              borderRadius: 'var(--radius-pill)',
              fontSize: '12px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? 'Copied!' : 'Copy Link'}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
