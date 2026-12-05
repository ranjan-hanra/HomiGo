
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";

const providerApi = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api/provider`,
    withCredentials: true
});

function ProviderSetPassword() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const token = searchParams.get("token");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!token) {
            setError("Invalid password setup link. Token is missing.");
            return;
        }

        if (password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            const response = await providerApi.post("/setup-password", {
                token,
                password,
                confirmPassword
            });

            if (response.data.success) {
                setSuccess(true);
                setPassword("");
                setConfirmPassword("");
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to set up your password. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="provider-setup-page">
            <style>{`
                .provider-setup-page {
                    min-height: 100vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 25px;
                    background: #f3f8f6;
                    font-family: Arial, sans-serif;
                }

                .provider-setup-card {
                    width: 100%;
                    max-width: 460px;
                    background: #ffffff;
                    padding: 38px;
                    border-radius: 18px;
                    box-shadow: 0 12px 40px rgba(16, 58, 50, 0.09);
                }

                .provider-setup-logo {
                    width: 58px;
                    height: 58px;
                    border-radius: 15px;
                    background: #e5f8f3;
                    color: #00a98f;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 27px;
                    font-weight: 800;
                    margin-bottom: 24px;
                }

                .provider-setup-card h1 {
                    color: #103a32;
                    font-size: 27px;
                    margin: 0 0 10px;
                }

                .provider-setup-subtitle {
                    color: #75817d;
                    font-size: 14px;
                    line-height: 1.6;
                    margin-bottom: 27px;
                }

                .provider-setup-field {
                    margin-bottom: 19px;
                }

                .provider-setup-field label {
                    display: block;
                    color: #34443f;
                    font-size: 13px;
                    font-weight: 600;
                    margin-bottom: 9px;
                }

                .provider-setup-input {
                    display: flex;
                    border: 1px solid #dce7e3;
                    border-radius: 9px;
                    overflow: hidden;
                }

                .provider-setup-input:focus-within {
                    border-color: #00bfa5;
                    box-shadow: 0 0 0 3px rgba(0, 191, 165, 0.1);
                }

                .provider-setup-input input {
                    flex: 1;
                    min-width: 0;
                    padding: 13px;
                    border: none;
                    outline: none;
                    font-size: 14px;
                }

                .provider-setup-input button {
                    border: none;
                    background: #ffffff;
                    padding: 0 13px;
                    color: #65736e;
                    cursor: pointer;
                }

                .provider-setup-submit {
                    width: 100%;
                    padding: 14px;
                    margin-top: 8px;
                    background: #00bfa5;
                    border: none;
                    border-radius: 9px;
                    color: #ffffff;
                    font-size: 15px;
                    font-weight: 700;
                    cursor: pointer;
                }

                .provider-setup-submit:hover {
                    background: #009e89;
                }

                .provider-setup-submit:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                .provider-setup-error {
                    padding: 12px;
                    border-radius: 8px;
                    background: #fff0f0;
                    color: #c92a2a;
                    font-size: 13px;
                    margin-bottom: 17px;
                }

                .provider-setup-success {
                    text-align: center;
                }

                .provider-setup-success-icon {
                    width: 70px;
                    height: 70px;
                    border-radius: 50%;
                    background: #e5f8f3;
                    color: #00a98f;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 32px;
                    margin: 0 auto 22px;
                }

                .provider-setup-success p {
                    color: #75817d;
                    line-height: 1.7;
                    font-size: 14px;
                    margin: 12px 0 25px;
                }

                .provider-setup-footer {
                    text-align: center;
                    color: #9aa49f;
                    font-size: 12px;
                    margin-top: 25px;
                }

                @media (max-width: 480px) {
                    .provider-setup-card {
                        padding: 27px 22px;
                    }

                    .provider-setup-card h1 {
                        font-size: 23px;
                    }
                }
            `}</style>

            <div className="provider-setup-card">

                <div className="provider-setup-logo">
                    H
                </div>

                {!token ? (
                    <>
                        <h1>Invalid Setup Link</h1>
                        <p className="provider-setup-subtitle">
                            This password setup link is missing its security token.
                            Please contact HomiGo support.
                        </p>
                    </>
                ) : success ? (
                    <div className="provider-setup-success">

                        <div className="provider-setup-success-icon">
                            ✓
                        </div>

                        <h1>Password Created!</h1>

                        <p>
                            Your HomiGo provider account is now activated.
                            You can log in using your registered email and
                            newly created password.
                        </p>

                        <button
                            className="provider-setup-submit"
                            onClick={() => navigate("/provider/login")}
                        >
                            Continue to Provider Login
                        </button>

                    </div>
                ) : (
                    <>
                        <h1>Create Your Password</h1>

                        <p className="provider-setup-subtitle">
                            Welcome to HomiGo! Your application has been approved.
                            Create a secure password to activate your provider account.
                        </p>

                        {error && (
                            <div className="provider-setup-error">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>

                            <div className="provider-setup-field">
                                <label>New Password</label>

                                <div className="provider-setup-input">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter new password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        minLength={8}
                                        required
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                            </div>

                            <div className="provider-setup-field">
                                <label>Confirm Password</label>

                                <div className="provider-setup-input">
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        placeholder="Confirm your password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        minLength={8}
                                        required
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowConfirmPassword(!showConfirmPassword)
                                        }
                                    >
                                        {showConfirmPassword ? "Hide" : "Show"}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="provider-setup-submit"
                                disabled={loading}
                            >
                                {loading ? "Creating Password..." : "Create Password"}
                            </button>

                        </form>
                    </>
                )}

                <div className="provider-setup-footer">
                    © {new Date().getFullYear()} HomiGo. All rights reserved.
                </div>

            </div>
        </div>
    );
}

export default ProviderSetPassword;
