
import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";

import "./AdminServices.css";

const adminApi = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api/admin`,
    withCredentials: true,
});

const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(amount || 0);
};

const formatCategory = (category) => {
    if (!category) return "Uncategorized";

    return category.replaceAll("_", " ").replace(/\b\w/g, char =>
        char.toUpperCase()
    );
};

const emptyForm = {
    name: "",
    category: "",
    price: "",
    image: "",
};

function AdminServices() {
    const [services, setServices] = useState([]);
    const [categories, setCategories] = useState([]);
    const [showNewCategoryInput, setShowNewCategoryInput] = useState(false);

    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [editingService, setEditingService] = useState(null);
    const [formData, setFormData] = useState(emptyForm);
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState("");

    const [updatingStatusId, setUpdatingStatusId] = useState(null);

    // FETCH SERVICES
    const fetchServices = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const [servicesResponse, categoriesResponse] = await Promise.all([
                adminApi.get("/services"),
                adminApi.get("/services/categories"),
            ]);

            if (servicesResponse.data.success) {
                const fetchedServices = servicesResponse.data.services || [];
                setServices(fetchedServices);

                // Fallback to categories found in services if category request
                // returns an empty list.
                const serviceCategories = fetchedServices
                    .map(service => String(service.category || "").trim().toLowerCase())
                    .filter(Boolean);

                const apiCategories = categoriesResponse.data.success
                    ? categoriesResponse.data.categories || []
                    : [];

                setCategories(
                    [...new Set([...apiCategories, ...serviceCategories])]
                        .map(category => String(category).trim().toLowerCase())
                        .filter(Boolean)
                        .sort((a, b) => a.localeCompare(b))
                );
            }
        } catch (error) {
            console.error("Admin services fetch error:", error);

            setError(
                error.response?.data?.message ||
                "Unable to load services."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchServices();
    }, [fetchServices]);

    // FILTER SERVICES
    const filteredServices = useMemo(() => {
        return services.filter(service => {
            const matchesSearch =
                !search ||
                service.name?.toLowerCase().includes(search.toLowerCase()) ||
                service.category?.toLowerCase().includes(search.toLowerCase());

            const matchesCategory =
                categoryFilter === "all" ||
                service.category === categoryFilter;

            const isActive = service.isActive !== false;

            const matchesStatus =
                statusFilter === "all" ||
                (statusFilter === "active" && isActive) ||
                (statusFilter === "inactive" && !isActive);

            return matchesSearch && matchesCategory && matchesStatus;
        });
    }, [services, search, categoryFilter, statusFilter]);

    // STATISTICS
    const totalServices = services.length;

    const activeServices = services.filter(
        service => service.isActive !== false
    ).length;

    const inactiveServices = totalServices - activeServices;

    const totalCategories = categories.length;

    // SEARCH
    const handleSearch = (e) => {
        e.preventDefault();
        setSearch(searchInput.trim());
    };

    // CLEAR FILTERS
    const handleClearFilters = () => {
        setSearchInput("");
        setSearch("");
        setCategoryFilter("all");
        setStatusFilter("all");
    };

    // OPEN ADD MODAL
    const openAddModal = () => {
        setEditingService(null);
        setFormData(emptyForm);
        setShowNewCategoryInput(false);
        setFormError("");
        setShowModal(true);
    };

    // OPEN EDIT MODAL
    const openEditModal = (service) => {
        setEditingService(service);

        setFormData({
            name: service.name || "",
            category: service.category || "",
            price: service.price ?? "",
            image: service.image || "",
        });

        setShowNewCategoryInput(false);
        setFormError("");
        setShowModal(true);
    };

    // CLOSE MODAL
    const closeModal = () => {
        if (saving) return;

        setShowModal(false);
        setEditingService(null);
        setFormData(emptyForm);
        setShowNewCategoryInput(false);
        setFormError("");
    };

    // FORM INPUT CHANGE
    const handleInputChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    // ADD / UPDATE SERVICE
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (saving) return;

        const name = formData.name.trim();
        const category = formData.category.trim();
        const price = Number(formData.price);
        const image = formData.image.trim();

        if (!name || !category || formData.price === "") {
            setFormError("Please fill in all required fields.");
            return;
        }

        if (!Number.isFinite(price) || price < 0) {
            setFormError("Please enter a valid price.");
            return;
        }

        if (image) {
            try {
                new URL(image);
            } catch {
                setFormError("Please enter a valid image URL.");
                return;
            }
        }

        const payload = {
            name,
            category,
            price,
            image,
        };

        try {
            setSaving(true);
            setFormError("");

            let response;

            if (editingService) {
                response = await adminApi.put(
                    `/services/${editingService._id}`,
                    payload
                );
            } else {
                response = await adminApi.post(
                    "/services",
                    payload
                );
            }

            if (response.data.success) {
                setShowModal(false);
                setEditingService(null);
                setFormData(emptyForm);
                setShowNewCategoryInput(false);

                await fetchServices();

                window.alert(response.data.message);
            }
        } catch (error) {
            console.error("Save service error:", error);

            setFormError(
                error.response?.data?.message ||
                "Unable to save service. Please try again."
            );
        } finally {
            setSaving(false);
        }
    };

    // ENABLE / DISABLE SERVICE
    const handleStatusUpdate = async (service) => {
        if (updatingStatusId) return;

        const nextStatus = service.isActive === false;

        const confirmed = window.confirm(
            nextStatus
                ? `Are you sure you want to enable "${service.name}"?`
                : `Are you sure you want to disable "${service.name}"?`
        );

        if (!confirmed) return;

        try {
            setUpdatingStatusId(service._id);

            const response = await adminApi.patch(
                `/services/${service._id}/status`,
                {
                    isActive: nextStatus,
                }
            );

            if (response.data.success) {
                setServices(prev =>
                    prev.map(item =>
                        item._id === service._id
                            ? { ...item, isActive: nextStatus }
                            : item
                    )
                );

                window.alert(response.data.message);
            }
        } catch (error) {
            console.error("Service status update error:", error);

            window.alert(
                error.response?.data?.message ||
                "Unable to update service status."
            );
        } finally {
            setUpdatingStatusId(null);
        }
    };

    return (
        <main className="admin-dashboard-content admin-services-page">

            {/* PAGE HEADER */}
            <div className="services-page-header">
                <div>
                    <span className="services-eyebrow">
                        HOMIGO MANAGEMENT
                    </span>

                    <h1>Service Management</h1>

                    <p>
                        Manage your service catalogue, pricing and availability.
                    </p>
                </div>

                <div className="services-header-actions">
                    <button
                        className="services-refresh-btn"
                        onClick={fetchServices}
                        disabled={loading}
                    >
                        <i className="fa-solid fa-rotate me-2"></i>
                        Refresh
                    </button>

                    <button
                        className="services-add-btn"
                        onClick={openAddModal}
                    >
                        <i className="fa-solid fa-plus me-2"></i>
                        Add Service
                    </button>
                </div>
            </div>

            {/* STATISTICS */}
            <div className="services-stats-grid">

                <div className="services-stat-card">
                    <div className="services-stat-icon total">
                        <i className="fa-solid fa-screwdriver-wrench"></i>
                    </div>

                    <div>
                        <span>Total Services</span>
                        <h2>{loading ? "—" : totalServices}</h2>
                    </div>
                </div>

                <div className="services-stat-card">
                    <div className="services-stat-icon active">
                        <i className="fa-solid fa-circle-check"></i>
                    </div>

                    <div>
                        <span>Active Services</span>
                        <h2>{loading ? "—" : activeServices}</h2>
                    </div>
                </div>

                <div className="services-stat-card">
                    <div className="services-stat-icon inactive">
                        <i className="fa-solid fa-circle-pause"></i>
                    </div>

                    <div>
                        <span>Disabled Services</span>
                        <h2>{loading ? "—" : inactiveServices}</h2>
                    </div>
                </div>

                <div className="services-stat-card">
                    <div className="services-stat-icon categories">
                        <i className="fa-solid fa-layer-group"></i>
                    </div>

                    <div>
                        <span>Categories</span>
                        <h2>{loading ? "—" : totalCategories}</h2>
                    </div>
                </div>

            </div>

            {/* SERVICE DIRECTORY */}
            <section className="services-directory">

                <div className="services-directory-heading">
                    <div>
                        <h2>Service Catalogue</h2>
                        <p>
                            Add, update and control the services offered on HomiGo.
                        </p>
                    </div>

                    <span className="services-count">
                        {filteredServices.length} services
                    </span>
                </div>

                {/* FILTER TOOLBAR */}
                <form
                    className="services-toolbar"
                    onSubmit={handleSearch}
                >
                    <div className="services-search-box">
                        <i className="fa-solid fa-magnifying-glass"></i>

                        <input
                            type="text"
                            placeholder="Search service name or category..."
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                        />
                    </div>

                    <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                    >
                        <option value="all">All Categories</option>

                        {categories.map(category => (
                            <option key={category} value={category}>
                                {formatCategory(category)}
                            </option>
                        ))}
                    </select>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Disabled</option>
                    </select>

                    <button
                        type="submit"
                        className="services-search-btn"
                    >
                        Search
                    </button>

                    <button
                        type="button"
                        className="services-clear-btn"
                        onClick={handleClearFilters}
                    >
                        Clear
                    </button>
                </form>

                {/* ERROR */}
                {error && (
                    <div className="services-error">
                        <i className="fa-solid fa-circle-exclamation"></i>
                        {error}

                        <button onClick={fetchServices}>
                            Retry
                        </button>
                    </div>
                )}

                {/* SERVICE TABLE */}
                <div className="services-table-wrapper">
                    <table className="services-table">

                        <thead>
                            <tr>
                                <th>Service</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Rating</th>
                                <th>Reviews</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {loading ? (
                                <tr>
                                    <td colSpan="7" className="services-empty">
                                        <div className="spinner-border spinner-border-sm me-2"></div>
                                        Loading services...
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan="7" className="services-empty">
                                        Unable to display services.
                                    </td>
                                </tr>
                            ) : filteredServices.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="services-empty">
                                        <i className="fa-solid fa-box-open"></i>
                                        <strong>No services found</strong>
                                        <span>
                                            Try changing your search or filters.
                                        </span>
                                    </td>
                                </tr>
                            ) : (
                                filteredServices.map(service => (
                                    <tr key={service._id}>

                                        <td>
                                            <div className="service-identity">
                                                <div className="admin-service-image">
                                                    {service.image ? (
                                                        <img
                                                            src={service.image}
                                                            alt={service.name}
                                                        />
                                                    ) : (
                                                        <i className="fa-solid fa-screwdriver-wrench"></i>
                                                    )}
                                                </div>

                                                <div>
                                                    <strong>{service.name}</strong>
                                                    <small>
                                                        ID: {service._id.slice(-8)}
                                                    </small>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            <span className="service-category-tag">
                                                {formatCategory(service.category)}
                                            </span>
                                        </td>

                                        <td>
                                            <strong className="service-price">
                                                {formatCurrency(service.price)}
                                            </strong>
                                        </td>

                                        <td>
                                            <span className="service-rating">
                                                <i className="fa-solid fa-star"></i>
                                                {Number(service.rating || 0).toFixed(1)}
                                            </span>
                                        </td>

                                        <td>
                                            {service.reviews || 0}
                                        </td>

                                        <td>
                                            <span className={
                                                service.isActive === false
                                                    ? "service-status disabled"
                                                    : "service-status enabled"
                                            }>
                                                {service.isActive === false
                                                    ? "Disabled"
                                                    : "Active"}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="service-action-buttons">

                                                <button
                                                    className="service-edit-btn"
                                                    onClick={() => openEditModal(service)}
                                                    title="Edit service"
                                                >
                                                    <i className="fa-solid fa-pen"></i>
                                                    Edit
                                                </button>

                                                <button
                                                    className={
                                                        service.isActive === false
                                                            ? "service-enable-btn"
                                                            : "service-disable-btn"
                                                    }
                                                    disabled={updatingStatusId !== null}
                                                    onClick={() => handleStatusUpdate(service)}
                                                    title={
                                                        service.isActive === false
                                                            ? "Enable service"
                                                            : "Disable service"
                                                    }
                                                >
                                                    {updatingStatusId === service._id ? (
                                                        <span className="spinner-border spinner-border-sm"></span>
                                                    ) : (
                                                        <>
                                                            <i className={
                                                                service.isActive === false
                                                                    ? "fa-solid fa-check"
                                                                    : "fa-solid fa-ban"
                                                            }></i>

                                                            {service.isActive === false
                                                                ? "Enable"
                                                                : "Disable"}
                                                        </>
                                                    )}
                                                </button>

                                            </div>
                                        </td>

                                    </tr>
                                ))
                            )}

                        </tbody>

                    </table>
                </div>

            </section>

            {/* ADD / EDIT SERVICE MODAL */}
            {showModal && (
                <div
                    className="service-modal-overlay"
                    onClick={closeModal}
                >
                    <div
                        className="service-form-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="service-modal-header">
                            <div>
                                <span>
                                    HOMIGO SERVICE CATALOGUE
                                </span>

                                <h2>
                                    {editingService ? "Edit Service" : "Add New Service"}
                                </h2>

                                <p>
                                    {editingService
                                        ? "Update the service information below."
                                        : "Enter the details to add a new service."}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={saving}
                            >
                                ×
                            </button>
                        </div>

                        <form
                            className="service-form"
                            onSubmit={handleSubmit}
                        >

                            <div className="service-form-group">
                                <label htmlFor="service-name">
                                    Service Name <span>*</span>
                                </label>

                                <input
                                    id="service-name"
                                    type="text"
                                    name="name"
                                    placeholder="e.g. AC Deep Cleaning"
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    maxLength={100}
                                    required
                                />
                            </div>

                            <div className="service-form-row">

                                <div className="service-form-group">
                                    <label htmlFor="service-category">
                                        Category <span>*</span>
                                    </label>

                                    <select
                                        id="service-category"
                                        name="category"
                                        value={showNewCategoryInput ? "__add_new__" : formData.category}
                                        onChange={(e) => {
                                            const selectedCategory = e.target.value;

                                            if (selectedCategory === "__add_new__") {
                                                setShowNewCategoryInput(true);
                                                setFormData(prev => ({
                                                    ...prev,
                                                    category: "",
                                                }));
                                            } else {
                                                setShowNewCategoryInput(false);
                                                setFormData(prev => ({
                                                    ...prev,
                                                    category: selectedCategory,
                                                }));
                                            }
                                        }}
                                        required={!showNewCategoryInput}
                                    >
                                        <option value="">Select a category</option>

                                        {categories.map(category => (
                                            <option key={category} value={category}>
                                                {formatCategory(category)}
                                            </option>
                                        ))}

                                        <option value="__add_new__">+ Add New Category</option>
                                    </select>

                                    {showNewCategoryInput && (
                                        <input
                                            id="new-service-category"
                                            type="text"
                                            name="category"
                                            placeholder="Enter new category name"
                                            value={formData.category}
                                            onChange={handleInputChange}
                                            maxLength={60}
                                            autoFocus
                                            required
                                        />
                                    )}

                                    <small>
                                        Choose an existing category or add a new one.
                                    </small>
                                </div>

                                <div className="service-form-group">
                                    <label htmlFor="service-price">
                                        Price (₹) <span>*</span>
                                    </label>

                                    <input
                                        id="service-price"
                                        type="number"
                                        name="price"
                                        placeholder="Enter price"
                                        value={formData.price}
                                        onChange={handleInputChange}
                                        min="0"
                                        step="1"
                                        required
                                    />
                                </div>

                            </div>

                            <div className="service-form-group">
                                <label htmlFor="service-image">
                                    Service Image URL
                                </label>

                                <input
                                    id="service-image"
                                    type="url"
                                    name="image"
                                    placeholder="https://example.com/image.jpg"
                                    value={formData.image}
                                    onChange={handleInputChange}
                                />

                                <small>
                                    Paste a publicly accessible image URL.
                                </small>
                            </div>

                            {formData.image && (
                                <div className="service-image-preview">
                                    <img
                                        src={formData.image}
                                        alt="Service preview"
                                        onError={(e) => {
                                            e.currentTarget.style.display = "none";
                                        }}
                                        onLoad={(e) => {
                                            e.currentTarget.style.display = "block";
                                        }}
                                    />

                                    <span>Image preview</span>
                                </div>
                            )}

                            {formError && (
                                <div className="service-form-error">
                                    <i className="fa-solid fa-circle-exclamation"></i>
                                    {formError}
                                </div>
                            )}

                            <div className="service-modal-footer">
                                <button
                                    type="button"
                                    className="service-cancel-btn"
                                    onClick={closeModal}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="service-save-btn"
                                    disabled={saving}
                                >
                                    {saving ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2"></span>
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fa-solid fa-check me-2"></i>
                                            {editingService
                                                ? "Save Changes"
                                                : "Create Service"}
                                        </>
                                    )}
                                </button>
                            </div>

                        </form>

                    </div>
                </div>
            )}

        </main>
    );
}

export default AdminServices;
