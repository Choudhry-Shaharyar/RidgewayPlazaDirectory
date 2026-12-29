import React from 'react';
import './Footer.css'; // Import the CSS file for styling
import { NEWSLETTER_URL } from '../constants';

const Footer = () => {
  return (
    <footer className="footer" id="footer">
      <div className="container">
        <div className="footer-content">
          <div className="call-to-action">
            <p>Subscribe to our newsletter for the latest updates, deals, and restaurant news.</p>
            <a
              href={NEWSLETTER_URL}
              className="cta-button"
              target="_blank"
              rel="noopener noreferrer"
            >
              Subscribe Now
            </a>
          </div>
          <div className="footer-bottom">
            <a href="mailto:ridgewayplazadirectory@gmail.com" className="email">
              ridgewayplazadirectory@gmail.com
            </a>
            <span className="footer-divider">·</span>
            <a href="/privacy-policy.html" className="privacy-link">Privacy Policy</a>
          </div>
          <a
            className="footer-mobile-line"
            href={NEWSLETTER_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Subscribe to our newsletter for the latest updates
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
