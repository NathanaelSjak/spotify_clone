import React from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import BottomBar from './BottomBar';
import RightBar from './RightBar';
import Queue from './Queue';
import HomepageContent from './HomepageContent';
import '../styles/Homepage.css';
import useStore from '../useStore';

const Homepage: React.FC = () => {
  const isRightBarOpen = useStore((state) => state.isRightBarOpen);
  const isQueueOpen = useStore((state) => state.isQueueOpen);

  return (
    <div className="homepage">
      <Sidebar />
      <div className={`main-content ${isRightBarOpen || isQueueOpen ? 'main-content-right-open' : ''}`}>
        <div className="top-bar-container">
          <TopBar isRightBarOpen={isRightBarOpen} isQueueOpen={isQueueOpen} />
        </div>
        <div className="content">
          <HomepageContent />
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

export default Homepage;
