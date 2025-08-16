// src/App.tsx
import React from "react";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import LoginForm from "./components/LoginForm";
import RegisterForm from "./components/RegisterForm";
import ForgotPassword from "./components/ForgotPassword";
import "./styles/LoginForm.css";
import "./styles/RegisterForm.css";
import "./styles/ForgotPassword.css";
import ResetPassword from "./components/ResetPassword";
import ActivationSuccess from "./components/ActivationSuccess";
import Homepage from "./components/Homepage";
import SearchPage from "./components/SearchPage";
import BrowseAllMusic from "./components/BrowseAllMusic";
import ProfilePage from "./components/ProfilePage";
import ArtistPage from "./components/ArtistPage";
import TrackPage from "./components/TrackPage";
import AlbumPage from "./components/AlbumPage";
import PlaylistPage from "./components/PlaylistPage";
import AccountSettingsPage from "./components/AccountSettingsPage";
import EditProfile from "./components/EditProfile";
import GetVerified from "./components/GetVerified";
import NotificationSettings from "./components/NotificationSettings";
import YourPostPage from "./components/YourPostPage";
import CreateMusicPage from "./components/CreateMusicPage";
import ArtistVerificationPage from "./components/ArtistVerificationPage";
import { UserProvider } from "./components/UserContext";
import PersistentAudioPlayer from "./components/PersistentAudioPlayer";
import ProtectedRoute from "./components/ProtectedRoute";

const App: React.FC = () => {
    return (
        <UserProvider>
            <Router>
                <div className="app">
                    <PersistentAudioPlayer />
                    <Routes>
                        <Route path="/login" element={<LoginForm />} />
                        <Route path="/register" element={<RegisterForm />} />
                        <Route path="/createalbum" element={<CreateMusicPage />} />
                        <Route path="/activate-success" element={<ActivationSuccess />} />
                        <Route path="/forgot-password" element={<ForgotPassword />} />
                        <Route path="/reset-password" element={<ResetPassword />} />
                        <Route path="/" element={<LoginForm />} />

                        {/* <Route element={<ProtectedRoute />}> */}
                        <Route path="/homepage" element={<Homepage />} />
                        <Route path="/search" element={<SearchPage />} />
                        <Route path="/browse-all-music" element={<BrowseAllMusic />} />
                        <Route path="/profile" element={<ProfilePage />} />
                        <Route path="/artist/:id" element={<ArtistPage />} />
                        <Route path="/track/:id" element={<TrackPage />} />
                        <Route path="/artistverification" element={<ArtistVerificationPage />} />
                        <Route path="/editprofile" element={<EditProfile />} />
                        <Route path="/album/:id" element={<AlbumPage />} />
                        <Route path="/playlist/:id" element={<PlaylistPage />} />
                        <Route path="/accountsetting" element={<AccountSettingsPage />} />
                        <Route path="/getverified" element={<GetVerified />} />
                        <Route path="/yourpost" element={<YourPostPage />} />
                        <Route path="/notificationsettings" element={<NotificationSettings />} />
                        <Route path="/editprofile" element={<EditProfile />} />
                        {/* </Route> */}
                    </Routes>
                </div>
            </Router>
        </UserProvider>
    );
};

export default App;
