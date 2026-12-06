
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

    useEffect(() => {
        let isMounted = true;

        const fetchDashboardStats = async () => {
            try {
                const response = await adminApi.get("/dashboard/stats");

                if (isMounted && response.data.success) {
                    setStats(response.data.stats);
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

        fetchDashboardStats();

        return () => {
            isMounted = false;
        };
    }, []);

    return (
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

            {statsError && (
                <div className="alert alert-warning">
                    {statsError}
                </div>
            )}

            {/* Statistics cards */}
            <div className="admin-stats-grid">

                {/* Total Bookings */}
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

                {/* Total Providers */}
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

                {/* Total Customers */}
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

                {/* Total Revenue */}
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

                {/* Platform Profit */}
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

                {/* Provider Earnings */}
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
    );
}

export default Admin;
