import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaPlus, FaMinus } from "react-icons/fa";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import BottomBar from "./BottomBar";
import RightBar from "./RightBar";
import Footer from "./Footer";
import useStore from "../useStore";
import axios from "axios";
import "../styles/CreateMusicPage.css";

interface Track {
    id: number;
    title: string;
    audio: File | null;
}

const CreateMusicPage: React.FC = () => {
    const { isRightBarOpen, isQueueOpen } = useStore();
    const [tracks, setTracks] = useState<Track[]>([
        { id: 1, title: "", audio: null },
    ]);
    const [albumName, setAlbumName] = useState("");
    const [albumType, setAlbumType] = useState("Album");
    const [albumImage, setAlbumImage] = useState<File | null>(null);

    useEffect(() => {
        handleAlbumTypeChange();
    }, [tracks]);

    const addTrack = () => {
        setTracks([
            ...tracks,
            { id: tracks.length + 1, title: "", audio: null },
        ]);
    };

    const removeTrack = (id: number) => {
        setTracks(tracks.filter((track) => track.id !== id));
    };

    const handleTrackTitleChange = (id: number, value: string) => {
        setTracks(
            tracks.map((track) =>
                track.id === id ? { ...track, title: value } : track
            )
        );
    };

    const handleTrackAudioChange = (id: number, file: File | null) => {
        if (file) {
            setTracks(
                tracks.map((track) =>
                    track.id === id ? { ...track, audio: file } : track
                )
            );
        }
    };

    const handleAlbumTypeChange = () => {
        const trackCount = tracks.length;
        if (trackCount <= 3) {
            setAlbumType("Single");
        } else if (trackCount <= 6) {
            setAlbumType("EP");
        } else {
            setAlbumType("Album");
        }
    };

    const handleSubmit = async () => {
        if (!albumName || !albumImage || tracks.some((track) => !track.title || !track.audio)) {
            alert("Please fill all fields");
            return;
        }

        const readFileAsBase64 = (file: File): Promise<string> => {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.readAsDataURL(file);
                reader.onload = () => resolve(reader.result?.toString().split(",")[1] || "");
                reader.onerror = error => reject(error);
            });
        };

        try {
            const base64AlbumImage = await readFileAsBase64(albumImage!);
            const base64Tracks = await Promise.all(tracks.map(async (track) => {
                const base64Audio = await readFileAsBase64(track.audio!);
                return { title: track.title, audio: base64Audio };
            }));

            const response = await axios.post("http://localhost:8080/createalbum", {
                album_name: albumName,
                album_type: albumType,
                album_image: base64AlbumImage,
                tracks: base64Tracks,
            }, {
                withCredentials: true,
            });

            if (response.status === 200) {
                console.log("Album and tracks created successfully");

            } else {
                console.log("Failed to create album and tracks");
            }
        } catch (error) {
            console.error("Error creating album and tracks:", error);
        }
    };

    return (
        <div className="create-music-page">
            <Sidebar />
            <div
                className={`main-content ${isRightBarOpen || isQueueOpen
                    ? "main-content-right-open"
                    : ""
                    }`}
            >
                <div className="top-bar-container">
                    <TopBar
                        isRightBarOpen={isRightBarOpen}
                        isQueueOpen={isQueueOpen}
                    />
                </div>
                <div className="content">
                    <h1>Create New Music</h1>
                    <div className="form-container">
                        <div className="form-group">
                            <label
                                htmlFor="album-image"
                                className="upload-label"
                            >
                                Upload Collection Main Image
                            </label>
                            <input
                                type="file"
                                id="album-image"
                                onChange={(e) =>
                                    setAlbumImage(
                                        e.target.files
                                            ? e.target.files[0]
                                            : null
                                    )
                                }
                                className="file-input"
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="album-name">Title</label>
                            <input
                                type="text"
                                id="album-name"
                                value={albumName}
                                onChange={(e) => setAlbumName(e.target.value)}
                                className="text-input"
                            />
                        </div>
                        <div className="form-group">
                            <label>Collection Type</label>
                            <input
                                type="text"
                                value={albumType}
                                readOnly
                                className="text-input"
                            />
                        </div>
                        <div className="tracks-section">
                            <h2>Tracks</h2>
                            {tracks.map((track) => (
                                <div key={track.id} className="track-item">
                                    <input
                                        type="text"
                                        placeholder={`#${track.id}`}
                                        value={track.title}
                                        onChange={(e) =>
                                            handleTrackTitleChange(
                                                track.id,
                                                e.target.value
                                            )
                                        }
                                        className="track-title-input"
                                    />
                                    <input
                                        type="file"
                                        onChange={(e) =>
                                            handleTrackAudioChange(
                                                track.id,
                                                e.target.files
                                                    ? e.target.files[0]
                                                    : null
                                            )
                                        }
                                        className="file-input"
                                    />
                                    {tracks.length > 1 && (
                                        <button
                                            onClick={() =>
                                                removeTrack(track.id)
                                            }
                                            className="remove-track-button"
                                        >
                                            <FaMinus />
                                        </button>
                                    )}
                                </div>
                            ))}
                            <button
                                onClick={addTrack}
                                className="add-track-button"
                            >
                                <FaPlus />
                            </button>
                        </div>
                        <div className="form-buttons">
                            <button
                                onClick={handleSubmit}
                                className="post-music-button"
                            >
                                Post Music
                            </button>
                            <Link to="/yourpost" className="cancel-button">
                                Cancel
                            </Link>
                        </div>
                    </div>
                </div>
                <Footer />
            </div>
            <div className="bottom-bar-container">
                <BottomBar />
            </div>
            {isRightBarOpen && <RightBar />}
        </div>
    );
};

export default CreateMusicPage;
