
import { Routes, Route, Navigate } from "react-router-dom";

import Admin from "../src/landing_Page/admin/Admin.jsx";
import AdminLogin from "../src/landing_Page/admin/AdminLogin.jsx";
import AdminProtectedRoute from "../src/landing_Page/admin/AdminProtectedRoute.jsx";
import AdminProviderApplications
    from "../src/landing_Page/admin/AdminProviderApplications.jsx";
const AdminRoutes = () => {
    return (
        <Routes>

            {/* Public admin login */}
            <Route
                path="/login"
                element={<AdminLogin />}
            />

            {/* Protected admin pages */}
            <Route element={<AdminProtectedRoute />}>
                <Route
                    path="/dashboard"
                    element={<Admin />}
                />
            </Route>

            {/* Default admin route */}
            <Route
                path="/"
                element={<Navigate to="/admin/dashboard" replace />}
            />

            {/* Invalid admin route */}
            <Route
                path="*"
                element={<Navigate to="/admin/login" replace />}
            />
            <Route
                path="/provider-applications"
                element={<AdminProviderApplications />}
            />
        </Routes>
    );
};

export default AdminRoutes;
