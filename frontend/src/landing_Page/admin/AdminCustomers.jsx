
import { useCallback, useEffect, useState } from "react";
import axios from "axios";

import "./AdminCustomers.css";

const adminApi = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api/admin`,
    withCredentials: true,
});

const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(amount || 0);
};

const getStatusClass = (status) => {
    const normalized = (status || "pending").toLowerCase();

    const allowedStatuses = [
        "pending",
        "accepted",
        "in_progress",
        "completed",
        "cancelled",
        "paid",
        "failed",
        "refunded",
    ];

    return allowedStatuses.includes(normalized)
        ? normalized
        : "pending";
};

const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

function AdminCustomers() {
    const [customers, setCustomers] = useState([]);

    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");

    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalCustomers: 0,
        limit: 10,
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [customerBookings, setCustomerBookings] = useState([]);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [detailsError, setDetailsError] = useState("");
    const [updatingCustomerId, setUpdatingCustomerId] = useState(null);
    // FETCH CUSTOMERS
    const fetchCustomers = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await adminApi.get("/customers", {
                params: {
                    search,
                    page,
                    limit: 10,
                },
            });

            if (response.data.success) {
                setCustomers(response.data.customers || []);

                setPagination(
                    response.data.pagination || {
                        currentPage: 1,
                        totalPages: 1,
                        totalCustomers: 0,
                        limit: 10,
                    }
                );
            }
        } catch (error) {
            console.error("Admin customers fetch error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load customers."
            );
        } finally {
            setLoading(false);
        }
    }, [search, page]);

    useEffect(() => {
        fetchCustomers();
    }, [fetchCustomers]);

    // SEARCH
    const handleSearch = (e) => {
        e.preventDefault();
        setPage(1);
        setSearch(searchInput.trim());
    };

    const handleClearSearch = () => {
        setSearchInput("");
        setSearch("");
        setPage(1);
    };

    // CUSTOMER DETAILS AND BOOKING HISTORY
    const handleViewCustomer = async (customerId) => {
        try {
            setDetailsLoading(true);
            setDetailsError("");
            setSelectedCustomer(null);
            setCustomerBookings([]);

            const response = await adminApi.get(
                `/customers/${customerId}`
            );

            if (response.data.success) {
                setSelectedCustomer(response.data.customer);
                setCustomerBookings(response.data.bookings || []);
            }
        } catch (error) {
            console.error("Customer details error:", error);

            setDetailsError(
                error.response?.data?.message ||
                "Unable to load customer details."
            );
        } finally {
            setDetailsLoading(false);
        }
    };
    // ACTIVATE / DEACTIVATE CUSTOMER
    const handleToggleCustomerStatus = async (customer) => {
        const nextStatus = customer.isActive === false;

        try {
            setUpdatingCustomerId(customer._id);

            const response = await adminApi.patch(
                `/customers/${customer._id}/status`,
                {
                    isActive: nextStatus,
                }
            );

            if (response.data.success) {
                const updatedCustomer = response.data.customer;

                // Update customer in the table
                setCustomers((prevCustomers) =>
                    prevCustomers.map((item) =>
                        item._id === customer._id
                            ? { ...item, isActive: updatedCustomer.isActive }
                            : item
                    )
                );

                // Update the currently open details modal
                setSelectedCustomer((prev) =>
                    prev && prev._id === customer._id
                        ? { ...prev, isActive: updatedCustomer.isActive }
                        : prev
                );
            }
        } catch (error) {
            console.error("Customer status update error:", error);

            window.alert(
                error.response?.data?.message ||
                "Unable to update customer account status."
            );
        } finally {
            setUpdatingCustomerId(null);
        }
    };
    const closeDetails = () => {
        if (detailsLoading) return;

        setSelectedCustomer(null);
        setCustomerBookings([]);
        setDetailsError("");
    };

    // PAGE STATISTICS
    const customersOnPage = customers.length;

    const bookingsOnPage = customers.reduce(
        (total, customer) => total + (customer.totalBookings || 0),
        0
    );

    return (
        <main className="admin-dashboard-content customers-page">

            {/* PAGE HEADER */}
            <div className="customers-page-header">
                <div>
                    <span className="customers-eyebrow">
                        HOMIGO MANAGEMENT
                    </span>

                    <h1>Customer Management</h1>

                    <p>
                        View registered customers and monitor their
                        service booking activity.
                    </p>
                </div>

                <button
                    type="button"
                    className="customers-refresh-btn"
                    onClick={fetchCustomers}
                    disabled={loading}
                >
                    <i className="fa-solid fa-rotate-right"></i>
                    Refresh
                </button>
            </div>

            {/* STATISTICS */}
            <div className="customers-stats-grid">

                <div className="customers-stat-card">
                    <div className="customers-stat-icon total">
                        <i className="fa-solid fa-users"></i>
                    </div>

                    <div>
                        <span>Total Customers</span>
                        <h2>{pagination.totalCustomers}</h2>
                        <small>Registered accounts</small>
                    </div>
                </div>

                <div className="customers-stat-card">
                    <div className="customers-stat-icon visible">
                        <i className="fa-solid fa-user-group"></i>
                    </div>

                    <div>
                        <span>Customers Displayed</span>
                        <h2>{customersOnPage}</h2>
                        <small>On the current page</small>
                    </div>
                </div>

                <div className="customers-stat-card">
                    <div className="customers-stat-icon bookings">
                        <i className="fa-solid fa-calendar-check"></i>
                    </div>

                    <div>
                        <span>Bookings</span>
                        <h2>{bookingsOnPage}</h2>
                        <small>For customers on this page</small>
                    </div>
                </div>

            </div>

            {/* CUSTOMER TABLE */}
            <section className="customers-table-section">

                <div className="customers-table-heading">
                    <div>
                        <h2>Registered Customers</h2>
                        <p>
                            Search and view customer account information.
                        </p>
                    </div>

                    <span className="customers-count-label">
                        {pagination.totalCustomers} customers
                    </span>
                </div>

                {/* SEARCH */}
                <form
                    className="customers-toolbar"
                    onSubmit={handleSearch}
                >
                    <div className="customers-search-box">
                        <i className="fa-solid fa-magnifying-glass"></i>

                        <input
                            type="text"
                            placeholder="Search name, email or phone number..."
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                        />
                    </div>

                    <button
                        type="submit"
                        className="customers-search-btn"
                    >
                        Search
                    </button>

                    {searchInput || search ? (
                        <button
                            type="button"
                            className="customers-clear-btn"
                            onClick={handleClearSearch}
                        >
                            Clear
                        </button>
                    ) : null}
                </form>

                {/* TABLE */}
                <div className="customers-table-wrapper">

                    <table className="customers-table">
                        <thead>
                            <tr>
                                <th>Customer</th>
                                <th>Phone Number</th>
                                <th>Registered On</th>
                                <th>Total Bookings</th>
                                <th>Account Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="customers-empty">
                                        <div className="spinner-border spinner-border-sm"></div>
                                        <span>Loading customers...</span>
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan="6" className="customers-empty customers-error">
                                        {error}
                                    </td>
                                </tr>
                            ) : customers.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="customers-empty">
                                        <i className="fa-solid fa-user-slash"></i>
                                        <span>No customers found.</span>
                                    </td>
                                </tr>
                            ) : (
                                customers.map((customer) => (
    <tr key={customer._id}>

        {/* CUSTOMER */}
        <td>
            <div className="customer-identity">
                <div className="customer-avatar">
                    {customer.fullname?.charAt(0)?.toUpperCase() || "C"}
                </div>

                <div>
                    <strong>{customer.fullname}</strong>
                    <small>{customer.email}</small>
                </div>
            </div>
        </td>

        {/* PHONE NUMBER */}
        <td>{customer.phoneNo || "—"}</td>

        {/* REGISTRATION DATE */}
        <td>{formatDate(customer.createdAt)}</td>

        {/* TOTAL BOOKINGS */}
        <td>
            <span className="customer-booking-count">
                {customer.totalBookings || 0}
            </span>
        </td>

        {/* ACCOUNT STATUS */}
        <td>
            <span
                className={`customer-account-status ${
                    customer.isActive === false ? "inactive" : "active"
                }`}
            >
                <i className="fa-solid fa-circle"></i>
                {customer.isActive === false ? "Inactive" : "Active"}
            </span>
        </td>

        {/* ACTIONS */}
        <td>
            <div className="customer-action-buttons">

                <button
                    type="button"
                    className="customer-view-btn"
                    onClick={() => handleViewCustomer(customer._id)}
                >
                    <i className="fa-regular fa-eye"></i>
                    View
                </button>

                <button
                    type="button"
                    className={`customer-toggle-btn ${
                        customer.isActive === false ? "activate" : "deactivate"
                    }`}
                    disabled={updatingCustomerId === customer._id}
                    onClick={() => handleToggleCustomerStatus(customer)}
                >
                    {updatingCustomerId === customer._id ? (
                        <>
                            <span className="spinner-border spinner-border-sm"></span>
                            Updating
                        </>
                    ) : customer.isActive === false ? (
                        <>
                            <i className="fa-solid fa-user-check"></i>
                            Activate
                        </>
                    ) : (
                        <>
                            <i className="fa-solid fa-user-slash"></i>
                            Deactivate
                        </>
                    )}
                </button>

            </div>
        </td>

    </tr>
))
                            )}
                        </tbody>
                    </table>

                </div>

                {/* PAGINATION */}
                <div className="customers-pagination">

                    <span>
                        Page {page} of {Math.max(1, pagination.totalPages)}
                    </span>

                    <div>
                        <button
                            type="button"
                            disabled={page <= 1 || loading}
                            onClick={() => setPage((prev) => prev - 1)}
                        >
                            <i className="fa-solid fa-chevron-left"></i>
                            Previous
                        </button>

                        <button
                            type="button"
                            disabled={page >= pagination.totalPages || loading}
                            onClick={() => setPage((prev) => prev + 1)}
                        >
                            Next
                            <i className="fa-solid fa-chevron-right"></i>
                        </button>
                    </div>

                </div>

            </section>

            {/* CUSTOMER DETAILS MODAL */}
            {(detailsLoading || selectedCustomer || detailsError) && (
                <div
                    className="customer-modal-overlay"
                    onClick={closeDetails}
                >
                    <div
                        className="customer-details-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        {detailsLoading ? (
                            <div className="customer-details-loading">
                                <div className="spinner-border"></div>
                                <p>Loading customer details...</p>
                            </div>
                        ) : detailsError ? (
                            <div className="customer-details-loading">
                                <p className="text-danger">{detailsError}</p>
                                <button onClick={closeDetails}>
                                    Close
                                </button>
                            </div>
                        ) : selectedCustomer ? (
                            <>
                                <div className="customer-modal-header">
                                    <div>
                                        <span>CUSTOMER PROFILE</span>
                                        <h2>{selectedCustomer.fullname}</h2>
                                        <p>{selectedCustomer.email}</p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={closeDetails}
                                        aria-label="Close customer details"
                                    >
                                        ×
                                    </button>
                                </div>

                                <div className="customer-details-body">

                                    <div className="customer-profile-grid">

                                        <div className="customer-profile-item">
                                            <label>Full Name</label>
                                            <p>{selectedCustomer.fullname || "—"}</p>
                                        </div>

                                        <div className="customer-profile-item">
                                            <label>Email Address</label>
                                            <p>{selectedCustomer.email || "—"}</p>
                                        </div>

                                        <div className="customer-profile-item">
                                            <label>Phone Number</label>
                                            <p>{selectedCustomer.phoneNo || "—"}</p>
                                        </div>

                                        <div className="customer-profile-item">
                                            <label>Registered On</label>
                                            <p>{formatDate(selectedCustomer.createdAt)}</p>
                                        </div>
                                        <div className="customer-profile-item">
                                            <label>Account Status</label>
                                            <p>
                                                {selectedCustomer.isActive === false ? "Inactive" : "Active"}
                                            </p>
                                        </div>
                                        <div className="customer-profile-item">
                                            <label>Total Bookings</label>
                                            <p>{customerBookings.length}</p>
                                        </div>

                                    </div>

                                    {/* BOOKING HISTORY */}
                                    <div className="customer-history-section">

                                        <div className="customer-history-heading">
                                            <div>
                                                <h3>Booking History</h3>
                                                <p>
                                                    Services booked by this customer.
                                                </p>
                                            </div>

                                            <span>
                                                {customerBookings.length} bookings
                                            </span>
                                        </div>

                                        {customerBookings.length === 0 ? (
                                            <div className="customer-no-bookings">
                                                <i className="fa-regular fa-calendar-xmark"></i>
                                                <p>No booking history available.</p>
                                            </div>
                                        ) : (
                                            <div className="customer-history-list">

                                                {customerBookings.map((booking) => (
                                                    <div
                                                        className="customer-history-card"
                                                        key={booking._id}
                                                    >
                                                        <div className="customer-history-top">
                                                            <div>
                                                                <strong>
                                                                    {booking.serviceName ||
                                                                        booking.service?.name ||
                                                                        "Service"}
                                                                </strong>

                                                                <small>
                                                                    ID: {booking._id.slice(-8).toUpperCase()}
                                                                </small>
                                                            </div>

                                                            <span className={`customer-status ${getStatusClass(booking.status)}`}>
                                                                {formatStatus(booking.status)}
                                                            </span>
                                                        </div>

                                                        <div className="customer-history-info">
                                                            <span>
                                                                <i className="fa-regular fa-calendar"></i>
                                                                {formatDate(booking.bookingDate)}
                                                            </span>

                                                            <span>
                                                                <i className="fa-regular fa-clock"></i>
                                                                {booking.bookingTime || "—"}
                                                            </span>

                                                            <span>
                                                                <i className="fa-solid fa-indian-rupee-sign"></i>
                                                                {formatCurrency(booking.totalAmount)}
                                                            </span>
                                                        </div>

                                                        <div className="customer-history-bottom">
                                                            <span>
                                                                Provider:{" "}
                                                                {booking.provider?.name || "Not assigned"}
                                                            </span>

                                                            <span className={`customer-status ${getStatusClass(booking.paymentStatus)}`}>
                                                                Payment: {formatStatus(booking.paymentStatus)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ))}

                                            </div>
                                        )}

                                    </div>

                                </div>

                                <div className="customer-modal-footer">
                                    <button
                                        type="button"
                                        onClick={closeDetails}
                                    >
                                        Close
                                    </button>
                                </div>
                            </>
                        ) : null}

                    </div>
                </div>
            )}

        </main>
    );
}

export default AdminCustomers;
