import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { reportsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './HomePage.css';

const StatCard = ({ value, label, icon }) => (
  <div className="home-stat-card">
    <div className="home-stat-icon">{icon}</div>
    <div className="home-stat-value">{value}</div>
    <div className="home-stat-label">{label}</div>
  </div>
);

const FeatureCard = ({ icon, title, desc }) => (
  <div className="home-feature-card">
    <div className="home-feature-icon">{icon}</div>
    <h3>{title}</h3>
    <p>{desc}</p>
  </div>
);

export default function HomePage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total_reports: 0, resolved: 0, cities_covered: 0, active_citizens: 0 });

  useEffect(() => {
    reportsAPI.getPublicStats().then(r => setStats(r.data)).catch(() => {});
  }, []);

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="home-hero">
        <div className="home-hero-bg" />
        <div className="container home-hero-content">
          <div className="home-hero-badge">Clean Our Area</div>
          <h1 className="home-hero-title">
            Report. Track. <span className="home-hero-accent">Resolve.</span>
          </h1>
          <p className="home-hero-desc">
            Join thousands of citizens making India cleaner, one report at a time.
            Powered by AI to auto-classify issues and get them resolved faster.
          </p>
          <div className="home-hero-actions">
            {user ? (
              <>
                <Link to="/submit" className="btn btn-primary btn-lg">Report an Issue</Link>
                <Link to="/reports" className="btn btn-outline btn-lg">View All Reports</Link>
              </>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary btn-lg">Get Started Free</Link>
                <Link to="/login" className="btn btn-outline btn-lg">Sign In</Link>
              </>
            )}
          </div>
        </div>
        <div className="home-hero-wave">
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none">
            <path d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" fill="#f9fafb" />
          </svg>
        </div>
      </section>

      {/* Stats */}
      <section className="home-stats">
        <div className="container">
          <div className="home-stats-grid">
            <StatCard value={stats.total_reports.toLocaleString()} label="Issues Reported" icon="📋" />
            <StatCard value={stats.resolved.toLocaleString()} label="Issues Resolved" icon="✅" />
            <StatCard value={stats.cities_covered.toLocaleString()} label="Cities Covered" icon="🏙️" />
            <StatCard value={stats.active_citizens.toLocaleString()} label="Active Citizens" icon="👥" />
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="home-features">
        <div className="container">
          <div className="home-section-header">
            <h2>How It Works</h2>
            <p>Simple steps to make your community cleaner</p>
          </div>
          <div className="home-features-grid">
            <FeatureCard
              icon="📸"
              title="Capture & Report"
              desc="Take a photo, add location, describe the issue. Our AI instantly classifies and prioritizes your report."
            />
            <FeatureCard
              icon="🤖"
              title="AI Classification"
              desc="Anthropic Claude AI analyzes your report, assigns the right category, priority, and routes it to authorities."
            />
            <FeatureCard
              icon="📍"
              title="GPS Tracking"
              desc="Pin exact locations on an interactive map so authorities can find and fix issues efficiently."
            />
            <FeatureCard
              icon="📊"
              title="Real-time Updates"
              desc="Track the status of your report from pending to resolved with live notifications."
            />
            <FeatureCard
              icon="🏆"
              title="Earn Eco Points"
              desc="Gain points for every report submitted and resolved. Climb the leaderboard as a citizen champion."
            />
            <FeatureCard
              icon="🛡️"
              title="Admin Dashboard"
              desc="Authorities get powerful tools to manage, assign, and resolve complaints with analytics."
            />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="home-categories">
        <div className="container">
          <div className="home-section-header">
            <h2>Issue Categories</h2>
            <p>We handle all types of civic problems</p>
          </div>
          <div className="home-categories-grid">
            {[
              { emoji: '🗑️', label: 'Garbage' },
              { emoji: '🕳️', label: 'Potholes' },
              { emoji: '🚿', label: 'Drainage' },
              { emoji: '💡', label: 'Street Lights' },
              { emoji: '💧', label: 'Water Leakage' },
              { emoji: '🚽', label: 'Sanitation' },
              { emoji: '🏚️', label: 'Sewage' },
              { emoji: '⚠️', label: 'Encroachment' },
            ].map(cat => (
              <div key={cat.label} className="home-category-chip">
                <span>{cat.emoji}</span> {cat.label}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section className="home-cta">
          <div className="container home-cta-inner">
            <h2>Ready to make a difference?</h2>
            <p>Join the Swachhata movement and help build a cleaner India.</p>
            <div className="home-hero-actions">
              <Link to="/register" className="btn btn-primary btn-lg">Join Now — It's Free</Link>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="home-footer">
        <div className="container">
          <div className="home-footer-inner">
            <div className="home-footer-brand">
              <span className="home-footer-logo">🌿 Swachhata</span>
              <p>Empowering citizens to build a cleaner, greener India.</p>
            </div>
            <div className="home-footer-links">
              <span>Built with ❤️ for Swachh Bharat Mission</span>
              <span>Powered by Anthropic Claude AI</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
