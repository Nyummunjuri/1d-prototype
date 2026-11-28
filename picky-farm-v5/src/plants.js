/** ภาพพืชและลำดับการเติบโต
 * Extracted from baseline/index.html:400-594.
 * Other systems are accessed explicitly through game.<owner>.
 */
export function install(game) {
  Object.defineProperties(game.plants, {
    poly: { enumerable: true, get: () => poly },
    disc: { enumerable: true, get: () => disc },
    oval: { enumerable: true, get: () => oval },
    leaf: { enumerable: true, get: () => leaf },
    SPR: { enumerable: true, get: () => SPR },
    drawPlant: { enumerable: true, get: () => drawPlant },
    SEED: { enumerable: true, get: () => SEED },
    seedPath: { enumerable: true, get: () => seedPath },
    drawSeed: { enumerable: true, get: () => drawSeed },
    drawStage: { enumerable: true, get: () => drawStage },
    drawSprout: { enumerable: true, get: () => drawSprout },
  });
  function poly(X, pts, fill) {
    X.beginPath();
    pts.forEach(([x, y], k) => (k ? X.lineTo(x, y) : X.moveTo(x, y)));
    X.closePath();
    X.fillStyle = fill;
    X.fill();
  }
  function disc(X, x, y, r, a, b) {
    X.fillStyle = a;
    X.beginPath();
    X.arc(x, y, r, 0, 7);
    X.fill();
    if (b) {
      X.fillStyle = b;
      X.beginPath();
      X.arc(x, y, r, -1.57, 1.57);
      X.fill();
    }
  }
  function oval(X, x, y, rx, ry, rot, f) {
    X.fillStyle = f;
    X.beginPath();
    X.ellipse(x, y, rx, ry, rot, 0, 7);
    X.fill();
  }
  function leaf(X, ang, len, w, c1, c2, ox = 0, oy = 0) {
    const ex = Math.cos(ang) * len,
      ey = Math.sin(ang) * len,
      px = Math.cos(ang + 1.57) * w,
      py = Math.sin(ang + 1.57) * w;
    poly(
      X,
      [
        [ox, oy],
        [ox + px + ex * 0.5, oy + py + ey * 0.5],
        [ox + ex, oy + ey],
      ],
      c1,
    );
    poly(
      X,
      [
        [ox, oy],
        [ox - px + ex * 0.5, oy - py + ey * 0.5],
        [ox + ex, oy + ey],
      ],
      c2,
    );
  }
  const SPR = {
    radish(X, s) {
      [-2.1, -1.57, -1.05].forEach((a, n) =>
        leaf(X, a, s * 0.3, s * 0.07, "#3c9a35", "#5cbf4a", 0, -s * 0.06),
      );
      poly(
        X,
        [
          [-s * 0.035, s * 0.13],
          [s * 0.035, s * 0.13],
          [0, s * 0.25],
        ],
        "#f6e9ee",
      );
      disc(X, 0, s * 0.02, s * 0.15, "#ee5a8f", "#c9306a");
      oval(X, -s * 0.06, -s * 0.03, s * 0.04, s * 0.025, -0.6, "#ffc2d8");
    },
    carrot(X, s) {
      poly(
        X,
        [
          [-s * 0.13, 0],
          [s * 0.13, 0],
          [s * 0.07, s * 0.12],
          [-s * 0.07, s * 0.12],
        ],
        "#e6781a",
      );
      poly(
        X,
        [
          [0, 0],
          [s * 0.13, 0],
          [s * 0.07, s * 0.12],
          [0, s * 0.12],
        ],
        "#c9620f",
      );
      [
        [-0.16, -0.32],
        [0, -0.38],
        [0.16, -0.32],
      ].forEach(([dx, dy], n) =>
        poly(
          X,
          [
            [-s * 0.04, 0],
            [s * 0.04, 0],
            [s * dx, s * dy],
          ],
          n % 2 ? "#4fae40" : "#3c9a35",
        ),
      );
    },
    lettuce(X, s) {
      for (let a = 0; a < 7; a++) {
        const an = (a / 7) * 6.283;
        oval(
          X,
          Math.cos(an) * s * 0.17,
          Math.sin(an) * s * 0.13 - s * 0.02,
          s * 0.14,
          s * 0.09,
          an,
          a % 2 ? "#6fbf3c" : "#86d24b",
        );
      }
      disc(X, 0, -s * 0.02, s * 0.12, "#b5e66a", "#9fd655");
      disc(X, -s * 0.02, -s * 0.04, s * 0.06, "#d8f59c");
    },
    blueberry(X, s) {
      [-2.6, -0.5, 2.4, 0.7].forEach((a, n) => leaf(X, a, s * 0.3, s * 0.08, "#2f7d3a", "#3f9a46"));
      [
        [-0.1, 0],
        [0.09, -0.05],
        [0.02, 0.09],
        [-0.04, -0.12],
        [0.13, 0.07],
      ].forEach(([x, y]) => {
        disc(X, s * x, s * y, s * 0.075, "#4a64d8", "#33479f");
        disc(X, s * x - s * 0.02, s * y - s * 0.025, s * 0.018, "#b9c6ff");
      });
    },
    corn(X, s) {
      poly(
        X,
        [
          [0, s * 0.12],
          [-s * 0.33, -s * 0.2],
          [-s * 0.04, 0],
        ],
        "#4fae40",
      );
      poly(
        X,
        [
          [0, s * 0.12],
          [s * 0.33, -s * 0.16],
          [s * 0.04, 0],
        ],
        "#3c9a35",
      );
      poly(
        X,
        [
          [0, -s * 0.34],
          [s * 0.085, -s * 0.24],
          [s * 0.085, s * 0.07],
          [0, s * 0.13],
          [-s * 0.085, s * 0.07],
          [-s * 0.085, -s * 0.24],
        ],
        "#ffd84a",
      );
      poly(
        X,
        [
          [0, -s * 0.34],
          [s * 0.085, -s * 0.24],
          [s * 0.085, s * 0.07],
          [0, s * 0.13],
        ],
        "#e9b822",
      );
      for (let y = -0.25; y < 0.07; y += 0.07) {
        disc(X, -s * 0.04, s * y, s * 0.017, "#fff0a0");
        disc(X, s * 0.035, s * y + s * 0.03, s * 0.017, "#ffe27a");
      }
      poly(
        X,
        [
          [0, s * 0.15],
          [-s * 0.15, -s * 0.06],
          [-s * 0.05, s * 0.1],
        ],
        "#79c94e",
      );
      poly(
        X,
        [
          [0, s * 0.15],
          [s * 0.15, -s * 0.06],
          [s * 0.05, s * 0.1],
        ],
        "#5fb24a",
      );
    },
    tomato(X, s) {
      disc(X, 0, s * 0.03, s * 0.18, "#ff4b3a", "#d22a1c");
      oval(X, -s * 0.07, -s * 0.04, s * 0.05, s * 0.03, -0.6, "#ff9a8a");
      for (let a = 0; a < 5; a++) {
        const an = (a / 5) * 6.283 - 1.57;
        poly(
          X,
          [
            [0, -s * 0.12],
            [Math.cos(an - 0.3) * s * 0.05, -s * 0.12 + Math.sin(an - 0.3) * s * 0.05],
            [Math.cos(an) * s * 0.12, -s * 0.12 + Math.sin(an) * s * 0.1],
          ],
          a % 2 ? "#3c9a35" : "#4fae40",
        );
      }
      poly(
        X,
        [
          [-s * 0.015, -s * 0.12],
          [s * 0.015, -s * 0.12],
          [s * 0.02, -s * 0.2],
          [-s * 0.005, -s * 0.2],
        ],
        "#3c7a2a",
      );
    },
    eggplant(X, s) {
      X.save();
      X.rotate(-0.55);
      oval(X, 0, s * 0.04, s * 0.12, s * 0.21, 0, "#5b2a82");
      oval(X, -s * 0.02, s * 0.03, s * 0.095, s * 0.19, 0, "#8a45bd");
      oval(X, -s * 0.05, s * 0.0, s * 0.02, s * 0.1, 0, "#c79ae8");
      poly(
        X,
        [
          [-s * 0.1, -s * 0.13],
          [s * 0.1, -s * 0.13],
          [s * 0.05, -s * 0.2],
          [0, -s * 0.15],
          [-s * 0.05, -s * 0.2],
        ],
        "#3f9a35",
      );
      poly(
        X,
        [
          [-s * 0.02, -s * 0.18],
          [s * 0.02, -s * 0.18],
          [s * 0.02, -s * 0.28],
          [-s * 0.01, -s * 0.27],
        ],
        "#2f7d2a",
      );
      X.restore();
    },
    cauliflower(X, s) {
      for (let a = 0; a < 6; a++)
        leaf(X, (a / 6) * 6.283 + 0.3, s * 0.33, s * 0.11, "#3f8f35", "#58ab45");
      [
        [0, 0, 0.1],
        [-0.1, -0.04, 0.075],
        [0.1, -0.03, 0.075],
        [-0.06, 0.08, 0.075],
        [0.07, 0.08, 0.075],
        [0, -0.1, 0.075],
        [-0.12, 0.05, 0.06],
        [0.13, 0.06, 0.06],
      ].forEach(([x, y, r]) => {
        disc(X, s * x, s * y, s * r, "#fbf3df", "#e7dcbf");
        disc(X, s * x - s * r * 0.3, s * y - s * r * 0.3, s * r * 0.35, "#fffaf0");
      });
    },
    sunflower(X, s) {
      leaf(X, 2.5, s * 0.32, s * 0.08, "#3c9a35", "#4fae40");
      leaf(X, 0.6, s * 0.32, s * 0.08, "#3c9a35", "#4fae40");
      for (let a = 0; a < 12; a++) {
        const an = (a / 12) * 6.283;
        poly(
          X,
          [
            [Math.cos(an - 0.26) * s * 0.1, Math.sin(an - 0.26) * s * 0.1 - s * 0.04],
            [Math.cos(an) * s * 0.27, Math.sin(an) * s * 0.27 - s * 0.04],
            [Math.cos(an + 0.26) * s * 0.1, Math.sin(an + 0.26) * s * 0.1 - s * 0.04],
          ],
          a % 2 ? "#f5a90f" : "#ffc927",
        );
      }
      disc(X, 0, -s * 0.04, s * 0.11, "#7a4520", "#5b3115");
      for (let a = 0; a < 6; a++)
        disc(X, Math.cos(a) * s * 0.055, -s * 0.04 + Math.sin(a) * s * 0.055, s * 0.016, "#a8692f");
    },
    watermelon(X, s) {
      leaf(X, -2.3, s * 0.25, s * 0.09, "#3c9a35", "#4fae40", s * 0.05, -s * 0.12);
      X.save();
      X.beginPath();
      X.ellipse(0, s * 0.03, s * 0.29, s * 0.2, -0.15, 0, 7);
      X.clip();
      oval(X, 0, s * 0.03, s * 0.29, s * 0.2, -0.15, "#3a9a44");
      [-0.18, -0.06, 0.06, 0.18].forEach((x) =>
        oval(X, s * x, s * 0.03, s * 0.035, s * 0.22, -0.15, "#1f6a2a"),
      );
      oval(X, -s * 0.1, -s * 0.06, s * 0.1, s * 0.04, -0.3, "rgba(255,255,255,.22)");
      X.restore();
      X.strokeStyle = "#3c9a35";
      X.lineWidth = s * 0.02;
      X.beginPath();
      X.arc(s * 0.24, -s * 0.16, s * 0.05, 3, 7.5);
      X.stroke();
    },
    rice(X, s) {
      X.lineCap = "round";
      [
        [-0.16, "#7fae3a"],
        [-0.06, "#8fbf45"],
        [0.05, "#7fae3a"],
        [0.15, "#8fbf45"],
      ].forEach(([a, c]) => {
        X.strokeStyle = c;
        X.lineWidth = s * 0.035;
        X.beginPath();
        X.moveTo(a * s * 0.4, s * 0.16);
        X.quadraticCurveTo(a * s * 0.6, -s * 0.05, a * s * 1.6, -s * 0.3);
        X.stroke();
      });
      [
        [-0.2, -0.28, -0.5],
        [0.02, -0.36, -0.1],
        [0.22, -0.26, 0.45],
      ].forEach(([x, y, r]) => {
        X.save();
        X.translate(x * s, y * s);
        X.rotate(r);
        for (let k = 0; k < 5; k++) {
          X.fillStyle = k % 2 ? "#f2cf5b" : "#e3b83c";
          X.beginPath();
          X.ellipse(0, k * s * 0.045, s * 0.03, s * 0.022, 0, 0, 7);
          X.fill();
        }
        X.restore();
      });
    },
    lotus(X, s) {
      X.fillStyle = "#3f9a4a";
      X.beginPath();
      X.ellipse(0, s * 0.12, s * 0.3, s * 0.1, 0, 0, 7);
      X.fill();
      X.fillStyle = "#57b85e";
      X.beginPath();
      X.moveTo(0, s * 0.12);
      X.ellipse(0, s * 0.12, s * 0.3, s * 0.1, 0, 0.3, 6.1);
      X.fill();
      const pet = (a, l, c) => {
        X.save();
        X.translate(0, s * 0.04);
        X.rotate(a);
        X.fillStyle = c;
        X.beginPath();
        X.moveTo(0, 0);
        X.quadraticCurveTo(-l * 0.42, -l * 0.55, 0, -l);
        X.quadraticCurveTo(l * 0.42, -l * 0.55, 0, 0);
        X.fill();
        X.restore();
      };
      pet(-1.05, s * 0.26, "#ff9cc6");
      pet(1.05, s * 0.26, "#ff9cc6");
      pet(-0.5, s * 0.32, "#ff7eb6");
      pet(0.5, s * 0.32, "#ff7eb6");
      pet(0, s * 0.36, "#ffb3d4");
      X.fillStyle = "#ffd23a";
      X.beginPath();
      X.arc(0, -s * 0.04, s * 0.035, 0, 7);
      X.fill();
    },
    barrel(X, s) {
      poly(
        X,
        [
          [-s * 0.17, s * 0.05],
          [s * 0.17, s * 0.05],
          [s * 0.13, s * 0.19],
          [-s * 0.13, s * 0.19],
        ],
        "#c9774a",
      );
      X.fillStyle = "#7fae3a";
      X.beginPath();
      X.ellipse(0, -s * 0.08, s * 0.19, s * 0.16, 0, 0, 7);
      X.fill();
      X.strokeStyle = "#a5cf55";
      X.lineWidth = s * 0.022;
      [-0.1, 0, 0.1].forEach((a) => {
        X.beginPath();
        X.ellipse(s * a, -s * 0.08, s * 0.04, s * 0.15, 0, 0, 7);
        X.stroke();
      });
      X.fillStyle = "#f5c542";
      [
        [-0.13, -0.16],
        [0.12, -0.12],
        [-0.05, -0.02],
        [0.06, -0.2],
        [0.15, -0.02],
        [-0.16, -0.05],
      ].forEach(([a, b]) => {
        X.beginPath();
        X.arc(s * a, s * b, s * 0.012, 0, 7);
        X.fill();
      });
      X.fillStyle = "#ffd23a";
      for (let k = 0; k < 6; k++) {
        const an = (k / 6) * 6.283;
        X.beginPath();
        X.ellipse(
          Math.cos(an) * s * 0.035,
          -s * 0.24 + Math.sin(an) * s * 0.02,
          s * 0.03,
          s * 0.014,
          an,
          0,
          7,
        );
        X.fill();
      }
    },
    pear(X, s) {
      poly(
        X,
        [
          [-s * 0.2, s * 0.05],
          [s * 0.2, s * 0.05],
          [s * 0.16, s * 0.19],
          [-s * 0.16, s * 0.19],
        ],
        "#c9774a",
      );
      const pad = (x, y, w, h, r) => {
        X.save();
        X.translate(x, y);
        X.rotate(r);
        X.fillStyle = "#6f9c8a";
        X.beginPath();
        X.ellipse(0, 0, w, h, 0, 0, 7);
        X.fill();
        X.fillStyle = "#94bfae";
        X.beginPath();
        X.ellipse(-w * 0.25, -h * 0.2, w * 0.4, h * 0.55, 0, 0, 7);
        X.fill();
        X.fillStyle = "#fff3c4";
        [
          [-0.4, -0.3],
          [0.35, -0.1],
          [-0.1, 0.35],
          [0.2, 0.45],
          [-0.45, 0.2],
        ].forEach(([a, b]) => {
          X.beginPath();
          X.arc(a * w, b * h, s * 0.01, 0, 7);
          X.fill();
        });
        X.restore();
      };
      pad(0, -s * 0.06, s * 0.12, s * 0.15, 0);
      pad(-s * 0.13, -s * 0.22, s * 0.09, s * 0.11, -0.5);
      pad(s * 0.12, -s * 0.25, s * 0.09, s * 0.11, 0.45);
      X.fillStyle = "#b8326a";
      [
        [-0.18, -0.32],
        [-0.07, -0.32],
        [0.17, -0.36],
      ].forEach(([a, b]) => {
        X.beginPath();
        X.ellipse(s * a, s * b, s * 0.028, s * 0.036, 0, 0, 7);
        X.fill();
      });
    },
    cactus(X, s) {
      const body = (x, y, w, h) => {
        X.fillStyle = "#2f8a5a";
        X.beginPath();
        X.roundRect(x - w / 2, y - h, w, h, w / 2);
        X.fill();
        X.fillStyle = "#45b077";
        X.beginPath();
        X.roundRect(x - w / 2 + w * 0.18, y - h + w * 0.12, w * 0.32, h - w * 0.3, w * 0.16);
        X.fill();
      };
      poly(
        X,
        [
          [-s * 0.17, s * 0.05],
          [s * 0.17, s * 0.05],
          [s * 0.13, s * 0.19],
          [-s * 0.13, s * 0.19],
        ],
        "#c9774a",
      ); // pot only on the seed packet, not in the plot
      body(-s * 0.15, -s * 0.06, s * 0.09, s * 0.17);
      body(s * 0.15, -s * 0.1, s * 0.09, s * 0.2);
      X.fillStyle = "#2f8a5a";
      X.fillRect(-s * 0.15, -s * 0.1, s * 0.3, s * 0.06);
      body(0, s * 0.06, s * 0.16, s * 0.42);
      X.fillStyle = "#fffaf0";
      for (let k = 0; k < 5; k++) {
        const an = (k / 5) * 6.283;
        X.beginPath();
        X.ellipse(
          Math.cos(an) * s * 0.03,
          -s * 0.37 + Math.sin(an) * s * 0.02,
          s * 0.028,
          s * 0.016,
          an,
          0,
          7,
        );
        X.fill();
      }
      X.fillStyle = "#ffd23a";
      X.beginPath();
      X.arc(0, -s * 0.37, s * 0.014, 0, 7);
      X.fill();
      X.fillStyle = "#fff7e2";
      [
        [-0.04, -0.2],
        [0.05, -0.12],
        [-0.05, -0.02],
        [0.04, 0.0],
      ].forEach(([a, b]) => {
        X.beginPath();
        X.arc(s * a, s * b, s * 0.012, 0, 7);
        X.fill();
      });
    },
  };
  function drawPlant(X, kind, cx, cy, s, k) {
    X.save();
    X.translate(cx, cy);
    X.scale(k, k);
    // (the ground shadow is drawn separately as fx_plant_shadow so it stays put while the plant sways)
    SPR[kind](X, s);
    X.restore();
  }
  SPR.chamomile = function (X, s) {
    X.strokeStyle = "#5a9a3a";
    X.lineWidth = s * 0.018;
    X.lineCap = "round";
    [
      [-0.12, -0.18],
      [0.1, -0.22],
      [0, -0.06],
      [0.17, -0.04],
    ].forEach(([x, y]) => {
      X.beginPath();
      X.moveTo(0, s * 0.15);
      X.quadraticCurveTo(s * x * 0.4, s * 0.05, s * x, s * y);
      X.stroke();
    });
    [
      [-0.12, -0.18, 0.07],
      [0.1, -0.22, 0.065],
      [0, -0.06, 0.075],
      [0.17, -0.04, 0.055],
    ].forEach(([x, y, r]) => {
      X.fillStyle = "#fff";
      for (let k = 0; k < 12; k++) {
        const an = (k / 12) * 6.283;
        X.beginPath();
        X.ellipse(
          s * x + Math.cos(an) * s * r * 0.62,
          s * y + Math.sin(an) * s * r * 0.62,
          s * r * 0.42,
          s * r * 0.16,
          an,
          0,
          7,
        );
        X.fill();
      }
      disc(X, s * x, s * y, s * r * 0.36, "#ffcc22");
    });
  };
  SPR.sage = function (X, s) {
    [
      [-0.18, 0.0, -0.9],
      [0.18, 0, 0.9],
      [-0.12, -0.14, -0.5],
      [0.12, -0.14, 0.5],
      [0, -0.2, 0],
      [-0.22, 0.1, -1.3],
      [0.22, 0.1, 1.3],
    ].forEach(([x, y, r], n) => {
      X.save();
      X.translate(s * x, s * y);
      X.rotate(r);
      oval(X, 0, 0, s * 0.065, s * 0.12, 0, n % 2 ? "#8fa88a" : "#a3bc9c");
      X.strokeStyle = "rgba(255,255,255,.35)";
      X.lineWidth = s * 0.008;
      X.beginPath();
      X.moveTo(0, s * 0.1);
      X.lineTo(0, -s * 0.1);
      X.stroke();
      X.restore();
    });
  };
  const SEED = {
    chamomile: ["slim", "#d9c98a"],
    sage: ["oval", "#8a9a6a"],
    radish: ["round", "#c4534a"],
    carrot: ["oval", "#c9a26b"],
    lettuce: ["slim", "#b3c77f"],
    blueberry: ["round", "#3d4fa8"],
    corn: ["kernel", "#ffd84a"],
    tomato: ["disk", "#f2b49c"],
    eggplant: ["kidney", "#c9a7dc"],
    cauliflower: ["round", "#7a4a2a"],
    sunflower: ["drop", "#2e2e2e"],
    cactus: ["round", "#2b2b2b"],
    barrel: ["round", "#3b3b3b"],
    pear: ["disk", "#6b4a2a"],
    rice: ["slim", "#e8d18a"],
    lotus: ["round", "#5b4632"],
    watermelon: ["drop", "#2b1d16"],
    potato: ["kidney", "#c99a5b"],
    cucumber: ["oval", "#efe2b8"],
    marigold: ["slim", "#3a2a1f"],
  };
  function seedPath(X, shape, s) {
    X.beginPath();
    if (shape === "round") X.arc(0, 0, s * 0.38, 0, 7);
    else if (shape === "oval") X.ellipse(0, 0, s * 0.27, s * 0.45, 0, 0, 7);
    else if (shape === "disk") X.ellipse(0, 0, s * 0.44, s * 0.36, 0, 0, 7);
    else if (shape === "kernel") {
      X.moveTo(-s * 0.34, -s * 0.38);
      X.quadraticCurveTo(0, -s * 0.5, s * 0.34, -s * 0.38);
      X.quadraticCurveTo(s * 0.38, s * 0.1, s * 0.12, s * 0.42);
      X.quadraticCurveTo(0, s * 0.52, -s * 0.12, s * 0.42);
      X.quadraticCurveTo(-s * 0.38, s * 0.1, -s * 0.34, -s * 0.38);
    } else if (shape === "kidney") {
      X.moveTo(-s * 0.42, 0);
      X.bezierCurveTo(-s * 0.42, -s * 0.42, s * 0.42, -s * 0.42, s * 0.42, 0);
      X.bezierCurveTo(s * 0.42, s * 0.36, s * 0.1, s * 0.36, 0, s * 0.17);
      X.bezierCurveTo(-s * 0.1, s * 0.36, -s * 0.42, s * 0.36, -s * 0.42, 0);
    } else {
      const w = shape === "slim" ? 0.3 : 0.42;
      X.moveTo(0, -s * 0.55);
      X.bezierCurveTo(s * w, -s * 0.2, s * w, s * 0.45, 0, s * 0.5);
      X.bezierCurveTo(-s * w, s * 0.45, -s * w, -s * 0.2, 0, -s * 0.55);
    }
  }
  function drawSeed(X, kind, x, y, s, rot) {
    const [shape, col] = SEED[kind];
    X.save();
    X.translate(x, y);
    X.rotate(rot);
    seedPath(X, shape, s);
    X.fillStyle = col;
    X.fill();
    X.lineWidth = Math.max(1, s * 0.05);
    X.strokeStyle = "rgba(40,20,5,.3)";
    X.stroke();
    X.save();
    seedPath(X, shape, s);
    X.clip();
    X.fillStyle = "rgba(0,0,0,.14)";
    X.beginPath();
    X.ellipse(s * 0.22, s * 0.18, s * 0.4, s * 0.5, 0, 0, 7);
    X.fill();
    if (kind === "carrot") {
      X.strokeStyle = "rgba(90,60,25,.45)";
      X.lineWidth = s * 0.035;
      for (const dx of [-0.1, 0, 0.1]) {
        X.beginPath();
        X.moveTo(s * dx, -s * 0.4);
        X.lineTo(s * dx, s * 0.4);
        X.stroke();
      }
    }
    if (kind === "sunflower") {
      X.strokeStyle = "#f1f1f1";
      X.lineWidth = s * 0.06;
      for (const dx of [-0.12, 0.12]) {
        X.beginPath();
        X.moveTo(s * dx, -s * 0.4);
        X.lineTo(s * dx * 1.2, s * 0.45);
        X.stroke();
      }
    }
    if (kind === "tomato") {
      X.fillStyle = "rgba(255,255,255,.5)";
      for (let a = 0; a < 10; a++) {
        X.beginPath();
        X.arc(Math.cos(a * 0.63) * s * 0.36, Math.sin(a * 0.63) * s * 0.29, s * 0.03, 0, 7);
        X.fill();
      }
    }
    X.restore();
    X.fillStyle = "rgba(255,255,255,.45)";
    X.beginPath();
    X.ellipse(-s * 0.1, -s * 0.16, s * 0.07, s * 0.12, -0.4, 0, 7);
    X.fill();
    X.restore();
  }
  function drawStage(cx, cy, s, stage, k, kind) {
    const X = game.board.ctx;
    X.save();
    X.translate(cx, cy + s * 0.14);
    X.scale(k, k);
    X.fillStyle = "rgba(0,0,0,.15)";
    X.beginPath();
    X.ellipse(0, s * 0.03, s * 0.2, s * 0.06, 0, 0, 7);
    X.fill();
    const blade = (ang, len, w, c) => {
      X.save();
      X.rotate(ang);
      X.beginPath();
      X.moveTo(-w, 0);
      X.quadraticCurveTo(-w * 0.6, -len * 0.6, 0, -len);
      X.quadraticCurveTo(w * 0.6, -len * 0.6, w, 0);
      X.closePath();
      X.fillStyle = c;
      X.fill();
      X.restore();
    };
    if (kind === "barrel" || kind === "pear") {
      poly(
        X,
        [
          [-s * 0.15, s * 0.0],
          [s * 0.15, s * 0.0],
          [s * 0.12, s * 0.12],
          [-s * 0.12, s * 0.12],
        ],
        "#c9774a",
      );
      if (kind === "barrel") {
        const R = s * (stage === 1 ? 0.09 : 0.14);
        X.fillStyle = "#7fae3a";
        X.beginPath();
        X.ellipse(0, -R * 0.8, R * 1.15, R, 0, 0, 7);
        X.fill();
        X.strokeStyle = "#a5cf55";
        X.lineWidth = s * 0.02;
        X.beginPath();
        X.ellipse(0, -R * 0.8, R * 0.3, R * 0.9, 0, 0, 7);
        X.stroke();
      } else {
        const pd = (x, y, w, h, r) => {
          X.save();
          X.translate(x, y);
          X.rotate(r);
          X.fillStyle = "#6f9c8a";
          X.beginPath();
          X.ellipse(0, 0, w, h, 0, 0, 7);
          X.fill();
          X.fillStyle = "#94bfae";
          X.beginPath();
          X.ellipse(-w * 0.25, -h * 0.2, w * 0.4, h * 0.55, 0, 0, 7);
          X.fill();
          X.restore();
        };
        pd(0, -s * 0.11, s * 0.09, s * 0.12, 0);
        if (stage === 2) pd(s * 0.1, -s * 0.24, s * 0.07, s * 0.09, 0.45);
      }
    } else if (kind === "cactus") {
      const body = (x, y, w, h) => {
        X.fillStyle = "#2f8a5a";
        X.beginPath();
        X.roundRect(x - w / 2, y - h, w, h, w / 2);
        X.fill();
        X.fillStyle = "#45b077";
        X.beginPath();
        X.roundRect(x - w / 2 + w * 0.18, y - h + w * 0.12, w * 0.32, h - w * 0.3, w * 0.16);
        X.fill();
      };
      poly(
        X,
        [
          [-s * 0.15, s * 0.0],
          [s * 0.15, s * 0.0],
          [s * 0.12, s * 0.12],
          [-s * 0.12, s * 0.12],
        ],
        "#c9774a",
      );
      X.translate(0, -s * 0.01);
      if (stage === 1) body(0, s * 0.02, s * 0.13, s * 0.26);
      else {
        body(-s * 0.13, -s * 0.06, s * 0.08, s * 0.13);
        body(s * 0.13, -s * 0.09, s * 0.08, s * 0.15);
        X.fillStyle = "#2f8a5a";
        X.fillRect(-s * 0.13, -s * 0.09, s * 0.26, s * 0.05);
        body(0, s * 0.02, s * 0.15, s * 0.36);
      }
      X.fillStyle = "#fff7e2";
      [
        [-0.03, -0.18],
        [0.035, -0.1],
        [-0.03, -0.04],
      ].forEach(([a, b]) => {
        if (stage === 1 && b < -0.15) return;
        X.beginPath();
        X.arc(s * a, s * b, s * 0.011, 0, 7);
        X.fill();
      });
    } else if (kind === "carrot") {
      if (stage === 1) {
        [-0.35, -0.1, 0.15, 0.38].forEach((a, n) =>
          blade(a, s * (n % 2 ? 0.22 : 0.17), s * 0.018, n % 2 ? "#3e9a35" : "#5cbf4a"),
        );
      } else {
        X.fillStyle = "#f08a24";
        X.beginPath();
        X.ellipse(0, s * 0.02, s * 0.075, s * 0.035, 0, Math.PI, 0);
        X.fill();
        X.strokeStyle = "#3e9a35";
        X.lineWidth = s * 0.022;
        X.lineCap = "round";
        [-0.5, -0.22, 0.05, 0.3, 0.55].forEach((a, n) => {
          const L = s * (0.3 + (n % 2) * 0.05),
            ex = Math.sin(a) * L,
            ey = -Math.cos(a) * L;
          X.beginPath();
          X.moveTo(0, 0);
          X.lineTo(ex, ey);
          X.stroke();
          for (let t = 0.35; t < 1; t += 0.2) {
            const px = ex * t,
              py = ey * t;
            X.fillStyle = n % 2 ? "#4fae40" : "#5cbf4a";
            X.beginPath();
            X.ellipse(px - s * 0.03, py, s * 0.035, s * 0.016, -0.6 + a, 0, 7);
            X.fill();
            X.beginPath();
            X.ellipse(px + s * 0.03, py, s * 0.035, s * 0.016, 0.6 + a, 0, 7);
            X.fill();
          }
        });
      }
    } else if (kind === "radish") {
      const lf = (a, L, c) => {
        X.save();
        X.rotate(a);
        X.fillStyle = c;
        X.beginPath();
        X.moveTo(0, 0);
        X.quadraticCurveTo(-L * 0.45, -L * 0.55, 0, -L);
        X.quadraticCurveTo(L * 0.45, -L * 0.55, 0, 0);
        X.fill();
        X.strokeStyle = "rgba(30,80,30,.5)";
        X.lineWidth = s * 0.008;
        X.beginPath();
        X.moveTo(0, 0);
        X.lineTo(0, -L * 0.9);
        X.stroke();
        X.restore();
      };
      if (stage === 2) {
        X.fillStyle = "#e0457b";
        X.beginPath();
        X.ellipse(0, s * 0.02, s * 0.085, s * 0.06, 0, Math.PI, 0);
        X.fill();
        X.fillStyle = "rgba(255,255,255,.35)";
        X.beginPath();
        X.ellipse(-s * 0.03, -s * 0.015, s * 0.02, s * 0.012, -0.4, 0, 7);
        X.fill();
      }
      const L = stage === 1 ? 0.2 : 0.3;
      [
        [-0.8, "#3e9a35"],
        [0.8, "#3e9a35"],
        [-0.3, "#5cbf4a"],
        [0.3, "#5cbf4a"],
      ].forEach(([a, c]) => lf(a, s * L, c));
    } else if (kind === "rice") {
      X.lineCap = "round";
      const H = s * (stage === 1 ? 0.22 : 0.34);
      [-0.3, -0.1, 0.1, 0.3].forEach((a, n) => {
        X.strokeStyle = n % 2 ? "#8fbf45" : "#6fa233";
        X.lineWidth = s * 0.03;
        X.beginPath();
        X.moveTo(a * s * 0.1, 0);
        X.quadraticCurveTo(a * s * 0.25, -H * 0.5, a * s * 0.7, -H);
        X.stroke();
      });
      if (stage === 2)
        [
          [-0.12, -0.3],
          [0.1, -0.33],
        ].forEach(([x, y]) => {
          for (let k = 0; k < 4; k++) {
            X.fillStyle = "#b9c96a";
            X.beginPath();
            X.ellipse(x * s, y * s + k * s * 0.04, s * 0.022, s * 0.016, 0, 0, 7);
            X.fill();
          }
        });
    } else if (kind === "lotus") {
      X.fillStyle = "#4fa858";
      X.beginPath();
      X.ellipse(0, 0, s * (stage === 1 ? 0.18 : 0.26), s * (stage === 1 ? 0.06 : 0.085), 0, 0, 7);
      X.fill();
      X.fillStyle = "#62bf6a";
      X.beginPath();
      X.moveTo(0, 0);
      X.ellipse(
        0,
        0,
        s * (stage === 1 ? 0.18 : 0.26),
        s * (stage === 1 ? 0.06 : 0.085),
        0,
        0.35,
        6,
      );
      X.fill();
      if (stage === 2) {
        X.strokeStyle = "#3f8a45";
        X.lineWidth = s * 0.025;
        X.beginPath();
        X.moveTo(0, 0);
        X.lineTo(0, -s * 0.14);
        X.stroke();
        X.fillStyle = "#ff9cc6";
        X.beginPath();
        X.ellipse(0, -s * 0.18, s * 0.045, s * 0.07, 0, 0, 7);
        X.fill();
        X.fillStyle = "#7fcf5a";
        X.beginPath();
        X.ellipse(0, -s * 0.13, s * 0.05, s * 0.02, 0, 0, 7);
        X.fill();
      }
    } else if (kind === "potato") {
      const n = stage === 1 ? 3 : 5,
        R = s * (stage === 1 ? 0.12 : 0.18);
      for (let a = 0; a < n; a++) {
        const an = -Math.PI / 2 + (a - (n - 1) / 2) * 0.55;
        X.fillStyle = a % 2 ? "#3c9a35" : "#4fae40";
        X.save();
        X.rotate(an + Math.PI / 2);
        X.beginPath();
        X.ellipse(0, -R * 0.7, R * 0.32, R * 0.6, 0, 0, 7);
        X.fill();
        X.restore();
      }
      if (stage === 2) {
        X.fillStyle = "#fff";
        [
          [-0.07, -0.22],
          [0.06, -0.24],
        ].forEach(([a, b]) => {
          X.beginPath();
          X.arc(s * a, s * b, s * 0.022, 0, 7);
          X.fill();
        });
      }
    } else if (kind === "cucumber") {
      const L = stage === 1 ? 0.11 : 0.15;
      [
        [-0.1, -0.08, -0.4],
        [0.1, -0.1, 0.45],
        [0, -0.2, 0],
      ]
        .slice(0, stage === 1 ? 2 : 3)
        .forEach(([x, y, r]) => {
          X.save();
          X.translate(s * x, s * y);
          X.rotate(r);
          X.fillStyle = "#4a9e3c";
          X.beginPath();
          X.ellipse(0, 0, s * L, s * L * 0.8, 0, 0, 7);
          X.fill();
          X.fillStyle = "#62b552";
          X.beginPath();
          X.ellipse(-s * L * 0.25, -s * L * 0.2, s * L * 0.4, s * L * 0.3, 0, 0, 7);
          X.fill();
          X.restore();
        });
      if (stage === 2) {
        X.fillStyle = "#ffd23a";
        for (let k = 0; k < 5; k++) {
          const an = (k / 5) * 6.283;
          X.beginPath();
          X.ellipse(
            s * 0.12 + Math.cos(an) * s * 0.025,
            -s * 0.2 + Math.sin(an) * s * 0.025,
            s * 0.022,
            s * 0.013,
            an,
            0,
            7,
          );
          X.fill();
        }
      }
    } else if (kind === "marigold") {
      X.strokeStyle = "#3e7a2e";
      X.lineWidth = s * 0.025;
      X.lineCap = "round";
      const H = s * (stage === 1 ? 0.16 : 0.24);
      X.beginPath();
      X.moveTo(0, 0);
      X.lineTo(0, -H);
      X.stroke();
      [-1, 1].forEach((d) => {
        X.fillStyle = "#3f8f35";
        X.beginPath();
        X.ellipse(d * s * 0.07, -H * 0.45, s * 0.07, s * 0.025, d * 0.5, 0, 7);
        X.fill();
      });
      X.fillStyle = stage === 1 ? "#7fbf4a" : "#f5a623";
      X.beginPath();
      X.ellipse(
        0,
        -H - s * 0.02,
        s * (stage === 1 ? 0.03 : 0.05),
        s * (stage === 1 ? 0.04 : 0.045),
        0,
        0,
        7,
      );
      X.fill();
    } else if (kind === "lettuce") {
      const n = stage === 1 ? 5 : 8,
        R = s * (stage === 1 ? 0.11 : 0.17);
      for (let a = 0; a < n; a++) {
        const an = (a / n) * 6.283 + 0.3;
        X.fillStyle = a % 2 ? "#7fcf4f" : "#9ddf63";
        X.beginPath();
        X.ellipse(
          Math.cos(an) * R * 0.7,
          -R * 0.55 + Math.sin(an) * R * 0.35,
          R * 0.62,
          R * 0.38,
          an,
          0,
          7,
        );
        X.fill();
      }
      X.fillStyle = "#c4ef8a";
      X.beginPath();
      X.ellipse(0, -R * 0.65, R * 0.42, R * 0.32, 0, 0, 7);
      X.fill();
    } else if (kind === "tomato") {
      X.strokeStyle = "#3e8a30";
      X.lineWidth = s * 0.03;
      X.lineCap = "round";
      const H = s * (stage === 1 ? 0.24 : 0.36);
      X.beginPath();
      X.moveTo(0, 0);
      X.quadraticCurveTo(s * 0.03, -H * 0.5, 0, -H);
      X.stroke();
      const lf = (y, d, L) => {
        X.save();
        X.translate(0, -y);
        X.rotate(d * 0.9);
        X.fillStyle = "#4fae40";
        for (let t = 0; t < 3; t++) {
          X.beginPath();
          X.ellipse(0, -L * (0.3 + t * 0.28), L * 0.16, L * 0.11, 0, 0, 7);
          X.fill();
        }
        X.restore();
      };
      lf(H * 0.35, -1, s * 0.16);
      lf(H * 0.55, 1, s * 0.15);
      if (stage === 2) {
        lf(H * 0.8, -1, s * 0.12);
        [
          [-0.08, -0.2],
          [0.09, -0.27],
        ].forEach(([a, b]) => {
          X.fillStyle = "#ffd23a";
          for (let k = 0; k < 5; k++) {
            const an = (k / 5) * 6.283;
            X.beginPath();
            X.ellipse(
              s * a + Math.cos(an) * s * 0.022,
              s * b + Math.sin(an) * s * 0.022,
              s * 0.018,
              s * 0.01,
              an,
              0,
              7,
            );
            X.fill();
          }
        });
        X.fillStyle = "#8fcf4a";
        X.beginPath();
        X.arc(s * 0.07, -H * 0.45, s * 0.04, 0, 7);
        X.fill();
      }
    } else {
      X.strokeStyle = "#3e9a35";
      X.lineWidth = s * 0.04;
      X.beginPath();
      X.moveTo(0, 0);
      X.lineTo(0, -s * (stage === 1 ? 0.2 : 0.3));
      X.stroke();
      [
        [-1, -0.08, 0.2],
        [1, -0.12, 0.2],
        [-1, -0.2, 0.15],
        [1, -0.24, 0.14],
      ]
        .slice(0, stage === 1 ? 2 : 4)
        .forEach(([d, y, l], n) =>
          poly(
            X,
            [
              [0, s * y],
              [d * s * l, s * (y - 0.1)],
              [d * s * 0.05, s * (y + 0.03)],
            ],
            n % 2 ? "#3e9a35" : "#5cbf4a",
          ),
        );
    }
    X.restore();
  }
  function drawSprout(cx, cy, s, wilt, sh, mood, now, drink = 0, kind) {
    game.board.ctx.save();
    game.board.ctx.translate(cx + sh, cy + s * 0.12);
    if (drink) game.board.ctx.scale(1 + 0.35 * drink, 1 + 0.55 * drink);
    if (kind && kind === "lotus") {
      if (mood === "awake") {
        game.board.ctx.rotate(Math.sin(now / 420 + cx * 0.05) * 0.07);
        game.board.ctx.scale(1.12, 1.12);
      }
      const c1 = wilt ? "#8a7633" : "#4fa858",
        c2 = wilt ? "#a3903f" : "#62bf6a";
      game.board.ctx.fillStyle = c1;
      game.board.ctx.beginPath();
      game.board.ctx.ellipse(0, -s * 0.02, s * 0.13, s * 0.05, 0, 0, 7);
      game.board.ctx.fill();
      game.board.ctx.fillStyle = c2;
      game.board.ctx.beginPath();
      game.board.ctx.moveTo(0, -s * 0.02);
      game.board.ctx.ellipse(0, -s * 0.02, s * 0.13, s * 0.05, 0, 0.35, 6);
      game.board.ctx.fill();
      game.board.ctx.restore();
      return;
    }
    if (kind && game.rules.PL[kind].rule === "dry") {
      game.board.ctx.fillStyle = "#c9774a";
      game.board.ctx.beginPath();
      game.board.ctx.moveTo(-s * 0.08, -s * 0.01);
      game.board.ctx.lineTo(s * 0.08, -s * 0.01);
      game.board.ctx.lineTo(s * 0.06, s * 0.06);
      game.board.ctx.lineTo(-s * 0.06, s * 0.06);
      game.board.ctx.fill();
      game.board.ctx.translate(0, -s * 0.01);
      if (mood === "awake") {
        game.board.ctx.rotate(Math.sin(now / 420 + cx * 0.05) * 0.07);
        game.board.ctx.scale(1.15, 1.15);
      } else game.board.ctx.rotate(wilt ? 0.55 : 0);
      const pal = {
          barrel: ["#7fae3a", "#a5cf55"],
          pear: ["#6f9c8a", "#94bfae"],
        }[kind] || ["#2f8a5a", "#45b077"],
        c1 = wilt ? "#8a7633" : pal[0],
        c2 = wilt ? "#a3903f" : pal[1];
      if (kind === "barrel") {
        game.board.ctx.fillStyle = c1;
        game.board.ctx.beginPath();
        game.board.ctx.ellipse(0, -s * 0.07, s * 0.08, s * 0.07, 0, 0, 7);
        game.board.ctx.fill();
        game.board.ctx.strokeStyle = c2;
        game.board.ctx.lineWidth = s * 0.014;
        game.board.ctx.beginPath();
        game.board.ctx.ellipse(0, -s * 0.07, s * 0.025, s * 0.065, 0, 0, 7);
        game.board.ctx.stroke();
        game.board.ctx.fillStyle = wilt ? "#a3903f" : "#f5c542";
        game.board.ctx.beginPath();
        game.board.ctx.arc(0, -s * 0.145, s * 0.018, 0, 7);
        game.board.ctx.fill();
      } else if (kind === "pear") {
        game.board.ctx.fillStyle = c1;
        game.board.ctx.beginPath();
        game.board.ctx.ellipse(0, -s * 0.1, s * 0.06, s * 0.09, 0, 0, 7);
        game.board.ctx.fill();
        game.board.ctx.fillStyle = c2;
        game.board.ctx.beginPath();
        game.board.ctx.ellipse(-s * 0.015, -s * 0.12, s * 0.025, s * 0.05, 0, 0, 7);
        game.board.ctx.fill();
        game.board.ctx.fillStyle = c1;
        game.board.ctx.beginPath();
        game.board.ctx.ellipse(s * 0.06, -s * 0.18, s * 0.035, s * 0.05, 0.5, 0, 7);
        game.board.ctx.fill();
      } else {
        game.board.ctx.fillStyle = c1;
        game.board.ctx.beginPath();
        game.board.ctx.roundRect(-s * 0.045, -s * 0.22, s * 0.09, s * 0.22, s * 0.045);
        game.board.ctx.fill();
        game.board.ctx.fillStyle = c2;
        game.board.ctx.beginPath();
        game.board.ctx.roundRect(-s * 0.025, -s * 0.2, s * 0.025, s * 0.16, s * 0.012);
        game.board.ctx.fill();
        game.board.ctx.fillStyle = c1;
        game.board.ctx.beginPath();
        game.board.ctx.roundRect(s * 0.035, -s * 0.15, s * 0.045, s * 0.07, s * 0.022);
        game.board.ctx.fill();
      }
      game.board.ctx.restore();
      return;
    }
    if (mood === "awake") {
      game.board.ctx.rotate(Math.sin(now / 420 + cx * 0.05) * 0.07);
      game.board.ctx.scale(1.15, 1.15);
    } else if (mood === "sleepy") {
      game.board.ctx.rotate(0.42);
      game.board.ctx.scale(0.85, 0.75);
    } else game.board.ctx.rotate(wilt ? 0.5 : 0);
    const g = wilt ? "#a3903f" : mood === "sleepy" ? "#8fb04a" : "#5cbf4a",
      g2 = wilt ? "#8a7633" : mood === "sleepy" ? "#6f8c38" : "#3e9a35";
    const stem = (h, w, c) => {
      game.board.ctx.strokeStyle = c;
      game.board.ctx.lineWidth = s * w;
      game.board.ctx.lineCap = "round";
      game.board.ctx.beginPath();
      game.board.ctx.moveTo(0, 0);
      game.board.ctx.lineTo(0, -s * h);
      game.board.ctx.stroke();
    };
    const oval = (x, y, rx, ry, r, c) => {
      game.board.ctx.fillStyle = c;
      game.board.ctx.beginPath();
      game.board.ctx.ellipse(s * x, s * y, s * rx, s * ry, r, 0, 7);
      game.board.ctx.fill();
    };
    if (kind === "radish") {
      stem(0.15, 0.035, wilt ? g2 : mood === "sleepy" ? "#a0607a" : "#d9577f");
      oval(-0.075, -0.17, 0.07, 0.05, -0.3, g);
      oval(0.075, -0.17, 0.07, 0.05, 0.3, g2);
    } else if (kind === "carrot") {
      stem(0.12, 0.025, g2);
      game.board.ctx.strokeStyle = g;
      game.board.ctx.lineWidth = s * 0.018;
      [-0.6, 0, 0.6].forEach((a) => {
        const ex = Math.sin(a) * s * 0.13,
          ey = -s * 0.12 - Math.cos(a) * s * 0.13;
        game.board.ctx.beginPath();
        game.board.ctx.moveTo(0, -s * 0.12);
        game.board.ctx.lineTo(ex, ey);
        game.board.ctx.stroke();
        for (let t = 0.4; t < 1; t += 0.3) {
          oval((ex / s) * t - 0.02, (ey / s + 0.12) * t - 0.12, 0.02, 0.01, -0.6, g);
          oval((ex / s) * t + 0.02, (ey / s + 0.12) * t - 0.12, 0.02, 0.01, 0.6, g);
        }
      });
    } else if (kind === "lettuce") {
      [
        [-0.07, -0.05, -0.5],
        [0.07, -0.05, 0.5],
        [0, -0.09, 0],
        [-0.04, -0.12, -0.2],
        [0.04, -0.12, 0.2],
      ].forEach(([x, y, r], n) =>
        oval(x, y, 0.06, 0.04, r, n % 2 ? g : wilt ? g : mood === "sleepy" ? "#a9c96a" : "#9ddf63"),
      );
    } else if (kind === "tomato") {
      stem(0.2, 0.04, g2);
      [
        [-1, -0.1],
        [1, -0.15],
      ].forEach(([d, y]) => {
        game.board.ctx.fillStyle = d < 0 ? g : g2;
        game.board.ctx.beginPath();
        game.board.ctx.moveTo(0, s * y);
        for (let k = 0; k <= 4; k++) {
          const t = k / 4,
            r = k % 2 ? 0.05 : 0.09;
          game.board.ctx.lineTo(d * s * (0.04 + t * 0.12), s * (y - 0.02 - t * 0.05) - s * r * 0.4);
        }
        game.board.ctx.lineTo(d * s * 0.05, s * (y + 0.02));
        game.board.ctx.fill();
      });
      game.board.ctx.strokeStyle = g2;
      game.board.ctx.lineWidth = s * 0.008;
      [-0.05, -0.12, -0.17].forEach((y) => {
        game.board.ctx.beginPath();
        game.board.ctx.moveTo(-s * 0.02, s * y);
        game.board.ctx.lineTo(-s * 0.04, s * (y - 0.01));
        game.board.ctx.moveTo(s * 0.02, s * y);
        game.board.ctx.lineTo(s * 0.04, s * (y - 0.01));
        game.board.ctx.stroke();
      });
    } else if (kind === "potato") {
      stem(0.1, 0.035, g2);
      [
        [-0.08, -0.12, -0.5],
        [0.08, -0.13, 0.5],
        [0, -0.17, 0],
      ].forEach(([x, y, r], n) => {
        oval(x, y, 0.055, 0.04, r, n % 2 ? g2 : g);
        oval(x * 1.6, y + 0.03, 0.03, 0.022, r, g);
      });
    } else if (kind === "cucumber") {
      stem(0.12, 0.035, g2);
      oval(-0.075, -0.14, 0.07, 0.045, -0.25, g);
      oval(0.075, -0.14, 0.07, 0.045, 0.25, g2);
      game.board.ctx.strokeStyle = g2;
      game.board.ctx.lineWidth = s * 0.014;
      game.board.ctx.beginPath();
      game.board.ctx.moveTo(0, -s * 0.12);
      game.board.ctx.quadraticCurveTo(s * 0.12, -s * 0.2, s * 0.1, -s * 0.27);
      game.board.ctx.arc(s * 0.08, -s * 0.27, s * 0.02, 0, 4.5);
      game.board.ctx.stroke();
    } else if (kind === "marigold") {
      stem(0.16, 0.03, g2);
      game.board.ctx.strokeStyle = g;
      game.board.ctx.lineWidth = s * 0.014;
      [-0.7, -0.25, 0.25, 0.7].forEach((a) => {
        const ex = Math.sin(a) * s * 0.11,
          ey = -s * 0.08 - Math.cos(a) * s * 0.08;
        game.board.ctx.beginPath();
        game.board.ctx.moveTo(0, -s * 0.08);
        game.board.ctx.lineTo(ex, ey);
        game.board.ctx.stroke();
        oval(ex / s, ey / s, 0.022, 0.012, a, g);
      });
      oval(0, -0.18, 0.03, 0.035, 0, wilt ? "#a3903f" : "#f08a12");
      oval(0, -0.2, 0.02, 0.02, 0, wilt ? "#8a7633" : "#3e9a35");
    } else if (kind === "rice") {
      game.board.ctx.strokeStyle = g;
      game.board.ctx.lineWidth = s * 0.022;
      game.board.ctx.lineCap = "round";
      [
        [-0.07, -0.24],
        [0, -0.28],
        [0.07, -0.23],
      ].forEach(([x, y], n) => {
        game.board.ctx.strokeStyle = n % 2 ? g2 : g;
        game.board.ctx.beginPath();
        game.board.ctx.moveTo(0, 0);
        game.board.ctx.quadraticCurveTo(s * x * 0.3, s * y * 0.5, s * x, s * y);
        game.board.ctx.stroke();
      });
    } else if (kind === "blueberry") {
      stem(0.17, 0.035, wilt ? g2 : "#8a5a32");
      oval(-0.06, -0.15, 0.06, 0.032, -0.5, g);
      oval(0.06, -0.1, 0.06, 0.032, 0.5, g2);
      oval(0, -0.19, 0.035, 0.05, 0, g);
    } else if (kind === "sunflower") {
      stem(0.16, 0.045, g2);
      oval(-0.08, -0.18, 0.085, 0.042, -0.25, g);
      oval(0.08, -0.18, 0.085, 0.042, 0.25, g2);
    } else {
      stem(0.18, 0.04, g2);
      poly(
        game.board.ctx,
        [
          [0, -s * 0.16],
          [-s * 0.17, -s * 0.26],
          [-s * 0.05, -s * 0.12],
        ],
        g,
      );
      poly(
        game.board.ctx,
        [
          [0, -s * 0.16],
          [s * 0.17, -s * 0.28],
          [s * 0.05, -s * 0.12],
        ],
        g2,
      );
    }
    game.board.ctx.restore();
  }

  // ---- new plants for v.2 ----
  SPR.basil = function (X, s) {
    const lf = (x, y, r, w, h, c) => {
      X.save();
      X.translate(s * x, s * y);
      X.rotate(r);
      oval(X, 0, 0, s * w, s * h, 0, c);
      oval(X, -s * w * 0.25, -s * h * 0.25, s * w * 0.35, s * h * 0.3, 0, "rgba(255,255,255,.28)");
      X.restore();
    };
    X.strokeStyle = "#3e8a30";
    X.lineWidth = s * 0.035;
    X.lineCap = "round";
    X.beginPath();
    X.moveTo(0, s * 0.14);
    X.lineTo(0, -s * 0.1);
    X.stroke();
    lf(-0.13, 0.04, -0.7, 0.11, 0.07, "#2f8a3a");
    lf(0.13, 0.04, 0.7, 0.11, 0.07, "#2f8a3a");
    lf(-0.11, -0.1, -0.5, 0.1, 0.065, "#3fa548");
    lf(0.11, -0.1, 0.5, 0.1, 0.065, "#3fa548");
    lf(0, -0.2, 0, 0.065, 0.09, "#5cbf4a");
  };
  SPR.potato = function (X, s) {
    [
      [-0.15, 0.1, 0.11, 0.08, "#c99a5b"],
      [0.12, 0.12, 0.1, 0.075, "#b98a4c"],
    ].forEach(([x, y, w, h, c]) => {
      oval(X, s * x, s * y, s * w, s * h, 0, c);
      [
        [-0.3, -0.2],
        [0.3, 0.1],
        [0, 0.3],
      ].forEach(([a, b]) => disc(X, s * x + a * s * w, s * y + b * s * h, s * 0.012, "#8a6230"));
    });
    [-2.4, -1.9, -1.57, -1.2, -0.7].forEach((a, n) =>
      leaf(X, a, s * 0.27, s * 0.07, n % 2 ? "#3c9a35" : "#4fae40", "#5cbf4a", 0, s * 0.02),
    );
    [
      [-0.08, -0.27],
      [0.06, -0.29],
    ].forEach(([x, y]) => {
      X.fillStyle = "#fff";
      for (let k = 0; k < 5; k++) {
        const an = (k / 5) * 6.283;
        X.beginPath();
        X.ellipse(
          s * x + Math.cos(an) * s * 0.02,
          s * y + Math.sin(an) * s * 0.02,
          s * 0.017,
          s * 0.01,
          an,
          0,
          7,
        );
        X.fill();
      }
      disc(X, s * x, s * y, s * 0.009, "#ffd23a");
    });
  };
  SPR.cucumber = function (X, s) {
    [
      [-0.14, -0.08, -0.4],
      [0.12, -0.12, 0.5],
      [0, -0.24, 0],
    ].forEach(([x, y, r]) => {
      X.save();
      X.translate(s * x, s * y);
      X.rotate(r);
      X.fillStyle = "#4a9e3c";
      X.beginPath();
      for (let k = 0; k < 5; k++) {
        const an = -1.57 + (k - 2) * 0.55;
        X.lineTo(Math.cos(an) * s * 0.12, Math.sin(an) * s * 0.12 + s * 0.04);
      }
      X.lineTo(0, s * 0.06);
      X.fill();
      X.restore();
    });
    X.save();
    X.translate(s * 0.08, s * 0.1);
    X.rotate(-0.35);
    oval(X, 0, 0, s * 0.065, s * 0.16, 0, "#3f8f3a");
    oval(X, -s * 0.018, -s * 0.02, s * 0.02, s * 0.11, 0, "#6cbf55");
    [
      [0, -0.1],
      [0.03, 0],
      [-0.02, 0.08],
    ].forEach(([a, b]) => disc(X, s * a, s * b, s * 0.008, "#d9f0b8"));
    X.restore();
    X.fillStyle = "#ffd23a";
    for (let k = 0; k < 5; k++) {
      const an = (k / 5) * 6.283;
      X.beginPath();
      X.ellipse(
        -s * 0.14 + Math.cos(an) * s * 0.03,
        s * 0.08 + Math.sin(an) * s * 0.03,
        s * 0.026,
        s * 0.016,
        an,
        0,
        7,
      );
      X.fill();
    }
  };
  SPR.marigold = function (X, s) {
    X.strokeStyle = "#3e7a2e";
    X.lineWidth = s * 0.03;
    X.lineCap = "round";
    [
      [-0.13, -0.12],
      [0.12, -0.16],
      [0, -0.02],
    ].forEach(([x, y]) => {
      X.beginPath();
      X.moveTo(0, s * 0.16);
      X.quadraticCurveTo(s * x * 0.5, s * 0.05, s * x, s * y);
      X.stroke();
    });
    [-2.6, -0.6, -2.1, -1.0].forEach((a, n) =>
      leaf(X, a, s * 0.2, s * 0.05, n % 2 ? "#2f7a2c" : "#3f8f35", "#5aa84a", 0, s * 0.02),
    );
    const fl = (x, y, r) => {
      for (let k = 0; k < 10; k++) {
        const an = (k / 10) * 6.283;
        X.fillStyle = "#f08a12";
        X.beginPath();
        X.ellipse(
          s * x + Math.cos(an) * s * r * 0.6,
          s * y + Math.sin(an) * s * r * 0.6,
          s * r * 0.5,
          s * r * 0.34,
          an,
          0,
          7,
        );
        X.fill();
      }
      for (let k = 0; k < 8; k++) {
        const an = (k / 8) * 6.283 + 0.3;
        X.fillStyle = "#ffb22e";
        X.beginPath();
        X.ellipse(
          s * x + Math.cos(an) * s * r * 0.32,
          s * y + Math.sin(an) * s * r * 0.32,
          s * r * 0.36,
          s * r * 0.25,
          an,
          0,
          7,
        );
        X.fill();
      }
      disc(X, s * x, s * y, s * r * 0.22, "#d9670a");
    };
    fl(-0.13, -0.13, 0.1);
    fl(0.13, -0.17, 0.09);
    fl(0, -0.03, 0.11);
  };
  // ---- rules ----
}
