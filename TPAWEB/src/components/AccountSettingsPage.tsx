import React from "react";
import NavbarSettings from "./NavbarSettings";
import Footer from "./Footer";
import { Link } from "react-router-dom";
import "../styles/AccountSettingsPage.css";


const AccountSettingsPage: React.FC = () => {
    return (
        <div className="account-settings-page">
            <NavbarSettings />
            <div className="account-settings-content">
                <div className="account-settings-section">
                    <h2>Account</h2>
                    <ul>
                        <li>
                            <Link to="/order-history">Order History</Link>
                        </li>
                        <li>
                            <Link to="/editprofile">Edit Profile</Link>
                        </li>
                        <li>
                            <Link to="/getverified">Get Verified</Link>
                        </li>
                    </ul>
                </div>
                <div className="account-settings-section">
                    <h2>Safety and Privacy</h2>
                    <ul>
                        <li>
                            <Link to="/change-password">Change Password</Link>
                        </li>
                        <li>
                            <Link to="/notificationsettings">
                                Notification Settings
                            </Link>
                        </li>
                        <li>
                            <Link to="/sign-out">Sign Out</Link>
                        </li>
                    </ul>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default AccountSettingsPage;
