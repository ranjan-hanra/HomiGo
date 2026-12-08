
import React, { useEffect, useState } from "react";
import axios from "axios";
import ProviderApplicationForm from "./ProviderApplicationForm";

// Default icon and description for newly created categories
const defaultCategoryDetails = {
    icon: "🛠️",
    description:
        "Join our professional network and deliver quality home services to customers."
};

// Custom details for existing categories
const categoryDetails = {
    "ac repair": {
        icon: "❄️",
        description:
            "Help customers keep their cooling systems running perfectly."
    },
    "appliance repair": {
        icon: "🔧",
        description:
            "Bring everyday home appliances back to life."
    },
    cleaning: {
        icon: "✨",
        description:
            "Create cleaner, healthier and happier living spaces."
    },
    electrician: {
        icon: "⚡",
        description:
            "Make homes safer with reliable electrical services."
    },
    painting: {
        icon: "🎨",
        description:
            "Transform homes with your creativity and expertise."
    },
    "pest control": {
        icon: "🛡️",
        description:
            "Help families enjoy cleaner and pest-free homes."
    },
    plumbing: {
        icon: "🔩",
        description:
            "Keep essential home systems working smoothly."
    },
    salon: {
        icon: "💇",
        description:
            "Deliver professional grooming and beauty services."
    }
};

// Convert category into a readable title
const formatCategoryName = (category) => {
    return category
        .split(" ")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
};

const CareersPage = () => {
    const [careerRoles, setCareerRoles] = useState([]);
    const [loadingCategories, setLoadingCategories] = useState(true);
    const [categoryError, setCategoryError] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [selectedRole, setSelectedRole] = useState("");

    // Fetch categories dynamically from active services
    const fetchCareerCategories = async () => {
        try {
            setLoadingCategories(true);
            setCategoryError("");

            const response = await axios.get(
                `${import.meta.env.VITE_API_URL}/allservices`
            );

            const services = Array.isArray(response.data)
                ? response.data
                : [];

            // Extract unique, normalized categories
            const uniqueCategories = [
                ...new Set(
                    services
                        .map(service =>
                            String(service.category || "")
                                .trim()
                                .toLowerCase()
                        )
                        .filter(Boolean)
                )
            ].sort();

            const formattedRoles = uniqueCategories.map(category => {
                const details =
                    categoryDetails[category] || defaultCategoryDetails;

                return {
                    category,
                    position: formatCategoryName(category),
                    icon: details.icon,
                    description: details.description
                };
            });

            setCareerRoles(formattedRoles);

        } catch (error) {
            console.error("Career Categories Error:", error);

            setCategoryError(
                "Unable to load career opportunities. Please try again."
            );
        } finally {
            setLoadingCategories(false);
        }
    };

    useEffect(() => {
        fetchCareerCategories();
    }, []);

    // Open provider application form
    const openForm = (category = "") => {
        setSelectedRole(category);
        setShowForm(true);
        document.body.style.overflow = "hidden";
    };

    // Close provider application form
    const closeForm = () => {
        setShowForm(false);
        setSelectedRole("");
        document.body.style.overflow = "";
    };

    return (
        <>
            <div className="careers-page">

                {/* HERO SECTION */}
                <section className="careers-hero">
                    <div className="careers-hero-container">

                        <div className="careers-hero-content">
                            <span className="careers-eyebrow">
                                BUILD YOUR FUTURE WITH HOMIGO
                            </span>

                            <h1>
                                Turn Your Skills Into
                                <span> Opportunities.</span>
                            </h1>

                            <p>
                                Join HomiGo's growing network of professionals.
                                Connect with customers, showcase your expertise
                                and grow your career with flexible work
                                opportunities.
                            </p>

                            <button
                                className="careers-primary-btn"
                                onClick={() => openForm("")}
                            >
                                Become a Professional
                                <span>→</span>
                            </button>

                            <div className="careers-hero-points">
                                <span>✓ Flexible opportunities</span>
                                <span>✓ Professional growth</span>
                                <span>✓ More customers</span>
                            </div>
                        </div>

                        <div className="careers-hero-visual">
                            <div className="careers-visual-card">
                                <div className="careers-visual-icon">
                                    🏡
                                </div>

                                <h3>Grow With HomiGo</h3>

                                <p>
                                    Your skills deserve better opportunities.
                                    Let's build something great together.
                                </p>

                                <div className="careers-visual-bottom">
                                    <span className="careers-dot"></span>
                                    Opportunities are waiting
                                </div>
                            </div>

                            <div className="careers-floating-card careers-floating-one">
                                <span>⭐</span>
                                Skilled Professionals
                            </div>

                            <div className="careers-floating-card careers-floating-two">
                                <span>🤝</span>
                                Trusted Network
                            </div>
                        </div>

                    </div>
                </section>

                {/* CAREER CATEGORIES */}
                <section className="careers-roles-section">
                    <div className="careers-section-heading">
                        <span className="careers-eyebrow">
                            EXPLORE OPPORTUNITIES
                        </span>

                        <h2>
                            Find Your <span>Profession</span>
                        </h2>

                        <p>
                            Choose the service category that matches your
                            skills and become a part of the HomiGo network.
                        </p>
                    </div>

                    {loadingCategories && (
                        <div className="careers-message">
                            <div className="careers-loader"></div>
                            <p>Loading available opportunities...</p>
                        </div>
                    )}

                    {!loadingCategories && categoryError && (
                        <div className="careers-message careers-error">
                            <p>{categoryError}</p>

                            <button
                                className="careers-primary-btn"
                                onClick={fetchCareerCategories}
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                    {!loadingCategories &&
                        !categoryError &&
                        careerRoles.length === 0 && (
                            <div className="careers-message">
                                <div className="careers-empty-icon">
                                    🔍
                                </div>

                                <h3>No Opportunities Available</h3>

                                <p>
                                    There are currently no active service
                                    categories. Please check again later.
                                </p>
                            </div>
                        )}

                    {!loadingCategories &&
                        !categoryError &&
                        careerRoles.length > 0 && (
                            <div className="careers-roles-grid">
                                {careerRoles.map((role) => (
                                    <div
                                        className="careers-role-card"
                                        key={role.category}
                                    >
                                        <div className="careers-role-icon">
                                            {role.icon}
                                        </div>

                                        <h3>{role.position}</h3>

                                        <p>{role.description}</p>

                                        <button
                                            className="careers-apply-btn"
                                            onClick={() =>
                                                openForm(role.category)
                                            }
                                        >
                                            Apply Now
                                            <span>→</span>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                </section>

                {/* BOTTOM CTA */}
                <section className="careers-cta-section">
                    <div className="careers-cta-content">
                        <span className="careers-eyebrow">
                            YOUR NEXT OPPORTUNITY STARTS HERE
                        </span>

                        <h2>
                            Ready to Grow With
                            <span> HomiGo?</span>
                        </h2>

                        <p>
                            Take the next step in your professional journey.
                            Apply today and become a part of our growing
                            service community.
                        </p>

                        <button
                            className="careers-cta-btn"
                            onClick={() => openForm("")}
                        >
                            Join Our Network
                            <span>→</span>
                        </button>
                    </div>
                </section>

            </div>

            {/* PROVIDER APPLICATION MODAL */}
            {showForm && (
                <ProviderApplicationForm
                    initialCategory={selectedRole}
                    onClose={closeForm}
                />
            )}

            {/* PAGE STYLES */}
            <style>{`

                .careers-page {
                    --careers-primary: #00BFA5;
                    --careers-primary-dark: #07977F;
                    --careers-heading: #103A32;
                    --careers-muted: #647873;
                    --careers-background: #F7F9FA;
                    width: 100%;
                    overflow: hidden;
                    color: var(--careers-heading);
                    background: #ffffff;
                    font-family: inherit;
                }

                .careers-page * {
                    box-sizing: border-box;
                }

                /* HERO */

                .careers-hero {
                    position: relative;
                    padding: 100px 7%;
                    background:
                        radial-gradient(
                            circle at 85% 20%,
                            rgba(0, 191, 165, 0.13),
                            transparent 30%
                        ),
                        linear-gradient(
                            120deg,
                            #EAF7F3,
                            #F7FCFA
                        );
                }

                .careers-hero-container {
                    max-width: 1250px;
                    margin: auto;
                    display: grid;
                    grid-template-columns: 1.1fr 0.9fr;
                    align-items: center;
                    gap: 70px;
                }

                .careers-eyebrow {
                    display: inline-block;
                    color: var(--careers-primary-dark);
                    font-size: 11px;
                    font-weight: 800;
                    letter-spacing: 2px;
                    margin-bottom: 18px;
                }

                .careers-hero-content h1 {
                    max-width: 650px;
                    font-size: clamp(38px, 5vw, 64px);
                    line-height: 1.12;
                    font-weight: 850;
                    letter-spacing: -2px;
                    color: var(--careers-heading);
                    margin: 0 0 24px;
                }

                .careers-hero-content h1 span,
                .careers-section-heading h2 span,
                .careers-cta-content h2 span {
                    color: var(--careers-primary-dark);
                }

                .careers-hero-content > p {
                    max-width: 560px;
                    color: var(--careers-muted);
                    font-size: 16px;
                    line-height: 1.8;
                    margin-bottom: 30px;
                }

                .careers-primary-btn,
                .careers-cta-btn {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 18px;
                    border: none;
                    border-radius: 9px;
                    padding: 15px 24px;
                    background: var(--careers-primary-dark);
                    color: #ffffff;
                    font-size: 14px;
                    font-weight: 700;
                    cursor: pointer;
                    transition: 0.25s ease;
                }

                .careers-primary-btn:hover,
                .careers-cta-btn:hover {
                    background: var(--careers-heading);
                    transform: translateY(-3px);
                    box-shadow: 0 10px 25px rgba(16, 58, 50, 0.16);
                }

                .careers-primary-btn span,
                .careers-cta-btn span {
                    font-size: 20px;
                }

                .careers-hero-points {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 20px;
                    margin-top: 30px;
                }

                .careers-hero-points span {
                    color: #42645C;
                    font-size: 12px;
                    font-weight: 650;
                }

                /* HERO VISUAL */

                .careers-hero-visual {
                    position: relative;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    min-height: 380px;
                }

                .careers-visual-card {
                    width: 330px;
                    min-height: 310px;
                    padding: 35px;
                    border: 1px solid rgba(0, 191, 165, 0.15);
                    border-radius: 25px;
                    background: rgba(255, 255, 255, 0.85);
                    box-shadow: 0 25px 65px rgba(16, 58, 50, 0.10);
                    text-align: center;
                }

                .careers-visual-icon {
                    width: 90px;
                    height: 90px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 22px;
                    border-radius: 25px;
                    background: #E1F7F1;
                    font-size: 43px;
                }

                .careers-visual-card h3 {
                    font-size: 23px;
                    font-weight: 800;
                    margin-bottom: 12px;
                }

                .careers-visual-card p {
                    color: var(--careers-muted);
                    font-size: 13px;
                    line-height: 1.7;
                }

                .careers-visual-bottom {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 8px;
                    margin-top: 22px;
                    color: var(--careers-primary-dark);
                    font-size: 11px;
                    font-weight: 750;
                }

                .careers-dot {
                    width: 8px;
                    height: 8px;
                    border-radius: 50%;
                    background: var(--careers-primary);
                }

                .careers-floating-card {
                    position: absolute;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 13px 17px;
                    border-radius: 12px;
                    background: #ffffff;
                    box-shadow: 0 12px 35px rgba(16, 58, 50, 0.12);
                    color: var(--careers-heading);
                    font-size: 12px;
                    font-weight: 750;
                }

                .careers-floating-card span {
                    font-size: 20px;
                }

                .careers-floating-one {
                    top: 30px;
                    right: -10px;
                }

                .careers-floating-two {
                    bottom: 30px;
                    left: -10px;
                }

                /* CAREER ROLES */

                .careers-roles-section {
                    padding: 90px 7%;
                    background: #ffffff;
                }

                .careers-section-heading {
                    max-width: 650px;
                    margin: 0 auto 55px;
                    text-align: center;
                }

                .careers-section-heading h2 {
                    color: var(--careers-heading);
                    font-size: clamp(30px, 4vw, 43px);
                    font-weight: 850;
                    letter-spacing: -1px;
                    margin: 0 0 15px;
                }

                .careers-section-heading p {
                    color: var(--careers-muted);
                    font-size: 15px;
                    line-height: 1.8;
                    margin: 0;
                }

                .careers-roles-grid {
                    max-width: 1250px;
                    margin: auto;
                    display: grid;
                    grid-template-columns: repeat(4, minmax(0, 1fr));
                    gap: 22px;
                }

                .careers-role-card {
                    display: flex;
                    flex-direction: column;
                    align-items: flex-start;
                    min-height: 260px;
                    padding: 27px 24px;
                    border: 1px solid #E7EFEC;
                    border-radius: 16px;
                    background: #ffffff;
                    transition: 0.3s ease;
                }

                .careers-role-card:hover {
                    transform: translateY(-7px);
                    border-color: rgba(0, 191, 165, 0.5);
                    box-shadow: 0 18px 40px rgba(16, 58, 50, 0.09);
                }

                .careers-role-icon {
                    width: 57px;
                    height: 57px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 21px;
                    border-radius: 15px;
                    background: #EAF7F3;
                    font-size: 27px;
                }

                .careers-role-card h3 {
                    color: var(--careers-heading);
                    font-size: 17px;
                    font-weight: 800;
                    margin: 0 0 10px;
                }

                .careers-role-card p {
                    color: var(--careers-muted);
                    font-size: 12px;
                    line-height: 1.7;
                    margin: 0 0 22px;
                    flex-grow: 1;
                }

                .careers-apply-btn {
                    display: inline-flex;
                    align-items: center;
                    gap: 9px;
                    padding: 0;
                    border: none;
                    background: transparent;
                    color: var(--careers-primary-dark);
                    font-size: 12px;
                    font-weight: 800;
                    cursor: pointer;
                    transition: 0.2s ease;
                }

                .careers-apply-btn span {
                    font-size: 17px;
                }

                .careers-apply-btn:hover {
                    color: var(--careers-heading);
                    gap: 14px;
                }

                /* LOADING / EMPTY / ERROR */

                .careers-message {
                    max-width: 600px;
                    margin: 35px auto;
                    padding: 35px 20px;
                    text-align: center;
                    color: var(--careers-muted);
                }

                .careers-message h3 {
                    color: var(--careers-heading);
                    font-weight: 800;
                }

                .careers-message p {
                    line-height: 1.7;
                }

                .careers-message .careers-primary-btn {
                    margin-top: 12px;
                }

                .careers-empty-icon {
                    margin-bottom: 15px;
                    font-size: 40px;
                }

                .careers-loader {
                    width: 38px;
                    height: 38px;
                    margin: 0 auto 17px;
                    border: 4px solid #DDF1EB;
                    border-top-color: var(--careers-primary-dark);
                    border-radius: 50%;
                    animation: careers-spin 0.8s linear infinite;
                }

                @keyframes careers-spin {
                    to {
                        transform: rotate(360deg);
                    }
                }

                /* BOTTOM CTA */

                .careers-cta-section {
                    padding: 75px 7%;
                    background:
                        radial-gradient(
                            circle at 85% 20%,
                            rgba(0, 191, 165, 0.17),
                            transparent 30%
                        ),
                        #103A32;
                    text-align: center;
                }

                .careers-cta-content {
                    max-width: 720px;
                    margin: auto;
                }

                .careers-cta-content .careers-eyebrow {
                    color: #79E4CF;
                }

                .careers-cta-content h2 {
                    color: #ffffff;
                    font-size: clamp(30px, 4vw, 44px);
                    font-weight: 850;
                    letter-spacing: -1px;
                    margin: 0 0 18px;
                }

                .careers-cta-content h2 span {
                    color: #63DFC6;
                }

                .careers-cta-content p {
                    max-width: 600px;
                    margin: 0 auto 28px;
                    color: #C6DED7;
                    font-size: 14px;
                    line-height: 1.8;
                }

                .careers-cta-btn {
                    background: var(--careers-primary);
                    color: #103A32;
                }

                .careers-cta-btn:hover {
                    background: #ffffff;
                    color: var(--careers-heading);
                }

                /* RESPONSIVE */

                @media (max-width: 1000px) {
                    .careers-hero-container {
                        gap: 35px;
                    }

                    .careers-roles-grid {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }
                }

                @media (max-width: 768px) {
                    .careers-hero {
                        padding: 70px 6%;
                    }

                    .careers-hero-container {
                        grid-template-columns: 1fr;
                        gap: 35px;
                    }

                    .careers-hero-content {
                        text-align: center;
                    }

                    .careers-hero-content > p {
                        margin-left: auto;
                        margin-right: auto;
                    }

                    .careers-hero-points {
                        justify-content: center;
                    }

                    .careers-hero-visual {
                        min-height: 340px;
                    }

                    .careers-floating-one {
                        right: 0;
                    }

                    .careers-floating-two {
                        left: 0;
                    }

                    .careers-roles-section {
                        padding: 65px 6%;
                    }

                    .careers-section-heading {
                        margin-bottom: 38px;
                    }

                    .careers-cta-section {
                        padding: 65px 6%;
                    }
                }

                @media (max-width: 480px) {
                    .careers-hero-content h1 {
                        font-size: 38px;
                        letter-spacing: -1.3px;
                    }

                    .careers-hero-content > p {
                        font-size: 14px;
                    }

                    .careers-hero-points {
                        gap: 12px;
                    }

                    .careers-hero-points span {
                        font-size: 10px;
                    }

                    .careers-visual-card {
                        width: 90%;
                        padding: 27px 20px;
                    }

                    .careers-floating-card {
                        padding: 10px 12px;
                        font-size: 10px;
                    }

                    .careers-roles-grid {
                        grid-template-columns: 1fr;
                        gap: 15px;
                    }

                    .careers-role-card {
                        min-height: 230px;
                    }

                    .careers-section-heading h2 {
                        font-size: 31px;
                    }

                    .careers-section-heading p {
                        font-size: 13px;
                    }

                    .careers-cta-content h2 {
                        font-size: 32px;
                    }
                }

            `}</style>
        </>
    );
};

export default CareersPage;
