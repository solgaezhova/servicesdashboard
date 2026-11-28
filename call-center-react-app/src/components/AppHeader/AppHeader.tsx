// PROVISIONAL: original not yet seen. Built from the UI screenshot (navy bar with the brand at the left).
// To show a logo, put the file in /public and replace the text brand with <img src="/logo.svg" alt="…" />.
import './AppHeader.css';

interface AppHeaderProps {
  title: string;
}

const AppHeader = ({ title }: AppHeaderProps) => (
  <div className="app-header">
    <a className="app-header__brand" href="/">
      {title}
    </a>
  </div>
);

export default AppHeader;
