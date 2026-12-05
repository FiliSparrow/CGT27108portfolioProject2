/* ==========================================================================
   Constellation data
   --------------------------------------------------------------------------
   Each constellation is traced from an artwork picture (images/*-art.png).
   Star positions were measured from the bright stars in that picture.
     art    where the artwork sits in the sky, in game units
     frame  the part of the sky shown (x, y, width, height), with room
            above the figure for the title
     x, y   card position (0-100), the same shape fitted to the card
     gx, gy game position, in the same units as art and frame, so each
            star lines up with the artwork
     mag    visual magnitude (smaller number = brighter star)
     color  the real star's colour, from its temperature, grouped into
            four kinds: blue, white, yellow, orange
   edges list the pairs of stars that are joined by a line.
   ========================================================================== */

const CONSTELLATIONS = {
  "orion": {
    num: "I", name: "Orion", title: "The Hunter",
    art: { src: "images/orion-art.png", x: 25.33, y: 2.83, w: 48.78, h: 76.0 },
    frame: [21.33, -11.17, 56.78, 93.0],
    stars: [
      { name: "Chi¹ Orionis", x: 21.9, y: 10.0, gx: 32.43, gy: 8.53, mag: 4.4, color: "yellow" },
      { name: "Chi² Orionis", x: 27.7, y: 11.5, gx: 35.88, gy: 9.41, mag: 4.6, color: "blue" },
      { name: "Xi Orionis", x: 17.2, y: 29.2, gx: 29.6, gy: 20.08, mag: 4.5, color: "blue" },
      { name: "Nu Orionis", x: 21.4, y: 28.5, gx: 32.08, gy: 19.7, mag: 4.4, color: "blue" },
      { name: "Mu Orionis", x: 27.7, y: 39.4, gx: 35.92, gy: 26.24, mag: 4.1, color: "white" },
      { name: "Betelgeuse", x: 37.4, y: 49.4, gx: 41.72, gy: 32.23, mag: 0.5, color: "orange" },
      { name: "Meissa", x: 49.8, y: 41.1, gx: 49.22, gy: 27.25, mag: 3.4, color: "blue" },
      { name: "Bellatrix", x: 60.5, y: 51.8, gx: 55.68, gy: 33.73, mag: 1.6, color: "blue" },
      { name: "Pi¹ Orionis", x: 76.9, y: 31.5, gx: 65.53, gy: 21.45, mag: 4.7, color: "white" },
      { name: "Pi² Orionis", x: 80.4, y: 39.9, gx: 67.65, gy: 26.55, mag: 4.4, color: "white" },
      { name: "Tabit", x: 82.8, y: 44.8, gx: 69.06, gy: 29.51, mag: 3.2, color: "yellow" },
      { name: "Pi⁴ Orionis", x: 82.2, y: 48.4, gx: 68.72, gy: 31.64, mag: 3.7, color: "blue" },
      { name: "Pi⁵ Orionis", x: 81.9, y: 56.3, gx: 68.52, gy: 36.44, mag: 3.7, color: "blue" },
      { name: "Alnitak", x: 46.4, y: 69.8, gx: 47.18, gy: 44.54, mag: 1.8, color: "blue" },
      { name: "Alnilam", x: 52.1, y: 69.9, gx: 50.57, gy: 44.59, mag: 1.7, color: "blue" },
      { name: "Mintaka", x: 56.5, y: 68.1, gx: 53.24, gy: 43.51, mag: 2.2, color: "blue" },
      { name: "42 Orionis", x: 52.5, y: 76.3, gx: 50.83, gy: 48.44, mag: 4.6, color: "blue" },
      { name: "Theta¹ Orionis", x: 52.5, y: 81.4, gx: 50.86, gy: 51.52, mag: 5.1, color: "blue" },
      { name: "Hatysa", x: 52.4, y: 86.6, gx: 50.79, gy: 54.66, mag: 2.8, color: "blue" },
      { name: "Saiph", x: 45.0, y: 90.0, gx: 46.31, gy: 56.72, mag: 2.1, color: "blue" },
      { name: "Rigel", x: 69.1, y: 86.6, gx: 60.81, gy: 54.7, mag: 0.1, color: "blue" }
    ],
    edges: [["Chi¹ Orionis", "Xi Orionis"], ["Chi² Orionis", "Nu Orionis"], ["Xi Orionis", "Mu Orionis"], ["Nu Orionis", "Mu Orionis"], ["Mu Orionis", "Betelgeuse"], ["Betelgeuse", "Meissa"], ["Meissa", "Bellatrix"], ["Bellatrix", "Tabit"], ["Pi¹ Orionis", "Pi² Orionis"], ["Pi² Orionis", "Tabit"], ["Tabit", "Pi⁴ Orionis"], ["Pi⁴ Orionis", "Pi⁵ Orionis"], ["Betelgeuse", "Alnitak"], ["Bellatrix", "Mintaka"], ["Alnitak", "Alnilam"], ["Alnilam", "Mintaka"], ["Alnilam", "42 Orionis"], ["42 Orionis", "Theta¹ Orionis"], ["Theta¹ Orionis", "Hatysa"], ["Alnitak", "Saiph"], ["Saiph", "Rigel"], ["Rigel", "Mintaka"]]
  },
  "ursa-major": {
    num: "II", name: "Ursa Major", title: "The Great Bear",
    art: { src: "images/ursa-major-art.png", x: 7.97, y: 7.97, w: 76.0, h: 58.15 },
    frame: [3.97, -6.03, 84.0, 75.15],
    stars: [
      { name: "Dubhe", x: 10.0, y: 57.2, gx: 21.15, gy: 32.85, mag: 1.8, color: "orange" },
      { name: "Merak", x: 23.4, y: 73.9, gx: 29.06, gy: 42.71, mag: 2.3, color: "white" },
      { name: "Phecda", x: 48.8, y: 66.7, gx: 44.11, gy: 38.42, mag: 2.4, color: "white" },
      { name: "Megrez", x: 50.3, y: 47.6, gx: 44.99, gy: 27.14, mag: 3.3, color: "white" },
      { name: "Alioth", x: 65.5, y: 39.8, gx: 53.97, gy: 22.57, mag: 1.8, color: "white" },
      { name: "Mizar", x: 76.1, y: 29.2, gx: 60.25, gy: 16.3, mag: 2.2, color: "white" },
      { name: "Alkaid", x: 90.0, y: 26.1, gx: 68.45, gy: 14.43, mag: 1.9, color: "blue" }
    ],
    edges: [["Dubhe", "Merak"], ["Merak", "Phecda"], ["Phecda", "Megrez"], ["Megrez", "Dubhe"], ["Megrez", "Alioth"], ["Alioth", "Mizar"], ["Mizar", "Alkaid"]]
  },
  "canis-major": {
    num: "III", name: "Canis Major", title: "The Great Dog",
    art: { src: "images/canis-major-art.png", x: 19.6, y: 15.6, w: 75.8, h: 60.1 },
    frame: [15.6, 1, 83.8, 77.7],
    stars: [
      { name: "Sirius", x: 66.0, y: 38.0, gx: 71.15, gy: 37.63, mag: -1.46, color: "white" },
      { name: "Muliphein", x: 75.2, y: 22.9, gx: 79.03, gy: 24.77, mag: 4.1, color: "blue" },
      { name: "Theta Canis Majoris", x: 87.4, y: 26.9, gx: 89.42, gy: 28.16, mag: 4.1, color: "orange" },
      { name: "Nu² Canis Majoris", x: 69.0, y: 50.2, gx: 73.75, gy: 48.05, mag: 3.9, color: "orange" },
      { name: "Mirzam", x: 83.3, y: 48.0, gx: 85.91, gy: 46.17, mag: 2.0, color: "blue" },
      { name: "Xi¹ Canis Majoris", x: 90.0, y: 51.3, gx: 91.65, gy: 49.0, mag: 4.3, color: "blue" },
      { name: "Nu³ Canis Majoris", x: 78.0, y: 55.7, gx: 81.4, gy: 52.75, mag: 4.4, color: "orange" },
      { name: "Wezen", x: 37.7, y: 45.9, gx: 47.06, gy: 44.37, mag: 1.8, color: "yellow" },
      { name: "Omega Canis Majoris", x: 29.7, y: 45.5, gx: 40.17, gy: 44.07, mag: 3.9, color: "blue" },
      { name: "Tau Canis Majoris", x: 18.6, y: 49.9, gx: 30.71, gy: 47.81, mag: 4.4, color: "blue" },
      { name: "Aludra", x: 10.0, y: 46.5, gx: 23.4, gy: 44.95, mag: 2.5, color: "blue" },
      { name: "Adhara", x: 29.5, y: 61.8, gx: 40.02, gy: 57.93, mag: 1.5, color: "blue" },
      { name: "Sigma Canis Majoris", x: 20.8, y: 67.3, gx: 32.65, gy: 62.7, mag: 3.5, color: "orange" },
      { name: "Furud", x: 17.8, y: 76.8, gx: 30.03, gy: 70.75, mag: 3.0, color: "blue" },
      { name: "Kappa Canis Majoris", x: 27.7, y: 68.5, gx: 38.54, gy: 63.7, mag: 3.9, color: "blue" },
      { name: "Omicron¹ Canis Majoris", x: 28.4, y: 77.1, gx: 39.14, gy: 71.04, mag: 3.9, color: "orange" }
    ],
    edges: [["Aludra", "Tau Canis Majoris"], ["Tau Canis Majoris", "Omega Canis Majoris"], ["Omega Canis Majoris", "Wezen"], ["Wezen", "Sirius"], ["Wezen", "Adhara"], ["Adhara", "Sigma Canis Majoris"], ["Sigma Canis Majoris", "Furud"], ["Kappa Canis Majoris", "Omicron¹ Canis Majoris"], ["Sirius", "Muliphein"], ["Muliphein", "Theta Canis Majoris"], ["Sirius", "Nu² Canis Majoris"], ["Nu² Canis Majoris", "Mirzam"], ["Mirzam", "Xi¹ Canis Majoris"], ["Nu² Canis Majoris", "Nu³ Canis Majoris"]]
  },
  "capricornus": {
    num: "IV", name: "Capricornus", title: "The Sea-Goat",
    art: { src: "images/capricornus-art.png", x: 32.24, y: 9.67, w: 75.54, h: 76.0 },
    frame: [28.24, -4.33, 83.54, 93.0],
    stars: [
      { name: "Algedi", x: 10.0, y: 23.9, gx: 42.19, gy: 34.65, mag: 3.6, color: "yellow" },
      { name: "Dabih", x: 19.5, y: 45.1, gx: 48.86, gy: 49.57, mag: 3.1, color: "yellow" },
      { name: "Theta Capricorni", x: 35.2, y: 43.8, gx: 59.97, gy: 48.72, mag: 4.1, color: "white" },
      { name: "Iota Capricorni", x: 48.9, y: 44.6, gx: 69.63, gy: 49.27, mag: 4.3, color: "yellow" },
      { name: "Deneb Algedi", x: 86.7, y: 30.8, gx: 96.3, gy: 39.5, mag: 2.8, color: "white" },
      { name: "Nashira", x: 90.0, y: 23.5, gx: 98.62, gy: 34.38, mag: 3.7, color: "white" },
      { name: "Psi Capricorni", x: 36.4, y: 63.0, gx: 60.8, gy: 62.24, mag: 4.1, color: "white" },
      { name: "Omega Capricorni", x: 48.4, y: 70.0, gx: 69.24, gy: 67.19, mag: 4.1, color: "orange" },
      { name: "24 Capricorni", x: 59.2, y: 76.5, gx: 76.92, gy: 71.74, mag: 4.5, color: "orange" },
      { name: "Zeta Capricorni", x: 64.5, y: 70.2, gx: 80.63, gy: 67.29, mag: 3.7, color: "yellow" }
    ],
    edges: [["Algedi", "Dabih"], ["Dabih", "Theta Capricorni"], ["Theta Capricorni", "Iota Capricorni"], ["Iota Capricorni", "Deneb Algedi"], ["Deneb Algedi", "Nashira"], ["Dabih", "Psi Capricorni"], ["Psi Capricorni", "Omega Capricorni"], ["Omega Capricorni", "24 Capricorni"], ["24 Capricorni", "Zeta Capricorni"], ["Zeta Capricorni", "Deneb Algedi"]]
  },
  "cygnus": {
    num: "V", name: "Cygnus", title: "The Swan",
    art: { src: "images/cygnus-art.png", x: 17.93, y: 5.67, w: 76.0, h: 69.23 },
    frame: [13.93, -8.33, 84.0, 86.23],
    stars: [
      { name: "Deneb", x: 26.1, y: 76.8, gx: 38.44, gy: 59.55, mag: 1.25, color: "white" },
      { name: "Sadr", x: 52.9, y: 48.5, gx: 58.07, gy: 38.78, mag: 2.2, color: "yellow" },
      { name: "Eta Cygni", x: 67.8, y: 32.6, gx: 69.01, gy: 27.11, mag: 3.9, color: "orange" },
      { name: "Albireo", x: 82.3, y: 17.0, gx: 79.69, gy: 15.69, mag: 3.1, color: "orange" },
      { name: "Fawaris", x: 39.3, y: 35.5, gx: 48.16, gy: 29.26, mag: 2.9, color: "blue" },
      { name: "Iota Cygni", x: 32.0, y: 26.2, gx: 42.78, gy: 22.42, mag: 3.8, color: "white" },
      { name: "Kappa Cygni", x: 10.0, y: 15.8, gx: 26.65, gy: 14.83, mag: 3.8, color: "yellow" },
      { name: "Gienah", x: 64.8, y: 62.9, gx: 66.83, gy: 49.36, mag: 2.5, color: "orange" },
      { name: "Zeta Cygni", x: 78.9, y: 70.0, gx: 77.17, gy: 54.54, mag: 3.2, color: "yellow" },
      { name: "Mu Cygni", x: 90.0, y: 84.2, gx: 85.31, gy: 64.92, mag: 4.5, color: "white" }
    ],
    edges: [["Deneb", "Sadr"], ["Sadr", "Eta Cygni"], ["Eta Cygni", "Albireo"], ["Sadr", "Fawaris"], ["Fawaris", "Iota Cygni"], ["Iota Cygni", "Kappa Cygni"], ["Sadr", "Gienah"], ["Gienah", "Zeta Cygni"], ["Zeta Cygni", "Mu Cygni"]]
  },
  "hydra": {
    num: "VI", name: "Hydra", title: "The Water Snake",
    art: { src: "images/hydra-art.png", x: 6.33, y: 4.2, w: 76.0, h: 38.63 },
    frame: [2.33, -9.8, 84.0, 55.63],
    stars: [
      { name: "Ashlesha", x: 85.7, y: 30.9, gx: 76.3, gy: 6.44, mag: 3.4, color: "yellow" },
      { name: "Delta Hydrae", x: 89.1, y: 31.2, gx: 79.37, gy: 6.65, mag: 4.1, color: "white" },
      { name: "Sigma Hydrae", x: 90.0, y: 34.3, gx: 80.16, gy: 9.49, mag: 4.4, color: "orange" },
      { name: "Eta Hydrae", x: 86.0, y: 36.1, gx: 76.52, gy: 11.07, mag: 4.3, color: "blue" },
      { name: "Zeta Hydrae", x: 80.9, y: 33.7, gx: 71.94, gy: 8.92, mag: 3.1, color: "yellow" },
      { name: "Theta Hydrae", x: 75.0, y: 37.9, gx: 66.6, gy: 12.7, mag: 3.9, color: "white" },
      { name: "Iota Hydrae", x: 71.9, y: 46.3, gx: 63.79, gy: 20.36, mag: 3.9, color: "orange" },
      { name: "Tau Hydrae", x: 66.6, y: 51.2, gx: 58.97, gy: 24.76, mag: 4.6, color: "white" },
      { name: "Alphard", x: 60.7, y: 48.8, gx: 53.62, gy: 22.62, mag: 2.0, color: "orange" },
      { name: "Upsilon Hydrae", x: 56.4, y: 51.2, gx: 49.78, gy: 24.81, mag: 4.1, color: "yellow" },
      { name: "Lambda Hydrae", x: 50.2, y: 61.5, gx: 44.18, gy: 34.08, mag: 3.6, color: "orange" },
      { name: "Mu Hydrae", x: 43.3, y: 69.1, gx: 37.87, gy: 40.93, mag: 3.8, color: "orange" },
      { name: "Nu Hydrae", x: 39.8, y: 62.8, gx: 34.74, gy: 35.25, mag: 3.1, color: "orange" },
      { name: "Xi Hydrae", x: 32.2, y: 57.4, gx: 27.87, gy: 30.37, mag: 3.5, color: "yellow" },
      { name: "Gamma Hydrae", x: 10.0, y: 64.6, gx: 7.74, gy: 36.89, mag: 3.0, color: "yellow" }
    ],
    edges: [["Ashlesha", "Delta Hydrae"], ["Delta Hydrae", "Sigma Hydrae"], ["Sigma Hydrae", "Eta Hydrae"], ["Eta Hydrae", "Zeta Hydrae"], ["Zeta Hydrae", "Ashlesha"], ["Zeta Hydrae", "Theta Hydrae"], ["Theta Hydrae", "Iota Hydrae"], ["Iota Hydrae", "Tau Hydrae"], ["Tau Hydrae", "Alphard"], ["Alphard", "Upsilon Hydrae"], ["Upsilon Hydrae", "Lambda Hydrae"], ["Lambda Hydrae", "Mu Hydrae"], ["Mu Hydrae", "Nu Hydrae"], ["Nu Hydrae", "Xi Hydrae"], ["Xi Hydrae", "Gamma Hydrae"]]
  }
};

const CONSTELLATION_ORDER = ["orion", "ursa-major", "canis-major", "capricornus", "cygnus", "hydra"];
