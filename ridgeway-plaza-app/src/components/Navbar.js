import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { Button } from 'react-bootstrap';
import './Landing.css';
import logo from './logo-rp.png';

function NavigationBar() {
  return (
    <nav className="navbar navbar-expand-lg" id="navbar">
      <div className="container">
        <div className='logo-container'>
          <img src={logo} alt="Ridgeway Plaza Directory Logo" className="logo" width={200} height={200} />
          <span className="logo-text">Ridgeway Plaza Directory</span>
        </div>

        <div className="navbar-nav ml-auto">
          <Button
            href="https://ridgewayplazaeats.substack.com/subscribe?next=https%3A%2F%2Fsubstack.com%2F%40ridgewayplazaeats&utm_source=profile-page&utm_medium=web&utm_campaign=substack_profile&just_signed_up=true"
            variant="warning"
            target='_blank'
            rel="noreferrer"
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
