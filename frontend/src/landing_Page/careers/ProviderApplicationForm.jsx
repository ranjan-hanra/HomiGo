
import { useState } from "react";
import axios from "axios";
import "./ProviderApplicationForm.css";

const API_URL = import.meta.env.VITE_API_URL;

const categories = [
    { label: "AC Repair", value: "ac repair" },
    { label: "Appliance Repair", value: "appliance repair" },
    { label: "Cleaning", value: "cleaning" },
    { label: "Electrician", value: "electrician" },
    { label: "Painting", value: "painting" },
    { label: "Pest Control", value: "pest control" },
    { label: "Plumbing", value: "plumbing" },
    { label: "Salon", value: "salon" }
];

function ProviderApplicationForm({ initialCategory, onClose }) {

    const [formData, setFormData] = useState({
        fullname: "",
        email: "",
        phoneNo: "",
        categories: initialCategory ? [initialCategory] : [],
        experience: "",
        address: "",
        message: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleCategoryChange = (category) => {
        setFormData(prev => {
            const alreadySelected =
                prev.categories.includes(category);

            return {
                ...prev,
                categories: alreadySelected
                    ? prev.categories.filter(
                        item => item !== category
                    )
                    : [...prev.categories, category]
            };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        if (formData.categories.length === 0) {
            setError("Please select at least one service role.");
            return;
        }

        if (!/^[6-9]\d{9}$/.test(formData.phoneNo.trim())) {
            setError("Please enter a valid 10-digit mobile number.");
            return;
        }

        try {
            setLoading(true);

            const response = await axios.post(
                `${API_URL}/api/provider-applications/submit`,
                {
                    ...formData,
                    fullname: formData.fullname.trim(),
                    email: formData.email.trim().toLowerCase(),
                    phoneNo: formData.phoneNo.trim(),
                    experience: formData.experience.trim(),
                    address: formData.address.trim(),
                    message: formData.message.trim()
                }
            );

            if (response.data.success) {
                setSuccess(true);
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to submit your application. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="application-overlay">

            <div className="application-modal">

                <button
                    type="button"
                    className="application-close"
                    onClick={onClose}
                    aria-label="Close application form"
                >
                    &times;
                </button>

                {success ? (
                    <div className="application-success">

                        <div className="success-icon">
                            ✓
                        </div>

                        <h2>Application Submitted!</h2>

                        <p>
                            Thank you for your interest in joining HomiGo.
                            Your application has been successfully submitted.
                        </p>

                        <p>
                            Our admin team will review your application.
                        </p>

                        <button
                            type="button"
                            onClick={onClose}
                            className="application-submit-btn"
                        >
                            Done
                        </button>

                    </div>
                ) : (
                    <>
                        <div className="application-header">
                            <span className="application-tag">
                                JOIN HOMIGO
                            </span>

                            <h2>Build Your Career With Us</h2>

                            <p>
                                Fill in your details and select the
                                services you are interested in.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="application-field">
                                <label>Full Name *</label>

                                <input
                                    type="text"
                                    name="fullname"
                                    value={formData.fullname}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    required
                                />
                            </div>

                            <div className="application-field">
                                <label>Email Address *</label>

                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="Enter your email"
                                    required
                                />
                            </div>

                            <div className="application-field">
                                <label>Mobile Number *</label>

                                <input
                                    type="tel"
                                    name="phoneNo"
                                    value={formData.phoneNo}
                                    onChange={handleChange}
                                    placeholder="10-digit mobile number"
                                    maxLength={10}
                                    required
                                />
                            </div>

                            <div className="application-field">
                                <label>
                                    Select Service Roles *
                                </label>

                                <p className="application-hint">
                                    You can select multiple roles.
                                </p>

                                <div className="application-categories">
                                    {categories.map(category => (
                                        <label
                                            key={category.value}
                                            className={`category-option ${
                                                formData.categories.includes(
                                                    category.value
                                                ) ? "selected" : ""
                                            }`}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={formData.categories.includes(
                                                    category.value
                                                )}
                                                onChange={() =>
                                                    handleCategoryChange(
                                                        category.value
                                                    )
                                                }
                                            />

                                            <span>
                                                {category.label}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div className="application-field">
                                <label>Work Experience *</label>

                                <input
                                    type="text"
                                    name="experience"
                                    value={formData.experience}
                                    onChange={handleChange}
                                    placeholder="Example: 2 years"
                                    required
                                />
                            </div>

                            <div className="application-field">
                                <label>Full Address *</label>

                                <textarea
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="Enter your complete address"
                                    rows="3"
                                    required
                                />
                            </div>

                            <div className="application-field">
                                <label>
                                    Additional Message (Optional)
                                </label>

                                <textarea
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    placeholder="Tell us something about yourself..."
                                    rows="3"
                                />
                            </div>

                            {error && (
                                <div className="application-error">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="application-submit-btn"
                                disabled={loading}
                            >
                                {loading
                                    ? "Submitting..."
                                    : "Submit Application"}
                            </button>

                        </form>
                    </>
                )}

            </div>
        </div>
    );
}

export default ProviderApplicationForm;
