function Header() {
  return (
    <header className="site-header">
      <a className="brand" href="/" aria-label="StudyAI home">
        <span className="brand-mark" aria-hidden="true">
          S
        </span>
        <span>StudyAI</span>
      </a>
      <nav className="site-nav" aria-label="Main navigation">
        <a className="active" href="#tasks">
          Tasks
        </a>
        <a href="#subjects">Subjects</a>
        <a href="#schedule">Schedule</a>
      </nav>
      <span className="header-avatar" aria-label="Student profile">
        S
      </span>
    </header>
  );
}

export default Header;
