import { useState, useEffect, useCallback } from 'react';
import './Products.css';

function Products({ API_URL = 'http://localhost:8000' }) {
    const [products, setProducts] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Search products from db.json using API URL and filter()
    const searchProducts = useCallback(async (searchQuery) => {
        setLoading(true);
        setError('');

        const query = searchQuery.trim().toLowerCase();

        try {
            //const res = await fetch(`${API_URL}?q=${searchQuery}`);
            const res = await fetch(`${API_URL}/products`);
            const data = await res.json();

            // Filter products based on search query
            const filtered = query
                ? data.filter((item) =>
                    item.title.toLowerCase().includes(query) ||
                    item.description?.toLowerCase().includes(query)
                )
                : data;

            setProducts(filtered);
        } catch (err) {
            setError(err.message || 'Failed to fetch products');
        } finally {
            setLoading(false);
        }
    }, [API_URL]);

    // Call API on initial load and whenever searchQuery changes
    useEffect(() => {
        const timer = setTimeout(() => {
            searchProducts(searchQuery);
        }, 300);

        return () => clearTimeout(timer);
    }, [searchQuery, searchProducts]);

    return (
        <div className="products-page">
            {/* Search Input Box */}
            <div className="products-search-box">
                <span className="search-icon">🔍</span>
                <input
                    type="text"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="search-input"
                />
                {searchQuery && (
                    <button
                        type="button"
                        className="clear-search-btn"
                        onClick={() => setSearchQuery('')}
                        title="Clear search"
                    >
                        ×
                    </button>
                )}
            </div>

            <header className="products-header">
                <h1>
                    <span>📦</span> Our Products
                </h1>
                <p>Discover quality products at great prices.</p>
            </header>

            {/* Error Message with Retry */}
            {error && (
                <div className="products-error-card">
                    <div className="error-icon-circle">⚠️</div>
                    <h2 className="error-message">Unable to load products</h2>
                    <p className="error-description">{error}</p>
                    <button
                        type="button"
                        className="products-retry-btn"
                        onClick={() => searchProducts(searchQuery)}
                    >
                        <span>🔄</span> Try Again
                    </button>
                </div>
            )}

            {/* Loading Indicator */}
            {loading && (
                <div className="products-status-card">
                    <div className="products-loading-spinner" aria-hidden="true"></div>
                    <h2 className="status-message">
                        {searchQuery ? `Searching for "${searchQuery}"...` : 'Loading products...'}
                    </h2>
                    <p className="status-subtext">Fetching from {API_URL}/products</p>
                </div>
            )}

            {/* Products Grid */}
            {!loading && !error && (
                <div className="products-grid">
                    {products.length > 0 ? (
                        products.map((product) => (
                            <div className="product-card" key={product.id}>
                                <div className="product-image">
                                    <img
                                        src={product.thumbnail}
                                        alt={product.title}
                                        loading="lazy"
                                    />
                                </div>

                                <div className="product-info">
                                    <h2>{product.title}</h2>

                                    <div className="product-rating">
                                        <div
                                            className="rating-stars"
                                            aria-label={`Rating: ${product.rating} out of 5`}
                                        >
                                            {'★'.repeat(Math.round(product.rating || 0))}
                                            {'☆'.repeat(Math.max(0, 5 - Math.round(product.rating || 0)))}
                                        </div>

                                        <span className="rating-number">
                                            {Number(product.rating || 0).toFixed(1)} / 5
                                        </span>
                                    </div>

                                    <p className="product-description">
                                        {product.description}
                                    </p>

                                    <div className="product-bottom">
                                        <span className="product-price">
                                            ${Number(product.price || 0).toFixed(2)}
                                        </span>

                                        <button
                                            type="button"
                                            className="product-button"
                                            onClick={() => alert(`${product.title} selected!`)}
                                        >
                                            View Product
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="status-message">No products found matching "{searchQuery}"</p>
                    )}
                </div>
            )}
        </div>
    );
}

export default Products;
