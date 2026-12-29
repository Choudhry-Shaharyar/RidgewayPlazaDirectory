import React, { useEffect, useRef } from 'react';
import './Map.css';

const InteractiveMap = () => {
  const iframeRef = useRef(null);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          iframe.src = iframe.dataset.src;
          observer.unobserve(iframe);
        }
      },
      { rootMargin: '0px', threshold: 0.1 }
    );
    observer.observe(iframe);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="map-container">
      <h2>Ridgeway Plaza</h2>
      <iframe
        ref={iframeRef}
        className="mapIframe"
        data-src="https://maker.mappedin.com/map/6570dfeafd001d626819c691"
        style={{ border: '2px #8080801a solid' }}
        name="Mappedin Map"
        title="Interactive map of Ridgeway Plaza"
        height="450px"
        width="100%"
        allowFullScreen
        allow="clipboard-write; web-share"
      ></iframe>
    </div>
  );
};

export default InteractiveMap;
