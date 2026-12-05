
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const adminApi = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api/admin`,
    withCredentials: true,
});

function AdminLogin() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const [loading, setLoading] = useState(false);
    const [checkingAuth, setCheckingAuth] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");

    // Check whether an admin is already logged in
    useEffect(() => {
        const checkAdmin = async () => {
            try {
                const response = await adminApi.get("/check");

                if (response.data.success && response.data.authenticated) {
                    navigate("/admin/dashboard", { replace: true });
                    return;
                }
            } catch (error) {
                // Not logged in; allow the login form to appear.
            } finally {
                setCheckingAuth(false);
            }
        };

        checkAdmin();
    }, [navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.email.trim() || !formData.password) {
            setError("Please enter your email and password.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await adminApi.post("/login", {
                email: formData.email.trim(),
                password: formData.password,
            });

            if (response.data.success) {
                navigate("/admin/dashboard", { replace: true });
            } else {
                setError(response.data.message || "Login failed.");
            }
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to login. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    if (checkingAuth) {
        return (
            <div className="d-flex justify-content-center align-items-center min-vh-100">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    return (
        <div
            className="min-vh-100 d-flex align-items-center justify-content-center px-3 py-5"
            style={{
                background: "linear-gradient(135deg, #eef2ff, #f8fafc, #e0e7ff)",
            }}
        >
            <div
                className="card border-0 shadow-lg"
                style={{
                    width: "100%",
                    maxWidth: "430px",
                    borderRadius: "18px",
                }}
            >
                <div className="card-body p-4 p-md-5">

                    {/* Logo and heading */}
                    <div className="text-center mb-4">
                        <img
                            src="/media/images/HomiGoLogo.png"
                            alt="HomiGo"
                            style={{
                                width: "100px",
                                height: "auto",
                                objectFit: "contain",
                            }}
                        />

                        <h3 className="fw-bold mt-3 mb-1">
                            Admin Login
                        </h3>

                        <p className="text-muted mb-0">
                            Sign in to manage your HomiGo platform
                        </p>
                    </div>

                    {/* Error message */}
                    {error && (
                        <div className="alert alert-danger py-2" role="alert">
                            {error}
                        </div>
                    )}

                    {/* Login form */}
                    <form onSubmit={handleSubmit}>

                        <div className="mb-3">
                            <label
                                htmlFor="adminEmail"
                                className="form-label fw-semibold"
                            >
                                Email Address
                            </label>

                            <input
                                type="email"
                                id="adminEmail"
                                name="email"
                                className="form-control py-2"
                                placeholder="Enter admin email"
                                value={formData.email}
                                onChange={handleChange}
                                autoComplete="username"
                                required
                            />
                        </div>

                        <div className="mb-4">
                            <label
                                htmlFor="adminPassword"
                                className="form-label fw-semibold"
                            >
                                Password
                            </label>

                            <div className="input-group">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    id="adminPassword"
                                    name="password"
                                    className="form-control py-2"
                                    placeholder="Enter your password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    autoComplete="current-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    onClick={() =>
                                        setShowPassword((prev) => !prev)
                                    }
                                >
                                    <i
                                        className={
                                            showPassword
                                                ? "fa-solid fa-eye-slash"
                                                : "fa-solid fa-eye"
                                        }
                                    ></i>
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary w-100 py-2 fw-semibold"
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <span
                                        className="spinner-border spinner-border-sm me-2"
                                        role="status"
                                    ></span>
                                    Signing in...
                                </>
                            ) : (
                                "Sign In"
                            )}
                        </button>
                    </form>

                    <div className="text-center mt-4">
                        <small className="text-muted">
                            HomiGo Admin Portal
                        </small>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default AdminLogin;
