
import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import "./ServiceProviderPage.css";
const providerApi = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api/provider`,
    withCredentials: true,
});

const menuItems = [
    { id: "overview", label: "Overview", icon: "▦" },
    { id: "current", label: "Current Booking", icon: "▣" },
    { id: "history", label: "Booking History", icon: "◷" },
    { id: "categories", label: "My Services", icon: "⚙" },
    { id: "profile", label: "Profile", icon: "◉" },
];

const CURRENT_STATUSES = [
    "pending",
    "accepted",
    "in_progress",
    "upcoming",
];

const HISTORY_STATUSES = ["completed", "cancelled"];

/* ========================= HELPERS ========================= */

function getBookingId(booking) {
    return booking?._id || booking?.id || "";
}

function getCustomer(booking) {
    return (
        booking?.user?.fullname ||
        booking?.user?.name ||
        booking?.fullname ||
        "Customer"
    );
}

function getService(booking) {
    return booking?.service?.name || booking?.serviceName || "Service";
}

function getAmount(booking) {
    return booking?.totalAmount ?? booking?.amount ?? 0;
}

function getPaymentStatus(booking) {
    return booking?.paymentStatus || "pending";
}

function formatMoney(value) {
    return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function prettyStatus(value) {
    return String(value || "pending")
        .replaceAll("_", " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

function getProviderCategories(provider) {
    if (!Array.isArray(provider?.categories)) return [];

    return provider.categories
        .filter((category) => typeof category === "string")
        .map((category) => category.trim())
        .filter(Boolean);
}

/* ========================= BADGES ========================= */

function StatusBadge({ status }) {
    const normalized = String(status || "pending").toLowerCase();

    const badgeStyles = {
        pending: "text-bg-secondary",
        accepted: "text-bg-primary",
        upcoming: "text-bg-warning",
        in_progress: "text-bg-warning",
        completed: "text-bg-success",
        cancelled: "text-bg-danger",
    };

    return (
        <span
            className={`badge rounded-pill px-3 py-2 fw-semibold text-nowrap flex-shrink-0 ${badgeStyles[normalized] || "text-bg-secondary"
                }`}
            style={{
                fontSize: "0.72rem",
                letterSpacing: "0.2px",
                lineHeight: 1.2,
            }}
        >
            {prettyStatus(status)}
        </span>
    );
}

function PaymentBadge({ status }) {
    const normalized = String(status || "pending").toLowerCase();

    const badgeStyles = {
        paid: "text-bg-success",
        pending: "text-bg-warning",
        failed: "text-bg-danger",
        refunded: "text-bg-info",
    };

    return (
        <span
            className={`badge rounded-pill px-3 py-2 fw-semibold text-nowrap flex-shrink-0 ${badgeStyles[normalized] || "text-bg-secondary"
                }`}
            style={{
                fontSize: "0.72rem",
                letterSpacing: "0.2px",
                lineHeight: 1.2,
            }}
        >
            {prettyStatus(status)}
        </span>
    );
}

/* ========================= STAR RATING ========================= */

function StarRating({ rating = 0, size = "normal" }) {
    const value = Math.max(0, Math.min(5, Number(rating) || 0));
    const roundedValue = Math.round(value);

    const sizeClass = {
        small: "fs-6",
        normal: "fs-5",
        large: "fs-4",
    }[size] || "fs-5";

    return (
        <span
            className={`text-warning ${sizeClass} text-nowrap`}
            aria-label={`${value.toFixed(1)} out of 5 stars`}
            title={`${value.toFixed(1)} out of 5`}
        >
            {"★".repeat(roundedValue)}
            <span className="text-secondary opacity-50">
                {"★".repeat(5 - roundedValue)}
            </span>
        </span>
    );
}

/* ========================= COMMON COMPONENTS ========================= */

function Avatar({ name, size = 42 }) {
    return (
        <div
            className="rounded-circle bg-success-subtle text-success fw-bold d-flex align-items-center justify-content-center flex-shrink-0"
            style={{
                width: size,
                height: size,
                minWidth: size,
                fontSize: size * 0.4,
            }}
        >
            {(name || "P").charAt(0).toUpperCase()}
        </div>
    );
}

function Card({ title, action, children, className = "" }) {
    return (
        <div className={`card border-0 shadow-sm rounded-4 ${className}`}>
            {(title || action) && (
                <div className="card-header bg-white border-0 rounded-top-4 px-3 px-md-4 pt-3 pt-md-4">
                    <div className="d-flex justify-content-between align-items-center gap-2 flex-wrap">
                        {title && (
                            <h5 className="mb-0 fw-semibold">
                                {title}
                            </h5>
                        )}

                        {action}
                    </div>
                </div>
            )}

            <div className="card-body px-3 px-md-4 pb-3 pb-md-4">
                {children}
            </div>
        </div>
    );
}

/* ========================= MY SERVICES ========================= */

function ProviderCategories({ categories = [] }) {
    const assignedCategories = Array.isArray(categories)
        ? categories.filter(
            (category) =>
                typeof category === "string" && category.trim()
        )
        : [];

    return (
        <div className="container-fluid px-3 px-md-4 py-4">
            <div className="mb-4">
                <small className="text-success fw-semibold">
                    YOUR EXPERTISE
                </small>

                <h1 className="h3 fw-bold mt-1 mb-1">
                    My Services
                </h1>

                <p className="text-muted mb-0">
                    These are the service categories assigned to your account.
                </p>
            </div>

            <Card
                title="Assigned Categories"
                action={
                    <span className="badge rounded-pill text-bg-success px-3 py-2">
                        {assignedCategories.length}{" "}
                        {assignedCategories.length === 1
                            ? "Category"
                            : "Categories"}
                    </span>
                }
            >
                {assignedCategories.length === 0 ? (
                    <div className="text-center py-5">
                        <div
                            className="rounded-circle bg-light d-inline-flex align-items-center justify-content-center mb-3"
                            style={{
                                width: 70,
                                height: 70,
                                fontSize: 30,
                            }}
                        >
                            ⚙
                        </div>

                        <h5 className="fw-semibold">
                            No categories assigned yet
                        </h5>

                        <p className="text-muted mb-0">
                            Your service categories will appear here once
                            they have been assigned to your provider account.
                        </p>
                    </div>
                ) : (
                    <>
                        <p className="text-muted small mb-3">
                            You are eligible to receive bookings for the
                            following categories.
                        </p>

                        <div className="row g-3">
                            {assignedCategories.map((category, index) => (
                                <div
                                    className="col-12 col-sm-6 col-lg-4"
                                    key={`${category}-${index}`}
                                >
                                    <div className="border rounded-3 p-3 h-100 d-flex align-items-center gap-3">
                                        <div
                                            className="rounded-3 bg-success-subtle text-success d-flex align-items-center justify-content-center flex-shrink-0"
                                            style={{
                                                width: 45,
                                                height: 45,
                                                fontSize: 20,
                                            }}
                                        >
                                            ✓
                                        </div>

                                        <div className="min-w-0">
                                            <div className="fw-semibold text-break">
                                                {category}
                                            </div>

                                            <small className="text-muted">
                                                Assigned service
                                            </small>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </Card>

            <div className="alert alert-info rounded-3 mt-4 mb-0">
                <strong>Note:</strong> Your assigned categories are managed
                by HomiGo administration. Contact the administrator if you
                need to add or change a category.
            </div>
        </div>
    );
}

/* ========================= SIDEBAR ========================= */

function Sidebar({
    providerName,
    activePage,
    goTo,
    availability,
    toggleAvailability,
    open,
    logout,
}) {
    return (
        <>
            <aside
                className={`bg-white border-end position-fixed top-0 bottom-0 start-0 z-3 ${open ? "d-block" : "d-none"
                    } d-lg-block`}
                style={{
                    width: 250,
                    overflowY: "auto",
                }}
            >
                <div className="d-flex flex-column min-vh-100 p-3">
                    <div className="d-flex align-items-center gap-2 px-2 mb-4">
                        <img
                            src="/media/images/HomiGoLogo.png"
                            alt="HomiGo"
                            style={{
                                width: 38,
                                height: 38,
                                objectFit: "contain",
                            }}
                        />

                        <span className="fs-4 fw-bold">HomiGo</span>
                    </div>

                    <div className="d-flex align-items-center gap-2 px-2 mb-4">
                        <Avatar name={providerName} />

                        <div className="min-w-0">
                            <div className="fw-semibold text-truncate">
                                {providerName}
                            </div>

                            <small className="text-muted">
                                Service Provider
                            </small>
                        </div>
                    </div>

                    <div className="border rounded-3 p-3 mb-3">
                        <div className="d-flex justify-content-between align-items-center gap-2">
                            <div className="min-w-0">
                                <div className="small fw-semibold">
                                    {availability
                                        ? "Available"
                                        : "Not available"}
                                </div>

                                <small className="text-muted">
                                    {availability
                                        ? "Accepting bookings"
                                        : "Bookings paused"}
                                </small>
                            </div>

                            <div className="form-check form-switch m-0 flex-shrink-0">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    role="switch"
                                    checked={availability}
                                    onChange={toggleAvailability}
                                />
                            </div>
                        </div>
                    </div>

                    <nav className="nav nav-pills flex-column gap-1">
                        {menuItems.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                className={`nav-link text-start d-flex align-items-center gap-3 ${activePage === item.id
                                        ? "active"
                                        : "text-dark"
                                    }`}
                                onClick={() => goTo(item.id)}
                            >
                                <span>{item.icon}</span>
                                <span>{item.label}</span>
                            </button>
                        ))}
                    </nav>

                    <div className="mt-auto pt-4">
                        <button
                            type="button"
                            className="btn btn-light w-100 text-start mb-2"
                            onClick={() => (window.location.href = "/")}
                        >
                            ← Back to HomiGo
                        </button>

                        <button
                            type="button"
                            className="btn btn-outline-danger w-100"
                            onClick={logout}
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </aside>

            {open && (
                <div
                    className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-25 z-2 d-lg-none"
                    onClick={() => goTo(activePage)}
                />
            )}
        </>
    );
}

/* ========================= TOPBAR ========================= */

function Topbar({
    providerName,
    availability,
    toggleAvailability,
    openMenu,
    notificationCount,
    notificationOpen,
    setNotificationOpen,
    currentBookings,
    goTo,
}) {
    return (
        <header className="bg-white border-bottom sticky-top">
            <div className="container-fluid px-3 px-md-4">
                <div className="d-flex align-items-center justify-content-between gap-3 py-3">
                    <div className="d-flex align-items-center gap-2">
                        <button
                            type="button"
                            className="btn btn-light d-lg-none"
                            onClick={openMenu}
                        >
                            ☰
                        </button>

                        <div>
                            <div className="fw-semibold">
                                Provider Dashboard
                            </div>

                            <small className="text-muted d-none d-sm-block">
                                Manage your bookings
                            </small>
                        </div>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                        <button
                            type="button"
                            className="btn btn-sm d-none d-sm-inline-block"
                            onClick={toggleAvailability}
                        >
                            <span
                                className={`badge rounded-pill px-3 py-2 ${availability
                                        ? "text-bg-success"
                                        : "text-bg-secondary"
                                    }`}
                            >
                                {availability
                                    ? "Available"
                                    : "Not Available"}
                            </span>
                        </button>

                        <div className="position-relative">
                            <button
                                type="button"
                                className="btn btn-light position-relative"
                                onClick={() =>
                                    setNotificationOpen((value) => !value)
                                }
                                aria-label="Notifications"
                            >
                                🔔

                                {notificationCount > 0 && (
                                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill text-bg-danger">
                                        {notificationCount}
                                    </span>
                                )}
                            </button>

                            {notificationOpen && (
                                <div
                                    className="position-absolute end-0 mt-2 bg-white border rounded-3 shadow p-3"
                                    style={{
                                        width: "min(300px, calc(100vw - 30px))",
                                        zIndex: 1100,
                                    }}
                                >
                                    <div className="fw-semibold">
                                        Notifications
                                    </div>

                                    <hr className="my-2" />

                                    {currentBookings.length === 0 ? (
                                        <small className="text-muted">
                                            No current bookings.
                                        </small>
                                    ) : (
                                        <>
                                            <small className="text-muted d-block mb-2">
                                                You have {currentBookings.length} current booking
                                                {currentBookings.length > 1 ? "s" : ""}.
                                            </small>

                                            {currentBookings
                                                .slice(0, 3)
                                                .map((booking) => (
                                                    <button
                                                        type="button"
                                                        key={getBookingId(booking)}
                                                        className="border rounded-2 p-2 mb-2 w-100 text-start bg-white"
                                                        onClick={() => {
                                                            setNotificationOpen(false);
                                                            goTo("current");
                                                        }}
                                                    >
                                                        <div className="fw-semibold small">
                                                            {getService(booking)}
                                                        </div>

                                                        <div className="small text-muted">
                                                            {getCustomer(booking)}
                                                        </div>
                                                    </button>
                                                ))}
                                        </>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="d-none d-md-flex align-items-center gap-2">
                            <Avatar name={providerName} size={38} />

                            <div>
                                <div className="small fw-semibold">
                                    {providerName}
                                </div>

                                <small className="text-muted">
                                    Provider
                                </small>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}

/* ========================= OVERVIEW ========================= */

function Overview({
    providerName,
    dashboard,
    currentBookings,
    goTo,
    categories,
}) {
    const stats = dashboard?.stats || {};
    const recentBookings = dashboard?.recentBookings || [];
    const recentEarnings = dashboard?.recentEarnings || [];
    const recentReviews = dashboard?.recentReviews || [];

    // Supports both top-level and nested backend response fields.
    const rating = Number(
        dashboard?.rating ?? stats.rating ?? 0
    );

    const totalReviews = Number(
        dashboard?.totalReviews ?? stats.totalReviews ?? 0
    );

    const firstName = (providerName || "Provider").split(" ")[0];

    return (
        <div className="container-fluid px-3 px-md-4 py-4">
            {/* PAGE HEADER */}

            <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
                <div>
                    <small className="text-success fw-semibold">
                        DASHBOARD
                    </small>

                    <h1 className="h3 fw-bold mt-1 mb-1">
                        Welcome back, {firstName}!
                    </h1>

                    <p className="text-muted mb-0">
                        Here is your booking and earnings overview.
                    </p>
                </div>

                <button
                    type="button"
                    className="btn btn-success rounded-3"
                    onClick={() => goTo("current")}
                >
                    View Current Booking
                </button>
            </div>

            {/* DASHBOARD STATISTICS */}

            <div className="row g-3 mb-4">
                {[
                    [
                        "Total Earnings",
                        formatMoney(stats.totalEarnings),
                        "Completed and paid bookings",
                    ],
                    [
                        "Pending Payment",
                        formatMoney(stats.pendingPayment),
                        "Completed bookings awaiting payment",
                    ],
                    [
                        "Total Bookings",
                        stats.totalBookings || 0,
                        "Assigned bookings",
                    ],
                    [
                        "Completed Jobs",
                        stats.completedBookings || 0,
                        "Successfully completed bookings",
                    ],
                    [
                        "Current Bookings",
                        currentBookings.length,
                        "Active assigned work",
                    ],
                ].map(([label, value, sub]) => (
                    <div
                        className="col-12 col-sm-6 col-xl-4"
                        key={label}
                    >
                        <div className="card border-0 shadow-sm rounded-4 h-100">
                            <div className="card-body p-3 p-md-4">
                                <small className="text-muted fw-medium">
                                    {label}
                                </small>

                                <div className="h3 fw-bold mb-1 mt-2">
                                    {value}
                                </div>

                                <small className="text-success">
                                    {sub}
                                </small>
                            </div>
                        </div>
                    </div>
                ))}

                {/* CUSTOMER RATING */}

                <div className="col-12 col-sm-6 col-xl-4">
                    <div className="card border-0 shadow-sm rounded-4 h-100">
                        <div className="card-body p-3 p-md-4">
                            <small className="text-muted fw-medium">
                                Average Customer Rating
                            </small>

                            <div className="d-flex align-items-center gap-2 mt-2 mb-1">
                                <span className="h3 fw-bold mb-0">
                                    {rating.toFixed(1)}
                                </span>

                                <span className="text-muted">
                                    / 5
                                </span>
                            </div>

                            <div className="mb-2">
                                <StarRating
                                    rating={rating}
                                    size="small"
                                />
                            </div>

                            <small className="text-success">
                                {totalReviews} customer reviews
                            </small>
                        </div>
                    </div>
                </div>
            </div>

            {/* ASSIGNED CATEGORIES */}

            <Card
                title="My Service Categories"
                action={
                    <button
                        type="button"
                        className="btn btn-sm btn-outline-success rounded-pill px-3"
                        onClick={() => goTo("categories")}
                    >
                        View All
                    </button>
                }
                className="mb-4"
            >
                {categories.length === 0 ? (
                    <p className="text-muted mb-0">
                        No service categories have been assigned to you yet.
                    </p>
                ) : (
                    <div className="d-flex flex-wrap gap-2">
                        {categories.slice(0, 6).map((category, index) => (
                            <span
                                key={`${category}-${index}`}
                                className="badge rounded-pill text-bg-success px-3 py-2"
                            >
                                {category}
                            </span>
                        ))}

                        {categories.length > 6 && (
                            <button
                                type="button"
                                className="btn btn-sm btn-link text-success text-decoration-none"
                                onClick={() => goTo("categories")}
                            >
                                +{categories.length - 6} more
                            </button>
                        )}
                    </div>
                )}
            </Card>

            {/* RECENT EARNINGS */}

            <Card
                title="Recent Earnings"
                action={
                    <span className="badge rounded-pill text-bg-success px-3 py-2">
                        {recentEarnings.length} Recent
                    </span>
                }
                className="mb-4"
            >
                {recentEarnings.length === 0 ? (
                    <div className="text-center py-4">
                        <div className="fs-2 mb-2">₹</div>

                        <h6 className="fw-semibold">
                            No earnings yet
                        </h6>

                        <p className="text-muted small mb-0">
                            Your earnings will appear here after a booking
                            is completed and its payment is marked as paid.
                        </p>
                    </div>
                ) : (
                    recentEarnings.map((earning) => (
                        <div
                            key={earning.id}
                            className="d-flex justify-content-between align-items-center gap-3 border-bottom py-3"
                        >
                            <div className="min-w-0">
                                <div className="fw-semibold text-truncate">
                                    {earning.serviceName}
                                </div>

                                <small className="text-muted d-block">
                                    {earning.customerName}
                                </small>

                                <small className="text-muted">
                                    {formatDate(earning.bookingDate)}
                                </small>
                            </div>

                            <div className="text-end flex-shrink-0">
                                <div className="fw-bold text-success">
                                    +{formatMoney(earning.providerEarnings)}
                                </div>

                                <small className="text-muted">
                                    Earned
                                </small>
                            </div>
                        </div>
                    ))
                )}
            </Card>

            {/* CUSTOMER REVIEWS */}

            <Card
                title="Customer Reviews"
                action={
                    <span className="badge rounded-pill text-bg-success px-3 py-2">
                        {totalReviews} Total
                    </span>
                }
                className="mb-4"
            >
                {recentReviews.length === 0 ? (
                    <div className="text-center py-5">
                        <div className="fs-1 mb-2 text-warning">
                            ☆
                        </div>

                        <h6 className="fw-semibold">
                            No reviews yet
                        </h6>

                        <p className="text-muted small mb-0">
                            Customer reviews will appear here after they rate
                            your completed services.
                        </p>
                    </div>
                ) : (
                    <div>
                        {recentReviews.map((review) => (
                            <div
                                key={review.id}
                                className="border-bottom py-3"
                            >
                                <div className="d-flex justify-content-between align-items-start gap-3">
                                    <div className="d-flex align-items-center gap-2 flex-grow-1 min-w-0">
                                        <Avatar
                                            name={review.customerName || "Customer"}
                                            size={42}
                                        />

                                        <div className="min-w-0">
                                            <div className="fw-semibold text-truncate">
                                                {review.customerName || "Customer"}
                                            </div>

                                            <small className="text-muted d-block text-truncate">
                                                {review.serviceName || "Service"}
                                            </small>
                                        </div>
                                    </div>

                                    <div className="text-end flex-shrink-0">
                                        <StarRating
                                            rating={review.rating}
                                            size="small"
                                        />

                                        <div className="small fw-semibold mt-1">
                                            {Number(review.rating || 0).toFixed(1)} / 5
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-2">
                                    <p className="text-muted small mb-1 text-break">
                                        {review.comment ||
                                            "No written feedback provided."}
                                    </p>

                                    <small className="text-muted">
                                        {formatDate(review.createdAt)}
                                    </small>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </Card>

            {/* CURRENT AND RECENT BOOKINGS */}

            <div className="row g-3">
                <div className="col-12 col-xl-7">
                    <Card title="Current Booking">
                        {currentBookings.length === 0 ? (
                            <div className="text-muted py-4">
                                No current booking.
                            </div>
                        ) : (
                            currentBookings.slice(0, 3).map((booking) => (
                                <div
                                    key={getBookingId(booking)}
                                    className="d-flex align-items-center gap-3 border-bottom py-3"
                                >
                                    <Avatar name={getCustomer(booking)} />

                                    <div className="flex-grow-1 min-w-0">
                                        <div className="fw-semibold text-truncate">
                                            {getService(booking)}
                                        </div>

                                        <small className="text-muted d-block text-truncate">
                                            {getCustomer(booking)} ·{" "}
                                            {formatDate(booking.bookingDate)}
                                        </small>
                                    </div>

                                    <div className="text-end flex-shrink-0">
                                        <div className="fw-semibold mb-2">
                                            {formatMoney(getAmount(booking))}
                                        </div>

                                        <StatusBadge status={booking.status} />
                                    </div>
                                </div>
                            ))
                        )}

                        {currentBookings.length > 0 && (
                            <button
                                type="button"
                                className="btn btn-sm btn-outline-success rounded-pill mt-3 px-3"
                                onClick={() => goTo("current")}
                            >
                                Open Current Booking
                            </button>
                        )}
                    </Card>
                </div>

                <div className="col-12 col-xl-5">
                    <Card
                        title="Recent Bookings"
                        action={
                            <button
                                type="button"
                                className="btn btn-sm btn-link text-success p-0 text-decoration-none"
                                onClick={() => goTo("history")}
                            >
                                View history
                            </button>
                        }
                    >
                        {recentBookings.length === 0 ? (
                            <p className="text-muted mb-0">
                                No bookings yet.
                            </p>
                        ) : (
                            recentBookings.slice(0, 5).map((booking) => (
                                <div
                                    key={getBookingId(booking)}
                                    className="d-flex align-items-center gap-2 border-bottom py-3"
                                >
                                    <Avatar
                                        name={getCustomer(booking)}
                                        size={36}
                                    />

                                    <div className="flex-grow-1 min-w-0">
                                        <div className="small fw-semibold text-truncate">
                                            {getService(booking)}
                                        </div>

                                        <small className="text-muted text-truncate d-block">
                                            {getCustomer(booking)}
                                        </small>
                                    </div>

                                    <div className="text-end flex-shrink-0">
                                        <div className="small fw-semibold mb-1">
                                            {formatMoney(getAmount(booking))}
                                        </div>

                                        <StatusBadge status={booking.status} />
                                    </div>
                                </div>
                            ))
                        )}
                    </Card>
                </div>
            </div>
        </div>
    );
}

/* ========================= CURRENT BOOKING CARD ========================= */

function CurrentBookingCard({
    booking,
    onSaveBilling,
    onStatusChange,
    onVerifyOTP,
    saving,
}) {
    const [amount, setAmount] = useState(String(getAmount(booking)));
    const [paymentStatus, setPaymentStatus] = useState(
        getPaymentStatus(booking)
    );

    const [otpAction, setOtpAction] = useState("");
    const [otp, setOtp] = useState("");

    useEffect(() => {
        setAmount(String(getAmount(booking)));
        setPaymentStatus(getPaymentStatus(booking));
    }, [
        getBookingId(booking),
        booking.totalAmount,
        booking.amount,
        booking.paymentStatus,
    ]);

    const handleSave = () => {
        const numericAmount = Number(amount);

        if (!Number.isFinite(numericAmount) || numericAmount < 0) {
            window.alert("Please enter a valid booking amount.");
            return;
        }

        onSaveBilling(
            getBookingId(booking),
            numericAmount,
            paymentStatus
        );
    };

    const handleVerifyOTP = async () => {
        if (!/^\d{6}$/.test(otp)) {
            window.alert("Please enter a valid 6-digit OTP.");
            return;
        }

        const verified = await onVerifyOTP(
            getBookingId(booking),
            otpAction,
            otp
        );

        if (verified) {
            setOtp("");
            setOtpAction("");
        }
    };

    return (
        <div className="card border-0 shadow-sm rounded-4 mb-3">
            <div className="card-body p-3 p-md-4">
                <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap">
                    <div className="min-w-0">
                        <small className="text-success fw-semibold">
                            CURRENT BOOKING
                        </small>

                        <h2 className="h4 fw-bold mt-1 mb-1 text-break">
                            {getService(booking)}
                        </h2>

                        <small className="text-muted">
                            Booking #
                            {String(getBookingId(booking))
                                .slice(-6)
                                .toUpperCase()}
                        </small>
                    </div>

                    <StatusBadge status={booking.status} />
                </div>

                <hr />

                <div className="row g-3">
                    <div className="col-12 col-md-6">
                        <div className="small text-muted">
                            Customer
                        </div>

                        <div className="fw-semibold text-break">
                            {getCustomer(booking)}
                        </div>

                        {booking.user?.phoneNo && (
                            <small className="text-muted">
                                {booking.user.phoneNo}
                            </small>
                        )}
                    </div>

                    <div className="col-12 col-md-6">
                        <div className="small text-muted">
                            Date & Time
                        </div>

                        <div className="fw-semibold">
                            {formatDate(booking.bookingDate)} ·{" "}
                            {booking.bookingTime || "—"}
                        </div>
                    </div>

                    <div className="col-12">
                        <div className="small text-muted">
                            Address
                        </div>

                        <div className="fw-semibold text-break">
                            {booking.address || "—"}
                        </div>
                    </div>
                </div>

                {/* BILLING */}

                <div className="row g-3 mt-1">
                    <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold">
                            Booking Amount
                        </label>

                        <div className="input-group">
                            <span className="input-group-text">₹</span>

                            <input
                                type="number"
                                min="0"
                                step="1"
                                className="form-control"
                                value={amount}
                                onChange={(event) =>
                                    setAmount(event.target.value)
                                }
                                disabled={booking.status === "completed"}
                            />
                        </div>

                        {booking.status === "completed" && (
                            <small className="text-muted">
                                Amount is locked after completion.
                            </small>
                        )}
                    </div>

                    <div className="col-12 col-md-6">
                        <label className="form-label fw-semibold">
                            Payment Status
                        </label>

                        <select
                            className="form-select"
                            value={paymentStatus}
                            onChange={(event) =>
                                setPaymentStatus(event.target.value)
                            }
                        >
                            <option value="pending">Pending</option>
                            <option value="paid">Paid</option>
                            <option value="failed">Failed</option>
                            <option value="refunded">Refunded</option>
                        </select>

                        <small className="text-muted">
                            Saved:{" "}
                            <strong>
                                {prettyStatus(getPaymentStatus(booking))}
                            </strong>
                        </small>
                    </div>
                </div>

                {/* OTP VERIFICATION */}

                {otpAction && (
                    <div className="border rounded-3 p-3 mt-4 bg-light">
                        <h6 className="fw-bold mb-2">
                            {otpAction === "start"
                                ? "Verify Start OTP"
                                : "Verify Completion OTP"}
                        </h6>

                        <p className="small text-muted mb-3">
                            {otpAction === "start"
                                ? "Ask the customer for their Start OTP before beginning the service."
                                : "Ask the customer for their Completion OTP to finish the service."}
                        </p>

                        <div className="row g-2 align-items-end">
                            <div className="col-12 col-md-7">
                                <label className="form-label fw-semibold">
                                    Enter 6-digit OTP
                                </label>

                                <input
                                    type="text"
                                    className="form-control text-center fw-bold"
                                    placeholder="Enter OTP"
                                    value={otp}
                                    maxLength={6}
                                    inputMode="numeric"
                                    autoComplete="one-time-code"
                                    onChange={(event) =>
                                        setOtp(
                                            event.target.value
                                                .replace(/\D/g, "")
                                                .slice(0, 6)
                                        )
                                    }
                                />
                            </div>

                            <div className="col-12 col-md-5 d-flex gap-2">
                                <button
                                    type="button"
                                    className="btn btn-success flex-grow-1"
                                    disabled={saving || otp.length !== 6}
                                    onClick={handleVerifyOTP}
                                >
                                    {saving ? "Verifying..." : "Verify OTP"}
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    disabled={saving}
                                    onClick={() => {
                                        setOtpAction("");
                                        setOtp("");
                                    }}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* ACTION BUTTONS */}

                <div className="d-flex justify-content-between align-items-center gap-3 flex-wrap mt-4">
                    <div>
                        <small className="text-muted d-block">
                            Current saved amount
                        </small>

                        <strong className="fs-5">
                            {formatMoney(getAmount(booking))}
                        </strong>
                    </div>

                    <div className="d-flex gap-2 flex-wrap">
                        {booking.status === "accepted" && !otpAction && (
                            <button
                                type="button"
                                className="btn btn-success"
                                disabled={saving}
                                onClick={() => {
                                    setOtpAction("start");
                                    setOtp("");
                                }}
                            >
                                Start Service
                            </button>
                        )}

                        {booking.status === "in_progress" && !otpAction && (
                            <button
                                type="button"
                                className="btn btn-success"
                                disabled={saving}
                                onClick={() => {
                                    setOtpAction("completion");
                                    setOtp("");
                                }}
                            >
                                Mark Completed
                            </button>
                        )}

                        {!["completed", "cancelled"].includes(booking.status) && (
                            <button
                                type="button"
                                className="btn btn-outline-danger"
                                disabled={saving}
                                onClick={() =>
                                    onStatusChange(
                                        getBookingId(booking),
                                        "cancelled"
                                    )
                                }
                            >
                                Cancel
                            </button>
                        )}

                        <button
                            type="button"
                            className="btn btn-primary"
                            disabled={saving}
                            onClick={handleSave}
                        >
                            {saving
                                ? "Saving..."
                                : "Save Amount & Payment"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ========================= CURRENT BOOKINGS PAGE ========================= */

function CurrentBookingsPage({
    bookings,
    onSaveBilling,
    onStatusChange,
    onVerifyOTP,
    savingId,
}) {
    return (
        <div className="container-fluid px-3 px-md-4 py-4">
            <div className="mb-4">
                <small className="text-success fw-semibold">
                    ACTIVE WORK
                </small>

                <h1 className="h3 fw-bold mt-1 mb-1">
                    Current Booking
                </h1>

                <p className="text-muted mb-0">
                    Assigned bookings appear here automatically.
                </p>
            </div>

            {bookings.length === 0 ? (
                <Card>
                    <div className="text-center py-5">
                        <div className="display-6 mb-2">✓</div>

                        <h5>No current booking</h5>

                        <p className="text-muted mb-0">
                            New assigned bookings will appear here.
                        </p>
                    </div>
                </Card>
            ) : (
                bookings.map((booking) => (
                    <CurrentBookingCard
                        key={getBookingId(booking)}
                        booking={booking}
                        onSaveBilling={onSaveBilling}
                        onStatusChange={onStatusChange}
                        onVerifyOTP={onVerifyOTP}
                        saving={savingId === getBookingId(booking)}
                    />
                ))
            )}
        </div>
    );
}

/* ========================= BOOKING HISTORY ========================= */

function BookingHistoryPage({ bookings }) {
    return (
        <div className="container-fluid px-3 px-md-4 py-4">
            <div className="mb-4">
                <small className="text-success fw-semibold">
                    PAST WORK
                </small>

                <h1 className="h3 fw-bold mt-1 mb-1">
                    Booking History
                </h1>

                <p className="text-muted mb-0">
                    Completed and cancelled bookings.
                </p>
            </div>

            <Card>
                <div className="table-responsive">
                    <table className="table align-middle mb-0">
                        <thead>
                            <tr>
                                <th>Booking</th>
                                <th>Customer</th>
                                <th>Service</th>
                                <th>Date & Time</th>
                                <th>Amount</th>
                                <th>Payment</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {bookings.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="7"
                                        className="text-center text-muted py-5"
                                    >
                                        No booking history yet.
                                    </td>
                                </tr>
                            ) : (
                                bookings.map((booking) => (
                                    <tr key={getBookingId(booking)}>
                                        <td className="fw-semibold text-nowrap">
                                            #
                                            {String(getBookingId(booking))
                                                .slice(-6)
                                                .toUpperCase()}
                                        </td>

                                        <td>
                                            <div className="fw-semibold">
                                                {getCustomer(booking)}
                                            </div>

                                            <small className="text-muted">
                                                {booking.user?.phoneNo || ""}
                                            </small>
                                        </td>

                                        <td>{getService(booking)}</td>

                                        <td className="text-nowrap">
                                            <div>
                                                {formatDate(booking.bookingDate)}
                                            </div>

                                            <small className="text-muted">
                                                {booking.bookingTime || "—"}
                                            </small>
                                        </td>

                                        <td className="fw-semibold text-nowrap">
                                            {formatMoney(getAmount(booking))}
                                        </td>

                                        <td className="text-nowrap">
                                            <PaymentBadge
                                                status={getPaymentStatus(booking)}
                                            />
                                        </td>

                                        <td className="text-nowrap">
                                            <StatusBadge status={booking.status} />
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}

/* ========================= EDITABLE PROVIDER PROFILE ========================= */

function ProfilePage({ providerApi, onProfileUpdated }) {
    const [provider, setProvider] = useState(null);

    const [phoneNo, setPhoneNo] = useState("");
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [savingPhone, setSavingPhone] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);
    const [loadingProfile, setLoadingProfile] = useState(true);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const fetchProfile = useCallback(async () => {
        try {
            setLoadingProfile(true);
            setError("");

            const response = await providerApi.get("/me");

            if (response.data.success) {
                setProvider(response.data.provider);
                setPhoneNo(response.data.provider.phoneNo || "");
                onProfileUpdated?.(response.data.provider);
            } else {
                setError(
                    response.data.message || "Unable to load profile."
                );
            }
        } catch (err) {
            if (err.response?.status === 401) {
                window.location.href = "/provider/login";
                return;
            }

            setError(
                err.response?.data?.message ||
                "Unable to load provider profile."
            );
        } finally {
            setLoadingProfile(false);
        }
    }, [providerApi, onProfileUpdated]);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    const handlePhoneUpdate = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        if (!/^[6-9]\d{9}$/.test(phoneNo)) {
            setError("Enter a valid 10-digit Indian mobile number.");
            return;
        }

        try {
            setSavingPhone(true);

            const response = await providerApi.put(
                "/update-phone",
                { phoneNo }
            );

            if (response.data.success) {
                const updatedProvider = response.data.provider;

                setProvider(updatedProvider);
                setPhoneNo(updatedProvider.phoneNo || "");
                onProfileUpdated?.(updatedProvider);

                setMessage(
                    response.data.message ||
                    "Mobile number updated successfully."
                );
            }
        } catch (err) {
            if (err.response?.status === 401) {
                window.location.href = "/provider/login";
                return;
            }

            setError(
                err.response?.data?.message ||
                "Unable to update mobile number."
            );
        } finally {
            setSavingPhone(false);
        }
    };

    const handlePasswordUpdate = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        if (newPassword.length < 8) {
            setError("New password must contain at least 8 characters.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("New passwords do not match.");
            return;
        }

        try {
            setSavingPassword(true);

            const response = await providerApi.put(
                "/change-password",
                {
                    currentPassword,
                    newPassword,
                    confirmPassword,
                }
            );

            if (response.data.success) {
                setMessage(
                    response.data.message ||
                    "Password changed successfully."
                );

                setCurrentPassword("");
                setNewPassword("");
                setConfirmPassword("");
            }
        } catch (err) {
            if (err.response?.status === 401) {
                window.location.href = "/provider/login";
                return;
            }

            setError(
                err.response?.data?.message ||
                "Unable to change password."
            );
        } finally {
            setSavingPassword(false);
        }
    };

    if (loadingProfile) {
        return (
            <div className="container-fluid py-5 text-center">
                <div className="spinner-border text-success" />

                <p className="small text-muted mt-2">
                    Loading profile...
                </p>
            </div>
        );
    }

    return (
        <div className="container-fluid px-3 px-md-4 py-4">
            <div className="mb-4">
                <h4 className="fw-bold mb-1">
                    My Profile
                </h4>

                <p className="text-muted small mb-0">
                    Manage your personal information and account security.
                </p>
            </div>

            {message && (
                <div className="alert alert-success alert-dismissible fade show rounded-3">
                    {message}

                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => setMessage("")}
                    />
                </div>
            )}

            {error && (
                <div className="alert alert-danger alert-dismissible fade show rounded-3">
                    {error}

                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => setError("")}
                    />
                </div>
            )}

            {!provider ? (
                <div className="text-center py-5">
                    <p className="text-muted">
                        Provider profile could not be loaded.
                    </p>

                    <button
                        type="button"
                        className="btn btn-outline-success"
                        onClick={fetchProfile}
                    >
                        Retry
                    </button>
                </div>
            ) : (
                <div className="row g-4">
                    <div className="col-12 col-xl-6">
                        <div className="card border-0 shadow-sm rounded-4 h-100">
                            <div className="card-body p-4">
                                <div className="d-flex align-items-center gap-3 mb-4">
                                    <div
                                        className="rounded-circle bg-success-subtle text-success d-flex align-items-center justify-content-center"
                                        style={{
                                            width: 55,
                                            height: 55,
                                            fontSize: 24,
                                        }}
                                    >
                                        <i className="bi bi-person-fill" />
                                    </div>

                                    <div>
                                        <h5 className="fw-bold mb-1">
                                            Personal Information
                                        </h5>

                                        <p className="small text-muted mb-0">
                                            Your registered account details
                                        </p>
                                    </div>
                                </div>

                                <div className="mb-3">
                                    <label className="form-label small fw-semibold">
                                        Full Name
                                    </label>

                                    <input
                                        type="text"
                                        className="form-control"
                                        value={provider.name || ""}
                                        disabled
                                    />
                                </div>

                                <div className="mb-3">
                                    <label className="form-label small fw-semibold">
                                        Email Address
                                    </label>

                                    <input
                                        type="email"
                                        className="form-control"
                                        value={provider.email || ""}
                                        disabled
                                    />

                                    <div className="form-text">
                                        Contact your administrator if you need to change your email.
                                    </div>
                                </div>

                                <div className="mb-4">
                                    <label className="form-label small fw-semibold">
                                        Assigned Service Categories
                                    </label>

                                    {getProviderCategories(provider).length === 0 ? (
                                        <div className="form-control bg-light text-muted">
                                            No categories assigned yet
                                        </div>
                                    ) : (
                                        <div className="border rounded-3 p-3 d-flex flex-wrap gap-2">
                                            {getProviderCategories(provider).map(
                                                (category, index) => (
                                                    <span
                                                        key={`${category}-${index}`}
                                                        className="badge rounded-pill text-bg-success px-3 py-2"
                                                    >
                                                        {category}
                                                    </span>
                                                )
                                            )}
                                        </div>
                                    )}

                                    <div className="form-text">
                                        Categories are managed by HomiGo administration.
                                    </div>
                                </div>

                                <form onSubmit={handlePhoneUpdate}>
                                    <div className="mb-3">
                                        <label className="form-label small fw-semibold">
                                            Mobile Number
                                        </label>

                                        <input
                                            type="tel"
                                            className="form-control"
                                            value={phoneNo}
                                            onChange={(e) =>
                                                setPhoneNo(
                                                    e.target.value
                                                        .replace(/\D/g, "")
                                                        .slice(0, 10)
                                                )
                                            }
                                            placeholder="Enter 10-digit mobile number"
                                            maxLength={10}
                                            inputMode="numeric"
                                            required
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        className="btn btn-success rounded-3 w-100"
                                        disabled={savingPhone}
                                    >
                                        {savingPhone ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" />
                                                Updating...
                                            </>
                                        ) : (
                                            "Update Mobile Number"
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>

                    <div className="col-12 col-xl-6">
                        <div className="card border-0 shadow-sm rounded-4 h-100">
                            <div className="card-body p-4">
                                <div className="d-flex align-items-center gap-3 mb-4">
                                    <div
                                        className="rounded-circle bg-warning-subtle text-warning-emphasis d-flex align-items-center justify-content-center"
                                        style={{
                                            width: 55,
                                            height: 55,
                                            fontSize: 24,
                                        }}
                                    >
                                        <i className="bi bi-shield-lock-fill" />
                                    </div>

                                    <div>
                                        <h5 className="fw-bold mb-1">
                                            Change Password
                                        </h5>

                                        <p className="small text-muted mb-0">
                                            Keep your account secure
                                        </p>
                                    </div>
                                </div>

                                <form onSubmit={handlePasswordUpdate}>
                                    <div className="mb-3">
                                        <label className="form-label small fw-semibold">
                                            Current Password
                                        </label>

                                        <input
                                            type="password"
                                            className="form-control"
                                            value={currentPassword}
                                            onChange={(e) =>
                                                setCurrentPassword(e.target.value)
                                            }
                                            placeholder="Enter current password"
                                            autoComplete="current-password"
                                            required
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label small fw-semibold">
                                            New Password
                                        </label>

                                        <input
                                            type="password"
                                            className="form-control"
                                            value={newPassword}
                                            onChange={(e) =>
                                                setNewPassword(e.target.value)
                                            }
                                            placeholder="Minimum 8 characters"
                                            minLength={8}
                                            autoComplete="new-password"
                                            required
                                        />
                                    </div>

                                    <div className="mb-4">
                                        <label className="form-label small fw-semibold">
                                            Confirm New Password
                                        </label>

                                        <input
                                            type="password"
                                            className="form-control"
                                            value={confirmPassword}
                                            onChange={(e) =>
                                                setConfirmPassword(e.target.value)
                                            }
                                            placeholder="Re-enter new password"
                                            minLength={8}
                                            autoComplete="new-password"
                                            required
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        className="btn btn-dark rounded-3 w-100"
                                        disabled={savingPassword}
                                    >
                                        {savingPassword ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2" />
                                                Changing Password...
                                            </>
                                        ) : (
                                            "Change Password"
                                        )}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

/* ========================= INCOMING BOOKING OFFER ========================= */

function BookingOfferCard({ booking, onAccept, onReject, loading }) {
    const [remainingSeconds, setRemainingSeconds] = useState(0);

    useEffect(() => {
        const calculateRemaining = () => {
            if (!booking.offerExpiresAt) {
                setRemainingSeconds(0);
                return;
            }

            const expiry = new Date(
                booking.offerExpiresAt
            ).getTime();

            if (!Number.isFinite(expiry)) {
                setRemainingSeconds(0);
                return;
            }

            const remaining = Math.max(
                0,
                Math.ceil((expiry - Date.now()) / 1000)
            );

            setRemainingSeconds(remaining);
        };

        calculateRemaining();

        const interval = window.setInterval(
            calculateRemaining,
            1000
        );

        return () => window.clearInterval(interval);
    }, [booking.offerExpiresAt]);

    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;
    const expired = remainingSeconds <= 0;

    return (
        <div className="card border-0 shadow-sm rounded-4 border-start border-success border-4 mb-3">
            <div className="card-body p-3 p-md-4">
                <div className="d-flex justify-content-between align-items-start gap-3 flex-wrap">
                    <div className="min-w-0">
                        <span className="badge rounded-pill text-bg-success px-3 py-2 mb-2">
                            NEW BOOKING REQUEST
                        </span>

                        <h5 className="fw-bold mb-1 text-break">
                            {booking.service?.name ||
                                booking.serviceName ||
                                "Service Booking"}
                        </h5>

                        <small className="text-muted">
                            Booking #
                            {String(booking._id).slice(-6).toUpperCase()}
                        </small>
                    </div>

                    <div className="text-start text-md-end flex-shrink-0">
                        <div className="small text-muted">
                            Offer expires in
                        </div>

                        <div
                            className={`fs-4 fw-bold ${remainingSeconds <= 30
                                    ? "text-danger"
                                    : "text-success"
                                }`}
                        >
                            {minutes}:{String(seconds).padStart(2, "0")}
                        </div>
                    </div>
                </div>

                <hr />

                <div className="row g-3">
                    <div className="col-12 col-md-6">
                        <small className="text-muted d-block">
                            Customer
                        </small>

                        <strong>
                            {booking.user?.fullname ||
                                booking.user?.name ||
                                booking.fullname ||
                                "Customer"}
                        </strong>
                    </div>

                    <div className="col-12 col-md-6">
                        <small className="text-muted d-block">
                            Booking Amount
                        </small>

                        <strong className="text-success fs-5">
                            {formatMoney(
                                booking.totalAmount ?? booking.price
                            )}
                        </strong>
                    </div>

                    <div className="col-12 col-md-6">
                        <small className="text-muted d-block">
                            Booking Date
                        </small>

                        <strong>
                            {formatDate(booking.bookingDate)}
                        </strong>
                    </div>

                    <div className="col-12 col-md-6">
                        <small className="text-muted d-block">
                            Booking Time
                        </small>

                        <strong>
                            {booking.bookingTime || "—"}
                        </strong>
                    </div>

                    <div className="col-12">
                        <small className="text-muted d-block">
                            Service Address
                        </small>

                        <strong className="text-break">
                            {booking.address || "—"}
                        </strong>
                    </div>
                </div>

                <div className="alert alert-info rounded-3 small mt-3 mb-3">
                    Accept this request before the timer expires.
                    If you reject it or the offer expires, it will be
                    forwarded to another eligible provider.
                </div>

                <div className="d-flex gap-2 flex-wrap">
                    <button
                        type="button"
                        className="btn btn-success rounded-3 flex-grow-1"
                        disabled={loading || expired}
                        onClick={() => onAccept(booking._id)}
                    >
                        {loading ? "Processing..." : "Accept Booking"}
                    </button>

                    <button
                        type="button"
                        className="btn btn-outline-danger rounded-3 flex-grow-1"
                        disabled={loading || expired}
                        onClick={() => onReject(booking._id)}
                    >
                        Reject
                    </button>
                </div>

                {expired && (
                    <small className="text-danger d-block mt-2">
                        This offer has expired. Refreshing for new offers...
                    </small>
                )}
            </div>
        </div>
    );
}

/* ========================= INCOMING OFFERS SECTION ========================= */

function IncomingOffersSection({
    offers,
    onAccept,
    onReject,
    actionId,
}) {
    return (
        <div className="container-fluid px-3 px-md-4 pt-4">
            <div className="d-flex justify-content-between align-items-center gap-2 mb-3 flex-wrap">
                <div>
                    <small className="text-success fw-semibold">
                        BOOKING REQUESTS
                    </small>

                    <h4 className="fw-bold mb-0 mt-1">
                        Incoming Offers
                    </h4>
                </div>

                <span className="badge rounded-pill text-bg-success px-3 py-2">
                    {offers.length} Available
                </span>
            </div>

            {offers.length === 0 ? (
                <div className="card border-0 shadow-sm rounded-4">
                    <div className="card-body text-center py-4">
                        <div className="fs-2 mb-2">📭</div>

                        <h6 className="fw-semibold">
                            No incoming booking requests
                        </h6>

                        <p className="text-muted small mb-0">
                            New requests matching your service categories
                            will appear here automatically.
                        </p>
                    </div>
                </div>
            ) : (
                offers.map((booking) => (
                    <BookingOfferCard
                        key={getBookingId(booking)}
                        booking={booking}
                        onAccept={onAccept}
                        onReject={onReject}
                        loading={actionId === getBookingId(booking)}
                    />
                ))
            )}
        </div>
    );
}

/* ========================= MAIN PROVIDER DASHBOARD ========================= */

export default function ServiceProviderPage() {
    const [activePage, setActivePage] = useState("overview");
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [availableOffers, setAvailableOffers] = useState([]);
    const [offerActionId, setOfferActionId] = useState(null);

    const [provider, setProvider] = useState(null);

    const [dashboard, setDashboard] = useState({
        stats: {},
        rating: 0,
        totalReviews: 0,
        recentReviews: [],
        recentBookings: [],
        recentEarnings: [],
    });

    const [currentBookings, setCurrentBookings] = useState([]);
    const [historyBookings, setHistoryBookings] = useState([]);

    const [availability, setAvailability] = useState(true);

    const [loading, setLoading] = useState(true);
    const [savingId, setSavingId] = useState(null);
    const [error, setError] = useState("");

    const [notificationOpen, setNotificationOpen] = useState(false);
    const [notificationCount, setNotificationCount] = useState(0);
    const [toast, setToast] = useState("");

    const seenBookingIdsRef = useRef(new Set());
    const firstLoadRef = useRef(true);
    const toastTimeoutRef = useRef(null);

    const providerName = provider?.name || "Service Provider";
    const providerCategories = getProviderCategories(provider);

    const goTo = (page) => {
        setActivePage(page);
        setSidebarOpen(false);

        if (page === "current") {
            setNotificationCount(0);
        }
    };

    const handleAuthError = useCallback((error) => {
        if (error?.response?.status === 401) {
            window.location.href = "/provider/login";
            return true;
        }

        return false;
    }, []);

    const showToast = useCallback((message) => {
        setToast(message);

        if (toastTimeoutRef.current) {
            window.clearTimeout(toastTimeoutRef.current);
        }

        toastTimeoutRef.current = window.setTimeout(() => {
            setToast("");
            toastTimeoutRef.current = null;
        }, 3500);
    }, []);

    useEffect(() => {
        return () => {
            if (toastTimeoutRef.current) {
                window.clearTimeout(toastTimeoutRef.current);
            }
        };
    }, []);

    /* ========================= LOAD DASHBOARD ========================= */

    const loadDashboard = useCallback(async () => {
        const response = await providerApi.get("/dashboard");

        setDashboard({
            stats: response.data?.stats || {},
            rating: response.data?.rating ?? response.data?.stats?.rating ?? 0,
            totalReviews:
                response.data?.totalReviews ??
                response.data?.stats?.totalReviews ??
                0,
            recentReviews: response.data?.recentReviews || [],
            recentBookings: response.data?.recentBookings || [],
            recentEarnings: response.data?.recentEarnings || [],
        });
    }, []);

    /* ========================= LOAD MY BOOKINGS ========================= */

    const loadMyBookings = useCallback(
        async (checkForNewBookings = false) => {
            const response = await providerApi.get(
                "/bookings/my-bookings"
            );

            const allBookings = response.data?.bookings || [];

            const current = allBookings.filter((booking) =>
                CURRENT_STATUSES.includes(
                    String(booking.status || "").toLowerCase()
                )
            );

            const history = allBookings.filter((booking) =>
                HISTORY_STATUSES.includes(
                    String(booking.status || "").toLowerCase()
                )
            );

            if (checkForNewBookings) {
                const currentIds = current
                    .map(getBookingId)
                    .filter(Boolean);

                if (!firstLoadRef.current) {
                    const newIds = currentIds.filter(
                        (id) => !seenBookingIdsRef.current.has(id)
                    );

                    if (newIds.length > 0) {
                        setNotificationCount(
                            (count) => count + newIds.length
                        );

                        showToast(
                            `${newIds.length} new booking${newIds.length > 1 ? "s" : ""
                            } received.`
                        );
                    }
                }

                seenBookingIdsRef.current = new Set(currentIds);
            }

            setCurrentBookings(current);
            setHistoryBookings(history);

            return allBookings;
        },
        [showToast]
    );

    /* ========================= LOAD AVAILABLE OFFERS ========================= */

    const loadAvailableOffers = useCallback(async () => {
        const response = await providerApi.get("/bookings/available");

        setAvailableOffers(response.data?.bookings || []);
    }, []);

    /* ========================= ACCEPT INCOMING OFFER ========================= */

    const acceptIncomingOffer = async (bookingId) => {
        try {
            setOfferActionId(bookingId);
            setError("");

            const response = await providerApi.put(
                `/bookings/${bookingId}/accept`
            );

            setAvailableOffers((current) =>
                current.filter(
                    (booking) => getBookingId(booking) !== bookingId
                )
            );

            showToast(
                response.data?.message ||
                "Booking accepted successfully."
            );

            setActivePage("current");

            await Promise.allSettled([
                loadAvailableOffers(),
                loadMyBookings(false),
                loadDashboard(),
            ]);
        } catch (error) {
            console.error("Accept incoming offer error:", error);

            if (!handleAuthError(error)) {
                showToast(
                    error.response?.data?.message ||
                    "Unable to accept this booking. It may have expired."
                );
            }

            try {
                await loadAvailableOffers();
            } catch (refreshError) {
                console.error(
                    "Unable to refresh incoming offers:",
                    refreshError
                );
            }
        } finally {
            setOfferActionId(null);
        }
    };

    /* ========================= REJECT INCOMING OFFER ========================= */

    const rejectIncomingOffer = async (bookingId) => {
        try {
            setOfferActionId(bookingId);
            setError("");

            const response = await providerApi.put(
                `/bookings/${bookingId}/reject`
            );

            setAvailableOffers((current) =>
                current.filter(
                    (booking) => getBookingId(booking) !== bookingId
                )
            );

            showToast(
                response.data?.message ||
                "Booking rejected. It will be offered to another provider."
            );

            await loadAvailableOffers();
        } catch (error) {
            console.error("Reject incoming offer error:", error);

            if (!handleAuthError(error)) {
                showToast(
                    error.response?.data?.message ||
                    "Unable to reject this booking."
                );
            }

            try {
                await loadAvailableOffers();
            } catch (refreshError) {
                console.error(
                    "Unable to refresh incoming offers:",
                    refreshError
                );
            }
        } finally {
            setOfferActionId(null);
        }
    };

    /* ========================= LOAD ALL PROVIDER DATA ========================= */

    const loadAllProviderData = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [meResponse, availabilityResponse] =
                await Promise.all([
                    providerApi.get("/me"),
                    providerApi.get("/availability"),
                ]);

            const providerData =
                meResponse.data?.provider || meResponse.data;

            setProvider(providerData);

            setAvailability(
                availabilityResponse.data?.isAvailable ??
                providerData?.isAvailable ??
                true
            );

            await Promise.all([
                loadDashboard(),
                loadMyBookings(false),
                loadAvailableOffers(),
            ]);

            firstLoadRef.current = false;
        } catch (error) {
            console.error("Provider dashboard load error:", error);

            if (!handleAuthError(error)) {
                setError(
                    error.response?.data?.message ||
                    "Unable to load provider dashboard."
                );
            }
        } finally {
            setLoading(false);
        }
    }, [
        handleAuthError,
        loadDashboard,
        loadMyBookings,
        loadAvailableOffers,
    ]);

    useEffect(() => {
        loadAllProviderData();
    }, [loadAllProviderData]);

    /* ========================= AUTOMATIC REFRESH ========================= */

    useEffect(() => {
        const interval = window.setInterval(async () => {
            try {
                await Promise.all([
                    loadAvailableOffers(),
                    loadMyBookings(true),
                    loadDashboard(),
                ]);
            } catch (error) {
                if (!handleAuthError(error)) {
                    console.error("Provider polling error:", error);
                }
            }
        }, 10000);

        return () => window.clearInterval(interval);
    }, [
        handleAuthError,
        loadAvailableOffers,
        loadMyBookings,
        loadDashboard,
    ]);

    /* ========================= AVAILABILITY ========================= */

    const toggleAvailability = async () => {
        try {
            const nextValue = !availability;

            const response = await providerApi.put(
                "/availability",
                {
                    isAvailable: nextValue,
                }
            );

            const savedValue =
                response.data?.isAvailable ?? nextValue;

            setAvailability(savedValue);

            setProvider((current) =>
                current
                    ? {
                        ...current,
                        isAvailable: savedValue,
                    }
                    : current
            );

            showToast(
                savedValue
                    ? "You are now available for bookings."
                    : "Bookings are now paused."
            );
        } catch (error) {
            console.error("Availability update error:", error);

            if (!handleAuthError(error)) {
                showToast(
                    error.response?.data?.message ||
                    "Failed to update availability."
                );
            }
        }
    };

    /* ========================= SAVE BOOKING BILLING ========================= */

    const saveBookingBilling = async (
        bookingId,
        amount,
        paymentStatus
    ) => {
        try {
            setSavingId(bookingId);
            setError("");

            await providerApi.put(
                `/bookings/${bookingId}/accept`,
                {
                    amount,
                    paymentStatus,
                }
            );

            await Promise.all([
                loadMyBookings(false),
                loadDashboard(),
            ]);

            showToast("Booking amount and payment status updated.");
        } catch (error) {
            console.error("Booking billing update error:", error);

            if (!handleAuthError(error)) {
                showToast(
                    error.response?.data?.message ||
                    "Failed to update booking billing."
                );
            }
        } finally {
            setSavingId(null);
        }
    };

    /* ========================= OTP VERIFICATION ========================= */

    const verifyBookingOTP = async (bookingId, otpAction, otp) => {
        try {
            setSavingId(bookingId);
            setError("");

            const endpoint =
                otpAction === "start"
                    ? `/bookings/${bookingId}/verify-start-otp`
                    : `/bookings/${bookingId}/verify-completion-otp`;

            const response = await providerApi.put(endpoint, {
                otp,
            });

            await Promise.all([
                loadMyBookings(false),
                loadDashboard(),
            ]);

            showToast(
                response.data?.message ||
                "OTP verified successfully."
            );

            return true;
        } catch (error) {
            console.error("OTP verification error:", error);

            if (!handleAuthError(error)) {
                showToast(
                    error.response?.data?.message ||
                    "OTP verification failed."
                );
            }

            return false;
        } finally {
            setSavingId(null);
        }
    };

    /* ========================= UPDATE BOOKING STATUS ========================= */

    const updateBookingStatus = async (bookingId, status) => {
        try {
            setSavingId(bookingId);
            setError("");

            await providerApi.put(
                `/bookings/${bookingId}/status`,
                { status }
            );

            await Promise.all([
                loadMyBookings(false),
                loadDashboard(),
            ]);

            showToast(
                `Booking marked as ${prettyStatus(status)}.`
            );
        } catch (error) {
            console.error("Booking status update error:", error);

            if (!handleAuthError(error)) {
                showToast(
                    error.response?.data?.message ||
                    "Failed to update booking status."
                );
            }
        } finally {
            setSavingId(null);
        }
    };

    /* ========================= PROFILE UPDATE ========================= */

    const handleProfileUpdated = useCallback((updatedProvider) => {
        setProvider((current) => ({
            ...current,
            ...updatedProvider,
        }));
    }, []);

    /* ========================= LOGOUT ========================= */

    const logout = async () => {
        try {
            const response = await providerApi.post("/logout");

            if (response.data?.success) {
                setProvider(null);

                setDashboard({
                    stats: {},
                    rating: 0,
                    totalReviews: 0,
                    recentReviews: [],
                    recentBookings: [],
                    recentEarnings: [],
                });

                setCurrentBookings([]);
                setHistoryBookings([]);

                window.location.replace("/provider/login");
            }
        } catch (error) {
            console.error("Provider logout error:", error);

            if (!handleAuthError(error)) {
                showToast(
                    error.response?.data?.message ||
                    "Unable to logout. Please try again."
                );
            }
        }
    };

    /* ========================= LOADING SCREEN ========================= */

    if (loading) {
        return (
            <div className="min-vh-100 bg-light d-flex align-items-center justify-content-center">
                <div className="text-center">
                    <div className="spinner-border text-success mb-3" />

                    <div className="fw-semibold">
                        Loading provider dashboard...
                    </div>
                </div>
            </div>
        );
    }

    /* ========================= MAIN RENDER ========================= */

    return (
        <div className="provider-dashboard min-vh-100">
            <Sidebar
                providerName={providerName}
                activePage={activePage}
                goTo={goTo}
                availability={availability}
                toggleAvailability={toggleAvailability}
                open={sidebarOpen}
                logout={logout}
            />

            <div>
                {/* MOBILE TOPBAR */}

                <div className="d-lg-none">
                    <Topbar
                        providerName={providerName}
                        availability={availability}
                        toggleAvailability={toggleAvailability}
                        openMenu={() => setSidebarOpen(true)}
                        notificationCount={notificationCount}
                        notificationOpen={notificationOpen}
                        setNotificationOpen={setNotificationOpen}
                        currentBookings={currentBookings}
                        goTo={goTo}
                    />
                </div>

                {/* DESKTOP TOPBAR */}

                <div
                    className="d-none d-lg-block"
                    style={{ marginLeft: 250 }}
                >
                    <Topbar
                        providerName={providerName}
                        availability={availability}
                        toggleAvailability={toggleAvailability}
                        openMenu={() => setSidebarOpen(true)}
                        notificationCount={notificationCount}
                        notificationOpen={notificationOpen}
                        setNotificationOpen={setNotificationOpen}
                        currentBookings={currentBookings}
                        goTo={goTo}
                    />
                </div>

                {/* ERROR MESSAGE */}

                {error && (
                    <div className="container-fluid px-3 px-md-4 pt-3">
                        <div className="alert alert-danger rounded-3 d-flex justify-content-between align-items-start gap-3">
                            <span>{error}</span>

                            <button
                                type="button"
                                className="btn-close flex-shrink-0"
                                onClick={() => setError("")}
                            />
                        </div>
                    </div>
                )}

                {/* TOAST */}

                {toast && (
                    <div
                        className="position-fixed top-0 start-50 translate-middle-x p-3"
                        style={{
                            zIndex: 2000,
                            marginTop: 70,
                            width: "min(450px, 100%)",
                        }}
                    >
                        <div className="alert alert-success rounded-3 shadow mb-0">
                            {toast}
                        </div>
                    </div>
                )}

                {/* MAIN CONTENT */}

                <main
                    style={{
                        marginLeft:
                            window.innerWidth >= 992 ? 250 : 0,
                        minWidth: 0,
                    }}
                >
                    {/* INCOMING BOOKING OFFERS */}

                    {availability && (
                        <IncomingOffersSection
                            offers={availableOffers}
                            onAccept={acceptIncomingOffer}
                            onReject={rejectIncomingOffer}
                            actionId={offerActionId}
                        />
                    )}

                    {activePage === "overview" && (
                        <Overview
                            providerName={providerName}
                            dashboard={dashboard}
                            currentBookings={currentBookings}
                            goTo={goTo}
                            categories={providerCategories}
                        />
                    )}

                    {activePage === "current" && (
                        <CurrentBookingsPage
                            bookings={currentBookings}
                            onSaveBilling={saveBookingBilling}
                            onStatusChange={updateBookingStatus}
                            onVerifyOTP={verifyBookingOTP}
                            savingId={savingId}
                        />
                    )}

                    {activePage === "history" && (
                        <BookingHistoryPage
                            bookings={historyBookings}
                        />
                    )}

                    {activePage === "categories" && (
                        <ProviderCategories
                            categories={providerCategories}
                        />
                    )}

                    {activePage === "profile" && (
                        <ProfilePage
                            providerApi={providerApi}
                            onProfileUpdated={handleProfileUpdated}
                        />
                    )}
                </main>
            </div>
        </div>
    );
}
