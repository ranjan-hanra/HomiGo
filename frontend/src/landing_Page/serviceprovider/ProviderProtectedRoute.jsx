
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import axios from "axios";

const providerApi = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api/provider`,
    withCredentials: true
});

const ProviderProtectedRoute = () => {

    const [loading, setLoading] = useState(true);
    const [authenticated, setAuthenticated] = useState(false);
    const [provider, setProvider] = useState(null);

    useEffect(() => {

        const checkProviderAuth = async () => {
            try {

                const response = await providerApi.get("/me");

                setProvider(
                    response.data.provider ||
                    response.data.data ||
                    response.data
                );

                setAuthenticated(true);

            } catch (error) {

                console.log(
                    "Provider authentication failed:",
                    error.response?.data?.message || error.message
                );

                setAuthenticated(false);
                setProvider(null);

            } finally {
                setLoading(false);
            }
        };

        checkProviderAuth();

    }, []);

    if (loading) {
        return (
            <div className="min-vh-100 d-flex align-items-center justify-content-center">
                <div className="text-center">
                    <div
                        className="spinner-border"
                        role="status"
                    ></div>

                    <p className="text-muted mt-2 mb-0">
                        Checking authentication...
                    </p>
                </div>
            </div>
        );
    }

    if (!authenticated) {
        return <Navigate to="/provider/login" replace />;
    }

    return <Outlet context={{ provider }} />;
};

export default ProviderProtectedRoute;
