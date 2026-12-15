import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { Button } from 'react-bootstrap';
import './Landing.css';

function Landing() {
  return (
    <div
      className="landing-page"
      style={{
        backgroundImage: `linear-gradient(135deg, rgba(252, 182, 0, 0.7) 0%, rgba(245, 158, 11, 0.55) 30%, rgba(139, 92, 42, 0.5) 70%, rgba(70, 45, 20, 0.65) 100%), url(${process.env.PUBLIC_URL}/background_image.webp)`,
      }}
    >
      <div className="overlay">
        <div className='space'></div>

        <div className="hero-section text-center">
          <div className="hero-content">
            <h1>Ridgeway Plaza</h1>
            <p className="hero-subtitle">
              Discover Erin Mills Centre's Premier Food Destination
            </p>
            <Button
              href="#restaurants"
              variant="warning"
              id="explore-button"
              size="lg"
            >
              Explore Restaurants
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Landing;
