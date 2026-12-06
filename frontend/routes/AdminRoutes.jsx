
import { Routes, Route, Navigate } from "react-router-dom";

import Admin from "../src/landing_Page/admin/Admin.jsx";
import AdminLogin from "../src/landing_Page/admin/AdminLogin.jsx";
import AdminLayout from "../src/landing_Page/admin/AdminLayout.jsx";
import AdminProtectedRoute from "../src/landing_Page/admin/AdminProtectedRoute.jsx";
import AdminCustomers
    from "../src/landing_Page/admin/AdminCustomers.jsx";
import AdminProviderApplications
    from "../src/landing_Page/admin/AdminProviderApplications.jsx";
import AdminProviders
    from "../src/landing_Page/admin/AdminProviders.jsx";
import AdminBookings
    from "../src/landing_Page/admin/AdminBookings.jsx";
import AdminServices from "../src/landing_Page/admin/AdminServices.jsx";
const AdminRoutes = () => {
    return (
        <Routes>

            {/* Public admin login */}
            <Route path="/login" element={<AdminLogin />} />

            {/* All protected admin pages */}
            <Route element={<AdminProtectedRoute />}>

                {/* Shared admin layout */}
                <Route element={<AdminLayout />}>

                    <Route
                        path="/dashboard"
                        element={<Admin />}
                    />

                    <Route
                        path="/bookings"
                        element={<AdminBookings />}
                    />

                    <Route
                        path="/provider-applications"
                        element={<AdminProviderApplications />}
                    />
                    <Route
                        path="/customers"
                        element={<AdminCustomers />}
                    />
                    <Route
                        path="/providers"
                        element={<AdminProviders />}
                    />
                    <Route path="/services" element={<AdminServices />} />
                </Route>

            </Route>

            <Route
                path="/"
                element={<Navigate to="/admin/dashboard" replace />}
            />

            <Route
                path="*"
                element={<Navigate to="/admin/login" replace />}
            />

        </Routes>
    );
};

export default AdminRoutes;
