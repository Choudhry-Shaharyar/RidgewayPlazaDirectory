import React from 'react';
import { Card, Button, Badge } from 'react-bootstrap';
import './RestaurantCard.css'; // Assuming your CSS file is named RestaurantCard.css

function RestaurantCard({ name, address, image, phone, website, category }) {
  // Card images are pre-resized WebP (scripts/optimize-images.py):
  // <name>.webp is max 800px wide, <name>-400.webp is max 400px wide.
  const smallImage = image ? image.replace(/\.webp$/i, '-400.webp') : image;
  const srcSet = image && smallImage !== image
    ? `${smallImage} 400w, ${image} 800w`
    : undefined;

  return (
    <Card className="restaurant-card">
      <Card.Img
        variant="top"
        src={image}
        srcSet={srcSet}
        sizes="(max-width: 550px) 100vw, (max-width: 900px) 50vw, 400px"
        width="400"
        height="180"
        loading="lazy"
        decoding="async"
        alt={`${name} restaurant at Ridgeway Plaza`}
      />
      {category && <Badge bg="warning" text="dark" className="category-badge">{category}</Badge>}
      <Card.Body>
        <Card.Title as="h3" className='name'>{name}</Card.Title>
        <Card.Text className='address'>{address}</Card.Text>
        {phone && (
          <Card.Text>
            <a href={`tel:${phone.replace(/[^+\d]/g, '')}`} className="phone-link">{phone}</a>
          </Card.Text>
        )}
        {website && (
          <Button variant="dark" href={website} target="_blank" rel="noopener noreferrer" className="btn-website">Go to Website</Button>
        )}
      </Card.Body>
    </Card>
  );
}

export default RestaurantCard;
