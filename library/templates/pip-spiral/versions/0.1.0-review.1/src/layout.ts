export const layout = {
  landscape: {
    w: 1920,
    h: 1080,
    cols: 2,
    deskX: 96,
    deskY: 54,
    side: 330,
    cardH: 224,
    zoomX: 0.42,
    zoomY: 0.32,
    headY: 0.35,
  },
  portrait: {
    w: 1080,
    h: 1920,
    cols: 1,
    deskX: 46,
    deskY: 180,
    side: 0,
    cardH: 238,
    zoomX: 0.11,
    zoomY: 0.235,
    headY: 0.39,
  },
};
export type Layout = typeof layout.landscape;
