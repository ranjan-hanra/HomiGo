
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import "./AdminBookings.css";

const adminApi = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api/admin`,
    withCredentials: true,
});

const statusOptions = [
    "pending",
    "accepted",
    "in_progress",
    "completed",
    "cancelled",
];

const paymentOptions = [
    "pending",
    "paid",
    "failed",
    "refunded",
];

const formatStatus = (status = "") =>
    status.replaceAll("_", " ").replace(/\b\w/g, char => char.toUpperCase());

const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(Number(amount) || 0);

function StatusBadge({ status, type = "booking" }) {
    return (
        <span className={`${type}-status-badge ${status || "unknown"}`}>
            {formatStatus(status || "Unknown")}
        </span>
    );
}

function AdminBookings() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [paymentStatus, setPaymentStatus] = useState("");

    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalBookings: 0,
        limit: 10,
    });

    const [selectedBooking, setSelectedBooking] = useState(null);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [detailsError, setDetailsError] = useState("");

    const fetchBookings = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await adminApi.get("/bookings", {
                params: {
                    search,
                    status,
                    paymentStatus,
                    page,
                    limit: 10,
                },
            });

            if (response.data.success) {
                setBookings(response.data.bookings || []);
                setPagination(response.data.pagination);
            } else {
                setError(response.data.message || "Unable to fetch bookings.");
            }
        } catch (err) {
            console.error("Admin bookings error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load bookings. Please try again."
            );
        } finally {
            setLoading(false);
        }
    }, [search, status, paymentStatus, page]);

    useEffect(() => {
        fetchBookings();
    }, [fetchBookings]);

    const handleSearch = (event) => {
        event.preventDefault();
        setPage(1);
        setSearch(searchInput.trim());
    };

    const handleStatusChange = (value) => {
        setStatus(value);
        setPage(1);
    };

    const handlePaymentChange = (value) => {
        setPaymentStatus(value);
        setPage(1);
    };

    const clearFilters = () => {
        setSearchInput("");
        setSearch("");
        setStatus("");
        setPaymentStatus("");
        setPage(1);
    };

    const viewBookingDetails = async (bookingId) => {
        try {
            setSelectedBooking(null);
            setDetailsError("");
            setDetailsLoading(true);

            const response = await adminApi.get(`/bookings/${bookingId}`);

            if (response.data.success) {
                setSelectedBooking(response.data.booking);
            } else {
                setDetailsError(
                    response.data.message || "Unable to fetch booking details."
                );
            }
        } catch (err) {
            console.error("Booking details error:", err);

            setDetailsError(
                err.response?.data?.message ||
                "Unable to load booking details."
            );
        } finally {
            setDetailsLoading(false);
        }
    };

    return (
        <div className="admin-bookings-page">

            {/* Page heading */}
            <div className="admin-bookings-heading">
                <div>
                    <span className="admin-page-eyebrow">MANAGEMENT</span>
                    <h2>Booking Management</h2>
                    <p>Track and manage all customer service bookings.</p>
                </div>

                <button
                    className="admin-refresh-button"
                    onClick={fetchBookings}
                    disabled={loading}
                >
                    <i className={`fa-solid fa-rotate ${loading ? "fa-spin" : ""}`}></i>
                    Refresh
                </button>
            </div>

            {/* Summary */}
            <div className="admin-booking-summary">
                <div className="admin-booking-summary-card">
                    <span>Total Bookings</span>
                    <strong>{pagination.totalBookings}</strong>
                    <i className="fa-solid fa-calendar-check"></i>
                </div>

                <div className="admin-booking-summary-card">
                    <span>Current Page</span>
                    <strong>{pagination.currentPage || 1}</strong>
                    <i className="fa-solid fa-file-lines"></i>
                </div>

                <div className="admin-booking-summary-card">
                    <span>Total Pages</span>
                    <strong>{pagination.totalPages || 1}</strong>
                    <i className="fa-solid fa-layer-group"></i>
                </div>
            </div>

            {/* Filters */}
            <div className="admin-booking-toolbar">
                <form
                    className="admin-booking-search"
                    onSubmit={handleSearch}
                >
                    <i className="fa-solid fa-magnifying-glass"></i>

                    <input
                        type="text"
                        placeholder="Search booking, customer, phone or provider..."
                        value={searchInput}
                        onChange={(event) => setSearchInput(event.target.value)}
                    />

                    <button type="submit">Search</button>
                </form>

                <select
                    value={status}
                    onChange={(event) => handleStatusChange(event.target.value)}
                >
                    <option value="">All Booking Statuses</option>
                    {statusOptions.map(item => (
                        <option key={item} value={item}>
                            {formatStatus(item)}
                        </option>
                    ))}
                </select>

                <select
                    value={paymentStatus}
                    onChange={(event) => handlePaymentChange(event.target.value)}
                >
                    <option value="">All Payment Statuses</option>
                    {paymentOptions.map(item => (
                        <option key={item} value={item}>
                            {formatStatus(item)}
                        </option>
                    ))}
                </select>

                <button
                    className="admin-clear-filter"
                    onClick={clearFilters}
                    type="button"
                >
                    <i className="fa-solid fa-filter-circle-xmark"></i>
                    Clear
                </button>
            </div>

            {/* Booking table */}
            <div className="admin-booking-table-card">
                <div className="admin-booking-table-heading">
                    <div>
                        <h5>All Bookings</h5>
                        <p>
                            Showing {bookings.length} of {pagination.totalBookings} bookings
                        </p>
                    </div>
                </div>

                {loading ? (
                    <div className="admin-booking-state">
                        <div className="spinner-border"></div>
                        <p>Loading bookings...</p>
                    </div>
                ) : error ? (
                    <div className="admin-booking-state error">
                        <i className="fa-solid fa-triangle-exclamation"></i>
                        <p>{error}</p>
                        <button onClick={fetchBookings}>Try Again</button>
                    </div>
                ) : bookings.length === 0 ? (
                    <div className="admin-booking-state">
                        <i className="fa-regular fa-calendar-xmark"></i>
                        <h5>No bookings found</h5>
                        <p>Try changing your search or filters.</p>
                    </div>
                ) : (
                    <div className="table-responsive">
                        <table className="admin-booking-table">
                            <thead>
                                <tr>
                                    <th>BOOKING</th>
                                    <th>CUSTOMER</th>
                                    <th>SERVICE</th>
                                    <th>PROVIDER</th>
                                    <th>DATE</th>
                                    <th>AMOUNT</th>
                                    <th>STATUS</th>
                                    <th>PAYMENT</th>
                                    <th>ACTION</th>
                                </tr>
                            </thead>

                            <tbody>
                                {bookings.map(booking => (
                                    <tr key={booking._id}>
                                        <td>
                                            <strong className="booking-id">
                                                #{booking._id.slice(-8).toUpperCase()}
                                            </strong>
                                            <small>{formatDate(booking.createdAt)}</small>
                                        </td>

                                        <td>
                                            <strong>
                                                {booking.user?.fullname || "Customer unavailable"}
                                            </strong>
                                            <small>{booking.user?.phoneNo || booking.phoneNo || "—"}</small>
                                        </td>

                                        <td>
                                            <strong>{booking.serviceName || booking.service?.name || "—"}</strong>
                                            <small>{booking.service?.category || "Service"}</small>
                                        </td>

                                        <td>
                                            <strong>{booking.provider?.name || "Not assigned"}</strong>
                                            <small>{booking.provider?.phoneNo || "—"}</small>
                                        </td>

                                        <td>
                                            <strong>{formatDate(booking.bookingDate)}</strong>
                                            <small>{booking.bookingTime || "—"}</small>
                                        </td>

                                        <td>
                                            <strong>{formatCurrency(booking.totalAmount)}</strong>
                                        </td>

                                        <td>
                                            <StatusBadge status={booking.status} />
                                        </td>

                                        <td>
                                            <StatusBadge
                                                status={booking.paymentStatus}
                                                type="payment"
                                            />
                                        </td>

                                        <td>
                                            <button
                                                className="admin-view-booking"
                                                onClick={() => viewBookingDetails(booking._id)}
                                            >
                                                View <i className="fa-solid fa-arrow-up-right-from-square"></i>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {!loading && !error && pagination.totalPages > 1 && (
                    <div className="admin-booking-pagination">
                        <span>
                            Page {pagination.currentPage} of {pagination.totalPages}
                        </span>

                        <div>
                            <button
                                disabled={page <= 1}
                                onClick={() => setPage(previous => previous - 1)}
                            >
                                <i className="fa-solid fa-chevron-left"></i>
                                Previous
                            </button>

                            <button
                                disabled={page >= pagination.totalPages}
                                onClick={() => setPage(previous => previous + 1)}
                            >
                                Next
                                <i className="fa-solid fa-chevron-right"></i>
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Booking details panel */}
            {(detailsLoading || detailsError || selectedBooking) && (
                <div
                    className="admin-booking-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setSelectedBooking(null);
                            setDetailsError("");
                        }
                    }}
                >
                    <div className="admin-booking-details-panel">
                        <div className="admin-details-header">
                            <div>
                                <span>BOOKING DETAILS</span>
                                <h4>
                                    {selectedBooking
                                        ? `#${selectedBooking._id.slice(-8).toUpperCase()}`
                                        : "Booking information"}
                                </h4>
                            </div>

                            <button
                                onClick={() => {
                                    setSelectedBooking(null);
                                    setDetailsError("");
                                }}
                                aria-label="Close details"
                            >
                                <i className="fa-solid fa-xmark"></i>
                            </button>
                        </div>

                        {detailsLoading ? (
                            <div className="admin-booking-state">
                                <div className="spinner-border"></div>
                                <p>Loading booking details...</p>
                            </div>
                        ) : detailsError ? (
                            <div className="admin-booking-state error">
                                <p>{detailsError}</p>
                            </div>
                        ) : selectedBooking && (
                            <div className="admin-details-content">

                                <div className="admin-details-status-row">
                                    <StatusBadge status={selectedBooking.status} />
                                    <StatusBadge
                                        status={selectedBooking.paymentStatus}
                                        type="payment"
                                    />
                                </div>

                                <section className="admin-detail-section">
                                    <h6>Service Information</h6>
                                    <div className="admin-detail-row">
                                        <span>Service</span>
                                        <strong>{selectedBooking.serviceName || selectedBooking.service?.name || "—"}</strong>
                                    </div>
                                    <div className="admin-detail-row">
                                        <span>Category</span>
                                        <strong>{selectedBooking.service?.category || "—"}</strong>
                                    </div>
                                    <div className="admin-detail-row">
                                        <span>Quantity</span>
                                        <strong>{selectedBooking.quantity || 1}</strong>
                                    </div>
                                    <div className="admin-detail-row">
                                        <span>Booking date</span>
                                        <strong>{formatDate(selectedBooking.bookingDate)}</strong>
                                    </div>
                                    <div className="admin-detail-row">
                                        <span>Booking time</span>
                                        <strong>{selectedBooking.bookingTime || "—"}</strong>
                                    </div>
                                </section>

                                <section className="admin-detail-section">
                                    <h6>Customer Information</h6>
                                    <div className="admin-detail-row">
                                        <span>Name</span>
                                        <strong>{selectedBooking.user?.fullname || "—"}</strong>
                                    </div>
                                    <div className="admin-detail-row">
                                        <span>Email</span>
                                        <strong>{selectedBooking.user?.email || "—"}</strong>
                                    </div>
                                    <div className="admin-detail-row">
                                        <span>Phone</span>
                                        <strong>{selectedBooking.phoneNo || selectedBooking.user?.phoneNo || "—"}</strong>
                                    </div>
                                    <div className="admin-detail-row address">
                                        <span>Address</span>
                                        <strong>{selectedBooking.address || "—"}</strong>
                                    </div>
                                </section>

                                <section className="admin-detail-section">
                                    <h6>Provider Information</h6>
                                    <div className="admin-detail-row">
                                        <span>Provider</span>
                                        <strong>{selectedBooking.provider?.name || "Not assigned"}</strong>
                                    </div>
                                    <div className="admin-detail-row">
                                        <span>Phone</span>
                                        <strong>{selectedBooking.provider?.phoneNo || "—"}</strong>
                                    </div>
                                    <div className="admin-detail-row">
                                        <span>Categories</span>
                                        <strong>
                                            {selectedBooking.provider?.categories?.join(", ") || "—"}
                                        </strong>
                                    </div>
                                </section>

                                <section className="admin-detail-section">
                                    <h6>Payment Information</h6>
                                    <div className="admin-detail-row">
                                        <span>Service price</span>
                                        <strong>{formatCurrency(selectedBooking.price)}</strong>
                                    </div>
                                    <div className="admin-detail-row">
                                        <span>Quantity</span>
                                        <strong>{selectedBooking.quantity || 1}</strong>
                                    </div>
                                    <div className="admin-detail-row total">
                                        <span>Total amount</span>
                                        <strong>{formatCurrency(selectedBooking.totalAmount)}</strong>
                                    </div>
                                    <div className="admin-detail-row">
                                        <span>Payment status</span>
                                        <strong>{formatStatus(selectedBooking.paymentStatus)}</strong>
                                    </div>
                                </section>

                                <section className="admin-detail-section">
                                    <h6>Booking Timeline</h6>
                                    <div className="admin-detail-row">
                                        <span>Created</span>
                                        <strong>{formatDate(selectedBooking.createdAt)}</strong>
                                    </div>
                                    <div className="admin-detail-row">
                                        <span>Last updated</span>
                                        <strong>{formatDate(selectedBooking.updatedAt)}</strong>
                                    </div>
                                    <div className="admin-detail-row">
                                        <span>Assignment</span>
                                        <strong>{formatStatus(selectedBooking.assignmentStatus)}</strong>
                                    </div>
                                </section>

                                <p className="admin-details-note">
                                    This page is for monitoring bookings. Provider pricing
                                    and payment-status controls remain in the provider workflow.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminBookings;
