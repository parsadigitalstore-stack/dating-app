import { NavLink } from 'react-router-dom';

const items = [
  { to: '/', label: 'Discover', icon: '🔥' },
  { to: '/matches', label: 'Matches', icon: '💬' },
  { to: '/profile', label: 'Profile', icon: '👤' },
];

export default function NavBar() {
  return (
    <nav className="navbar">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
        >
          <span className="nav-icon">{item.icon}</span>
          <span className="nav-label">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
