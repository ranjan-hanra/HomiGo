
import { useCallback, useEffect, useState } from "react";
import axios from "axios";

import "./AdminProviders.css";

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
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const formatStatus = (value) => {
    if (!value) return "Unknown";

    return value
        .replaceAll("_", " ")
        .replace(/\b\w/g, char => char.toUpperCase());
};

function AdminProviders() {
    const [providers, setProviders] = useState([]);

    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [availability, setAvailability] = useState("all");
    const [verification, setVerification] = useState("all");

    const [page, setPage] = useState(1);

    const [pagination, setPagination] = useState({
        currentPage: 1,
        totalPages: 1,
        totalProviders: 0,
        limit: 10,
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedProvider, setSelectedProvider] = useState(null);
    const [providerBookings, setProviderBookings] = useState([]);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [detailsError, setDetailsError] = useState("");

    const [updatingVerification, setUpdatingVerification] = useState(false);

    // FETCH PROVIDERS
    const fetchProviders = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await adminApi.get("/providers", {
                params: {
                    search,
                    category,
                    availability,
                    verification,
                    page,
                    limit: 10,
                },
            });

            if (response.data.success) {
                setProviders(response.data.providers || []);

                setPagination(
                    response.data.pagination || {
                        currentPage: 1,
                        totalPages: 1,
                        totalProviders: 0,
                        limit: 10,
                    }
                );
            }
        } catch (error) {
            console.error("Providers fetch error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load providers."
            );
        } finally {
            setLoading(false);
        }
    }, [search, category, availability, verification, page]);

    useEffect(() => {
        fetchProviders();
    }, [fetchProviders]);

    // SEARCH
    const handleSearch = (e) => {
        e.preventDefault();
        setPage(1);
        setSearch(searchInput.trim());
    };

    // CLEAR FILTERS
    const handleClearFilters = () => {
        setSearchInput("");
        setSearch("");
        setCategory("");
        setAvailability("all");
        setVerification("all");
        setPage(1);
    };

    // VIEW PROVIDER DETAILS
    const handleViewProvider = async (providerId) => {
        try {
            setDetailsLoading(true);
            setDetailsError("");
            setSelectedProvider(null);
            setProviderBookings([]);

            const response = await adminApi.get(
                `/providers/${providerId}`
            );

            if (response.data.success) {
                setSelectedProvider(response.data.provider);
                setProviderBookings(response.data.bookings || []);
            }
        } catch (error) {
            console.error("Provider details error:", error);

            setDetailsError(
                error.response?.data?.message ||
                "Unable to load provider details."
            );
        } finally {
            setDetailsLoading(false);
        }
    };

    // UPDATE PROVIDER VERIFICATION
    const handleVerificationUpdate = async (provider) => {
        if (updatingVerification) return;

        const nextStatus = !provider.isVerified;

        const confirmed = window.confirm(
            nextStatus
                ? `Are you sure you want to verify ${provider.name}?`
                : `Are you sure you want to revoke verification for ${provider.name}?`
        );

        if (!confirmed) return;

        try {
            setUpdatingVerification(true);

            const response = await adminApi.patch(
                `/providers/${provider._id}/verification`,
                {
                    isVerified: nextStatus,
                }
            );

            if (response.data.success) {
                // Update table immediately
                setProviders(prev =>
                    prev.map(item =>
                        item._id === provider._id
                            ? { ...item, isVerified: nextStatus }
                            : item
                    )
                );

                // Update selected provider in modal
                setSelectedProvider(prev =>
                    prev && prev._id === provider._id
                        ? { ...prev, isVerified: nextStatus }
                        : prev
                );

                // Refresh directory data
                await fetchProviders();

                window.alert(response.data.message);
            }
        } catch (error) {
            console.error("Provider verification update error:", error);

            window.alert(
                error.response?.data?.message ||
                "Unable to update provider verification."
            );
        } finally {
            setUpdatingVerification(false);
        }
    };

    // CURRENT PAGE STATISTICS
    const availableOnPage = providers.filter(
        provider => provider.isAvailable
    ).length;

    const verifiedOnPage = providers.filter(
        provider => provider.isVerified
    ).length;

    // CLOSE DETAILS MODAL
    const closeDetails = () => {
        setSelectedProvider(null);
        setProviderBookings([]);
        setDetailsError("");
    };

    return (
        <main className="admin-dashboard-content admin-providers-page">

            {/* PAGE HEADER */}
            <div className="providers-page-header">
                <div>
                    <span className="providers-eyebrow">
                        HOMIGO MANAGEMENT
                    </span>

                    <h1>Provider Management</h1>

                    <p>
                        Monitor registered professionals and their
                        service activity across HomiGo.
                    </p>
                </div>

                <button
                    className="providers-refresh-btn"
                    onClick={fetchProviders}
                    disabled={loading}
                >
                    <i className="fa-solid fa-rotate me-2"></i>
                    Refresh
                </button>
            </div>

            {/* STATISTICS */}
            <div className="providers-stats-grid">

                <div className="providers-stat-card">
                    <div className="providers-stat-icon total">
                        <i className="fa-solid fa-user-tie"></i>
                    </div>

                    <div>
                        <span>Total Matching Providers</span>
                        <h2>{pagination.totalProviders}</h2>
                    </div>
                </div>

                <div className="providers-stat-card">
                    <div className="providers-stat-icon available">
                        <i className="fa-solid fa-circle-check"></i>
                    </div>

                    <div>
                        <span>Available on This Page</span>
                        <h2>{loading ? "—" : availableOnPage}</h2>
                    </div>
                </div>

                <div className="providers-stat-card">
                    <div className="providers-stat-icon verified">
                        <i className="fa-solid fa-shield-check"></i>
                    </div>

                    <div>
                        <span>Verified on This Page</span>
                        <h2>{loading ? "—" : verifiedOnPage}</h2>
                    </div>
                </div>

                <div className="providers-stat-card">
                    <div className="providers-stat-icon category">
                        <i className="fa-solid fa-layer-group"></i>
                    </div>

                    <div>
                        <span>Service Categories</span>
                        <h2>
                            {new Set(
                                providers.flatMap(
                                    provider => provider.categories || []
                                )
                            ).size}
                        </h2>
                    </div>
                </div>

            </div>

            {/* PROVIDER DIRECTORY */}
            <section className="providers-directory">

                <div className="providers-directory-heading">
                    <div>
                        <h2>Registered Providers</h2>
                        <p>
                            View professional profiles and booking history.
                        </p>
                    </div>

                    <span className="providers-count">
                        {pagination.totalProviders} providers
                    </span>
                </div>

                {/* FILTER TOOLBAR */}
                <form
                    className="providers-toolbar"
                    onSubmit={handleSearch}
                >
                    <div className="providers-search-box">
                        <i className="fa-solid fa-magnifying-glass"></i>

                        <input
                            type="text"
                            placeholder="Search name, email or phone..."
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                        />
                    </div>

                    <input
                        type="text"
                        className="providers-category-input"
                        placeholder="Category (e.g. cleaning)"
                        value={category}
                        onChange={(e) => {
                            setCategory(e.target.value.toLowerCase());
                            setPage(1);
                        }}
                    />

                    <select
                        value={availability}
                        onChange={(e) => {
                            setAvailability(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="all">All Availability</option>
                        <option value="available">Available</option>
                        <option value="unavailable">Unavailable</option>
                    </select>

                    <select
                        value={verification}
                        onChange={(e) => {
                            setVerification(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="all">All Verification</option>
                        <option value="verified">Verified</option>
                        <option value="unverified">Unverified</option>
                    </select>

                    <button
                        type="submit"
                        className="providers-search-btn"
                    >
                        Search
                    </button>

                    <button
                        type="button"
                        className="providers-clear-btn"
                        onClick={handleClearFilters}
                    >
                        Clear
                    </button>
                </form>

                {/* ERROR */}
                {error && (
                    <div className="providers-error">
                        <i className="fa-solid fa-circle-exclamation"></i>
                        {error}

                        <button onClick={fetchProviders}>
                            Retry
                        </button>
                    </div>
                )}

                {/* PROVIDER TABLE */}
                <div className="providers-table-wrapper">
                    <table className="providers-table">

                        <thead>
                            <tr>
                                <th>Professional</th>
                                <th>Contact</th>
                                <th>Categories</th>
                                <th>Bookings</th>
                                <th>Availability</th>
                                <th>Verification</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>

                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="providers-empty">
                                        <div className="spinner-border spinner-border-sm me-2"></div>
                                        Loading providers...
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan="7" className="providers-empty">
                                        Unable to display providers.
                                    </td>
                                </tr>
                            ) : providers.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="providers-empty">
                                        No providers found.
                                    </td>
                                </tr>
                            ) : (
                                providers.map(provider => (
                                    <tr key={provider._id}>

                                        <td>
                                            <div className="provider-identity">
                                                <div className="provider-avatar">
                                                    {provider.name?.charAt(0)?.toUpperCase() || "P"}
                                                </div>

                                                <div>
                                                    <strong>{provider.name}</strong>
                                                    <small>
                                                        ID: {provider._id.slice(-8)}
                                                    </small>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            <div>{provider.email}</div>
                                            <small>{provider.phoneNo}</small>
                                        </td>

                                        <td>
                                            <div className="provider-category-tags">
                                                {provider.categories?.length ? (
                                                    provider.categories.map(
                                                        (item, index) => (
                                                            <span key={index}>
                                                                {item}
                                                            </span>
                                                        )
                                                    )
                                                ) : (
                                                    <small>Not specified</small>
                                                )}
                                            </div>
                                        </td>

                                        <td>
                                            <strong>
                                                {provider.totalBookings || 0}
                                            </strong>
                                        </td>

                                        <td>
                                            <span className={
                                                provider.isAvailable
                                                    ? "provider-status available"
                                                    : "provider-status unavailable"
                                            }>
                                                {provider.isAvailable
                                                    ? "Available"
                                                    : "Unavailable"}
                                            </span>
                                        </td>

                                        <td>
                                            <span className={
                                                provider.isVerified
                                                    ? "provider-status verified"
                                                    : "provider-status unverified"
                                            }>
                                                {provider.isVerified
                                                    ? "Verified"
                                                    : "Unverified"}
                                            </span>
                                        </td>

                                        {/* ACTIONS */}
                                        <td>
                                            <div className="provider-action-buttons">

                                                <button
                                                    className="provider-view-btn"
                                                    onClick={() =>
                                                        handleViewProvider(provider._id)
                                                    }
                                                >
                                                    <i className="fa-regular fa-eye me-1"></i>
                                                    View
                                                </button>

                                                <button
                                                    className={
                                                        provider.isVerified
                                                            ? "provider-revoke-btn"
                                                            : "provider-verify-btn"
                                                    }
                                                    disabled={updatingVerification}
                                                    onClick={() =>
                                                        handleVerificationUpdate(provider)
                                                    }
                                                >
                                                    {provider.isVerified
                                                        ? "Revoke"
                                                        : "Verify"}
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
                <div className="providers-pagination">
                    <span>
                        Page {pagination.currentPage || page} of {pagination.totalPages || 1}
                    </span>

                    <div>
                        <button
                            disabled={page <= 1 || loading}
                            onClick={() => setPage(prev => prev - 1)}
                        >
                            <i className="fa-solid fa-chevron-left me-2"></i>
                            Previous
                        </button>

                        <button
                            disabled={page >= pagination.totalPages || loading}
                            onClick={() => setPage(prev => prev + 1)}
                        >
                            Next
                            <i className="fa-solid fa-chevron-right ms-2"></i>
                        </button>
                    </div>
                </div>

            </section>

            {/* PROVIDER DETAILS MODAL */}
            {(detailsLoading || selectedProvider || detailsError) && (
                <div
                    className="provider-modal-overlay"
                    onClick={closeDetails}
                >
                    <div
                        className="provider-details-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="provider-modal-header">
                            <div>
                                <span>PROFESSIONAL PROFILE</span>

                                <h2>
                                    {selectedProvider?.name || "Provider Details"}
                                </h2>
                            </div>

                            <button onClick={closeDetails}>
                                ×
                            </button>
                        </div>

                        {detailsLoading ? (
                            <div className="provider-modal-loading">
                                <div className="spinner-border"></div>
                                <p>Loading provider information...</p>
                            </div>
                        ) : detailsError ? (
                            <div className="provider-modal-error">
                                {detailsError}
                            </div>
                        ) : selectedProvider && (
                            <div className="provider-details-body">

                                <div className="provider-details-grid">

                                    <div>
                                        <label>Email Address</label>
                                        <p>{selectedProvider.email}</p>
                                    </div>

                                    <div>
                                        <label>Phone Number</label>
                                        <p>{selectedProvider.phoneNo}</p>
                                    </div>

                                    <div>
                                        <label>Availability</label>

                                        <span className={
                                            selectedProvider.isAvailable
                                                ? "provider-status available"
                                                : "provider-status unavailable"
                                        }>
                                            {selectedProvider.isAvailable
                                                ? "Available"
                                                : "Unavailable"}
                                        </span>
                                    </div>

                                    {/* VERIFICATION CONTROL */}
                                    <div className="provider-verification-control">
                                        <label>Verification</label>

                                        <span className={
                                            selectedProvider.isVerified
                                                ? "provider-status verified"
                                                : "provider-status unverified"
                                        }>
                                            {selectedProvider.isVerified
                                                ? "Verified"
                                                : "Unverified"}
                                        </span>

                                        <button
                                            className={
                                                selectedProvider.isVerified
                                                    ? "provider-revoke-btn"
                                                    : "provider-verify-btn"
                                            }
                                            disabled={updatingVerification}
                                            onClick={() =>
                                                handleVerificationUpdate(selectedProvider)
                                            }
                                        >
                                            {updatingVerification
                                                ? "Updating..."
                                                : selectedProvider.isVerified
                                                    ? "Revoke Verification"
                                                    : "Verify Provider"}
                                        </button>
                                    </div>

                                    <div>
                                        <label>Provider ID</label>
                                        <p className="provider-id-text">
                                            {selectedProvider._id}
                                        </p>
                                    </div>

                                    <div>
                                        <label>Total Bookings</label>
                                        <p>
                                            {selectedProvider.totalBookings || 0}
                                        </p>
                                    </div>

                                </div>

                                {/* SERVICE CATEGORIES */}
                                <div className="provider-details-categories">
                                    <label>Service Categories</label>

                                    <div className="provider-category-tags">
                                        {selectedProvider.categories?.length ? (
                                            selectedProvider.categories.map(
                                                (item, index) => (
                                                    <span key={index}>
                                                        {item}
                                                    </span>
                                                )
                                            )
                                        ) : (
                                            <small>No categories assigned</small>
                                        )}
                                    </div>
                                </div>

                                {/* BOOKING HISTORY */}
                                <div className="provider-booking-history">

                                    <div className="provider-booking-heading">
                                        <h3>Booking History</h3>
                                        <span>
                                            {providerBookings.length} bookings
                                        </span>
                                    </div>

                                    {providerBookings.length === 0 ? (
                                        <div className="provider-no-bookings">
                                            No bookings assigned to this provider yet.
                                        </div>
                                    ) : (
                                        <div className="provider-booking-list">

                                            {providerBookings.map(booking => (
                                                <div
                                                    className="provider-booking-item"
                                                    key={booking._id}
                                                >
                                                    <div>
                                                        <strong>
                                                            {booking.serviceName ||
                                                                booking.service?.name ||
                                                                "Home Service"}
                                                        </strong>

                                                        <small>
                                                            {booking.user?.fullname ||
                                                                "Customer"} · {formatDate(
                                                                    booking.bookingDate ||
                                                                    booking.createdAt
                                                                )}
                                                        </small>
                                                    </div>

                                                    <div className="provider-booking-meta">
                                                        <strong>
                                                            {formatCurrency(booking.totalAmount)}
                                                        </strong>

                                                        <span>
                                                            {formatStatus(booking.status)}
                                                        </span>

                                                        <small>
                                                            Payment: {formatStatus(booking.paymentStatus)}
                                                        </small>
                                                    </div>
                                                </div>
                                            ))}

                                        </div>
                                    )}

                                </div>

                            </div>
                        )}

                        <div className="provider-modal-footer">
                            <button onClick={closeDetails}>
                                Close
                            </button>
                        </div>

                    </div>
                </div>
            )}

        </main>
    );
}

export default AdminProviders;
