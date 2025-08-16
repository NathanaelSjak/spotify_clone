import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import axios from "axios";
import "../styles/ActivationSuccess.css";

const ActivationSuccess: React.FC<{}> = () => {
    const [activationStatus, setActivationStatus] = useState<string | null>(
        null
    );
    const location = useLocation();

    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        const token = searchParams.get("token");

        if (token) {
            axios
                .get(`http://localhost:8080/activate?token=${token}`)
                .then((response) => {
                    setActivationStatus("success");
                })
                .catch((error) => {
                    setActivationStatus("error");
                });
        } else {
            setActivationStatus("missing");
        }
    }, [location]);

    const renderMessage = () => {
        switch (activationStatus) {
            case "success":
                return <p>Your account has been activated successfully!</p>;
            case "error":
                return (
                    <p>
                        There was an error activating your account. Please try
                        again later.
                    </p>
                );
            case "missing":
                return (
                    <p>
                        Invalid activation link. Please check your email for the
                        correct link.
                    </p>
                );
            default:
                return <p>Activating your account...</p>;
        }
    };

    return (
        <div className="activation-page">
            <h2>Account Activation</h2>
            {renderMessage()}
            {activationStatus === "success" && (
                <Link to="/homepage" className="homepage-button">
                    Go to Homepage
                </Link>
            )}
        </div>
    );
};

export default ActivationSuccess;
