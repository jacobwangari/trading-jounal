// Central design tokens — same palette as the original single-file prototype,
// exposed as JS constants so components can reference them (e.g. chart bar colors)
// without duplicating hex values.
export const theme = {
  color: {
    bg: '#14161A',
    surface: '#1C1F26',
    surface2: '#21252D',
    line: '#2B2F38',
    text: '#E9E7E1',
    textDim: '#8B8F99',
    textFaint: '#5B606B',
    accent: '#C9A24B',
    accentDim: '#8A7239',
    win: '#5CA47A',
    winDim: '#2A3A31',
    loss: '#C56A5C',
    lossDim: '#3A2C29'
  },
  font: {
    display: "'Space Grotesk', sans-serif",
    body: "'Inter', sans-serif",
    mono: "'IBM Plex Mono', monospace"
  },
  radius: '3px'
};
