import React from "react";
import { Link } from "react-router-dom";
import "../styles/NavbarSettings.css";

const NavbarSettings: React.FC = () => {
    return (
        <div className="navbar-settings">
            <Link to="/homepage" className="navbar-settings-logo">
                <img src="/NJOTIFY.png" alt="NJotify" />
            </Link>
            <div className="navbar-settings-links">
                <Link to="/homepage" className="navbar-settings-link">
                    Home
                </Link>
                <Link to="/account-settings" className="navbar-settings-link">
                    Profile
                </Link>
            </div>
        </div>
    );
};

export default NavbarSettings;
