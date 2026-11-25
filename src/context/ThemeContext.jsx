import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { applyCssVariables, designTokens } from '../theme/tokens';

const ThemeContext = createContext({
  mode: 'light',
  setMode: () => {},
  toggleMode: () => {},
  tokens: designTokens,
});

export const ThemeProvider = ({ children }) => {
  const [mode, setMode] = useState('light');

  useEffect(() => {
    applyCssVariables(mode);
  }, [mode]);

  const value = useMemo(
    () => ({
      mode,
      setMode,
      toggleMode: () => setMode((current) => (current === 'dark' ? 'light' : 'dark')),
      tokens: designTokens,
    }),
    [mode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);
