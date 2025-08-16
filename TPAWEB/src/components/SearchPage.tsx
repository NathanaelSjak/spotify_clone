import React from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import BottomBar from './BottomBar';
import RightBar from './RightBar';
import Queue from './Queue';
import useStore from '../useStore';
import SearchContent from './SearchContent';
import '../styles/Homepage.css';

const SearchPage: React.FC = () => {
    const { isRightBarOpen, isQueueOpen } = useStore();

    return (
        <div className="homepage">
            <Sidebar />
            <div className={`main-content ${isRightBarOpen || isQueueOpen ? 'main-content-right-open' : ''}`}>
                <div className="top-bar-container">
                    <TopBar isRightBarOpen={false} isQueueOpen={false} />
                </div>
                <div className="content">
                    <SearchContent />
                </div>
                <div className="bottom-bar-container">
                    <BottomBar />
                </div>
            </div>
            {isRightBarOpen && <RightBar />}
            {isQueueOpen && <Queue />}
        </div>
    );
};

export default SearchPage;
