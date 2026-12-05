
import { useEffect, useState } from "react";
import axios from "axios";

import AdminSidebar from "./components/AdminSidebar";
import AdminTopbar from "./components/AdminTopbar";

import "./Admin.css";

const adminApi = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api/admin`,
    withCredentials: true,
});

function Admin() {
    const [admin, setAdmin] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [stats, setStats] = useState({
        totalBookings: 0,
        totalProviders: 0,
        totalCustomers: 0,
        totalRevenue: 0,
    });

    const [statsError, setStatsError] = useState("");
    // Fetch logged-in admin profile
    useEffect(() => {
        const fetchAdminProfile = async () => {
            try {
                const response = await adminApi.get("/profile");

                if (response.data.success) {
                    setAdmin(response.data.admin);
                }
            } catch (error) {
                console.error("Admin profile error:", error);

                setError(
                    error.response?.data?.message ||
                    "Unable to load admin profile."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchAdminProfile();
        const fetchDashboardStats = async () => {
            try {
                const response = await adminApi.get("/dashboard/stats");

                if (response.data.success) {
                    setStats(response.data.stats);
                }
            } catch (error) {
                console.error("Dashboard statistics error:", error);

                setStatsError(
                    error.response?.data?.message ||
                    "Unable to load dashboard statistics."
                );
            }
        };

        fetchAdminProfile();
        fetchDashboardStats();
    }, []);

    if (loading) {
        return (
            <div className="admin-loading">
                <div className="spinner-border text-primary"></div>
                <p>Loading Admin Dashboard...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="admin-error">
                <h4>Unable to load dashboard</h4>
                <p>{error}</p>

                <button
                    className="btn btn-primary"
                    onClick={() => window.location.reload()}
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className="homigo-admin-layout">

            {/* Sidebar */}
            <AdminSidebar />

            {/* Main dashboard area */}
            <div className="homigo-admin-main">

                {/* Topbar */}
                <AdminTopbar admin={admin} />

                {/* Dashboard content */}
                <main className="admin-dashboard-content">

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

                    {/* Statistics cards */}
                    <div className="admin-stats-grid">

                        <div className="admin-stat-card">
                            <div className="admin-stat-icon blue">
                                <i className="fa-solid fa-calendar-check"></i>
                            </div>

                            <div>
                                <p>Total Bookings</p>
                                <h3>{stats.totalBookings}</h3>
                                <small>Booking statistics coming soon</small>
                            </div>
                        </div>

                        <div className="admin-stat-card">
                            <div className="admin-stat-icon green">
                                <i className="fa-solid fa-user-tie"></i>
                            </div>

                            <div>
                                <p>Total Providers</p>
                                <h3>{stats.totalProviders}</h3>
                                <small>Provider statistics coming soon</small>
                            </div>
                        </div>

                        <div className="admin-stat-card">
                            <div className="admin-stat-icon purple">
                                <i className="fa-solid fa-users"></i>
                            </div>

                            <div>
                                <p>Total Customers</p>
                                <h3>{stats.totalCustomers}</h3>
                                <small>Customer statistics coming soon</small>
                            </div>
                        </div>

                        <div className="admin-stat-card">
                            <div className="admin-stat-icon orange">
                                <i className="fa-solid fa-indian-rupee-sign"></i>
                            </div>

                            <div>
                                <p>Total Revenue</p>
                                <h3>{new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(stats.totalRevenue)}</h3>
                                <small>Revenue statistics coming soon</small>
                            </div>
                        </div>

                    </div>

                    {/* Dashboard information */}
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

                </main>
            </div>

        </div>
    );
}

export default Admin;
