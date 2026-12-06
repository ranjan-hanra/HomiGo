
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom"

import "./styles/responsive.css";
import Navbar from "./landing_Page/Navbar.jsx";
import Footer from "./landing_Page/Footer.jsx";

import AppRoutes from "../routes/AppRoutes.jsx";
import AdminRoutes from "../routes/AdminRoutes.jsx";
import LoginRoutes from "../routes/LoginRoutes.jsx";
import ProviderRoutes from "../routes/ProviderRoutes.jsx";
import SignupRoutes from "../routes/SignupRoute.jsx";

import MyProfile from "./landing_Page/myProfile/MyProfile.jsx";

// Normal HomiGo website layout
const WebsiteLayout = () => {
    return (
        <>
            <Navbar />
            <AppRoutes />
            <Footer />
        </>
    );
};

createRoot(document.getElementById("root")).render(
    <BrowserRouter>
        <Routes>

            {/* Admin Panel */}
            <Route
                path="/admin/*"
                element={<AdminRoutes />}
            />

            {/* Service Provider Dashboard */}
            <Route
                path="/provider/*"
                element={<ProviderRoutes />}
            />

            {/* Customer Login */}
            <Route
                path="/login/*"
                element={<LoginRoutes />}
            />

            {/* Customer Signup */}
            <Route
                path="/signup/*"
                element={<SignupRoutes />}
            />

            {/* Customer Profile */}
            <Route
                path="/myprofile"
                element={<MyProfile />}
            />

            {/* Normal HomiGo Website */}
            <Route
                path="/*"
                element={<WebsiteLayout />}
            />

        </Routes>
    </BrowserRouter>
);
