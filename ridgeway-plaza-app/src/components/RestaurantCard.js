import React from 'react';
import { Card, Button, Badge } from 'react-bootstrap';
import './RestaurantCard.css'; // Assuming your CSS file is named RestaurantCard.css

function RestaurantCard({ name, address, image, phone, website, category }) {
  const tel = phone ? phone.replace(/[^\d+]/g, "") : "";

  return (
    <Card className="restaurant-card">
      <Card.Img
        variant="top"
        src={image}
        alt={`${name} restaurant at Ridgeway Plaza`}
        loading="lazy"
        decoding="async"
      />
      {category && <Badge variant="warning" className="category-badge">{category}</Badge>}
      <Card.Body>
        <Card.Title className='name'>{name}</Card.Title>
        <Card.Text className='address'>{address}</Card.Text>
        {tel ? (
          <Card.Text>
            <a className="phone-link" href={`tel:${tel}`}>{phone}</a>
          </Card.Text>
        ) : null}
        <Button
          variant="dark"
          href={website}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-website"
          aria-label={`Go to ${name} website`}
        >
          Go to Website
        </Button>
      </Card.Body>
    </Card>
  );
}

export default RestaurantCard;
