
import { useEffect, useState } from "react";
import axios from "axios";
import { useOutletContext } from "react-router-dom";

const adminApi = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api/admin`,
    withCredentials: true,
});

const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(amount || 0);
};

const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

function RatingStars({ rating = 0 }) {
    return (
        <span className="admin-review-stars" aria-label={`${rating} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((star) => (
                <i
                    key={star}
                    className={
                        star <= Math.round(rating)
                            ? "fa-solid fa-star"
                            : "fa-regular fa-star"
                    }
                />
            ))}
        </span>
    );
}

function Admin() {
    const { admin } = useOutletContext();

    const [stats, setStats] = useState({
        totalBookings: 0,
        totalProviders: 0,
        totalCustomers: 0,
        totalRevenue: 0,
        platformProfit: 0,
        providerEarnings: 0,
    });

    const [statsError, setStatsError] = useState("");

    const [reviewSummary, setReviewSummary] = useState({
        averageRating: 0,
        totalReviews: 0,
    });

    const [reviews, setReviews] = useState([]);
    const [reviewsLoading, setReviewsLoading] = useState(true);
    const [reviewsError, setReviewsError] = useState("");
    const [selectedReview, setSelectedReview] = useState(null);

    useEffect(() => {
        let isMounted = true;

        const fetchDashboardStats = async () => {
            try {
                const response = await adminApi.get("/dashboard/stats");

                if (isMounted && response.data.success) {
                    setStats((previous) => ({
                        ...previous,
                        ...response.data.stats,
                    }));
                    setStatsError("");
                }
            } catch (error) {
                console.error("Dashboard statistics error:", error);

                if (isMounted) {
                    setStatsError(
                        error.response?.data?.message ||
                        "Unable to load dashboard statistics."
                    );
                }
            }
        };

        const fetchReviews = async () => {
            try {
                const response = await adminApi.get("/dashboard/reviews");

                if (isMounted && response.data.success) {
                    setReviewSummary(
                        response.data.summary || {
                            averageRating: 0,
                            totalReviews: 0,
                        }
                    );

                    setReviews(response.data.reviews || []);
                    setReviewsError("");
                }
            } catch (error) {
                console.error("Admin reviews error:", error);

                if (isMounted) {
                    setReviewsError(
                        error.response?.data?.message ||
                        "Unable to load customer reviews."
                    );
                }
            } finally {
                if (isMounted) {
                    setReviewsLoading(false);
                }
            }
        };

        fetchDashboardStats();
        fetchReviews();

        return () => {
            isMounted = false;
        };
    }, []);

    return (
        <main className="admin-dashboard-content">

            {/* Welcome Section */}
            <div className="admin-welcome-section">
                <div>
                    <h3>
                        Welcome back, {admin?.name || "Admin"}!
                    </h3>

                    <p>
                        Here's what's happening with HomiGo today.
                    </p>
                </div>

                <span className="admin-date">
                    <i className="fa-regular fa-calendar me-2"></i>
                    Admin Overview
                </span>
            </div>

            {statsError && (
                <div className="alert alert-warning">
                    {statsError}
                </div>
            )}

            {/* Statistics Cards */}
            <div className="admin-stats-grid">

                <div className="admin-stat-card">
                    <div className="admin-stat-icon blue">
                        <i className="fa-solid fa-calendar-check"></i>
                    </div>

                    <div>
                        <p>Total Bookings</p>
                        <h3>{stats.totalBookings}</h3>
                        <small>All platform bookings</small>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon green">
                        <i className="fa-solid fa-user-tie"></i>
                    </div>

                    <div>
                        <p>Total Providers</p>
                        <h3>{stats.totalProviders}</h3>
                        <small>Registered service providers</small>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon purple">
                        <i className="fa-solid fa-users"></i>
                    </div>

                    <div>
                        <p>Total Customers</p>
                        <h3>{stats.totalCustomers}</h3>
                        <small>Registered customers</small>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon orange">
                        <i className="fa-solid fa-indian-rupee-sign"></i>
                    </div>

                    <div>
                        <p>Total Revenue</p>
                        <h3>{formatCurrency(stats.totalRevenue)}</h3>
                        <small>Gross completed and paid bookings</small>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon green">
                        <i className="fa-solid fa-wallet"></i>
                    </div>

                    <div>
                        <p>Platform Profit</p>
                        <h3>{formatCurrency(stats.platformProfit)}</h3>
                        <small>HomiGo's 10% commission</small>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon blue">
                        <i className="fa-solid fa-hand-holding-dollar"></i>
                    </div>

                    <div>
                        <p>Provider Earnings</p>
                        <h3>{formatCurrency(stats.providerEarnings)}</h3>
                        <small>Provider share from paid bookings</small>
                    </div>
                </div>

                {/* Overall Provider Rating */}
                <div className="admin-stat-card admin-rating-stat-card">
                    <div className="admin-stat-icon rating">
                        <i className="fa-solid fa-star"></i>
                    </div>

                    <div>
                        <p>Overall Provider Rating</p>

                        <h3>
                            {reviewsLoading
                                ? "..."
                                : `${reviewSummary.averageRating.toFixed(1)} / 5`}
                        </h3>

                        <RatingStars rating={reviewSummary.averageRating} />

                        <small>
                            {reviewSummary.totalReviews} customer reviews
                        </small>
                    </div>
                </div>

            </div>

            {/* Customer Reviews Section */}
            <section className="admin-reviews-section">

                <div className="admin-reviews-heading">
                    <div>
                        <h4>Customer Reviews</h4>
                        <p>
                            Feedback submitted by customers for completed services.
                        </p>
                    </div>

                    <span className="admin-review-count">
                        {reviewSummary.totalReviews} Reviews
                    </span>
                </div>

                {reviewsLoading ? (
                    <div className="admin-reviews-message">
                        <div className="spinner-border text-success" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                        <p>Loading customer reviews...</p>
                    </div>
                ) : reviewsError ? (
                    <div className="admin-reviews-message admin-reviews-error">
                        <i className="fa-solid fa-circle-exclamation"></i>
                        <p>{reviewsError}</p>
                    </div>
                ) : reviews.length === 0 ? (
                    <div className="admin-reviews-message">
                        <i className="fa-regular fa-comment-dots"></i>
                        <h5>No reviews yet</h5>
                        <p>Customer reviews will appear here after they submit feedback.</p>
                    </div>
                ) : (
                    <div className="admin-reviews-grid">
                        {reviews.map((review) => (
                            <button
                                type="button"
                                className="admin-review-card"
                                key={review._id}
                                onClick={() => setSelectedReview(review)}
                            >
                                <div className="admin-review-card-top">
                                    <div className="admin-review-customer">
                                        <div className="admin-review-avatar">
                                            {(review.user?.fullname || "C")
                                                .charAt(0)
                                                .toUpperCase()}
                                        </div>

                                        <div>
                                            <h6>
                                                {review.user?.fullname || "Customer"}
                                            </h6>

                                            <small>
                                                {formatDate(review.createdAt)}
                                            </small>
                                        </div>
                                    </div>

                                    <span className="admin-review-rating">
                                        <i className="fa-solid fa-star"></i>
                                        {review.rating}/5
                                    </span>
                                </div>

                                <RatingStars rating={review.rating} />

                                <p className="admin-review-comment">
                                    {review.comment}
                                </p>

                                <div className="admin-review-provider">
                                    <div>
                                        <small>Provider</small>
                                        <strong>
                                            {review.provider?.name || "Unavailable"}
                                        </strong>
                                    </div>

                                    <div>
                                        <small>Service</small>
                                        <strong>
                                            {review.service?.name || "Unavailable"}
                                        </strong>
                                    </div>
                                </div>

                                <div className="admin-review-view">
                                    View full review
                                    <i className="fa-solid fa-arrow-right"></i>
                                </div>
                            </button>
                        ))}
                    </div>
                )}

                {!reviewsLoading && reviews.length > 0 && (
                    <p className="admin-reviews-footnote">
                        Showing the latest {reviews.length} reviews.
                    </p>
                )}

            </section>

            {/* Dashboard Information */}
            <div className="admin-dashboard-bottom">

                <div className="admin-content-card">
                    <h5>Platform Overview</h5>

                    <p>
                        Welcome to the HomiGo administration panel.
                        From here, you will be able to manage
                        providers, services, bookings and customers.
                    </p>

                    <div className="admin-overview-list">
                        <div>
                            <i className="fa-solid fa-user-tie"></i>
                            Provider Management
                        </div>

                        <div>
                            <i className="fa-solid fa-screwdriver-wrench"></i>
                            Service Management
                        </div>

                        <div>
                            <i className="fa-solid fa-calendar-check"></i>
                            Booking Management
                        </div>

                        <div>
                            <i className="fa-solid fa-users"></i>
                            Customer Management
                        </div>
                    </div>
                </div>

                <div className="admin-content-card admin-account-card">
                    <div className="admin-account-icon">
                        <i className="fa-solid fa-shield-halved"></i>
                    </div>

                    <h5>Administrator Account</h5>

                    <p>{admin?.name}</p>
                    <small>{admin?.email}</small>

                    <span className="admin-active-status">
                        <i className="fa-solid fa-circle-check me-2"></i>
                        Active Administrator
                    </span>
                </div>

            </div>

            {/* Review Details Modal */}
            {selectedReview && (
                <div
                    className="admin-review-modal-overlay"
                    onClick={() => setSelectedReview(null)}
                >
                    <div
                        className="admin-review-modal"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="admin-review-modal-header">
                            <div>
                                <span>CUSTOMER FEEDBACK</span>
                                <h4>Review Details</h4>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedReview(null)}
                                aria-label="Close review details"
                            >
                                &times;
                            </button>
                        </div>

                        <div className="admin-review-modal-body">

                            <div className="admin-review-modal-rating">
                                <RatingStars rating={selectedReview.rating} />
                                <strong>{selectedReview.rating}/5</strong>
                            </div>

                            <div className="admin-review-detail-block">
                                <h6>
                                    <i className="fa-solid fa-user me-2"></i>
                                    Customer Information
                                </h6>

                                <div className="admin-review-detail-grid">
                                    <div>
                                        <small>Full Name</small>
                                        <p>
                                            {selectedReview.user?.fullname || "Unavailable"}
                                        </p>
                                    </div>

                                    <div>
                                        <small>Email Address</small>
                                        <p>
                                            {selectedReview.user?.email || "Unavailable"}
                                        </p>
                                    </div>

                                    <div>
                                        <small>Phone Number</small>
                                        <p>
                                            {selectedReview.user?.phoneNo ?? "Unavailable"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="admin-review-detail-block">
                                <h6>
                                    <i className="fa-solid fa-user-tie me-2"></i>
                                    Provider Information
                                </h6>

                                <div className="admin-review-detail-grid">
                                    <div>
                                        <small>Provider Name</small>
                                        <p>
                                            {selectedReview.provider?.name || "Unavailable"}
                                        </p>
                                    </div>

                                    <div>
                                        <small>Provider Email</small>
                                        <p>
                                            {selectedReview.provider?.email || "Unavailable"}
                                        </p>
                                    </div>

                                    <div>
                                        <small>Provider Phone</small>
                                        <p>
                                            {selectedReview.provider?.phoneNo || "Unavailable"}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="admin-review-detail-block">
                                <h6>
                                    <i className="fa-solid fa-screwdriver-wrench me-2"></i>
                                    Service Information
                                </h6>

                                <div className="admin-review-detail-grid">
                                    <div>
                                        <small>Service Name</small>
                                        <p>
                                            {selectedReview.service?.name || "Unavailable"}
                                        </p>
                                    </div>

                                    <div>
                                        <small>Category</small>
                                        <p>
                                            {selectedReview.service?.category || "Unavailable"}
                                        </p>
                                    </div>

                                    <div>
                                        <small>Review Date</small>
                                        <p>{formatDate(selectedReview.createdAt)}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="admin-review-detail-block">
                                <h6>
                                    <i className="fa-regular fa-comment-dots me-2"></i>
                                    Full Customer Review
                                </h6>

                                <div className="admin-review-full-comment">
                                    {selectedReview.comment}
                                </div>
                            </div>

                        </div>

                        <div className="admin-review-modal-footer">
                            <button
                                type="button"
                                onClick={() => setSelectedReview(null)}
                            >
                                Close Details
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </main>
    );
}

export default Admin;
