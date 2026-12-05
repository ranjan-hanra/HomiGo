
import { useState } from "react";
import ProviderApplicationForm from "./ProviderApplicationForm";

const careerRoles = [
    {
        position: "AC Repair",
        category: "ac repair",
        icon: "❄️",
        description: "Help customers keep their cooling systems running perfectly."
    },
    {
        position: "Appliance Repair",
        category: "appliance repair",
        icon: "🔧",
        description: "Bring everyday home appliances back to life."
    },
    {
        position: "Cleaning",
        category: "cleaning",
        icon: "✨",
        description: "Create cleaner, healthier and happier living spaces."
    },
    {
        position: "Electrician",
        category: "electrician",
        icon: "⚡",
        description: "Make homes safer with reliable electrical services."
    },
    {
        position: "Painting",
        category: "painting",
        icon: "🎨",
        description: "Transform homes with your creativity and expertise."
    },
    {
        position: "Pest Control",
        category: "pest control",
        icon: "🛡️",
        description: "Help families enjoy cleaner and pest-free homes."
    },
    {
        position: "Plumbing",
        category: "plumbing",
        icon: "🔩",
        description: "Keep essential home systems working smoothly."
    },
    {
        position: "Salon",
        category: "salon",
        icon: "💇",
        description: "Deliver professional grooming and beauty services."
    }
];

function CareersPage() {
    const [showForm, setShowForm] = useState(false);
    const [selectedRole, setSelectedRole] = useState("");

    const openForm = (category = "") => {
        setSelectedRole(category);
        setShowForm(true);
    };

    const closeForm = () => {
        setShowForm(false);
        setSelectedRole("");
    };

    return (
        <div className="hg-careers">

            <style>{`
                .hg-careers {
                    --hg-primary: #00BFA5;
                    --hg-primary-dark: #07977F;
                    --hg-dark: #103A32;
                    --hg-text: #24443D;
                    --hg-muted: #687B76;
                    --hg-mint: #EAF7F3;
                    --hg-bg: #F7F9FA;

                    min-height: 100vh;
                    background: var(--hg-bg);
                    color: var(--hg-dark);
                    padding-bottom: 75px;
                    overflow: hidden;
                }

                .hg-careers * {
                    box-sizing: border-box;
                }

                /* HERO SECTION */

                .hg-careers-hero {
                    position: relative;
                    max-width: 1150px;
                    margin: 35px auto 0;
                    padding: 90px 6%;
                    border-radius: 24px;
                    overflow: hidden;

                    background:
                        radial-gradient(
                            circle at 88% 15%,
                            rgba(0,191,165,.13),
                            transparent 30%
                        ),
                        linear-gradient(
                            120deg,
                            #E8F6F1,
                            #F5FBF8 75%
                        );

                    border: 1px solid #D3F1E9;
                    box-shadow: 0 8px 20px rgba(0,191,165,.15);
                }

                .hg-careers-hero::before {
                    content: "";
                    position: absolute;
                    width: 300px;
                    height: 300px;
                    border-radius: 50%;
                    border: 1px solid rgba(0,191,165,.15);
                    right: -90px;
                    top: -130px;
                    box-shadow:
                        0 0 0 35px rgba(0,191,165,.035),
                        0 0 0 75px rgba(0,191,165,.025);
                }

                .hg-careers-hero::after {
                    content: "H";
                    position: absolute;
                    right: 9%;
                    bottom: -105px;
                    font-size: 340px;
                    line-height: 1;
                    font-weight: 900;
                    color: rgba(0,191,165,.045);
                    pointer-events: none;
                }

                .hg-hero-content {
                    max-width: 1150px;
                    margin: auto;
                    position: relative;
                    z-index: 1;
                }

                .hg-hero-label {
                    display: inline-flex;
                    align-items: center;
                    gap: 9px;
                    padding: 9px 16px;
                    border-radius: 50px;
                    background: #D9F3EB;
                    border: 1px solid #BCE9DC;
                    color: var(--hg-primary-dark);
                    font-size: 12px;
                    font-weight: 800;
                    letter-spacing: 1.4px;
                    text-transform: uppercase;
                }

                .hg-careers-hero h1 {
                    font-size: clamp(38px, 5.5vw, 66px);
                    font-weight: 850;
                    line-height: 1.12;
                    letter-spacing: -2px;
                    max-width: 750px;
                    margin: 27px 0 20px;
                    color: var(--hg-dark);
                }

                .hg-careers-hero h1 span {
                    color: var(--hg-primary-dark);
                }

                .hg-careers-hero p {
                    max-width: 570px;
                    color: #526D65;
                    font-size: 17px;
                    line-height: 1.8;
                    margin-bottom: 30px;
                }

                .hg-hero-button {
                    border: none;
                    background: var(--hg-primary);
                    color: #063D34;
                    padding: 16px 25px;
                    border-radius: 10px;
                    font-weight: 800;
                    font-size: 14px;
                    cursor: pointer;
                    transition: .25s;
                    box-shadow: 0 7px 17px rgba(0,191,165,.19);
                }

                .hg-hero-button:hover {
                    background: var(--hg-primary-dark);
                    color: white;
                    transform: translateY(-3px);
                    box-shadow: 0 11px 24px rgba(0,150,130,.22);
                }

                .hg-hero-note {
                    display: inline-block;
                    margin-left: 18px;
                    color: #68827A;
                    font-size: 13px;
                }

                /* MAIN CONTENT */

                .hg-careers-content {
                    max-width: 1150px;
                    margin: auto;
                    padding: 0 24px;
                    position: relative;
                    z-index: 2;
                }

                .hg-careers-intro {
                    text-align: center;
                    margin: 65px auto 38px;
                    max-width: 650px;
                }

                .hg-section-label {
                    color: var(--hg-primary-dark);
                    font-size: 12px;
                    font-weight: 800;
                    letter-spacing: 2px;
                    text-transform: uppercase;
                }

                .hg-careers-intro h2 {
                    font-size: clamp(27px, 4vw, 39px);
                    font-weight: 800;
                    margin: 12px 0;
                    letter-spacing: -1px;
                    color: var(--hg-dark);
                }

                .hg-careers-intro p {
                    color: var(--hg-muted);
                    line-height: 1.8;
                    font-size: 15px;
                }

                /* ROLE GRID */

                .hg-role-grid {
                    display: grid;
                    grid-template-columns: repeat(4, minmax(0, 1fr));
                    gap: 20px;
                }

                .hg-role-card {
                    position: relative;
                    background: #FFFFFF;
                    border: 1px solid #E3EFEB;
                    border-radius: 17px;
                    padding: 26px 22px;
                    min-height: 235px;
                    display: flex;
                    flex-direction: column;
                    align-items: flex-start;
                    transition:
                        transform .25s,
                        box-shadow .25s,
                        border-color .25s;
                }

                .hg-role-card:hover {
                    transform: translateY(-7px);
                    border-color: #8ADFCB;
                    box-shadow: 0 15px 32px rgba(0,120,100,.10);
                }

                .hg-role-icon {
                    width: 54px;
                    height: 54px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 15px;
                    background: #E5F7F1;
                    border: 1px solid #D1F0E6;
                    font-size: 25px;
                    margin-bottom: 19px;
                }

                .hg-role-card h3 {
                    font-size: 17px;
                    font-weight: 750;
                    margin-bottom: 9px;
                    color: var(--hg-dark);
                }

                .hg-role-card p {
                    font-size: 13px;
                    line-height: 1.7;
                    color: var(--hg-muted);
                    margin-bottom: 20px;
                }

                .hg-role-apply {
                    margin-top: auto;
                    border: none;
                    padding: 0;
                    background: transparent;
                    color: var(--hg-primary-dark);
                    font-size: 13px;
                    font-weight: 800;
                    cursor: pointer;
                }

                .hg-role-apply span {
                    display: inline-block;
                    transition: transform .2s;
                }

                .hg-role-apply:hover {
                    color: #006D5D;
                }

                .hg-role-apply:hover span {
                    transform: translateX(5px);
                }

                /* BOTTOM CTA */

                .hg-careers-bottom {
                    margin-top: 70px;
                    padding: 45px 38px;
                    border-radius: 20px;

                    background:
                        radial-gradient(
                            circle at 95% 10%,
                            rgba(0,191,165,.12),
                            transparent 35%
                        ),
                        linear-gradient(115deg, #E5F6F0, #F3FBF8);

                    border: 1px solid #CDEDE2;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 25px;
                }

                .hg-careers-bottom h2 {
                    font-size: 26px;
                    font-weight: 800;
                    margin-bottom: 9px;
                    color: var(--hg-dark);
                }

                .hg-careers-bottom p {
                    color: #647C74;
                    margin: 0;
                    font-size: 14px;
                    line-height: 1.7;
                }

                .hg-bottom-button {
                    flex-shrink: 0;
                    border: none;
                    background: var(--hg-primary);
                    color: #063D34;
                    border-radius: 10px;
                    padding: 16px 24px;
                    font-weight: 800;
                    cursor: pointer;
                    transition: .2s;
                }

                .hg-bottom-button:hover {
                    background: var(--hg-primary-dark);
                    color: white;
                    transform: translateY(-3px);
                    box-shadow: 0 8px 18px rgba(0,150,130,.18);
                }

                /* RESPONSIVE DESIGN */

                @media (max-width: 1000px) {
                    .hg-careers-hero {
                        margin-left: 22px;
                        margin-right: 22px;
                    }

                    .hg-role-grid {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }
                }

                @media (max-width: 600px) {
                    .hg-careers-hero {
                        margin: 20px 14px 0;
                        padding: 65px 23px 75px;
                        border-radius: 18px;
                    }

                    .hg-careers-hero h1 {
                        letter-spacing: -1px;
                    }

                    .hg-careers-hero p {
                        font-size: 15px;
                    }

                    .hg-hero-note {
                        display: block;
                        margin: 15px 0 0;
                    }

                    .hg-careers-content {
                        padding: 0 17px;
                    }

                    .hg-careers-intro {
                        margin-top: 55px;
                    }

                    .hg-role-grid {
                        grid-template-columns: 1fr;
                        gap: 14px;
                    }

                    .hg-role-card {
                        min-height: 205px;
                    }

                    .hg-careers-bottom {
                        flex-direction: column;
                        align-items: flex-start;
                        padding: 30px 23px;
                        margin-top: 50px;
                    }

                    .hg-careers-bottom h2 {
                        font-size: 23px;
                    }

                    .hg-bottom-button {
                        width: 100%;
                    }
                }
            `}</style>

            {/* HERO SECTION */}
            <section className="hg-careers-hero">
                <div className="hg-hero-content">

                    <div className="hg-hero-label">
                        <span>✦</span>
                        HomiGo Careers
                    </div>

                    <h1>
                        Your Skills.
                        <br />
                        Your Future.
                        <br />
                        <span>Your Opportunity.</span>
                    </h1>

                    <p>
                        Turn your talent into opportunity.
                        Join HomiGo and connect your professional
                        skills with customers who need your expertise.
                    </p>

                    <button
                        className="hg-hero-button"
                        onClick={() => openForm()}
                    >
                        Become a HomiGo Professional &nbsp; ↗
                    </button>

                    <span className="hg-hero-note">
                        Choose your skills. Apply on your terms.
                    </span>

                </div>
            </section>

            {/* MAIN CONTENT */}
            <main className="hg-careers-content">

                <div className="hg-careers-intro">
                    <span className="hg-section-label">
                        Find Your Opportunity
                    </span>

                    <h2>
                        Where can you make a difference?
                    </h2>

                    <p>
                        Explore our service categories and choose
                        the professional roles that match your skills.
                        You can apply for multiple categories at once.
                    </p>
                </div>

                {/* SERVICE ROLE GRID */}
                <div className="hg-role-grid">

                    {careerRoles.map((role) => (
                        <article
                            className="hg-role-card"
                            key={role.category}
                        >
                            <div className="hg-role-icon">
                                {role.icon}
                            </div>

                            <h3>{role.position}</h3>

                            <p>{role.description}</p>

                            <button
                                className="hg-role-apply"
                                onClick={() => openForm(role.category)}
                            >
                                Apply for this role
                                &nbsp;
                                <span>→</span>
                            </button>
                        </article>
                    ))}

                </div>

                {/* BOTTOM CTA */}
                <section className="hg-careers-bottom">

                    <div>
                        <h2>
                            Ready to grow with HomiGo?
                        </h2>

                        <p>
                            Have multiple skills? No problem.
                            Select multiple service categories in one application.
                        </p>
                    </div>

                    <button
                        className="hg-bottom-button"
                        onClick={() => openForm()}
                    >
                        Start Your Application &nbsp; ↗
                    </button>

                </section>

            </main>

            {/* APPLICATION FORM */}
            {showForm && (
                <ProviderApplicationForm
                    initialCategory={selectedRole}
                    onClose={closeForm}
                />
            )}

        </div>
    );
}

export default CareersPage;
