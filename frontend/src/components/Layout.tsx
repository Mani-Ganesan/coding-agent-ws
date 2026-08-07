import { Link } from 'react-router-dom';
import ApiBaseBar from './ApiBaseBar';
import SummaryPanel from './SummaryPanel';

interface LayoutProps {
  children: React.ReactNode;
}

/**
 * Application shell: sticky header, sidebar with summary + nav, main content area.
 */
export default function Layout({ children }: LayoutProps) {
  return (
    <div className="layout">
      <header className="header">
        <Link to="/issues" className="header__brand">
          Issue Tracker
        </Link>
        <ApiBaseBar />
        <Link to="/issues/new" className="btn btn--primary header__new-btn">
          + New Issue
        </Link>
      </header>

      <div className="layout__body">
        <aside className="sidebar">
          <SummaryPanel />
        </aside>

        <main className="main" id="main-content">
          {children}
        </main>
      </div>
    </div>
  );
}
