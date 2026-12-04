import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import PlayerBar from './PlayerBar.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = [['/', 'Home'], ['/browse', 'Browse'], ['/playlists', 'Playlists'], ['/liked', 'Liked songs'], ['/recent', 'Recently played']];
  if (user.role === 'admin') links.push(['/admin', 'Admin']);

  return (
    <div className="shell">
      <div className="aurora" aria-hidden><span /><span /><span /></div>
      <aside className="side">
        <div className="brand"><span className="eq"><i /><i /><i /><i /></span>MusicBox</div>
        <nav>
          {links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>)}
        </nav>
        <div className="me">
          <div><strong>{user.name}</strong><small>{user.role}</small></div>
          <button className="ghost" onClick={async () => { await logout(); navigate('/login'); }}>Log out</button>
        </div>
      </aside>
      <main className="main"><Outlet /></main>
      <PlayerBar />
    </div>
  );
}
