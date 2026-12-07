import React from 'react';
import { VoweCulture } from '@/lib/vowe-themes';

export function CulturalOrnament({ culture, color }: { culture: VoweCulture; color: string }) {
  if (culture === 'jawa') {
    return (
      <svg style={{ width: 62, height: 74, margin: '0 auto 12px', display: 'block', color }} viewBox="0 0 80 96" fill="none">
        <path d="M40 4 L72 60 Q56 84 40 92 Q24 84 8 60 Z" stroke="currentColor" strokeWidth="1.8" fill="currentColor" fillOpacity="0.14" />
        <path d="M40 16 L40 82 M24 44 L56 44 M30 30 L50 30 M20 60 L60 60" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="40" cy="22" r="3.5" fill="currentColor" />
      </svg>
    );
  }
  if (culture === 'bali') {
    return (
      <svg style={{ width: 78, height: 64, margin: '0 auto 12px', display: 'block', color }} viewBox="0 0 100 80" fill="none">
        {/* Candi Bentar Bali */}
        <path d="M12 74 L22 18 L34 10 L38 74 Z M88 74 L78 18 L66 10 L62 74 Z" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.15" />
        <path d="M26 30 H36 M22 46 H36 M64 30 H74 M64 46 H78" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="50" cy="42" r="5" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }
  if (culture === 'sunda') {
    return (
      <svg style={{ width: 88, height: 52, margin: '0 auto 12px', display: 'block', color }} viewBox="0 0 120 64" fill="none">
        {/* Siger Sunda + Ronce Melati */}
        <path d="M10 50 Q30 14 60 6 Q90 14 110 50 Q86 34 60 40 Q34 34 10 50 Z" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.16" />
        <circle cx="60" cy="18" r="4" fill="currentColor" />
        <circle cx="40" cy="28" r="2.5" fill="currentColor" />
        <circle cx="80" cy="28" r="2.5" fill="currentColor" />
      </svg>
    );
  }
  if (culture === 'minang') {
    return (
      <svg style={{ width: 92, height: 56, margin: '0 auto 12px', display: 'block', color }} viewBox="0 0 120 68" fill="none">
        {/* Atap Bagonjong Rumah Gadang */}
        <path d="M8 14 Q28 40 60 22 Q92 40 112 14 Q98 48 88 54 H32 Q22 48 8 14 Z" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.16" />
        <path d="M36 54 V64 H84 V54" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }
  if (culture === 'bugis') {
    return (
      <svg style={{ width: 76, height: 54, margin: '0 auto 12px', display: 'block', color }} viewBox="0 0 100 68" fill="none">
        {/* Mahkota & Layar Phinisi Bugis */}
        <path d="M18 54 L50 10 L82 54 H18 Z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.14" />
        <path d="M50 10 V60 M30 40 H70" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    );
  }
  if (culture === 'batak') {
    return (
      <svg style={{ width: 84, height: 54, margin: '0 auto 12px', display: 'block', color }} viewBox="0 0 110 68" fill="none">
        {/* Atap Rumah Bolon & Gorga Batak */}
        <path d="M10 42 Q55 12 100 42 L86 58 H24 Z" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.15" />
        <circle cx="55" cy="36" r="6" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    );
  }
  if (culture === 'islamic') {
    return (
      <div style={{ fontSize: 22, color, marginBottom: 10, fontFamily: 'serif' }}>
        بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
      </div>
    );
  }
  return null;
}
