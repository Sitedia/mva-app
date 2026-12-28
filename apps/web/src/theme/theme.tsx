'use client';
/**
 * The theme of the site (DS-01, DEC-334): black on white and white on black, as CSS variables of MUI switched by the
 * attribute `data-theme` of the page (DS-03); a serif for the titles and a sans for the text (DS-05); and the few
 * defaults of the components. The only colors are the red of an error and the secondary blue of what invites to act
 * (DEC-337). A link of MUI, and every button or card with an
 * `href`, navigates through `next/link`.
 */
import { createTheme } from '@mui/material/styles';
import NextLink from 'next/link';
import type { ComponentProps } from 'react';

declare module '@mui/material/styles' {
  interface TypeBackground {
    /** The light grey of the round buttons, the bubbles, and what is hovered. */
    fill: string;
  }
}

/**
 * `next/link` for the links and the buttons of MUI (a function, so it lives in this client module). NAV-08, DEC-311:
 * never prefetched, for every visitor alike: the robots of the search engines loaded each link seen in a page.
 */
export function LinkBehaviour(props: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={false} {...props} />;
}

const sans = 'var(--font-sans), system-ui, sans-serif';
const SERIF = 'var(--font-serif), Georgia, serif';

const INK = 'var(--mui-palette-primary-main)';
const FILL = 'var(--mui-palette-background-fill)';
/** The thin border of an outlined button. */
const OUTLINE = `color-mix(in srgb, ${INK} 50%, transparent)`;
/** The grey of a hover is for a mouse only: on a phone, it would stay after a tap. */
const HOVER = '@media (hover: hover) and (pointer: fine)';

const title = { fontFamily: SERIF, fontWeight: 400, color: INK } as const;

export const theme = createTheme({
  cssVariables: { colorSchemeSelector: '[data-theme="%s"]' },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: '#0d0d0d', contrastText: '#ffffff' },
        // DEC-337: the accent of what invites to act, a light blue as the bubble of a question in the apps of chat.
        secondary: { main: '#2f5aa8', light: '#e3ecfa', dark: '#24467f', contrastText: '#ffffff' },
        error: { main: '#b3261e', light: '#fbeae9', contrastText: '#ffffff' },
        background: { default: '#fcfcfc', paper: '#ffffff', fill: '#efefef' },
        text: { primary: '#0d0d0d', secondary: '#5d5d5d' },
        divider: '#dcdcdc',
      },
    },
    dark: {
      palette: {
        primary: { main: '#f2f2f2', contrastText: '#111111' },
        secondary: { main: '#a8c4f0', light: '#1f2b3e', dark: '#c9dbf7', contrastText: '#111111' },
        error: { main: '#f2b8b5', light: '#3b2020', contrastText: '#111111' },
        background: { default: '#111111', paper: '#1b1b1b', fill: '#242424' },
        text: { primary: '#e4e4e4', secondary: '#a6a6a6' },
        divider: '#333333',
      },
    },
  },
  // sm: a tablet, where the titles and the photos take their full size. lg: the width of
  // the page.
  breakpoints: { values: { xs: 0, sm: 760, md: 1000, lg: 1040, xl: 1536 } },
  shape: { borderRadius: 23 },
  typography: {
    fontFamily: sans,
    fontSize: 16,
    body1: { fontSize: 16, lineHeight: 1.6 },
    body2: { fontSize: 14, lineHeight: 1.45 },
    caption: { fontSize: 12.5, lineHeight: 1.5 },
    h1: { ...title, fontSize: 36, lineHeight: 1.05, letterSpacing: 'normal' },
    h2: {
      ...title,
      fontSize: 27,
      lineHeight: 1.2,
      letterSpacing: '-0.025em',
      // Larger on a phone, where a narrow screen makes the titles of the chapters look small beside the text.
      '@media (max-width: 759.95px)': { fontSize: 30 },
    },
    h3: { ...title, fontSize: 20, lineHeight: 1.2, letterSpacing: '-0.02em' },
    h4: { ...title, fontSize: 18, lineHeight: 1.3, letterSpacing: '-0.01em' },
    // DEC-334: the letters of a button are those of the text, a little smaller.
    button: { fontSize: 15, fontWeight: 400, letterSpacing: 0, textTransform: 'none' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        // The scroll bar always there, on a short page too: nothing moves sideways from a page to another. Its place stays
        // kept while a window hides it (`overflow: hidden`, theme.css), so that the page doesn't move as the window fades in.
        html: {
          overflowY: 'scroll',
          scrollbarGutter: 'stable',
          WebkitTapHighlightColor: 'transparent',
        },
        a: { color: 'inherit', textUnderlineOffset: '3px', textDecorationThickness: '1px' },
        img: { display: 'block', maxWidth: '100%', height: 'auto' },
        ':focus-visible': { outline: `2px solid ${INK}`, outlineOffset: 3 },
      },
    },
    MuiButtonBase: {
      // The ripple of the buttons, chips and menus: the reader sees that the touch is taken (decision of the author of
      // 2026-12-15); the tiles and the name of the site in the bar, plain links, have none.
      defaultProps: { LinkComponent: LinkBehaviour },
      styleOverrides: {
        root: { '&:focus-visible': { outline: `2px solid ${INK}`, outlineOffset: 3 } },
      },
    },
    MuiLink: {
      defaultProps: { component: LinkBehaviour, underline: 'always', color: 'inherit' },
      styleOverrides: { root: { textDecorationColor: 'currentColor' } },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 999,
          // DEC-334: a medium button is 38 px high, lighter than the default of MUI.
          minHeight: 38,
          paddingInline: 16,
          '&.MuiButton-outlined': { borderColor: OUTLINE },
          '&.MuiButton-outlined:hover, &.MuiButton-text:hover': {
            backgroundColor: 'transparent',
            [HOVER]: { backgroundColor: FILL },
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          color: 'inherit',
          '&:hover': { backgroundColor: 'transparent', [HOVER]: { backgroundColor: FILL } },
        },
      },
    },
    // DEC-337: a secondary chip is light: the pale blue for its background, the ink for its text, the blue for its icon
    // (filled with the strong blue and white letters, as by default in MUI, it would weigh too much on the page).
    MuiChip: {
      styleOverrides: {
        root: {
          '&.MuiChip-colorSecondary.MuiChip-filled': {
            backgroundColor: 'var(--mui-palette-secondary-light)',
            color: INK,
            '&:hover, &.Mui-focusVisible': {
              backgroundColor: 'var(--mui-palette-secondary-light)',
            },
            '& .MuiChip-icon': { color: 'var(--mui-palette-secondary-main)' },
          },
        },
      },
    },
    // The default colors of the level of an alert, framed by a thin line of the same color (DEC-334).
    MuiAlert: {
      styleOverrides: {
        root: ({ ownerState }) => ({
          border: '1px solid',
          borderColor: `var(--mui-palette-${ownerState.severity ?? 'success'}-main)`,
        }),
      },
    },
    // The surfaces keep the colors of the palette in the dark scheme too, without the light veil of the elevation.
    MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
    // DS-08: MUI never adds a margin to the body for the scroll bar, which would move the page sideways; the page keeps
    // its scroll bar (theme.css).
    MuiDialog: {
      defaultProps: { disableScrollLock: true },
      styleOverrides: { paper: { boxShadow: 'none' } },
    },
    MuiPopover: { defaultProps: { disableScrollLock: true } },
    MuiContainer: {
      defaultProps: { maxWidth: 'lg' },
      styleOverrides: { root: { paddingInline: 20 } },
    },
    // The spacing of a Stack is a gap, so that a child keeps its own margins (`mx: 'auto'` centers it).
    MuiStack: { defaultProps: { useFlexGap: true } },
  },
});
