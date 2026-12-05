
import { useNavigate } from "react-router-dom";
import axios from "axios";

const adminApi = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api/admin`,
    withCredentials: true,
});

function AdminTopbar({ admin }) {
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await adminApi.post("/logout");
            navigate("/admin/login", { replace: true });
        } catch (error) {
            console.error("Admin logout failed:", error);
            alert(
                error.response?.data?.message ||
                "Unable to logout. Please try again."
            );
        }
    };

    return (
        <header className="homigo-admin-topbar">

            <div>
                <h5 className="mb-0">Admin Dashboard</h5>
                <small className="text-muted">
                    Manage your HomiGo platform
                </small>
            </div>

            <div className="admin-topbar-profile">
                <div className="admin-profile-info">
                    <strong>{admin?.name || "Administrator"}</strong>
                    <small>{admin?.email || "Admin Account"}</small>
                </div>

                <div className="admin-avatar">
                    <i className="fa-solid fa-user-shield"></i>
                </div>

                <button
                    type="button"
                    className="btn btn-outline-danger btn-sm"
                    onClick={handleLogout}
                >
                    <i className="fa-solid fa-right-from-bracket me-2"></i>
                    Logout
                </button>
            </div>

        </header>
    );
}

export default AdminTopbar;
