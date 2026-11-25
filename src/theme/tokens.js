import colors from '../../../shared/design-tokens/colors.json';
import typography from '../../../shared/design-tokens/typography.json';
import spacing from '../../../shared/design-tokens/spacing.json';
import radius from '../../../shared/design-tokens/radius.json';
import shadows from '../../../shared/design-tokens/shadows.json';

export const designTokens = {
  colors,
  typography,
  spacing,
  radius,
  shadows,
};

export const applyCssVariables = (mode = 'light') => {
  const palette = mode === 'dark' ? colors.dark : colors.light;
  const root = document.documentElement;

  root.dataset.theme = mode;
  Object.entries(palette).forEach(([key, value]) => {
    root.style.setProperty(`--color-${key}`, value);
  });

  root.style.setProperty('--font-display', typography.fontFamilies.display);
  root.style.setProperty('--font-body', typography.fontFamilies.body);
  root.style.setProperty('--radius-button', `${radius.semantic.button}px`);
  root.style.setProperty('--radius-card', `${radius.semantic.card}px`);
  root.style.setProperty('--radius-input', `${radius.semantic.input}px`);
  root.style.setProperty('--shadow-md', shadows[mode].md.boxShadow);
};
