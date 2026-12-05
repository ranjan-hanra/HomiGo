
import { useCallback, useEffect, useState } from "react";
import axios from "axios";

import AdminSidebar from "./components/AdminSidebar";
import AdminTopbar from "./components/AdminTopbar";
import "./Admin.css";

const adminApi = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api/admin`,
    withCredentials: true
});

function AdminProviderApplications() {
    const [admin, setAdmin] = useState(null);

    const [applications, setApplications] = useState([]);

    const [stats, setStats] = useState({
        totalApplications: 0,
        pendingApplications: 0,
        approvedApplications: 0,
        rejectedApplications: 0
    });

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("all");

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedApplication, setSelectedApplication] = useState(null);
    const [detailsLoading, setDetailsLoading] = useState(false);

    // ACTION STATES
    const [actionLoadingId, setActionLoadingId] = useState(null);
    const [actionMessage, setActionMessage] = useState("");
    const [actionError, setActionError] = useState("");

    // REJECTION MODAL
    const [rejectApplication, setRejectApplication] = useState(null);
    const [rejectionReason, setRejectionReason] = useState("");

    // PASSWORD SETUP LINK MODAL
    const [setupUrl, setSetupUrl] = useState("");

    // FETCH ADMIN PROFILE
    const fetchAdminProfile = async () => {
        try {
            const response = await adminApi.get("/profile");
            setAdmin(response.data.admin || response.data);
        } catch (error) {
            console.error("Admin profile error:", error);
        }
    };

    // FETCH APPLICATION STATISTICS
    const fetchStats = useCallback(async () => {
        try {
            const response = await adminApi.get(
                "/provider-applications/stats"
            );

            if (response.data.success) {
                setStats(response.data.stats);
            }
        } catch (error) {
            console.error("Application stats error:", error);
        }
    }, []);

    // FETCH APPLICATIONS
    const fetchApplications = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const params = {
                page,
                limit: 10
            };

            if (status !== "all") {
                params.status = status;
            }

            if (search.trim()) {
                params.search = search.trim();
            }

            const response = await adminApi.get(
                "/provider-applications",
                { params }
            );

            if (response.data.success) {
                setApplications(response.data.applications || []);
                setTotalPages(
                    response.data.pagination?.totalPages || 1
                );
            }
        } catch (error) {
            console.error("Applications fetch error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load provider applications."
            );
        } finally {
            setLoading(false);
        }
    }, [page, status, search]);

    // REFRESH TABLE AND STATISTICS
    const refreshData = async () => {
        await Promise.all([
            fetchApplications(),
            fetchStats()
        ]);
    };

    useEffect(() => {
        fetchAdminProfile();
        fetchStats();
    }, [fetchStats]);

    useEffect(() => {
        fetchApplications();
    }, [fetchApplications]);

    // VIEW APPLICATION DETAILS
    const handleViewApplication = async (id) => {
        try {
            setDetailsLoading(true);
            setSelectedApplication(null);

            const response = await adminApi.get(
                `/provider-applications/${id}`
            );

            if (response.data.success) {
                setSelectedApplication(response.data.application);
            }
        } catch (error) {
            console.error("Application details error:", error);

            setActionError(
                error.response?.data?.message ||
                "Unable to load application details."
            );
        } finally {
            setDetailsLoading(false);
        }
    };

    // APPROVE APPLICATION
    const handleApproveApplication = async (application) => {
        const confirmed = window.confirm(
            `Are you sure you want to approve ${application.fullname}'s application?`
        );

        if (!confirmed) return;

        try {
            setActionLoadingId(application._id);
            setActionMessage("");
            setActionError("");

            const response = await adminApi.patch(
                `/provider-applications/${application._id}/approve`
            );

            if (response.data.success) {
                setActionMessage(
                    `${application.fullname}'s application has been approved successfully.`
                );

                // Save password setup link returned by backend
                setSetupUrl(response.data.setupUrl || "");

                setSelectedApplication(null);

                await refreshData();
            }
        } catch (error) {
            console.error("Approve application error:", error);

            setActionError(
                error.response?.data?.message ||
                "Unable to approve this application."
            );
        } finally {
            setActionLoadingId(null);
        }
    };

    // OPEN REJECTION MODAL
    const openRejectModal = (application) => {
        setRejectApplication(application);
        setRejectionReason("");
        setActionError("");
    };

    // REJECT APPLICATION
    const handleRejectApplication = async (e) => {
        e.preventDefault();

        if (!rejectApplication) return;

        try {
            setActionLoadingId(rejectApplication._id);
            setActionMessage("");
            setActionError("");

            const response = await adminApi.patch(
                `/provider-applications/${rejectApplication._id}/reject`,
                {
                    reason: rejectionReason.trim()
                }
            );

            if (response.data.success) {
                setActionMessage(
                    `${rejectApplication.fullname}'s application has been rejected.`
                );

                setRejectApplication(null);
                setSelectedApplication(null);
                setRejectionReason("");

                await refreshData();
            }
        } catch (error) {
            console.error("Reject application error:", error);

            setActionError(
                error.response?.data?.message ||
                "Unable to reject this application."
            );
        } finally {
            setActionLoadingId(null);
        }
    };

    // COPY PASSWORD SETUP LINK
    const handleCopySetupLink = async () => {
        try {
            await navigator.clipboard.writeText(setupUrl);
            setActionMessage("Password setup link copied successfully.");
        } catch (error) {
            console.error("Copy link error:", error);
            setActionError("Unable to copy the link. Please copy it manually.");
        }
    };

    // STATUS BADGE
    const getStatusClass = (applicationStatus) => {
        switch (applicationStatus) {
            case "approved":
                return "application-status approved";

            case "rejected":
                return "application-status rejected";

            default:
                return "application-status pending";
        }
    };

    // FORMAT DATE
    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    return (
        <div className="homigo-admin-layout">

            <AdminSidebar />

            <div className="homigo-admin-main">

                <AdminTopbar admin={admin} />

                <main className="admin-dashboard-content">

                    {/* PAGE HEADER */}
                    <div className="applications-page-header">
                        <div>
                            <h1>Provider Applications</h1>
                            <p>
                                Review and manage professional applications
                                submitted through HomiGo Careers.
                            </p>
                        </div>

                        <button
                            className="applications-refresh-btn"
                            onClick={refreshData}
                            disabled={loading || actionLoadingId !== null}
                        >
                            ↻ Refresh
                        </button>
                    </div>

                    {/* ACTION FEEDBACK */}
                    {actionMessage && (
                        <div className="application-action-alert success">
                            <i className="fa-solid fa-circle-check"></i>
                            <span>{actionMessage}</span>
                            <button onClick={() => setActionMessage("")}>
                                ×
                            </button>
                        </div>
                    )}

                    {actionError && (
                        <div className="application-action-alert error">
                            <i className="fa-solid fa-circle-exclamation"></i>
                            <span>{actionError}</span>
                            <button onClick={() => setActionError("")}>
                                ×
                            </button>
                        </div>
                    )}

                    {/* STATISTICS */}
                    <div className="application-stats-grid">

                        <div className="application-stat-card">
                            <div className="application-stat-icon total">
                                <i className="fa-solid fa-users"></i>
                            </div>
                            <div>
                                <p>Total Applications</p>
                                <h2>{stats.totalApplications}</h2>
                            </div>
                        </div>

                        <div className="application-stat-card">
                            <div className="application-stat-icon pending">
                                <i className="fa-solid fa-clock"></i>
                            </div>
                            <div>
                                <p>Pending</p>
                                <h2>{stats.pendingApplications}</h2>
                            </div>
                        </div>

                        <div className="application-stat-card">
                            <div className="application-stat-icon approved">
                                <i className="fa-solid fa-circle-check"></i>
                            </div>
                            <div>
                                <p>Approved</p>
                                <h2>{stats.approvedApplications}</h2>
                            </div>
                        </div>

                        <div className="application-stat-card">
                            <div className="application-stat-icon rejected">
                                <i className="fa-solid fa-circle-xmark"></i>
                            </div>
                            <div>
                                <p>Rejected</p>
                                <h2>{stats.rejectedApplications}</h2>
                            </div>
                        </div>

                    </div>

                    {/* APPLICATIONS TABLE */}
                    <section className="applications-table-section">

                        <div className="applications-table-heading">
                            <div>
                                <h2>All Applications</h2>
                                <p>
                                    Review the details of submitted applications.
                                </p>
                            </div>
                        </div>

                        {/* SEARCH AND FILTER */}
                        <div className="applications-toolbar">

                            <div className="applications-search">
                                <i className="fa-solid fa-magnifying-glass"></i>

                                <input
                                    type="text"
                                    placeholder="Search name, email or phone..."
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        setPage(1);
                                    }}
                                />
                            </div>

                            <select
                                value={status}
                                onChange={(e) => {
                                    setStatus(e.target.value);
                                    setPage(1);
                                }}
                            >
                                <option value="all">All Applications</option>
                                <option value="pending">Pending</option>
                                <option value="approved">Approved</option>
                                <option value="rejected">Rejected</option>
                            </select>

                        </div>

                        {/* TABLE */}
                        <div className="applications-table-wrapper">

                            <table className="applications-table">

                                <thead>
                                    <tr>
                                        <th>Applicant</th>
                                        <th>Contact</th>
                                        <th>Categories</th>
                                        <th>Experience</th>
                                        <th>Applied On</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {loading ? (
                                        <tr>
                                            <td colSpan="7" className="application-empty">
                                                Loading applications...
                                            </td>
                                        </tr>
                                    ) : error ? (
                                        <tr>
                                            <td colSpan="7" className="application-empty application-error">
                                                {error}
                                            </td>
                                        </tr>
                                    ) : applications.length === 0 ? (
                                        <tr>
                                            <td colSpan="7" className="application-empty">
                                                No applications found.
                                            </td>
                                        </tr>
                                    ) : (
                                        applications.map((application) => (
                                            <tr key={application._id}>

                                                <td>
                                                    <strong>
                                                        {application.fullname}
                                                    </strong>
                                                </td>

                                                <td>
                                                    <div>{application.email}</div>
                                                    <small>{application.phoneNo}</small>
                                                </td>

                                                <td>
                                                    <div className="application-category-list">
                                                        {application.categories?.map(
                                                            (category, index) => (
                                                                <span key={index}>
                                                                    {category}
                                                                </span>
                                                            )
                                                        )}
                                                    </div>
                                                </td>

                                                <td>{application.experience}</td>

                                                <td>
                                                    {formatDate(application.createdAt)}
                                                </td>

                                                <td>
                                                    <span className={getStatusClass(application.status)}>
                                                        {application.status}
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="application-table-actions">

                                                        <button
                                                            className="application-view-btn"
                                                            onClick={() =>
                                                                handleViewApplication(application._id)
                                                            }
                                                        >
                                                            View
                                                        </button>

                                                        {application.status === "pending" && (
                                                            <>
                                                                <button
                                                                    className="application-approve-btn"
                                                                    disabled={actionLoadingId !== null}
                                                                    onClick={() =>
                                                                        handleApproveApplication(application)
                                                                    }
                                                                >
                                                                    {actionLoadingId === application._id
                                                                        ? "Please wait..."
                                                                        : "Approve"}
                                                                </button>

                                                                <button
                                                                    className="application-reject-btn"
                                                                    disabled={actionLoadingId !== null}
                                                                    onClick={() =>
                                                                        openRejectModal(application)
                                                                    }
                                                                >
                                                                    Reject
                                                                </button>
                                                            </>
                                                        )}

                                                    </div>
                                                </td>

                                            </tr>
                                        ))
                                    )}

                                </tbody>

                            </table>

                        </div>

                        {/* PAGINATION */}
                        <div className="applications-pagination">

                            <span>
                                Page {page} of {totalPages}
                            </span>

                            <div>
                                <button
                                    disabled={page <= 1 || loading}
                                    onClick={() => setPage(prev => prev - 1)}
                                >
                                    Previous
                                </button>

                                <button
                                    disabled={page >= totalPages || loading}
                                    onClick={() => setPage(prev => prev + 1)}
                                >
                                    Next
                                </button>
                            </div>

                        </div>

                    </section>

                </main>

            </div>

            {/* APPLICATION DETAILS MODAL */}
            {(detailsLoading || selectedApplication) && (
                <div
                    className="application-modal-overlay"
                    onClick={() => {
                        if (!detailsLoading) {
                            setSelectedApplication(null);
                        }
                    }}
                >
                    <div
                        className="application-details-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        {detailsLoading ? (
                            <p className="application-modal-loading">
                                Loading application details...
                            </p>
                        ) : (
                            <>
                                <div className="application-modal-header">
                                    <div>
                                        <span>APPLICATION DETAILS</span>
                                        <h2>{selectedApplication.fullname}</h2>
                                    </div>

                                    <button
                                        onClick={() => setSelectedApplication(null)}
                                    >
                                        ×
                                    </button>
                                </div>

                                <div className="application-details-body">

                                    <div className="application-detail-item">
                                        <label>Email Address</label>
                                        <p>{selectedApplication.email}</p>
                                    </div>

                                    <div className="application-detail-item">
                                        <label>Phone Number</label>
                                        <p>{selectedApplication.phoneNo}</p>
                                    </div>

                                    <div className="application-detail-item">
                                        <label>Service Categories</label>
                                        <div className="application-category-list">
                                            {selectedApplication.categories?.map(
                                                (category, index) => (
                                                    <span key={index}>{category}</span>
                                                )
                                            )}
                                        </div>
                                    </div>

                                    <div className="application-detail-item">
                                        <label>Experience</label>
                                        <p>{selectedApplication.experience}</p>
                                    </div>

                                    <div className="application-detail-item">
                                        <label>Address</label>
                                        <p>{selectedApplication.address}</p>
                                    </div>

                                    <div className="application-detail-item">
                                        <label>Additional Message</label>
                                        <p>
                                            {selectedApplication.message || "No additional message"}
                                        </p>
                                    </div>

                                    <div className="application-detail-item">
                                        <label>Application Status</label>
                                        <span className={getStatusClass(selectedApplication.status)}>
                                            {selectedApplication.status}
                                        </span>
                                    </div>

                                    <div className="application-detail-item">
                                        <label>Applied On</label>
                                        <p>{formatDate(selectedApplication.createdAt)}</p>
                                    </div>

                                </div>

                                {selectedApplication.status === "pending" && (
                                    <div className="application-review-actions">

                                        <button
                                            className="application-approve-btn"
                                            disabled={actionLoadingId !== null}
                                            onClick={() =>
                                                handleApproveApplication(selectedApplication)
                                            }
                                        >
                                            {actionLoadingId === selectedApplication._id
                                                ? "Approving..."
                                                : "Approve Application"}
                                        </button>

                                        <button
                                            className="application-reject-btn"
                                            disabled={actionLoadingId !== null}
                                            onClick={() => openRejectModal(selectedApplication)}
                                        >
                                            Reject Application
                                        </button>

                                    </div>
                                )}

                                <div className="application-modal-footer">
                                    <button
                                        onClick={() => setSelectedApplication(null)}
                                    >
                                        Close
                                    </button>
                                </div>
                            </>
                        )}

                    </div>
                </div>
            )}

            {/* REJECTION REASON MODAL */}
            {rejectApplication && (
                <div
                    className="application-modal-overlay"
                    onClick={() => {
                        if (actionLoadingId === null) {
                            setRejectApplication(null);
                        }
                    }}
                >
                    <div
                        className="application-review-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="application-modal-header">
                            <div>
                                <span>REVIEW APPLICATION</span>
                                <h2>Reject Application</h2>
                            </div>

                            <button
                                disabled={actionLoadingId !== null}
                                onClick={() => setRejectApplication(null)}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleRejectApplication}>
                            <p>
                                You are rejecting the application submitted by
                                <strong> {rejectApplication.fullname}</strong>.
                            </p>

                            <label htmlFor="rejectionReason">
                                Rejection reason (optional)
                            </label>

                            <textarea
                                id="rejectionReason"
                                rows="4"
                                placeholder="Enter the reason for rejection..."
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                                maxLength="500"
                            />

                            <div className="application-review-modal-actions">
                                <button
                                    type="button"
                                    className="application-cancel-btn"
                                    disabled={actionLoadingId !== null}
                                    onClick={() => setRejectApplication(null)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="application-reject-btn"
                                    disabled={actionLoadingId !== null}
                                >
                                    {actionLoadingId === rejectApplication._id
                                        ? "Rejecting..."
                                        : "Confirm Rejection"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* PASSWORD SETUP LINK MODAL */}
            {setupUrl && (
                <div className="application-modal-overlay">
                    <div className="application-review-modal setup-link-modal">

                        <div className="application-modal-header">
                            <div>
                                <span>APPLICATION APPROVED</span>
                                <h2>Provider Account Created</h2>
                            </div>

                            <button onClick={() => setSetupUrl("")}>
                                ×
                            </button>
                        </div>

                        <div className="setup-link-content">
                            <div className="setup-link-success-icon">
                                <i className="fa-solid fa-check"></i>
                            </div>

                            <p>
                                The provider account has been created successfully.
                                Share this secure link with the approved provider
                                so they can create their password.
                            </p>

                            <label>Password Setup Link</label>

                            <input
                                type="text"
                                value={setupUrl}
                                readOnly
                            />

                            <small>This link expires after 30 minutes and can only be used once.</small>

                            <button
                                className="application-approve-btn setup-copy-btn"
                                onClick={handleCopySetupLink}
                            >
                                <i className="fa-solid fa-copy"></i>
                                Copy Setup Link
                            </button>

                            <button
                                className="application-cancel-btn setup-close-btn"
                                onClick={() => setSetupUrl("")}
                            >
                                Close
                            </button>
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}

export default AdminProviderApplications;
