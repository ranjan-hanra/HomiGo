
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";

import "./Navbar.css";

function Navbar() {
    const location = useLocation();
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [showProfile, setShowProfile] = useState(false);
    const [showMenu, setShowMenu] = useState(false);

    // =========================
    // GET USER PROFILE
    // =========================
    const getProfile = async () => {
        try {
            const response = await axios.get(
                `${import.meta.env.VITE_API_URL}/profile`,
                {
                    withCredentials: true,
                }
            );

            const profileData = response.data.user || response.data;
            setUser(profileData);

        } catch (error) {
            console.log(
                "Profile fetch error:",
                error.response?.data || error.message
            );

            setUser(null);
        }
    };

    // Fetch profile whenever route changes
    useEffect(() => {
        getProfile();
    }, [location.pathname]);

    // Close menus when route changes
    useEffect(() => {
        setShowMenu(false);
        setShowProfile(false);
    }, [location.pathname]);

    // =========================
    // GET INITIALS
    // =========================
    const getInitials = (fullname) => {
        if (!fullname) return "";

        const nameParts = fullname.trim().split(/\s+/);

        if (nameParts.length === 1) {
            return nameParts[0].charAt(0).toUpperCase();
        }

        return (
            nameParts[0].charAt(0).toUpperCase() +
            nameParts[1].charAt(0).toUpperCase()
        );
    };

    // =========================
    // LOGOUT
    // =========================
    const handleLogout = async () => {
        try {
            await axios.post(
                `${import.meta.env.VITE_API_URL}/logout`,
                {},
                {
                    withCredentials: true,
                }
            );
        } catch (error) {
            console.error("Logout error:", error);
        }

        setUser(null);
        setShowProfile(false);
        setShowMenu(false);

        navigate("/");
    };

    // =========================
    // NAVIGATION HELPERS
    // =========================
    const isActive = (path) => location.pathname === path;

    const closeMenu = () => {
        setShowMenu(false);
        setShowProfile(false);
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom homigo-navbar fixed-top">

            <div className="container homigo-navbar-container">

                {/* =========================
                    LOGO
                ========================= */}
                <Link
                    className="navbar-brand homigo-navbar-brand"
                    to="/"
                    onClick={closeMenu}
                >
                    <img
                        src="/media/images/HomiGoLogo.png"
                        alt="HomiGo"
                    />
                </Link>

                {/* =========================
                    MOBILE MENU BUTTON
                ========================= */}
                <button
                    className="navbar-toggler homigo-navbar-toggler"
                    type="button"
                    onClick={() => {
                        setShowMenu((prev) => !prev);
                        setShowProfile(false);
                    }}
                    aria-label="Toggle navigation"
                    aria-expanded={showMenu}
                    aria-controls="homigoNavbarMenu"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>

                {/* =========================
                    NAVIGATION MENU
                ========================= */}
                <div
                    id="homigoNavbarMenu"
                    className={`navbar-collapse homigo-navbar-menu ${
                        showMenu ? "show" : ""
                    }`}
                >
                    <ul className="navbar-nav homigo-navbar-links">

                        {/* SERVICES */}
                        <li className="nav-item">
                            <Link
                                className={`nav-link ${
                                    isActive("/services")
                                        ? "active-nav"
                                        : ""
                                }`}
                                to="/services"
                                onClick={closeMenu}
                            >
                                Services
                            </Link>
                        </li>

                        {/* CAREERS */}
                        <li className="nav-item">
                            <Link
                                className={`nav-link ${
                                    isActive("/careers")
                                        ? "active-nav"
                                        : ""
                                }`}
                                to="/careers"
                                onClick={closeMenu}
                            >
                                Careers
                            </Link>
                        </li>

                        {/* MY BOOKINGS */}
                        {user && (
                            <li className="nav-item">
                                <Link
                                    className={`nav-link ${
                                        isActive("/mybookings")
                                            ? "active-nav"
                                            : ""
                                    }`}
                                    to="/mybookings"
                                    onClick={closeMenu}
                                >
                                    My Bookings
                                </Link>
                            </li>
                        )}

                        {/* SUPPORT */}
                        <li className="nav-item">
                            <Link
                                className={`nav-link ${
                                    isActive("/support")
                                        ? "active-nav"
                                        : ""
                                }`}
                                to="/support"
                                onClick={closeMenu}
                            >
                                Support
                            </Link>
                        </li>

                        {/* =========================
                            LOGGED OUT
                        ========================= */}
                        {!user && (
                            <li className="homigo-auth-links">

                                <Link
                                    className="homigo-login-btn"
                                    to="/login"
                                    onClick={closeMenu}
                                >
                                    Login
                                </Link>

                                <Link
                                    className="homigo-signup-btn"
                                    to="/signup"
                                    onClick={closeMenu}
                                >
                                    Sign Up
                                </Link>

                            </li>
                        )}

                        {/* =========================
                            LOGGED IN
                        ========================= */}
                        {user && (
                            <li className="nav-item homigo-profile-item">

                                {/* PROFILE BUTTON */}
                                <button
                                    type="button"
                                    className="homigo-profile-trigger"
                                    onClick={() =>
                                        setShowProfile((prev) => !prev)
                                    }
                                    aria-expanded={showProfile}
                                >
                                    <span className="homigo-profile-avatar">
                                        {getInitials(user.fullname)}
                                    </span>

                                    <span className="homigo-profile-name">
                                        {user.fullname}
                                    </span>

                                    <span className="homigo-profile-arrow">
                                        {showProfile ? "▲" : "▼"}
                                    </span>
                                </button>

                                {/* PROFILE DROPDOWN */}
                                {showProfile && (
                                    <div className="homigo-profile-dropdown">

                                        {/* USER INFORMATION */}
                                        <div className="homigo-profile-info">
                                            <div className="homigo-profile-fullname">
                                                {user.fullname}
                                            </div>

                                            <small>{user.email}</small>
                                        </div>

                                        {/* MY PROFILE */}
                                        <button
                                            type="button"
                                            className="btn btn-light w-100 mt-3"
                                            onClick={() => {
                                                closeMenu();
                                                navigate("/myprofile");
                                            }}
                                        >
                                            My Profile
                                        </button>

                                        {/* LOGOUT */}
                                        <button
                                            type="button"
                                            className="btn btn-outline-danger w-100 mt-2"
                                            onClick={handleLogout}
                                        >
                                            Logout
                                        </button>

                                    </div>
                                )}

                            </li>
                        )}

                    </ul>
                </div>

            </div>
        </nav>
    );
}

export default Navbar;
