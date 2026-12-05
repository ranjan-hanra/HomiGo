
import { useEffect, useState } from "react";
import axios from "axios";
import { Navigate, Outlet } from "react-router-dom";

const adminApi = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api/admin`,
    withCredentials: true,
});

const AdminProtectedRoute = () => {
    const [authenticated, setAuthenticated] = useState(null);

    useEffect(() => {
        let isMounted = true;

        const verifyAdmin = async () => {
            try {
                const response = await adminApi.get("/check");

                if (isMounted) {
                    setAuthenticated(
                        response.data.success &&
                        response.data.authenticated
                    );
                }
            } catch (error) {
                if (isMounted) {
                    setAuthenticated(false);
                }
            }
        };

        verifyAdmin();

        return () => {
            isMounted = false;
        };
    }, []);

    // Authentication check in progress
    if (authenticated === null) {
        return (
            <div className="min-vh-100 d-flex justify-content-center align-items-center">
                <div className="text-center">
                    <div
                        className="spinner-border text-primary"
                        role="status"
                    >
                        <span className="visually-hidden">
                            Checking authentication...
                        </span>
                    </div>

                    <p className="mt-3 text-muted">
                        Verifying admin access...
                    </p>
                </div>
            </div>
        );
    }

    // Redirect unauthenticated users
    if (!authenticated) {
        return (
            <Navigate
                to="/admin/login"
                replace
            />
        );
    }

    // Render the protected child route
    return <Outlet />;
};

export default AdminProtectedRoute;
