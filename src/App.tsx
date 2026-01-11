import { useEffect } from 'react';
import MainLayout from './components/layout/MainLayout';
import { useStore } from './store';
import './styles/themes.css';

function App() {
  const theme = useStore((state) => state.theme);

  // Apply theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return <MainLayout />;
}

export default App;
