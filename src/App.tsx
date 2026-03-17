import { Routes, Route, Navigate, NavLink } from 'react-router-dom';
import { DataProvider, useData } from './context/DataProvider';
import IdeasIndex from './pages/IdeasIndex';
import IdeaDetail from './pages/IdeaDetail';
import SegmentExplorer from './pages/SegmentExplorer';
import BundleView from './pages/BundleView';
import PipelineView from './pages/PipelineView';
import ConversationView from './pages/ConversationView';
import DocsView from './pages/DocsView';
import styles from './App.module.css';

const GAME_CATEGORIES = new Set(['game']);
const DH_CATEGORIES = new Set(['app', 'educational', 'other']);

function AppShell() {
  const { loading, error } = useData();

  if (loading) {
    return (
      <div className={styles.loadingScreen}>
        <div className={styles.loadingSpinner} />
        <p className={styles.loadingText}>Loading DreamBase...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.loadingScreen}>
        <p className={styles.errorText}>Failed to load data: {error}</p>
      </div>
    );
  }

  return (
    <>
      <nav className={styles.nav}>
        <NavLink to="/ideas" className={styles.brand}>
          DreamBase
        </NavLink>
        <div className={styles.navLinks}>
          <NavLink
            to="/ideas"
            end
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
            }
          >
            Ideas
          </NavLink>
          <NavLink
            to="/games"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
            }
          >
            Games
          </NavLink>
          <NavLink
            to="/dh"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
            }
          >
            DH
          </NavLink>
          <NavLink
            to="/segments"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
            }
          >
            Segments
          </NavLink>
          <NavLink
            to="/bundles"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
            }
          >
            Bundles
          </NavLink>
          <NavLink
            to="/pipeline"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
            }
          >
            Pipeline
          </NavLink>
          <NavLink
            to="/docs"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
            }
          >
            Docs
          </NavLink>
        </div>
      </nav>
      <main className={styles.main}>
        <Routes>
          <Route path="/" element={<Navigate to="/ideas" replace />} />
          <Route path="/ideas" element={<IdeasIndex />} />
          <Route
            path="/games"
            element={
              <IdeasIndex
                preFilterCategories={GAME_CATEGORIES}
                title="Game Ideas"
              />
            }
          />
          <Route
            path="/dh"
            element={
              <IdeasIndex
                preFilterCategories={DH_CATEGORIES}
                title="Digital Humanities Ideas"
              />
            }
          />
          <Route path="/ideas/:id" element={<IdeaDetail />} />
          <Route path="/segments" element={<SegmentExplorer />} />
          <Route path="/bundles" element={<BundleView />} />
          <Route path="/pipeline" element={<PipelineView />} />
          <Route path="/conversation/:id" element={<ConversationView />} />
          <Route path="/docs" element={<DocsView />} />
        </Routes>
      </main>
    </>
  );
}

export default function App() {
  return (
    <DataProvider>
      <AppShell />
    </DataProvider>
  );
}
