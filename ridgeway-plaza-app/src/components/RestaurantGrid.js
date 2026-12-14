import React, { useState, useEffect, useRef } from 'react';
import RestaurantCard from './RestaurantCard';
import './RestaurantCard.css';

const LIST_SCROLL_MS = 560;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
}

function shouldUseSlowListScroll() {
  return window.matchMedia('(max-width: 900px), (pointer: coarse)').matches;
}

// iOS treats scroll-behavior:smooth as a very short animation and will
// paint the orange canvas if the list collapses mid-flight. Drive the
// scroll ourselves and keep scroll-behavior off for the duration.
function scrollListIntoView(element, tokenRef) {
  const target = Math.max(0, window.scrollY + element.getBoundingClientRect().top);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;

  if (reduced) {
    root.style.scrollBehavior = 'auto';
    window.scrollTo(0, target);
    root.style.scrollBehavior = previous;
    return Promise.resolve();
  }

  if (!shouldUseSlowListScroll()) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return Promise.resolve();
  }

  const token = (tokenRef.current += 1);
  root.style.scrollBehavior = 'auto';
  const start = window.scrollY;
  const distance = target - start;
  const started = performance.now();

  return new Promise((resolve) => {
    const frame = (now) => {
      if (tokenRef.current !== token) {
        root.style.scrollBehavior = previous;
        resolve();
        return;
      }
      const progress = Math.min(1, (now - started) / LIST_SCROLL_MS);
      window.scrollTo(0, start + distance * easeInOutCubic(progress));
      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        root.style.scrollBehavior = previous;
        resolve();
      }
    };
    requestAnimationFrame(frame);
  });
}

function RestaurantGrid() {
  const [restaurants, setRestaurants] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const itemsPerPage = 18;
  const [currentPage, setCurrentPage] = useState(1);
  const restaurantGridRef = useRef(null);
  const listRef = useRef(null);
  const scrollToken = useRef(0);
  const previousPage = useRef(currentPage);

  const handleCuisineChange = (event) => {
    setSelectedCuisine(event.target.value);
    setSearchTerm('');
    setCurrentPage(1);
    scrollToTop();
  };

  const handleSearchTermChange = (event) => {
    setSearchTerm(event.target.value);
    setCurrentPage(1);
    scrollToTop();
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCuisine('');
    setCurrentPage(1);
  };

  useEffect(() => {
    setIsLoading(true);
    fetch('data/restaurants.json')
      .then(response => response.json())
      .then(data => {
        setRestaurants(data);
        setIsLoading(false);
      })
      .catch(error => {
        console.error('Error fetching restaurants:', error);
        setIsLoading(false);
      });
  }, []);

  const cuisines = ['All Categories', 'Afghan', 'American', 'Cafe', 'Chinese', 'Dessert', 'Lounge', 'Mexican', 'Middle Eastern', 'Peruvian', 'Somali', 'South Asian'];

  const filteredRestaurants = restaurants.filter(restaurant => {
    const matchesSearchTerm = searchTerm.length === 0 || restaurant.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCuisine = selectedCuisine === '' || selectedCuisine === 'All Categories' || restaurant.category.toLowerCase() === selectedCuisine.toLowerCase();
    return matchesSearchTerm && matchesCuisine;
  });

  const totalPages = Math.ceil(filteredRestaurants.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, filteredRestaurants.length);
  const visibleRestaurants = filteredRestaurants.slice(startIndex, endIndex);

  const goToPage = (page) => {
    const list = listRef.current;
    if (list) {
      // Hold the outgoing list height so the page cannot shrink to the
      // orange canvas while the next cards and images take their place.
      list.style.minHeight = `${list.offsetHeight}px`;
    }
    setCurrentPage(page);
  };

  useEffect(() => {
    const list = listRef.current;
    let cancelled = false;
    const release = () => {
      if (!cancelled && list) list.style.minHeight = '';
    };

    let scrollDone = Promise.resolve();
    // Scroll on every page change, including back to page 1. The previous
    // `currentPage > 1` check skipped the 2 -> 1 transition, leaving mobile
    // users at the bottom of the list. Comparing against the previous page
    // still avoids scrolling on the initial mount.
    const pageChanged = previousPage.current !== currentPage;
    previousPage.current = currentPage;
    if (pageChanged && restaurantGridRef.current) {
      scrollDone = scrollListIntoView(restaurantGridRef.current, scrollToken);
    }

    const images = list ? Array.from(list.querySelectorAll('img')) : [];
    const imagesDone = Promise.all(images.map((img) => (
      img.complete
        ? Promise.resolve()
        : new Promise((resolve) => {
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', resolve, { once: true });
        })
    )));
    const fallback = setTimeout(release, LIST_SCROLL_MS + 400);
    Promise.all([scrollDone, imagesDone]).then(() => {
      clearTimeout(fallback);
      release();
    });

    return () => {
      cancelled = true;
      clearTimeout(fallback);
    };
  }, [currentPage]);

  const scrollToTop = () => {
    if (restaurantGridRef.current) {
      scrollListIntoView(restaurantGridRef.current, scrollToken);
    }
  };

  // Warm the browser cache with the next page's card images during idle
  // time so pagination does not start downloading from cold on click.
  useEffect(() => {
    if (isLoading || currentPage >= totalPages) return undefined;

    const nextImages = filteredRestaurants
      .slice(currentPage * itemsPerPage, (currentPage + 1) * itemsPerPage)
      .map((restaurant) => restaurant.image)
      .filter(Boolean);
    if (nextImages.length === 0) return undefined;

    const prefetch = () => {
      nextImages.forEach((image) => {
        const img = new Image();
        const smallImage = image.replace(/\.webp$/i, '-400.webp');
        if (smallImage !== image) {
          img.srcset = `${smallImage} 400w, ${image} 800w`;
          img.sizes = '(max-width: 550px) 100vw, (max-width: 900px) 50vw, 400px';
        }
        img.src = image;
      });
    };

    if ('requestIdleCallback' in window) {
      const idleId = window.requestIdleCallback(prefetch, { timeout: 3000 });
      return () => window.cancelIdleCallback(idleId);
    }
    const timeoutId = setTimeout(prefetch, 1500);
    return () => clearTimeout(timeoutId);
    // filteredRestaurants is derived from the deps below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoading, currentPage, totalPages, restaurants, searchTerm, selectedCuisine]);

  if (currentPage > totalPages && totalPages !== 0) {
    setCurrentPage(1);
  }

  return (
    <div className="content-container">
      <div className="search-container" id='restaurants'>
        <div className='msg'>Find Restaurants & Order Now!</div>
        <input
          type="text"
          placeholder="Search restaurants..."
          value={searchTerm}
          onChange={handleSearchTermChange}
          className="search-input"
          aria-label="Search restaurants"
        />
      </div>
      <div ref={restaurantGridRef} className='grid-and-filter-container'>
        <div className="filter-container">
          <div className='choose'>CHOOSE CATEGORY</div>
          <label>
            <select
              value={selectedCuisine}
              onChange={handleCuisineChange}
              className="cuisine-dropdown"
              aria-label="Filter by cuisine category"
            >
              {cuisines.map((cuisine, index) => (
                <option key={index} value={cuisine === 'All Categories' ? '' : cuisine}>
                  {cuisine}
                </option>
              ))}
            </select>
          </label>
        </div>

        {isLoading ? (
          <div className="loading-container" aria-busy="true">
            <div className="loading-spinner"></div>
            <p>Loading restaurants...</p>
            {/* Skeleton cards reserve roughly the loaded grid's height so
                the map/footer below do not jump when data lands (CLS). */}
            <div className="restaurant-grid skeleton-grid" aria-hidden="true">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton-card" />
              ))}
            </div>
          </div>
        ) : filteredRestaurants.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🍽️</div>
            <h3>No restaurants found</h3>
            <p>Try adjusting your search or filter criteria</p>
            <button className="clear-filters-btn" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="restaurant-grid" ref={listRef}>
            {visibleRestaurants.map(restaurant => (
              <RestaurantCard key={restaurant.id} {...restaurant} />
            ))}
          </div>
        )}
      </div>

      {!isLoading && filteredRestaurants.length > 0 && (
        <div className="pagination">
          <button
            className="pagination-btn"
            onClick={() => goToPage(currentPage === 1 ? totalPages : currentPage - 1)}
            disabled={currentPage === 1}
            aria-label="Previous page"
          >
            {'<'}
          </button>
          <span className='pagination-info'>Page {currentPage} of {totalPages}</span>
          <button
            className="pagination-btn"
            onClick={() => goToPage(currentPage === totalPages ? 1 : currentPage + 1)}
            disabled={currentPage === totalPages}
            aria-label="Next page"
          >
            {'>'}
          </button>
        </div>
      )}
    </div>
  );
}

export default RestaurantGrid;
