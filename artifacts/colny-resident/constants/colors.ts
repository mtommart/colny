/**
 * Semantic design tokens for the mobile app.
 *
 * These tokens mirror the naming conventions used in web artifacts (index.css)
 * so that multi-artifact projects share a cohesive visual identity.
 *
 * Replace the placeholder values below with values that match the project's
 * brand. If a sibling web artifact exists, read its index.css and convert the
 * HSL values to hex so both artifacts use the same palette.
 *
 * To add dark mode, add a `dark` key with the same token names.
 * The useColors() hook will automatically pick it up.
 */

const colors = {
  // Synced from artifacts/colny/src/index.css "Warm, premium Indian
  // residential palette" (terracotta primary on warm sand/beige neutrals).
  light: {
    text: '#2A2118',
    tint: '#D15400',

    background: '#FCFAF8',
    foreground: '#2A2118',

    card: '#FFFFFF',
    cardForeground: '#2A2118',

    primary: '#D15400',
    primaryForeground: '#FFFFFF',

    secondary: '#EDE9DE',
    secondaryForeground: '#523F2E',

    muted: '#F5F3F0',
    mutedForeground: '#7E7267',

    accent: '#FBEDE9',
    accentForeground: '#D15400',

    destructive: '#EF4343',
    destructiveForeground: '#FFFFFF',

    border: '#EBE7E0',
    input: '#EBE7E0',
  },

  dark: {
    text: '#F6F4EE',
    tint: '#E87A30',

    background: '#1F1914',
    foreground: '#F6F4EE',

    card: '#2C2621',
    cardForeground: '#F6F4EE',

    primary: '#E87A30',
    primaryForeground: '#1F1914',

    secondary: '#413830',
    secondaryForeground: '#EBE7E0',

    muted: '#352D27',
    mutedForeground: '#AFA99D',

    accent: '#593B26',
    accentForeground: '#E87A30',

    destructive: '#CC3333',
    destructiveForeground: '#F6F4EE',

    border: '#413830',
    input: '#413830',
  },

  // Border radius (in px). Synced from the web artifact's --radius: 0.75rem.
  radius: 12,
};

export default colors;
