
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true
});

const MyBookingPage = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [expandedId, setExpandedId] = useState(null);

    // Cancellation states
    const [cancelTarget, setCancelTarget] = useState(null);
    const [cancellingId, setCancellingId] = useState(null);

    // General success message
    const [successMessage, setSuccessMessage] = useState("");

    // Review states
    const [reviewTarget, setReviewTarget] = useState(null);
    const [reviewRating, setReviewRating] = useState(0);
    const [reviewComment, setReviewComment] = useState("");
    const [submittingReview, setSubmittingReview] = useState(false);
    const [reviewError, setReviewError] = useState("");

    // ---------------------------------
    // FETCH BOOKINGS
    // ---------------------------------

    const fetchBookings = useCallback(async () => {
        try {
            setError("");

            const response = await api.get("/mybookings");

            if (response.data.success) {
                setBookings(response.data.bookings || []);
            }
        } catch (err) {
            console.error("Fetch bookings error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load your orders."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchBookings();
    }, [fetchBookings]);

    // ---------------------------------
    // CANCEL BOOKING
    // ---------------------------------

    const handleCancelBooking = async () => {
        if (!cancelTarget) return;

        const bookingId = cancelTarget._id;

        try {
            setCancellingId(bookingId);

            const response = await api.patch(
                `/cancelbooking/${bookingId}`
            );

            if (response.data.success) {
                setBookings((previous) =>
                    previous.map((booking) =>
                        booking._id === bookingId
                            ? {
                                ...booking,
                                status: "cancelled",
                                assignmentStatus:
                                    response.data.booking?.assignmentStatus ||
                                    booking.assignmentStatus,
                                startOTP: null,
                                completionOTP: null
                            }
                            : booking
                    )
                );

                setSuccessMessage(
                    "Your booking has been cancelled successfully."
                );

                setCancelTarget(null);
            }
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to cancel this booking."
            );

            setCancelTarget(null);
        } finally {
            setCancellingId(null);
        }
    };

    // ---------------------------------
    // SUBMIT REVIEW
    // ---------------------------------

    const handleSubmitReview = async (e) => {
        e.preventDefault();

        if (!reviewTarget) return;

        if (reviewRating < 1 || reviewRating > 5) {
            setReviewError(
                "Please select a rating between 1 and 5 stars."
            );
            return;
        }

        if (!reviewComment.trim()) {
            setReviewError("Please write your feedback.");
            return;
        }

        try {
            setSubmittingReview(true);
            setReviewError("");

            const response = await api.post(
                `/api/reviews/${reviewTarget._id}`,
                {
                    rating: reviewRating,
                    comment: reviewComment.trim()
                }
            );

            if (response.data.success) {
                setBookings((previous) =>
                    previous.map((booking) =>
                        booking._id === reviewTarget._id
                            ? {
                                ...booking,
                                reviewSubmitted: true,
                                review: response.data.review || {
                                    rating: reviewRating,
                                    comment: reviewComment.trim()
                                }
                            }
                            : booking
                    )
                );

                setSuccessMessage(
                    "Thank you! Your review has been submitted successfully."
                );

                setReviewTarget(null);
                setReviewRating(0);
                setReviewComment("");
                setReviewError("");
            }
        } catch (err) {
            console.error("Review submission error:", err);

            setReviewError(
                err.response?.data?.message ||
                "Unable to submit your review. Please try again."
            );
        } finally {
            setSubmittingReview(false);
        }
    };

    // ---------------------------------
    // HELPERS
    // ---------------------------------

    const formatDate = (date) => {
        if (!date) return "N/A";

        const parsed = new Date(date);

        if (Number.isNaN(parsed.getTime())) return "N/A";

        return parsed.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const formatMoney = (amount) =>
        `₹${Number(amount || 0).toLocaleString("en-IN")}`;

    const formatStatus = (status) =>
        String(status || "pending")
            .replaceAll("_", " ")
            .replace(/\b\w/g, char => char.toUpperCase());

    const statusDetails = (status) => {
        const values = {
            pending: ["Finding Provider", "pending"],
            accepted: ["Provider Assigned", "accepted"],
            in_progress: ["Service In Progress", "progress"],
            completed: ["Completed", "completed"],
            cancelled: ["Cancelled", "cancelled"]
        };

        return values[status] || values.pending;
    };

    const paymentDetails = (status) => {
        const values = {
            paid: ["Paid", "paid"],
            pending: ["Payment Pending", "pending"],
            failed: ["Payment Failed", "failed"],
            refunded: ["Refunded", "refunded"]
        };

        return values[status] || ["Unknown", "pending"];
    };

    const canCancel = (status) =>
        ["pending", "accepted"].includes(status);

    const getServiceIcon = (name = "") => {
        const value = name.toLowerCase();

        if (value.includes("ac")) return "❄️";
        if (value.includes("clean")) return "🧹";
        if (value.includes("electric")) return "⚡";
        if (value.includes("plumb")) return "🔧";
        if (value.includes("paint")) return "🎨";
        if (value.includes("pest")) return "🐜";
        if (value.includes("appliance")) return "🔌";

        return "🏠";
    };

    // ---------------------------------
    // LOADING
    // ---------------------------------

    if (loading) {
        return (
            <div className="order-loading">
                <div className="spinner-border text-success" />
                <p className="mt-3">Loading your orders...</p>
            </div>
        );
    }

    return (
        <div className="order-history-page">

            <style>{`
                .order-history-page {
                    min-height: 100vh;
                    background: #f1f3f6;
                    padding: 30px 0 60px;
                    color: #212121;
                }

                .order-page-heading {
                    background: linear-gradient(120deg, #103a32, #087d68);
                    color: white;
                    border-radius: 14px;
                    padding: 25px 28px;
                    box-shadow: 0 5px 18px rgba(16,58,50,.10);
                }

                .order-card {
                    background: white;
                    border: 1px solid #e8e8e8;
                    border-radius: 12px;
                    overflow: hidden;
                    transition: box-shadow .2s ease;
                }

                .order-card:hover {
                    box-shadow: 0 5px 18px rgba(0,0,0,.07);
                }

                .order-card-main {
                    padding: 17px 20px;
                }

                .order-service-image {
                    width: 76px;
                    height: 76px;
                    flex-shrink: 0;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 10px;
                    background: #eaf7f3;
                    font-size: 32px;
                }

                .order-id {
                    color: #878787;
                    font-size: 11px;
                    font-weight: 600;
                    letter-spacing: .4px;
                }

                .order-status {
                    display: inline-flex;
                    align-items: center;
                    padding: 6px 11px;
                    border-radius: 30px;
                    font-size: 11px;
                    font-weight: 700;
                    white-space: nowrap;
                }

                .order-status.pending {
                    background: #fff3d9;
                    color: #986500;
                }

                .order-status.accepted {
                    background: #e8f1ff;
                    color: #2464ae;
                }

                .order-status.progress {
                    background: #fff0dc;
                    color: #a45b00;
                }

                .order-status.completed {
                    background: #e5f6ec;
                    color: #16824c;
                }

                .order-status.cancelled {
                    background: #fdeaea;
                    color: #c03939;
                }

                .payment-status {
                    font-size: 11px;
                    font-weight: 700;
                    border-radius: 30px;
                    padding: 5px 10px;
                    display: inline-block;
                }

                .payment-status.paid {
                    color: #16824c;
                    background: #e5f6ec;
                }

                .payment-status.pending {
                    color: #986500;
                    background: #fff3d9;
                }

                .payment-status.failed {
                    color: #c03939;
                    background: #fdeaea;
                }

                .payment-status.refunded {
                    color: #2679a6;
                    background: #e5f3fa;
                }

                .order-price {
                    font-size: 19px;
                    font-weight: 750;
                    color: #087d68;
                }

                .order-meta {
                    font-size: 12px;
                    color: #878787;
                }

                .order-details {
                    background: #fbfcfc;
                    border-top: 1px solid #eeeeee;
                    padding: 20px;
                    animation: orderExpand .2s ease;
                }

                @keyframes orderExpand {
                    from { opacity: 0; transform: translateY(-5px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                .order-detail-item {
                    padding: 12px;
                    border: 1px solid #edf0ef;
                    border-radius: 9px;
                    background: white;
                    height: 100%;
                    overflow-wrap: anywhere;
                }

                .order-detail-label {
                    color: #878787;
                    font-size: 11px;
                    margin-bottom: 5px;
                }

                .order-detail-value {
                    color: #333;
                    font-size: 13px;
                    font-weight: 650;
                }

                .order-view-btn {
                    color: #087d68;
                    background: white;
                    border: 1px solid #087d68;
                    padding: 7px 13px;
                    border-radius: 7px;
                    font-size: 12px;
                    font-weight: 650;
                }

                .order-view-btn:hover {
                    color: white;
                    background: #087d68;
                }

                .order-cancel-btn {
                    color: #c03939;
                    border: 1px solid #efcccc;
                    background: #fff8f8;
                    border-radius: 7px;
                    font-size: 12px;
                    padding: 8px 14px;
                    font-weight: 650;
                }

                .order-cancel-btn:hover {
                    color: white;
                    background: #c03939;
                }

                .order-otp {
                    background: #eaf7f1;
                    border: 1px solid #bde6d1;
                    border-radius: 10px;
                    padding: 15px;
                }

                .order-otp-code {
                    font-size: 26px;
                    font-weight: 800;
                    letter-spacing: 8px;
                    color: #087d68;
                    text-align: center;
                    margin: 8px 0;
                }

                .order-empty {
                    background: white;
                    border-radius: 12px;
                    padding: 55px 20px;
                    text-align: center;
                }

                .order-modal-backdrop {
                    position: fixed;
                    inset: 0;
                    background: rgba(0,0,0,.5);
                    z-index: 1055;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 15px;
                    backdrop-filter: blur(3px);
                }

                .order-modal {
                    background: white;
                    border-radius: 15px;
                    width: 100%;
                    max-width: 400px;
                    padding: 25px;
                }

                .order-loading {
                    min-height: 70vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-direction: column;
                    color: #777;
                }

                /* REVIEW BUTTON */

                .order-review-btn {
                    background: #087d68;
                    color: white;
                    border: 1px solid #087d68;
                    border-radius: 7px;
                    padding: 9px 16px;
                    font-size: 13px;
                    font-weight: 650;
                    transition: .2s ease;
                }

                .order-review-btn:hover {
                    background: #065f50;
                    border-color: #065f50;
                }

                /* REVIEW MODAL */

                .order-review-modal {
                    background: white;
                    border-radius: 15px;
                    width: 100%;
                    max-width: 450px;
                    padding: 25px;
                    max-height: 90vh;
                    overflow-y: auto;
                }

                .order-review-stars {
                    display: flex;
                    justify-content: center;
                    gap: 8px;
                    margin: 18px 0;
                }

                .order-review-star {
                    border: none;
                    background: transparent;
                    color: #d5d5d5;
                    font-size: 34px;
                    cursor: pointer;
                    padding: 0 2px;
                    transition: transform .15s ease, color .15s ease;
                }

                .order-review-star.active {
                    color: #f5b400;
                }

                .order-review-star:hover {
                    transform: scale(1.15);
                }

                .order-review-textarea {
                    width: 100%;
                    min-height: 115px;
                    resize: vertical;
                    border: 1px solid #dce3e0;
                    border-radius: 9px;
                    padding: 12px;
                    font-size: 13px;
                    outline: none;
                }

                .order-review-textarea:focus {
                    border-color: #087d68;
                    box-shadow: 0 0 0 3px rgba(8,125,104,.10);
                }

                @media(max-width: 576px) {
                    .order-history-page {
                        padding-top: 16px;
                    }

                    .order-page-heading {
                        padding: 20px;
                    }

                    .order-card-main {
                        padding: 14px;
                    }

                    .order-service-image {
                        width: 58px;
                        height: 58px;
                        font-size: 26px;
                    }

                    .order-price {
                        font-size: 16px;
                    }

                    .order-details {
                        padding: 14px;
                    }
                }
            `}</style>

            <div className="container">

                {/* HEADER */}

                <div className="order-page-heading mb-4">
                    <div className="d-flex justify-content-between align-items-center gap-3">

                        <div>
                            <div
                                className="small mb-2"
                                style={{ color: "#b9e9dc" }}
                            >
                                HOMIGO / MY ACCOUNT
                            </div>

                            <h3 className="fw-bold mb-1">
                                My Orders
                            </h3>

                            <p
                                className="small mb-0"
                                style={{ color: "#d5eae4" }}
                            >
                                Track, manage and review your service bookings.
                            </p>
                        </div>

                        <div
                            className="text-center rounded-3 px-3 py-2"
                            style={{
                                background: "rgba(255,255,255,.13)",
                                minWidth: 80
                            }}
                        >
                            <div className="small">Total Orders</div>
                            <div className="fs-3 fw-bold">
                                {bookings.length}
                            </div>
                        </div>

                    </div>
                </div>

                {/* ALERTS */}

                {successMessage && (
                    <div className="alert alert-success py-2">
                        ✓ {successMessage}
                        <button
                            type="button"
                            className="btn-close float-end"
                            aria-label="Close"
                            onClick={() => setSuccessMessage("")}
                        />
                    </div>
                )}

                {error && (
                    <div className="alert alert-danger d-flex justify-content-between align-items-center">
                        <span>{error}</span>

                        <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={fetchBookings}
                        >
                            Retry
                        </button>
                    </div>
                )}

                {/* ORDER LIST */}

                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="fw-bold mb-0">
                        Order History
                    </h6>

                    <button
                        className="btn btn-sm btn-outline-success"
                        onClick={fetchBookings}
                    >
                        ↻ Refresh
                    </button>
                </div>

                {bookings.length === 0 && !error ? (
                    <div className="order-empty shadow-sm">
                        <div className="display-4 mb-3">📦</div>

                        <h5 className="fw-bold">
                            No orders found
                        </h5>

                        <p className="text-muted small">
                            Your service bookings will appear here.
                        </p>

                        <a
                            href="/services"
                            className="btn btn-success btn-sm px-4"
                        >
                            Explore Services
                        </a>
                    </div>
                ) : (
                    <div className="d-flex flex-column gap-3">

                        {bookings.map((booking) => {
                            const [statusLabel, statusClass] =
                                statusDetails(booking.status);

                            const [paymentLabel, paymentClass] =
                                paymentDetails(booking.paymentStatus);

                            const isExpanded =
                                expandedId === booking._id;

                            return (
                                <div
                                    className="order-card"
                                    key={booking._id}
                                >

                                    {/* COMPACT ORDER ROW */}

                                    <div className="order-card-main">

                                        <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">

                                            <div className="order-id">
                                                ORDER ID: #
                                                {booking._id.slice(-8).toUpperCase()}
                                            </div>

                                            <span className={`order-status ${statusClass}`}>
                                                {statusLabel}
                                            </span>

                                        </div>

                                        <div className="d-flex align-items-center gap-3">

                                            <div className="order-service-image">
                                                {getServiceIcon(booking.serviceName)}
                                            </div>

                                            <div className="flex-grow-1 min-width-0">

                                                <h6 className="fw-bold mb-1">
                                                    {booking.serviceName ||
                                                        booking.service?.name ||
                                                        "Home Service"}
                                                </h6>

                                                <div className="order-meta mb-2">
                                                    {formatDate(booking.bookingDate)}
                                                    {" • "}
                                                    {booking.bookingTime || "N/A"}
                                                </div>

                                                <div className="d-flex align-items-center flex-wrap gap-2">

                                                    <span className={`payment-status ${paymentClass}`}>
                                                        {paymentLabel}
                                                    </span>

                                                    <span className="order-meta">
                                                        Qty: {booking.quantity || 1}
                                                    </span>

                                                </div>

                                            </div>

                                            <div className="text-end">

                                                <div className="order-price">
                                                    {formatMoney(booking.totalAmount)}
                                                </div>

                                                <button
                                                    className="order-view-btn mt-2"
                                                    onClick={() =>
                                                        setExpandedId(
                                                            isExpanded
                                                                ? null
                                                                : booking._id
                                                        )
                                                    }
                                                >
                                                    {isExpanded
                                                        ? "Hide Details ↑"
                                                        : "View Details ↓"}
                                                </button>

                                            </div>

                                        </div>

                                    </div>

                                    {/* EXPANDED DETAILS */}

                                    {isExpanded && (
                                        <div className="order-details">

                                            <div className="row g-2 mb-3">

                                                <div className="col-6 col-md-3">
                                                    <div className="order-detail-item">
                                                        <div className="order-detail-label">
                                                            Booking Date
                                                        </div>

                                                        <div className="order-detail-value">
                                                            {formatDate(booking.bookingDate)}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="col-6 col-md-3">
                                                    <div className="order-detail-item">
                                                        <div className="order-detail-label">
                                                            Booking Time
                                                        </div>

                                                        <div className="order-detail-value">
                                                            {booking.bookingTime || "N/A"}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="col-6 col-md-3">
                                                    <div className="order-detail-item">
                                                        <div className="order-detail-label">
                                                            Quantity
                                                        </div>

                                                        <div className="order-detail-value">
                                                            {booking.quantity || 1}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="col-6 col-md-3">
                                                    <div className="order-detail-item">
                                                        <div className="order-detail-label">
                                                            Payment Status
                                                        </div>

                                                        <div className="order-detail-value">
                                                            {paymentLabel}
                                                        </div>
                                                    </div>
                                                </div>

                                            </div>

                                            {/* PROVIDER */}

                                            <div className="order-detail-item mb-3">

                                                <div className="order-detail-label">
                                                    SERVICE PROVIDER
                                                </div>

                                                {booking.provider ? (
                                                    <div className="d-flex justify-content-between align-items-center gap-2">

                                                        <div>
                                                            <div className="fw-bold">
                                                                {booking.provider.name}
                                                            </div>

                                                            <div className="small text-muted">
                                                                {booking.provider.phoneNo || "Phone unavailable"}
                                                            </div>
                                                        </div>

                                                        {booking.provider.phoneNo && (
                                                            <a
                                                                href={`tel:${booking.provider.phoneNo}`}
                                                                className="btn btn-outline-success btn-sm"
                                                            >
                                                                ☎ Call
                                                            </a>
                                                        )}

                                                    </div>
                                                ) : (
                                                    <div className="small text-muted">
                                                        {booking.status === "cancelled"
                                                            ? "No active provider assignment"
                                                            : "Searching for an available provider..."}
                                                    </div>
                                                )}

                                            </div>

                                            {/* ADDRESS */}

                                            <div className="order-detail-item mb-3">

                                                <div className="order-detail-label">
                                                    SERVICE ADDRESS
                                                </div>

                                                <div className="order-detail-value">
                                                    {booking.address || "N/A"}
                                                </div>

                                            </div>

                                            {/* AMOUNT */}

                                            <div className="order-detail-item mb-3">

                                                <div className="d-flex justify-content-between align-items-center">

                                                    <span className="order-detail-label mb-0">
                                                        TOTAL AMOUNT
                                                    </span>

                                                    <strong className="order-price">
                                                        {formatMoney(booking.totalAmount)}
                                                    </strong>

                                                </div>

                                            </div>

                                            {/* START OTP */}

                                            {booking.status === "accepted" &&
                                                booking.startOTP &&
                                                !booking.startOtpVerified && (
                                                    <div className="order-otp mb-3">

                                                        <div className="fw-bold text-success">
                                                            🔐 Start Service OTP
                                                        </div>

                                                        <div className="small text-muted mt-1">
                                                            Share when the provider arrives
                                                            and is ready to start.
                                                        </div>

                                                        <div className="order-otp-code">
                                                            {booking.startOTP}
                                                        </div>

                                                    </div>
                                                )}

                                            {/* COMPLETION OTP */}

                                            {booking.status === "in_progress" && (
                                                <div className="order-otp mb-3">

                                                    <div className="fw-bold text-success">
                                                        🔐 Completion OTP
                                                    </div>

                                                    {booking.completionOTP &&
                                                        !booking.completionOtpVerified ? (
                                                        <>
                                                            <div className="small text-muted mt-1">
                                                                Share only after the service
                                                                has been completed.
                                                            </div>

                                                            <div className="order-otp-code">
                                                                {booking.completionOTP}
                                                            </div>
                                                        </>
                                                    ) : (
                                                        <div className="small text-muted mt-2">
                                                            Completion code is not available yet.
                                                        </div>
                                                    )}

                                                </div>
                                            )}

                                            {/* COMPLETED AND REVIEW */}

                                            {booking.status === "completed" && (
                                                <div className="mb-3">

                                                    <div className="alert alert-success py-2 mb-2">
                                                        ✓ Your service has been completed.
                                                    </div>

                                                    {booking.reviewSubmitted ? (
                                                        <div className="alert alert-info py-2 mb-0">
                                                            ⭐ Thank you! You have already submitted your review.

                                                            {booking.review?.rating && (
                                                                <div className="mt-1">
                                                                    Your rating: {"★".repeat(booking.review.rating)}
                                                                </div>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <button
                                                            className="order-review-btn"
                                                            onClick={() => {
                                                                setReviewTarget(booking);
                                                                setReviewRating(0);
                                                                setReviewComment("");
                                                                setReviewError("");
                                                            }}
                                                        >
                                                            ⭐ Rate & Review This Service
                                                        </button>
                                                    )}

                                                </div>
                                            )}

                                            {/* CANCELLED */}

                                            {booking.status === "cancelled" && (
                                                <div className="alert alert-danger py-2 mb-3">
                                                    This booking has been cancelled.
                                                </div>
                                            )}

                                            {/* CANCEL BUTTON */}

                                            {canCancel(booking.status) && (
                                                <button
                                                    className="order-cancel-btn"
                                                    onClick={() =>
                                                        setCancelTarget(booking)
                                                    }
                                                    disabled={cancellingId === booking._id}
                                                >
                                                    ✕ Cancel This Booking
                                                </button>
                                            )}

                                        </div>
                                    )}

                                </div>
                            );
                        })}

                    </div>
                )}

            </div>

            {/* CANCELLATION CONFIRMATION MODAL */}

            {cancelTarget && (
                <div
                    className="order-modal-backdrop"
                    onClick={() => {
                        if (!cancellingId) setCancelTarget(null);
                    }}
                >
                    <div
                        className="order-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="text-center mb-3">

                            <div className="fs-1 mb-2">⚠️</div>

                            <h5 className="fw-bold">
                                Cancel this order?
                            </h5>

                            <p className="text-muted small">
                                Are you sure you want to cancel
                                <strong> {cancelTarget.serviceName} </strong>?
                            </p>

                        </div>

                        <div className="d-flex gap-2">

                            <button
                                className="btn btn-light border flex-fill"
                                disabled={cancellingId === cancelTarget._id}
                                onClick={() => setCancelTarget(null)}
                            >
                                Go Back
                            </button>

                            <button
                                className="btn btn-danger flex-fill"
                                disabled={cancellingId === cancelTarget._id}
                                onClick={handleCancelBooking}
                            >
                                {cancellingId === cancelTarget._id
                                    ? "Cancelling..."
                                    : "Yes, Cancel"}
                            </button>

                        </div>

                    </div>
                </div>
            )}

            {/* REVIEW MODAL */}

            {reviewTarget && (
                <div
                    className="order-modal-backdrop"
                    onClick={() => {
                        if (!submittingReview) {
                            setReviewTarget(null);
                            setReviewError("");
                        }
                    }}
                >
                    <div
                        className="order-review-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="text-center mb-3">

                            <div className="fs-1 mb-2">⭐</div>

                            <h5 className="fw-bold">
                                Rate Your Experience
                            </h5>

                            <p className="text-muted small mb-1">
                                How was your experience with
                            </p>

                            <div className="fw-bold text-success">
                                {reviewTarget.serviceName || "This Service"}
                            </div>

                            <p className="text-muted small mt-2 mb-0">
                                Your rating will contribute to both the
                                service and provider ratings.
                            </p>

                        </div>

                        <form onSubmit={handleSubmitReview}>

                            {/* STAR RATING */}

                            <div className="order-review-stars">

                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        className={`order-review-star ${
                                            star <= reviewRating ? "active" : ""
                                        }`}
                                        onClick={() => setReviewRating(star)}
                                        aria-label={`Rate ${star} out of 5`}
                                        disabled={submittingReview}
                                    >
                                        ★
                                    </button>
                                ))}

                            </div>

                            <div className="text-center small text-muted mb-3">
                                {reviewRating === 0
                                    ? "Select your rating"
                                    : `${reviewRating} out of 5 stars`}
                            </div>

                            {/* WRITTEN FEEDBACK */}

                            <label className="form-label fw-semibold small">
                                Write Your Review
                            </label>

                            <textarea
                                className="order-review-textarea"
                                placeholder="Tell us about your service experience..."
                                value={reviewComment}
                                onChange={(e) =>
                                    setReviewComment(e.target.value)
                                }
                                maxLength={1000}
                                required
                                disabled={submittingReview}
                            />

                            <div className="text-end text-muted small mt-1 mb-3">
                                {reviewComment.length}/1000
                            </div>

                            {reviewError && (
                                <div className="alert alert-danger py-2 small">
                                    {reviewError}
                                </div>
                            )}

                            {/* ACTION BUTTONS */}

                            <div className="d-flex gap-2">

                                <button
                                    type="button"
                                    className="btn btn-light border flex-fill"
                                    disabled={submittingReview}
                                    onClick={() => {
                                        setReviewTarget(null);
                                        setReviewError("");
                                    }}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="btn btn-success flex-fill"
                                    disabled={
                                        submittingReview ||
                                        reviewRating === 0 ||
                                        !reviewComment.trim()
                                    }
                                >
                                    {submittingReview
                                        ? "Submitting..."
                                        : "Submit Review"}
                                </button>

                            </div>

                        </form>

                    </div>
                </div>
            )}

        </div>
    );
};

export default MyBookingPage;
