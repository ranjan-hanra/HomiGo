
import { useState, useEffect, useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "./ServicePage.css";

import GeneralContext from "./GeneralContext";

const ServicePage = () => {
    const [allServices, setAllServices] = useState([]);
    const [loading, setLoading] = useState(true);

    // Service details and reviews
    const [selectedService, setSelectedService] = useState(null);
    const [serviceReviews, setServiceReviews] = useState([]);
    const [reviewsLoading, setReviewsLoading] = useState(false);
    const [reviewsError, setReviewsError] = useState("");
    const [reviewSummary, setReviewSummary] = useState({
        rating: 0,
        reviews: 0
    });

    const { openBookingWindow } = useContext(GeneralContext);

    const navigate = useNavigate();
    const location = useLocation();

    // Fetch active services
    useEffect(() => {
        const fetchServices = async () => {
            try {
                const res = await axios.get(
                    `${import.meta.env.VITE_API_URL}/allservices`
                );

                setAllServices(
                    Array.isArray(res.data) ? res.data : []
                );
            } catch (err) {
                console.error("Error fetching services:", err);
                setAllServices([]);
            } finally {
                setLoading(false);
            }
        };

        fetchServices();
    }, []);

    // Fetch reviews whenever a service is selected
    useEffect(() => {
        if (!selectedService?._id) return;

        let isMounted = true;

        const fetchServiceReviews = async () => {
            setReviewsLoading(true);
            setReviewsError("");
            setServiceReviews([]);

            try {
                const res = await axios.get(
                    `${import.meta.env.VITE_API_URL}/api/reviews/service/${selectedService._id}`
                );

                if (!isMounted) return;

                const data = res.data;

                setServiceReviews(
                    Array.isArray(data.reviews) ? data.reviews : []
                );

                setReviewSummary({
                    rating: Number(
                        data.service?.rating ?? selectedService.rating ?? 0
                    ),
                    reviews: Number(
                        data.service?.reviews ?? selectedService.reviews ?? 0
                    )
                });
            } catch (err) {
                if (!isMounted) return;

                console.error("Error fetching service reviews:", err);

                setReviewsError(
                    err.response?.data?.message ||
                    "Unable to load customer reviews. Please try again."
                );

                // Keep the rating already available in the service data
                setReviewSummary({
                    rating: Number(selectedService.rating || 0),
                    reviews: Number(selectedService.reviews || 0)
                });
            } finally {
                if (isMounted) {
                    setReviewsLoading(false);
                }
            }
        };

        fetchServiceReviews();

        return () => {
            isMounted = false;
        };
    }, [selectedService?._id]);

    // Format category names
    const formatCategory = (category) => {
        return String(category || "")
            .trim()
            .split(/\s+/)
            .map((word) =>
                word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
            )
            .join(" ");
    };

    // Normalize categories
    const normalizeCategory = (category) => {
        return String(category || "")
            .trim()
            .toLowerCase();
    };

    // Existing category routes
    const categoryRoutes = {
        "/acrepair": "AC Repair",
        "/cleaning": "Cleaning",
        "/salon": "Salon",
        "/electrician": "Electrician",
        "/plumbing": "Plumbing",
        "/painting": "Painting",
        "/appliancerepair": "Appliance Repair",
        "/pestcontrol": "Pest Control",
    };

    // Read category from URL
    const queryParams = new URLSearchParams(location.search);
    const queryCategory = queryParams.get("category");

    const pathCategory =
        categoryRoutes[location.pathname.toLowerCase()];

    const selectedCategory =
        queryCategory || pathCategory || "All Categories";

    const [search, setSearch] = useState("");
    const [maxPrice, setMaxPrice] = useState(1000);
    const [selectedRating, setSelectedRating] = useState(0);
    const [sortBy, setSortBy] = useState("Popular");

    // Generate categories dynamically
    const categories = [
        "All Categories",
        ...Array.from(
            new Set(
                allServices
                    .map((service) => formatCategory(service.category))
                    .filter(Boolean)
            )
        ).sort((a, b) => a.localeCompare(b)),
    ];

    // Filter and sort services
    const filteredServices = allServices
        .filter((service) => {
            const categoryMatch =
                selectedCategory === "All Categories" ||
                normalizeCategory(service.category) ===
                    normalizeCategory(selectedCategory);

            const searchMatch = String(service.name || "")
                .toLowerCase()
                .includes(search.toLowerCase());

            const priceMatch =
                Number(service.price || 0) <= maxPrice;

            const ratingMatch =
                selectedRating === 0 ||
                Number(service.rating || 0) >= selectedRating;

            return (
                categoryMatch &&
                searchMatch &&
                priceMatch &&
                ratingMatch
            );
        })
        .sort((a, b) => {
            if (sortBy === "Price: Low to High") {
                return Number(a.price || 0) - Number(b.price || 0);
            }

            if (sortBy === "Price: High to Low") {
                return Number(b.price || 0) - Number(a.price || 0);
            }

            if (sortBy === "Rating") {
                return Number(b.rating || 0) - Number(a.rating || 0);
            }

            return Number(b.reviews || 0) - Number(a.reviews || 0);
        });

    // Handle category selection
    const handleCategoryClick = (category) => {
        if (category === "All Categories") {
            navigate("/services");
        } else {
            navigate(
                `/services?category=${encodeURIComponent(category)}`
            );
        }
    };

    // Clear filters
    const clearFilters = () => {
        setSelectedRating(0);
        setMaxPrice(1000);
        setSearch("");
        setSortBy("Popular");
    };

    // Open service details
    const handleServiceClick = (service) => {
        setSelectedService(service);

        setReviewSummary({
            rating: Number(service.rating || 0),
            reviews: Number(service.reviews || 0)
        });

        setServiceReviews([]);
        setReviewsError("");
    };

    // Close service details
    const closeServiceDetails = () => {
        setSelectedService(null);
        setServiceReviews([]);
        setReviewsError("");
    };

    // Handle booking
    const handleBooking = (service) => {
        const savedUser = localStorage.getItem("user");

        if (!savedUser) {
            closeServiceDetails();
            navigate("/login");
            return;
        }

        closeServiceDetails();
        openBookingWindow(service);
    };

    // Format review date
    const formatReviewDate = (date) => {
        if (!date) return "";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return "";

        return parsedDate.toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    return (
        <div className="services-page">

            {/* SEARCH BAR */}
            <div className="services-search-container">
                <div className="search-box">
                    <span>⌕</span>

                    <input
                        type="text"
                        placeholder="Search for services..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            <div className="services-layout">

                {/* LEFT SIDEBAR */}
                <aside className="services-sidebar">

                    <h3>Categories</h3>

                    <div className="category-list">
                        {categories.map((category) => (
                            <button
                                key={category}
                                className={
                                    normalizeCategory(selectedCategory) ===
                                    normalizeCategory(category)
                                        ? "category-btn active"
                                        : "category-btn"
                                }
                                onClick={() => handleCategoryClick(category)}
                            >
                                {category}
                            </button>
                        ))}
                    </div>

                    {/* FILTERS */}
                    <div className="filter-section">

                        <h3>Filters</h3>

                        {/* PRICE */}
                        <div className="filter-group">

                            <h4>Price Range</h4>

                            <input
                                type="range"
                                min="0"
                                max="1000"
                                value={maxPrice}
                                onChange={(e) =>
                                    setMaxPrice(Number(e.target.value))
                                }
                                className="price-slider"
                            />

                            <div className="price-values">
                                <span>₹0</span>
                                <span>₹{maxPrice}</span>
                            </div>

                        </div>

                        {/* RATING */}
                        <div className="filter-group">

                            <h4>Rating</h4>

                            {[4.5, 4, 3.5].map((rating) => (
                                <label
                                    className="rating-option"
                                    key={rating}
                                >
                                    <input
                                        type="radio"
                                        name="rating"
                                        checked={selectedRating === rating}
                                        onChange={() =>
                                            setSelectedRating(rating)
                                        }
                                    />

                                    <span>
                                        ★ {rating} & above
                                    </span>
                                </label>
                            ))}

                        </div>

                        {/* CLEAR FILTER */}
                        <button
                            className="clear-filter"
                            onClick={clearFilters}
                        >
                            Clear Filters
                        </button>

                    </div>

                </aside>

                {/* MAIN CONTENT */}
                <main className="services-content">

                    {/* HEADING */}
                    <div className="services-heading">

                        <div>
                            <h1>
                                {selectedCategory === "All Categories"
                                    ? "Home Services"
                                    : `${formatCategory(selectedCategory)} Services`}
                            </h1>

                            <p>
                                {loading
                                    ? "Loading services..."
                                    : `${filteredServices.length} services available`}
                            </p>
                        </div>

                        {/* SORT */}
                        <div className="sort-container">

                            <label>Sort by</label>

                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                            >
                                <option value="Popular">Popular</option>
                                <option value="Rating">Rating</option>
                                <option value="Price: Low to High">
                                    Price: Low to High
                                </option>
                                <option value="Price: High to Low">
                                    Price: High to Low
                                </option>
                            </select>

                        </div>

                    </div>

                    {/* LOADING */}
                    {loading ? (

                        <div className="no-services">
                            <h2>Loading services...</h2>
                        </div>

                    ) : filteredServices.length > 0 ? (

                        /* SERVICE CARDS */
                        <div className="services-grid">

                            {filteredServices.map((service) => (

                                <div
                                    className="service-card"
                                    key={service._id}
                                    onClick={() => handleServiceClick(service)}
                                    role="button"
                                    tabIndex={0}
                                    onKeyDown={(e) => {
                                        if (
                                            e.target === e.currentTarget &&
                                            (e.key === "Enter" || e.key === " ")
                                        ) {
                                            e.preventDefault();
                                            handleServiceClick(service);
                                        }
                                    }}
                                    aria-label={`View details and reviews for ${service.name}`}
                                >

                                    {/* IMAGE */}
                                    <div className="service-image-container">

                                        <img
                                            src={service.image}
                                            alt={service.name}
                                            className="service-image"
                                        />

                                    </div>

                                    {/* CARD BODY */}
                                    <div className="service-card-body">

                                        <h3>{service.name}</h3>

                                        <p className="starting-price">
                                            Starts at ₹{service.price}
                                        </p>

                                        {/* RATING */}
                                        <div className="service-rating">

                                            <span>★</span>

                                            <strong>
                                                {Number(service.rating || 0).toFixed(1)}
                                            </strong>

                                            <span>
                                                ({service.reviews ?? 0})
                                            </span>

                                        </div>

                                        {/* BOOK BUTTON */}
                                        <button
                                            className="book-btn"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleBooking(service);
                                            }}
                                        >
                                            Book Now
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>

                    ) : (

                        /* NO SERVICES */
                        <div className="no-services">

                            <h2>No services found</h2>

                            <p>
                                Try changing your filters or search.
                            </p>

                        </div>

                    )}

                </main>

            </div>

            {/* =====================================
                SERVICE DETAILS AND REVIEWS MODAL
            ===================================== */}

            {selectedService && (

                <div
                    className="service-details-overlay"
                    onClick={closeServiceDetails}
                >

                    <div
                        className="service-details-modal"
                        onClick={(e) => e.stopPropagation()}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="service-details-title"
                    >

                        {/* CLOSE BUTTON */}
                        <button
                            className="service-details-close"
                            onClick={closeServiceDetails}
                            aria-label="Close service details"
                        >
                            ×
                        </button>

                        {/* SERVICE IMAGE */}
                        <img
                            src={selectedService.image}
                            alt={selectedService.name}
                            className="service-details-image"
                        />

                        <div className="service-details-body">

                            {/* CATEGORY */}
                            <span className="service-details-category">
                                {formatCategory(selectedService.category)}
                            </span>

                            {/* SERVICE NAME */}
                            <h2
                                className="service-details-title"
                                id="service-details-title"
                            >
                                {selectedService.name}
                            </h2>

                            {/* PRICE */}
                            <p className="service-details-price">
                                Starts at <strong>₹{selectedService.price}</strong>
                            </p>

                            {/* AVERAGE RATING */}
                            <div className="service-details-rating">

                                <span className="rating-star">★</span>

                                <strong>
                                    {reviewSummary.rating.toFixed(1)} / 5
                                </strong>

                                <span className="rating-count">
                                    ({reviewSummary.reviews} customer reviews)
                                </span>

                            </div>

                            {/* BOOKING BUTTON */}
                            <button
                                className="service-details-book"
                                onClick={() => handleBooking(selectedService)}
                            >
                                Book This Service
                            </button>

                            {/* CUSTOMER REVIEWS */}
                            <div className="service-reviews-section">

                                <div className="service-reviews-heading">

                                    <h3>Customer Reviews</h3>

                                    <span>
                                        {reviewSummary.reviews} reviews
                                    </span>

                                </div>

                                {/* LOADING */}
                                {reviewsLoading ? (

                                    <div className="service-reviews-loading">
                                        Loading customer reviews...
                                    </div>

                                ) : reviewsError ? (

                                    <div className="service-reviews-error">
                                        {reviewsError}
                                    </div>

                                ) : serviceReviews.length > 0 ? (

                                    /* REVIEW LIST */
                                    serviceReviews.map((review) => (

                                        <div
                                            className="service-review-card"
                                            key={review._id}
                                        >

                                            <div className="service-review-top">

                                                <span className="service-review-customer">
                                                    {review.customerName || "Customer"}
                                                </span>

                                                <span className="service-review-date">
                                                    {formatReviewDate(review.createdAt)}
                                                </span>

                                            </div>

                                            {/* REVIEW STARS */}
                                            <div className="service-review-stars">
                                                {"★".repeat(
                                                    Math.max(
                                                        0,
                                                        Math.min(5, Number(review.rating) || 0)
                                                    )
                                                )}
                                                {"☆".repeat(
                                                    5 - Math.max(
                                                        0,
                                                        Math.min(5, Number(review.rating) || 0)
                                                    )
                                                )}
                                            </div>

                                            {/* COMMENT */}
                                            <p className="service-review-comment">
                                                {review.comment}
                                            </p>

                                        </div>

                                    ))

                                ) : (

                                    /* EMPTY REVIEWS */
                                    <div className="service-reviews-empty">
                                        <h4>No reviews yet</h4>
                                        <p>
                                            Customer reviews will appear here
                                            after someone completes and reviews
                                            this service.
                                        </p>
                                    </div>

                                )}

                            </div>

                        </div>

                    </div>

                </div>

            )}

        </div>
    );
};

export default ServicePage;
