import { useTheme } from '../../context/ThemeContext.jsx';

export function BrainLogo({ size = 24 }) {
  const { theme } = useTheme();
  const src = theme === 'dark' ? '/icon-purple.png' : '/icon.png';

  return <img src={src} alt="MoneyMind logo" width={size} height={size} style={{ objectFit: 'contain' }} />;
}
