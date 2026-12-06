
import { useEffect, useState } from "react";
import axios from "axios";
import { Outlet } from "react-router-dom";

import AdminSidebar from "./components/AdminSidebar";
import AdminTopbar from "./components/AdminTopbar";

import "./Admin.css";

const adminApi = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api/admin`,
    withCredentials: true,
});

function AdminLayout() {
    const [admin, setAdmin] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const fetchAdminProfile = async () => {
            try {
                const response = await adminApi.get("/profile");

                if (isMounted && response.data.success) {
                    setAdmin(response.data.admin);
                }
            } catch (error) {
                console.error("Admin profile error:", error);

                if (isMounted) {
                    setError(
                        error.response?.data?.message ||
                        "Unable to load admin profile."
                    );
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchAdminProfile();

        return () => {
            isMounted = false;
        };
    }, []);

    if (loading) {
        return (
            <div className="admin-loading">
                <div className="spinner-border text-primary"></div>
                <p>Loading Admin Panel...</p>
            </div>
        );
    }

    if (error || !admin) {
        return (
            <div className="admin-error">
                <h4>Unable to load admin panel</h4>
                <p>{error || "Admin profile not found."}</p>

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
            <AdminSidebar />

            <div className="homigo-admin-main">
                <AdminTopbar admin={admin} />

                <Outlet context={{ admin }} />
            </div>
        </div>
    );
}

export default AdminLayout;
