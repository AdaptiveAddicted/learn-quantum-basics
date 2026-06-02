import { useMemo, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import AudioMiniPlayer from '../audio/AudioMiniPlayer';
import AudioPlayer from '../audio/AudioPlayer';
import { getSyllabus } from '../../lib/dataLoader';
import { useProgress } from '../../hooks/useProgress';
import { useAudioPlayer } from '../../hooks/useAudioPlayer';

function Layout() {
  const syllabus = useMemo(() => getSyllabus(), []);
  const location = useLocation();
  const { progress, moduleProgress, overall, completeLesson, setQuizScore } = useProgress(syllabus.modules);
  const audio = useAudioPlayer();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <div className="app-shell">
        <Sidebar
          syllabus={syllabus}
          moduleProgress={moduleProgress}
          progress={progress}
          pathname={location.pathname}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        {sidebarOpen && (
          <div
            className="sidebar-overlay"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}
        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, gap: 12, paddingBottom: 88 }}>
          <TopBar syllabus={syllabus} overall={overall} onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />
          <main id="main-content" tabIndex={-1} style={{ minWidth: 0 }}>
            <Outlet
              context={{
                syllabus,
                moduleProgress,
                overall,
                progress,
                completeLesson,
                setQuizScore,
                audio
              }}
            />
          </main>
        </div>
      </div>
      <AudioMiniPlayer audio={audio} />
      <AudioPlayer audio={audio} />
    </>
  );
}

export default Layout;
