export const layout = {
  landscape: {
    w: 1920,
    h: 1080,
    width: 1430,
    size: 88,
    top: 407,
    row: 105,
    avatarY: 50,
    avatar: 136,
    header: 212,
    stamp: 299,
  },
  portrait: {
    w: 1080,
    h: 1920,
    width: 865,
    size: 56,
    top: 778,
    row: 83,
    avatarY: 227,
    avatar: 190,
    header: 496,
    stamp: 605,
  },
};
export type Layout = typeof layout.landscape;
