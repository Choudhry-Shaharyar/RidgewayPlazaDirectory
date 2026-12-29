import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { Button } from 'react-bootstrap';
import './Landing.css';
import logo from './logo-rp.png';
import { NEWSLETTER_URL } from '../constants';

function NavigationBar() {
  return (
    <nav className="navbar navbar-expand-lg" id="navbar">
      <div className="container">
        <div className='logo-container'>
          <img src={logo} alt="Ridgeway Plaza Directory Logo" className="logo" width={55} height={55} />
          <span className="logo-text">Ridgeway Plaza Directory</span>
        </div>

        <div className="navbar-nav ms-auto">
          <Button
            href={NEWSLETTER_URL}
            variant="warning"
            target='_blank'
            rel="noopener noreferrer"
            id="addRestaurantBTN"
          >
            Join Newsletter
          </Button>
        </div>
      </div>
    </nav>
  );
}

export default NavigationBar;
