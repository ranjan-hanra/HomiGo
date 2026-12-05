
import { NavLink } from "react-router-dom";

const menuItems = [
    {
        label: "Overview",
        path: "/admin/dashboard",
        icon: "fa-solid fa-chart-pie",
    },
    {
        label: "Providers",
        path: "/admin/providers",
        icon: "fa-solid fa-user-tie",
    },
    {
        label: "Services",
        path: "/admin/services",
        icon: "fa-solid fa-screwdriver-wrench",
    },
    {
        label: "Bookings",
        path: "/admin/bookings",
        icon: "fa-solid fa-calendar-check",
    },
    {
        label: "Customers",
        path: "/admin/customers",
        icon: "fa-solid fa-users",
    },
];

function AdminSidebar() {
    return (
        <aside className="homigo-admin-sidebar">

            <div className="admin-sidebar-brand">
                <img
                    src="/media/images/HomiGoLogo.png"
                    alt="HomiGo"
                />
                <span>Admin Panel</span>
            </div>

            <div className="admin-sidebar-heading">
                MAIN MENU
            </div>

            <nav className="admin-sidebar-menu">
                {menuItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === "/admin/dashboard"}
                        className={({ isActive }) =>
                            `admin-sidebar-link ${isActive ? "active" : ""
                            }`
                        }
                    >
                        <i className={item.icon}></i>
                        <span>{item.label}</span>
                    </NavLink>
                ))}
                <NavLink
                    to="/admin/provider-applications"
                    className={({ isActive }) =>
                        `admin-sidebar-link ${isActive ? "active" : ""}`
                    }
                >
                    <i className="fa-solid fa-file-circle-check"></i>
                    <span>Provider Applications</span>
                </NavLink>
            </nav>

            <div className="admin-sidebar-footer">
                <span>HomiGo Admin</span>
                <small>Management Portal</small>
            </div>

        </aside>
    );
}

export default AdminSidebar;
