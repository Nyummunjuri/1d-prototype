// scenes/alpaca/model — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../../platform/bundle-helpers.js";
import {
  $s,
  At,
  De,
  Fi,
  Mo,
  P,
  Pn,
  Ts,
  Ue,
  Wl,
  Ye,
  Ze,
  _e,
  _i,
  fi,
  hs,
  nn,
  pi,
  sn,
  ue,
  xe,
} from "../../vendor/three-runtime.js";
import { Rs, un } from "../postprocessing.js";
import { $y, Gg, Hg, aE } from "../../vendor/gltf-loader.js";
import { fE, mE, pE, wb } from "./pose.js";
import { qg, vE } from "./fur.js";
import { ME, Xh } from "./idle.js";
import { CE, Pb } from "./celebration.js";
import { IE, kb } from "./fatigue.js";
import { OE, dp } from "./gait.js";
import { VE, zb } from "./mood.js";
import { Hb, ZE } from "./skills.js";
import { iT, qb } from "./rig.js";
import { Bi, Jl, iv } from "../../platform/quality.js";
var pp,
  mT,
  COAT_CATALOG,
  hT,
  mp,
  wi,
  Si,
  Xb,
  sv,
  vT,
  xT,
  yT,
  DF,
  Kb,
  jb,
  dT,
  fT,
  GF,
  VF,
  Zb,
  Ql,
  pT,
  Yn,
  initAlpacaModels;
async function loadAlpacaModels(i, t) {
  let e = new Gg();
  return (
    (pp = (await e.loadAsync(i)).scene),
    (mT = t ? (await e.loadAsync(t)).scene : pp),
    pp
  );
}
function FF() {
  if (Xb) return Xb;
  let i = 64,
    t = 11,
    e = new Uint8Array(i * i * i),
    n = 4242,
    s = () => (n = (n * 16807) % 2147483647) / 2147483647,
    r = new Float32Array(t * t * t * 4);
  for (let l = 0; l < t ** 3; l++) {
    let c = s();
    ((r[l * 4] = s()),
      (r[l * 4 + 1] = s()),
      (r[l * 4 + 2] = s()),
      (r[l * 4 + 3] = 0.35 + 0.65 * Math.pow(c, 0.8)));
  }
  let o = 0.62;
  for (let l = 0; l < i; l++)
    for (let c = 0; c < i; c++)
      for (let h = 0; h < i; h++) {
        let u = ((h + 0.5) / i) * t,
          d = ((c + 0.5) / i) * t,
          f = ((l + 0.5) / i) * t,
          p = Math.floor(u),
          m = Math.floor(d),
          g = Math.floor(f),
          v = 0;
        for (let x = -1; x <= 1; x++)
          for (let b = -1; b <= 1; b++)
            for (let y = -1; y <= 1; y++) {
              let w = (p + y + t) % t,
                S = (m + b + t) % t,
                _ = (((g + x + t) % t) * t * t + S * t + w) * 4,
                A = p + y + r[_],
                T = m + b + r[_ + 1],
                N = g + x + r[_ + 2],
                C = Math.hypot(u - A, d - T, f - N) / o;
              C < 1 && (v = Math.max(v, r[_ + 3] * (1 - C * C)));
            }
        e[l * i * i + c * i + h] = Math.round(v * 255);
      }
  let a = new Mo(e, i, i, i);
  return (
    (a.format = Wl),
    (a.type = _i),
    (a.wrapS = a.wrapT = a.wrapR = Fi),
    (a.minFilter = pi),
    (a.magFilter = _e),
    (a.generateMipmaps = !0),
    (a.needsUpdate = !0),
    (Xb = a),
    a
  );
}
function Yb(i, t, e, n = !1) {
  let s = new ue({
    uniforms: {
      ...Si,
      ...t,
    },
    defines: {
      ...(e === !0
        ? {
            FUR_SHELL: 1,
          }
        : {}),
      ...(e === "halo"
        ? {
            FUR_HALO: 1,
          }
        : {}),
      ...(n
        ? {
            FUR_BARE: DF.toFixed(2),
          }
        : {}),
      ...(i.spots
        ? {
            FUR_SPOTS: 1,
          }
        : {}),
      ...(i.stars
        ? {
            FUR_STARS: 1,
          }
        : {}),
      ...(hT[i.pat]
        ? {
            FUR_PAT: hT[i.pat],
          }
        : {}),
    },
    transparent: !!e,
    side: e === "halo" ? Pn : Ts,
    depthWrite: !0,
    vertexShader:
      vT +
      `
      attribute float _tint, _sock, _hue, _glow;
      #ifdef FUR_SHELL
      attribute float aShell;
      #endif
      uniform float uFurLen, uCurl, uCurlF, uStrandScale, uHaloW; uniform vec3 uDisp;
      varying vec3 vQ; varying float vH, vTint, vSock, vHue, vGlow, vSpot;
      vec3 warp(vec3 p){
        vec3 q = p * uCurlF;
        return vec3(sin(q.y * 1.3 + sin(q.z * 0.9 + 1.3) * 1.7), sin(q.z * 1.1 + sin(q.x * 1.2 + 4.1) * 1.9), sin(q.x * 0.97 + sin(q.y * 1.3 + 2.2) * 1.8));
      }
      void main(){` +
      xT +
      `
        vRest = position; vAO = _ao; vTint = _tint; vSock = _sock; vHue = _hue; vGlow = _glow; vH = 0.0;
        #ifdef FUR_BARE
          vH = float(FUR_BARE);
        #endif
        #ifdef FUR_SHELL
          vH = aShell;
          float fl = uFurLen * _tint;
          transformed += normalize(objectNormal) * (aShell * fl);
          transformed += uDisp * (aShell * aShell * fl);
        #endif
        #ifdef FUR_HALO
          vH = 1.0;
          transformed += normalize(objectNormal) * (uFurLen * _tint * 0.3 + uHaloW);
          transformed += uDisp * (uFurLen * _tint);
        #endif
        vQ = (position + warp(position) * uCurl * (0.45 + vH) + warp(position * 2.7 + 3.0) * uCurl * 0.3) * uStrandScale;
        #ifdef FUR_SPOTS
          vSpot = sin(position.x * 9.0 + sin(position.y * 6.0) * 2.0) + sin(position.y * 8.0 + 1.0 + sin(position.z * 7.0) * 2.0) + sin(position.z * 7.5 + 2.5);
        #endif` +
      yT +
      `
        #ifdef FUR_HALO
          // slid back along the view ray: same outline on screen, but it can no longer poke through the creases
          gl_Position = projectionMatrix * viewMatrix * vec4(wp.xyz - normalize(vWV) * 0.09, 1.0);
        #endif
      }`,
    fragmentShader: `
      precision highp sampler3D;
      varying vec3 vWN, vWV, vRest, vQ; varying float vAO, vH, vTint, vSock, vHue, vGlow, vSpot;
      uniform sampler3D uStrand;
      uniform vec3 uFur, uAlt, uSockCol, uSpotCol, uGlowCol, uRimCol;
      uniform float uAOMin, uRootDark, uSoft, uRim, uRimPow, uVeil, uHueAmt, uHaloCut, uHaloGain;
      uniform vec3 uPatA, uPatB, uPatC; uniform float uPat, uTime;
      ${sv}
      float nz(vec3 p){ return texture(uStrand, p).r; }
      void main(){
        float h = vH;
        float a = 1.0;
        float tuft = texture(uStrand, vQ * 0.31 + 0.37).r;
        float cloud = texture(uStrand, vQ * 0.083 + 0.11).r;
        #ifdef FUR_HALO
          // a soft shine just past the fur tips: broken up only lightly, mostly by tufts, and faded out to nothing at its outer
          // edge. Cutting a wider band hard through the strands read as a ring of white dots around the animal in close-up.
          float halo = smoothstep(uHaloCut - 0.22, uHaloCut + 0.3, texture(uStrand, vQ).r * 0.18 + tuft * 0.6 + 0.1)
            * smoothstep(0.02, 0.3, abs(dot(normalize(vWN), normalize(vWV)))) * 0.7;
          if (halo < 0.01 || vSock > 0.5) discard;
          gl_FragColor = vec4(uRimCol * uHaloGain, halo);
          return;
        #endif
        #ifdef FUR_SHELL
          float s = texture(uStrand, vQ).r * 0.62 + tuft * mix(0.5, 0.2, vSock);
          a = smoothstep(h - uSoft, h + uSoft * 0.6, s);
          if (a < 0.2) discard;
        #endif
        vec3 N = normalize(vWN), V = normalize(vWV);
        vec3 albedo = mix(uFur, uAlt, smoothstep(0.2, 0.8, vHue) * uHueAmt);
        albedo = mix(albedo, uSockCol, vSock);
        #ifdef FUR_SPOTS
          albedo = mix(albedo, uSpotCol, smoothstep(0.75, 0.95, vSpot) * (1.0 - vSock));
        #endif
        vec3 glow = vec3(0.0); float wave = 0.0;
        #ifdef FUR_PAT
        {
          // drawn in the rest pose, so the pattern rides along with the legs and the neck
          vec3 P = vRest, pal = albedo;
          float hue = smoothstep(0.2, 0.8, vHue);
          #if FUR_PAT == 1
            // sunset: gold over the back and head, pink flanks, violet legs
            float g = smoothstep(0.2, 0.86, P.y + (cloud - 0.5) * 0.14);
            pal = mix(mix(uPatC, uPatB, smoothstep(0.0, 0.55, g)), uPatA, smoothstep(0.5, 1.0, g)) * mix(0.95, 1.05, hue);
          #elif FUR_PAT == 3
            // cow: big soft-edged patches
            float n = nz(P * 0.55 + vec3(0.31, 0.17, 0.53)) * 0.78 + nz(P * 1.4 + 0.7) * 0.3;
            pal = mix(uPatA, uPatB, smoothstep(0.34, 0.4, n) * (1.0 - vSock)) * mix(0.97, 1.03, hue);
          #elif FUR_PAT == 4
            // galaxy: night-sky fleece, nebula clouds that glow a little, twinkling specks on the tips
            float n1 = nz(P * 0.5 + 0.21), n2 = nz(P * 0.95 + 0.63);
            pal = mix(uPatA, uPatB, smoothstep(0.15, 0.75, n1));
            pal = mix(pal, uPatC, smoothstep(0.5, 0.85, n2) * 0.85);
            pal = mix(pal, vec3(0.22, 0.6, 1.0), smoothstep(0.55, 0.9, n1) * (1.0 - smoothstep(0.2, 0.5, n2)) * 0.6);
            pal *= mix(0.9, 1.1, hue);
            glow = uPatC * smoothstep(0.62, 0.95, n2) * 0.25 * (1.0 - vSock);
            float sp = nz(P * 2.3 + 0.41);
            glow += vec3(1.0, 0.94, 1.15) * smoothstep(0.8, 0.9, sp) * smoothstep(0.35, 0.8, h) * (0.55 + 0.45 * sin(uTime * 3.1 + sp * 57.0 + P.x * 20.0)) * 3.0;
          #elif FUR_PAT == 6
            // golden: metal sheen, a moving highlight and glints that come and go
            pal = mix(uPatA, uPatB, hue * 0.6 + smoothstep(0.6, 1.0, h) * 0.4);
            pal = mix(uPatC, pal, smoothstep(0.0, 0.35, h + vSock * 0.4));
            // metal: deeper shade, a hot highlight and the sky caught on top
            pal *= mix(0.55, 1.12, clamp(dot(N, uSunDir) * 0.5 + 0.5, 0.0, 1.0));
            float spec = pow(max(dot(N, normalize(uSunDir + V)), 0.0), 6.0);
            glow = mix(uPatA, vec3(1.0), 0.45) * spec * 1.1 * smoothstep(0.25, 1.0, h);
            glow += vec3(1.0, 0.93, 0.72) * smoothstep(0.5, 0.9, N.y) * 0.3 * h;
            // a shine that sweeps over the body every couple of seconds
            glow += vec3(1.0, 0.95, 0.75) * (1.0 - smoothstep(0.0, 0.07, abs(fract(P.y * 0.9 + P.z * 0.45 - uTime * 0.42) - 0.5))) * 0.7 * smoothstep(0.2, 0.8, h);
            glow += uPatB * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.0) * 0.35;
            float gl = nz(P * 2.7 + 1.31);
            glow += vec3(1.6, 1.4, 0.95) * smoothstep(0.78, 0.88, gl) * smoothstep(0.35, 0.8, h) * (0.45 + 0.55 * sin(uTime * 4.0 + gl * 71.0)) * 3.2;
          #endif
          // uPat < 1 while a mutation is still washing over the foal, head first, with a bright front
          float k = clamp((1.16 - P.y) / 1.16, 0.0, 1.0), fr = uPat * 1.3 - 0.15;
          float shown = smoothstep(k - 0.04, k + 0.04, fr);
          albedo = mix(albedo, pal, shown);
          glow *= shown;
          wave = (1.0 - smoothstep(0.0, 0.06, abs(k - fr))) * step(0.001, uPat) * (1.0 - step(0.999, uPat));
        }
        #endif
        float ao = mix(uAOMin, 1.0, clamp(vAO, 0.0, 1.0));
        float depth = mix(uRootDark, 1.0, pow(h, 0.65));
        vec3 lit = softLight(N, ao, 0.55);
        vec3 col = albedo * lit * depth;
        col *= mix(mix(0.95, 1.05, tuft), 1.0, vSock) * mix(0.94, 1.07, cloud);
        // deep fleece is more saturated than the tips
        col = mix(col * vec3(0.9, 0.86, 1.02), col, smoothstep(0.1, 0.9, ao * depth));
        #ifdef FUR_STARS
          col = mix(col, col * 0.6 + uGlowCol * 0.62, vGlow * vGlow * 0.5);
        #endif
        col += glow + wave * vec3(1.5, 1.3, 1.9);
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float f = 1.0 - ndv;
        // soft pale veil over the whole lobe, then a thin white halo at the true silhouette
        col += uRimCol * mix(albedo, vec3(1.0), 0.5) * pow(f, 2.0) * uVeil * ao;
        float up = 0.6 + 0.4 * clamp(N.y * 0.5 + 0.5 + dot(N, uSunDir) * 0.5, 0.0, 1.0);
        float rim = smoothstep(uRimPow, 1.0, f) * smoothstep(0.2, 0.75, h) * up * mix(0.3, 1.0, ao) * (1.0 - 0.75 * vSock);
        rim = clamp(rim * uRim, 0.0, 1.0);
        col = mix(col, uRimCol * 1.4, rim);
        a = max(a, smoothstep(0.25, 0.7, rim));
        gl_FragColor = vec4(col, a);
      }`,
  });
  return ((s.name = e === !0 ? "furShell" : e ? "furHalo" : "fur"), s);
}
function UF(i, t) {
  let e = {},
    n = {
      ...Si,
      uCol: {
        value: wi(16777215),
      },
    },
    s = "col = uCol * softLight(N, ao, 0.45);";
  switch (i) {
    case "face":
      ((n.uCol.value = wi(t.face)),
        (s = `
        vec3 alb = mix(uCol, vec3(0.97, 0.5, 0.52), vTint * 0.62) * vec3(1.05, 0.985, 0.985);
        alb *= mix(vec3(1.0), vec3(0.98, 0.84, 0.82), vSocket);
        ao = mix(0.62, 1.0, ao);
        col = alb * softLight(N, ao, 0.7);
        float f = 1.0 - ndv;
        col += vec3(1.0, 0.92, 0.9) * pow(f, 3.0) * 0.16;
        vec3 H = normalize(uSunDir + V);
        col += vec3(1.0) * pow(max(dot(N, H), 0.0), 26.0) * 0.07;`));
      break;
    case "eye":
      ((n.uCol.value = wi(723214)),
        (e.VIEWN = 1),
        (s = `
        col = uCol * 0.8;
        vec3 VN = normalize(vViewN);
        float low = smoothstep(0.1, 0.9, -VN.y + 0.25);
        col += vec3(0.20, 0.17, 0.22) * low * low * 0.6;
        col += vec3(0.42, 0.42, 0.48) * pow(1.0 - ndv, 3.0) * 0.5;
        float m1 = smoothstep(0.98, 0.987, dot(VN, normalize(vec3(0.1, 0.42, 0.9))));
        float m2 = smoothstep(0.993, 0.996, dot(VN, normalize(vec3(-0.22, -0.3, 0.92))));
        col += vec3(1.5) * m1 + vec3(0.8) * m2;`));
      break;
    case "mouth":
      ((n.uCol.value = wi(4925992)), (s = "col = uCol * 0.8;"));
      break;
    case "earIn":
      ((n.uCol.value = wi(15833517)),
        (s = "ao = mix(0.72, 1.0, ao); col = uCol * softLight(N, ao, 0.8);"));
      break;
    case "hoof":
      ((n.uCol.value = wi(t.sock).multiplyScalar(0.8)),
        (s = "col = uCol * softLight(N, ao, 0.4);"));
      break;
    case "collar":
      ((n.uCol.value = wi(t.collar)),
        (s = `
        col = uCol * softLight(N, ao, 0.5);
        vec3 H = normalize(uSunDir + V);
        col += mix(uCol, vec3(1.0), 0.5) * pow(max(dot(N, H), 0.0), 38.0) * 0.8;
        col += mix(uCol, vec3(1.0), 0.55) * pow(1.0 - ndv, 3.0) * 0.55;`));
      break;
    case "stars":
      ((n.uCol.value = wi(t.stars || 16777215)),
        (s = `
        float sh = smoothstep(-0.35, 0.75, dot(N, uSunDir));
        col = invGrade(uCol * mix(vec3(0.97, 0.74, 0.52), vec3(1.0, 1.05, 1.15), sh));`));
      break;
    case "bib":
      ((n.uBib = {
        value: null,
      }),
        (e.BIB = 1),
        (s = `
        vec2 q = vec2((vRest.x > 0.0 ? -1.0 : 1.0) * (vRest.z - 0.05) / 0.224, (0.44 - vRest.y) / 0.224);
        vec2 e = abs(q) - vec2(0.44);
        if (length(max(e, 0.0)) > 0.05) discard;
        vec3 t = texture2D(uBib, q + 0.5).rgb;
        col = t * softLight(N, ao, 0.7);`));
      break;
  }
  let r = new ue({
    uniforms: n,
    defines: e,
    vertexShader:
      vT +
      `
      attribute float _tint, _sock;
      varying float vTint, vSocket;
      varying vec3 vViewN;
      void main(){` +
      xT +
      `
        vRest = position; vAO = _ao;
        ${i === "face" ? "vTint = _tint; vSocket = _sock;" : "vTint = 0.0; vSocket = 0.0;"}
        vViewN = normalMatrix * objectNormal;
        #ifdef BIB
        transformed += normalize(objectNormal) * 0.03;   // the cloth rides proud of the wool, or a bent neck slides a lump of it through the number
        #endif` +
      yT +
      "}",
    fragmentShader: `
      varying vec3 vWN, vWV, vRest, vViewN; varying float vAO, vTint, vSocket;
      uniform vec3 uCol;
      #ifdef BIB
      uniform sampler2D uBib;
      #endif
      ${sv}
      ${i === "stars" ? un : ""}
      void main(){
        vec3 N = normalize(vWN), V = normalize(vWV);
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float ao = clamp(vAO, 0.0, 1.0);
        vec3 col;
        ${s}
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  return ((r.name = i), r);
}
function OF(i, t) {
  if (i.userData.clearBib) return;
  ((i.userData.clearBib = !0), t.computeBoundingBox());
  let e = t.boundingBox.clone().expandByScalar(0.02),
    n = i.attributes.position,
    s = i.index,
    r = n.count,
    o = new Int32Array(r).map((u, d) => d),
    a = (u) => {
      for (; o[u] !== u;) u = o[u] = o[o[u]];
      return u;
    };
  for (let u = 0; u < s.count; u += 3) {
    let d = a(s.getX(u));
    ((o[a(s.getX(u + 1))] = d), (o[a(s.getX(u + 2))] = d));
  }
  let l = new Map(),
    c = new P();
  for (let u = 0; u < r; u++) {
    let d = a(u),
      f = l.get(d) || {
        p: new P(),
        n: 0,
      };
    (f.p.add(c.fromBufferAttribute(n, u)), f.n++, l.set(d, f));
  }
  let h = [];
  for (let u = 0; u < s.count; u += 3) {
    let d = l.get(a(s.getX(u)));
    e.containsPoint(c.copy(d.p).divideScalar(d.n)) ||
      h.push(s.getX(u), s.getX(u + 1), s.getX(u + 2));
  }
  i.setIndex(h);
}
function BF(i, t) {
  if (Kb.has(i)) return Kb.get(i);
  let e = document.createElement("canvas");
  e.width = e.height = 128;
  let n = e.getContext("2d"),
    s = "#" + t.toString(16).padStart(6, "0");
  ((n.fillStyle = "#fbfbfd"),
    n.fillRect(0, 0, 128, 128),
    (n.fillStyle = t === 16777215 ? "#d9d9e2" : s),
    n.fillRect(0, 0, 128, 14),
    n.fillRect(0, 114, 128, 14),
    n.fillRect(0, 0, 14, 128),
    n.fillRect(114, 0, 14, 128),
    (n.fillStyle = "#1d2238"),
    (n.font = "84px Lilita"),
    (n.textAlign = "center"),
    (n.textBaseline = "middle"),
    n.translate(64, 68),
    n.rotate(-0.08),
    n.fillText(String(i), 0, 0));
  let r = new $s(e);
  return (
    (r.colorSpace = Ye),
    (r.anisotropy = 4),
    (r.flipY = !1),
    (r.needsUpdate = !0),
    Kb.set(i, r),
    r
  );
}
function uT(i, t) {
  let e = i.uuid + ":" + t;
  if (jb.has(e)) return jb.get(e);
  let n = new fi();
  n.index = i.index;
  for (let r in i.attributes) n.setAttribute(r, i.attributes[r]);
  let s = new Float32Array(t);
  for (let r = 0; r < t; r++) s[r] = (r + 1) / t;
  return (
    n.setAttribute("aShell", new Ze(s, 1)),
    (n.instanceCount = t),
    jb.set(e, n),
    n
  );
}
function zF(i) {
  let t = i.geometry.attributes.position,
    e = dT.get(t);
  (e ||
    (i.computeBoundingSphere(), (e = i.boundingSphere.clone()), dT.set(t, e)),
    (i.boundingSphere = e.clone()));
}
function HF(i) {
  let t = null;
  i.traverse((e) => {
    if (!e.isSkinnedMesh) return;
    let n = e.skeleton;
    if (!t) {
      t = n;
      return;
    }
    n.bones.length === t.bones.length &&
      n.bones.every((s, r) => s === t.bones[r]) &&
      n.boneInverses.every((s, r) => s.equals(t.boneInverses[r])) &&
      (e.skeleton = t);
  });
}
export {
  loadAlpacaModels,
  FF,
  Yb,
  UF,
  OF,
  BF,
  uT,
  zF,
  HF,
  pp,
  mT,
  COAT_CATALOG,
  hT,
  mp,
  wi,
  Si,
  Xb,
  sv,
  vT,
  xT,
  yT,
  DF,
  Kb,
  jb,
  dT,
  fT,
  GF,
  VF,
  Zb,
  Ql,
  pT,
  Yn,
  initAlpacaModels,
};
export function initialize() {
  initAlpacaModels = oe(() => {
    Ue();
    Rs();
    aE();
    $y();
    mE();
    vE();
    Xh();
    Pb();
    kb();
    dp();
    zb();
    Hb();
    qb();
    Jl();
    ((pp = null), (mT = null));
    ((COAT_CATALOG = {
      1: {
        name: "Marshmallow",
        fur: 16184044,
        alt: 16774896,
        sock: 16050141,
        collar: 14825279,
        bib: 16777215,
        face: 16312031,
      },
      2: {
        name: "Golden",
        tier: "Mutation",
        pat: "gold",
        fur: 15777096,
        alt: 16767352,
        sock: 15250501,
        pa: 16232481,
        pb: 16769146,
        pc: 12085776,
        rim: 16770984,
        collar: 8011744,
        bib: 2368556,
        face: 16509135,
      },
      3: {
        name: "Cow",
        tier: "Rare",
        pat: "cow",
        fur: 16250095,
        alt: 16776440,
        sock: 15920872,
        pa: 16250095,
        pb: 3090990,
        collar: 14825279,
        bib: 14693436,
        face: 16377568,
      },
      4: {
        name: "Starlight",
        tier: "Rare",
        fur: 10460399,
        alt: 12166129,
        sock: 14663148,
        collar: 8011744,
        bib: 4026336,
        face: 16568518,
        stars: 16765518,
        player: !0,
      },
      5: {
        name: "Sunset",
        tier: "Rare",
        pat: "sunset",
        fur: 16752752,
        alt: 16748456,
        sock: 10977008,
        pa: 16757828,
        pb: 16739741,
        pc: 9067760,
        collar: 14168970,
        bib: 16106776,
        face: 16639190,
      },
      6: {
        name: "Lemon Drop",
        fur: 16047236,
        alt: 16311968,
        sock: 16313538,
        collar: 5420617,
        bib: 4567882,
        face: 16444121,
      },
      7: {
        name: "Chestnut",
        fur: 8147256,
        alt: 9199685,
        sock: 13212280,
        collar: 2981600,
        bib: 15764004,
        face: 15981771,
      },
      8: {
        name: "Galaxy",
        tier: "Mutation",
        pat: "galaxy",
        fur: 2829168,
        alt: 4863376,
        sock: 2500188,
        pa: 1842776,
        pb: 6963142,
        pc: 14835663,
        rim: 12297471,
        glow: 16743398,
        stars: 16773300,
        collar: 3723519,
        bib: 9065176,
        face: 15721723,
      },
      9: {
        name: "Smokey",
        fur: 6117732,
        alt: 7038578,
        sock: 10130851,
        collar: 9063910,
        bib: 15892400,
        face: 14274514,
      },
      10: {
        name: "Minty",
        fur: 12052175,
        alt: 13233627,
        sock: 14874092,
        collar: 2071162,
        bib: 16777215,
        face: 16246236,
      },
      11: {
        name: "Pebble",
        fur: 11776182,
        alt: 12763076,
        sock: 14473949,
        collar: 14825279,
        bib: 16777215,
        face: 15589338,
      },
      12: {
        name: "Toffee",
        fur: 13803627,
        alt: 14594434,
        sock: 15520694,
        collar: 2981600,
        bib: 16777215,
        face: 16179663,
      },
    }),
      (hT = {
        sunset: 1,
        cow: 3,
        galaxy: 4,
        gold: 6,
      }),
      (mp = [8, 2]),
      (wi = (i) => new At(i)),
      (Si = {
        uSunDir: {
          value: new P(-0.42, 0.8, 0.45).normalize(),
        },
        uSunCol: {
          value: new At(0.74, 0.7, 0.62),
        },
        uSky: {
          value: new At(0.8, 0.84, 0.98),
        },
        uGround: {
          value: new At(0.56, 0.56, 0.52),
        },
      }),
      (Xb = null));
    ((sv = `
uniform vec3 uSunDir, uSunCol, uSky, uGround;
vec3 softLight(vec3 N, float ao, float wrap){
  float d = clamp((dot(N, uSunDir) + wrap) / (1.0 + wrap), 0.0, 1.0); d *= d;
  vec3 amb = mix(uGround, uSky, N.y * 0.5 + 0.5);
  return amb * ao + uSunCol * d * mix(1.0, ao, 0.55);
}`),
      (vT = `
#include <common>
#include <skinning_pars_vertex>
attribute float _ao;
varying vec3 vWN, vWV, vRest; varying float vAO;
`),
      (xT = `
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
`),
      (yT = `
  vec4 wp = modelMatrix * vec4(transformed, 1.0);
  vWN = normalize(mat3(modelMatrix) * objectNormal);
  vWV = cameraPosition - wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
`),
      (DF = 0.6));
    Kb = new Map();
    jb = new Map();
    dT = new WeakMap();
    ((fT = new xe()),
      (GF = new nn()),
      (VF = new P()),
      (Zb = class {
        constructor(t) {
          t.updateMatrixWorld(!0);
          let e = t.getWorldQuaternion(new xe()).invert();
          ((this.b = {}),
            t.traverse((n) => {
              if (!n.isBone) return;
              let s = n.parent.getWorldQuaternion(new xe()).premultiply(e),
                r = n.getWorldQuaternion(new xe()).premultiply(e),
                o = "y",
                a = -1;
              for (let [l, c] of [
                ["x", new P(1, 0, 0)],
                ["y", new P(0, 1, 0)],
                ["z", new P(0, 0, 1)],
              ]) {
                let h = Math.abs(c.applyQuaternion(r).y);
                h > a && ((a = h), (o = l));
              }
              this.b[n.name] = {
                bone: n,
                rest: n.quaternion.clone(),
                pos: n.position.clone(),
                P: s,
                Pi: s.clone().invert(),
                up: o,
              };
            }));
        }
        rot(t, e, n, s) {
          let r = this.b[t];
          r &&
            (fT.setFromEuler(GF.set(e, n, s, "YXZ")),
            r.bone.quaternion
              .copy(r.Pi)
              .multiply(fT)
              .multiply(r.P)
              .multiply(r.rest));
        }
        scaleUp(t, e) {
          let n = this.b[t];
          n && (n.bone.scale.set(1, 1, 1), (n.bone.scale[n.up] = e));
        }
      }),
      (Ql = (i, t, e, n) => i + (t - i) * (1 - Math.exp(-e * n))),
      (pT = {
        BL: 0,
        BR: 0.12,
        FL: 0.52,
        FR: 0.64,
      }),
      (Yn = class i {
        constructor(
          t,
          {
            shells: e = 24,
            furLen: n = 0.015,
            seed: s = 1,
            lod: r = !1,
            bib: o = !1,
            halo: a = !0,
            pat: l = 1,
          } = {},
        ) {
          if (!pp) throw new Error("alpaca model not loaded");
          (Bi && (r ? ((e = 0), (a = !1)) : (e = Math.min(e, iv))),
            (this.num = t),
            (this.coat = COAT_CATALOG[t]),
            (this.root = new De()),
            (this.root.name = "alpaca" + t),
            (this.model = Hg(r ? mT : pp)),
            HF(this.model),
            this.root.add(this.model),
            (this.parts = {}),
            this.model.traverse((u) => {
              (u.isSkinnedMesh || u.isMesh) &&
                ((this.parts[u.material.name] = u),
                (u.frustumCulled = !1),
                (u.castShadow = !0),
                (u.receiveShadow = !1));
            }));
          let c = this.coat;
          this.U = {
            uFurLen: {
              value: n,
            },
            uDisp: {
              value: new P(0, -0.4, 0),
            },
            uCurl: {
              value: 0.011,
            },
            uCurlF: {
              value: 150,
            },
            uStrandScale: {
              value: 44,
            },
            uStrand: {
              value: FF(),
            },
            uFur: {
              value: wi(c.fur),
            },
            uAlt: {
              value: wi(c.alt),
            },
            uSockCol: {
              value: wi(c.sock),
            },
            uSpotCol: {
              value: wi(c.spots || 16777215),
            },
            uGlowCol: {
              value: wi(c.glow ?? 16754237),
            },
            uRimCol: {
              value: wi(c.rim ?? 16777215),
            },
            uPat: {
              value: l,
            },
            uPatA: {
              value: wi(c.pa ?? c.fur),
            },
            uPatB: {
              value: wi(c.pb ?? c.alt),
            },
            uPatC: {
              value: wi(c.pc ?? c.sock),
            },
            uTime: {
              value: 0,
            },
            uAOMin: {
              value: 0.42,
            },
            uRootDark: {
              value: 0.62,
            },
            uSoft: {
              value: 0.16,
            },
            uHueAmt: {
              value: 0.6,
            },
            uRim: {
              value: 1,
            },
            uRimPow: {
              value: 0.66,
            },
            uVeil: {
              value: 0.3,
            },
            uHaloW: {
              value: 0.0042,
            },
            uHaloCut: {
              value: 0.27,
            },
            uHaloGain: {
              value: 1.35,
            },
          };
          for (let [u, d] of Object.entries(this.parts))
            u !== "fur" && (d.material = UF(u, c));
          (this.parts.stars &&
            ((this.parts.stars.visible = !!c.stars),
            this.parts.bib &&
              OF(this.parts.stars.geometry, this.parts.bib.geometry)),
            this.parts.bib &&
              ((this.parts.bib.visible = o),
              (this.parts.bib.material.side = sn),
              o &&
                (this.parts.bib.material.uniforms.uBib.value = BF(t, c.bib))));
          let h = this.parts.fur;
          if (
            ((h.material = Yb(c, this.U, !1, Bi && r)),
            h.layers.enable(1),
            (this.shell = null),
            e > 0)
          ) {
            let u = new hs(uT(h.geometry, e), Yb(c, this.U, !0));
            ((u.name = "furShells"),
              (u.bindMode = h.bindMode),
              u.bind(h.skeleton, h.bindMatrix),
              (u.frustumCulled = !1),
              (u.castShadow = !1),
              (u.renderOrder = 1),
              h.parent.add(u),
              u.position.copy(h.position),
              u.quaternion.copy(h.quaternion),
              u.scale.copy(h.scale),
              (this.shell = u));
          }
          if (a) {
            let u = new hs(h.geometry, Yb(c, this.U, "halo"));
            ((u.name = "furHalo"),
              (u.bindMode = h.bindMode),
              u.bind(h.skeleton, h.bindMatrix),
              (u.frustumCulled = !1),
              (u.castShadow = !1),
              h.parent.add(u),
              u.position.copy(h.position),
              u.quaternion.copy(h.quaternion),
              u.scale.copy(h.scale));
          }
          ((this.rig = new Zb(this.model)),
            this.model.updateMatrixWorld(!0),
            this.model.traverse((u) => {
              u.isSkinnedMesh && zF(u);
            }),
            (this.restRig = fE(this.rig)),
            (this.jump = new qg(this)),
            (this.t = Math.random() * 10),
            (this.phase = Math.random()),
            (this.speed = 0),
            (this.target = {
              speed: 0,
              dash: 0,
              joy: 0,
              sad: 0,
              walk: 0,
              rest: 0,
            }),
            (this.w = {
              run: 0,
              dash: 0,
              joy: 0,
              sad: 0,
              walk: 0,
              restF: 0,
              restB: 0,
              restLean: 0,
            }),
            (this.look = {
              yaw: 0,
              pitch: 0,
              ty: 0,
              tp: 0,
              next: 1,
            }),
            (this.faceYaw = 0),
            (this.facePitch = 0),
            (this.faceRoll = 0),
            (this.earLift = 0),
            (this.blink = {
              next: 1 + Math.random() * 3,
              t: -1,
            }),
            (this.ear = {
              next: 2 + Math.random() * 3,
              t: -1,
              side: 1,
            }),
            (this.nap = {
              k: 0,
              goal: 0,
              next: 5,
            }),
            (this.dispV = new P()),
            (this.disp = new P(0, -0.4, 0)),
            (this.lastPos = new P()),
            (this.lastVel = new P()),
            (this.hop = 0),
            (this.tier = null),
            (this.stall = null),
            (this.run = null),
            (this.onStep = null),
            i.dress?.(this));
        }
        set(t) {
          return (Object.assign(this.target, t), this);
        }
        setShells(t) {
          this.shell && (this.shell.geometry = uT(this.parts.fur.geometry, t));
        }
        skip(t) {
          wb(this.w, this.target, t);
        }
        update(t) {
          let e = this.target,
            n = this.w,
            s = this.rig;
          this.t += t;
          let r = this.t;
          ((this.U.uTime.value = r),
            (n.run = Ql(n.run, Math.min(1, e.speed), 5, t)),
            (n.dash = Ql(n.dash, e.dash, 6, t)),
            (n.joy = Ql(n.joy, e.joy, 5, t)),
            (n.sad = Ql(n.sad, e.sad, 3, t)),
            (n.walk = Ql(n.walk, e.walk, 5, t)),
            wb(n, e, t));
          let o = this.jump.step(t),
            a = Math.max(0, 1 - n.run - n.walk),
            l = {},
            c = (it, et, st, W, Y = 1) => {
              let j = l[it] || (l[it] = [0, 0, 0]);
              ((j[0] += et * Y), (j[1] += st * Y), (j[2] += W * Y));
            },
            h = Math.sin(r * 2);
          (c("chest", h * 0.018, 0, 0, a), c("neck", -h * 0.02, 0, 0, a));
          let u = this.look;
          ((u.next -= t),
            u.next <= 0 &&
              ((u.ty = (Math.random() - 0.5) * 0.9),
              (u.tp = (Math.random() - 0.6) * 0.35),
              (u.next = 1.6 + Math.random() * 2.6)),
            (u.yaw = Ql(u.yaw, u.ty, 3, t)),
            (u.pitch = Ql(u.pitch, u.tp, 3, t)));
          let d = u.yaw + this.faceYaw,
            f = u.pitch + this.facePitch;
          (c("neck", f * 0.4, d * 0.4, 0, a),
            c("head", f * 0.6, d * 0.6, this.faceRoll, a));
          let p = this.ear;
          ((p.next -= t),
            p.next <= 0 &&
              ((p.t = 0),
              (p.side = Math.random() < 0.5 ? 1 : -1),
              (p.next = 1.5 + Math.random() * 3.5)),
            p.t >= 0 && ((p.t += t), p.t > 0.35 && (p.t = -1)));
          let m = p.t >= 0 ? Math.sin((p.t / 0.35) * Math.PI) : 0;
          (c(
            "earL",
            this.earLift - 0.08 - m * 0.5 * (p.side > 0),
            0,
            -0.1 - m * 0.25 * (p.side > 0),
            a,
          ),
            c(
              "earR",
              this.earLift - 0.08 - m * 0.5 * (p.side < 0),
              0,
              0.1 + m * 0.25 * (p.side < 0),
              a,
            ),
            c(
              "tail",
              Math.sin(r * 1.7) * 0.12,
              Math.sin(r * 2.3) * 0.25,
              0,
              a,
            ));
          let g =
              n.walk > 0.5 && n.run < 0.2
                ? 1.55
                : 2.15 + 0.9 * Math.min(1.4, e.speed) + 0.7 * n.dash,
            v = this.phase;
          this.phase =
            (this.phase + t * g * (n.run + n.walk > 0.02 ? 1 : 0)) % 1;
          let x = this.phase * Math.PI * 2,
            b = n.run * (1 - (o?.w ?? 0)),
            y = n.walk * (1 - n.run) * (1 - (o?.w ?? 0));
          for (let [it, et] of Object.entries(pT)) {
            let st = x - et * Math.PI * 2,
              W = Math.sin(st),
              Y = Math.max(0, Math.cos(st)),
              j = it[0] === "F";
            (c(
              "up" + it,
              -W * (j ? 0.72 : 0.62),
              0,
              0,
              b * (1 + 0.25 * n.dash),
            ),
              c("lo" + it, Y * (j ? 1.1 : 0.75), 0, 0, b));
            let Mt =
              x -
              {
                BL: 0,
                FR: 0.5,
                BR: 0.5,
                FL: 0,
              }[it] *
                Math.PI *
                2 -
              (j ? 0.25 : 0) * Math.PI;
            (c("up" + it, -Math.sin(Mt) * 0.32, 0, 0, y),
              c("lo" + it, Math.max(0, Math.cos(Mt)) * 0.55, 0, 0, y));
          }
          if (
            (c("body", Math.sin(x + 1.2) * 0.1, 0, 0, b),
            c("chest", -0.06 - 0.12 * n.dash, 0, 0, b),
            c("neck", 0.18 + Math.sin(x + 2.2) * 0.09 + 0.2 * n.dash, 0, 0, b),
            c(
              "head",
              -0.22 - Math.sin(x + 2.2) * 0.08 - 0.12 * n.dash,
              0,
              0,
              b,
            ),
            c(
              "earL",
              -0.55 - 0.35 * n.dash + Math.sin(x * 2) * 0.12,
              0,
              0.12,
              b,
            ),
            c(
              "earR",
              -0.55 - 0.35 * n.dash + Math.sin(x * 2 + 0.6) * 0.12,
              0,
              -0.12,
              b,
            ),
            c("tail", -0.6 + Math.sin(x * 2) * 0.2, Math.sin(x) * 0.3, 0, b),
            c("body", Math.sin(x) * 0.03, 0, Math.sin(x) * 0.03, y),
            c("neck", Math.sin(x * 2) * 0.05, 0, 0, y),
            c("earL", -0.15, 0, 0, y),
            c("earR", -0.15, 0, 0, y),
            this.onStep && b > 0.4)
          )
            for (let [it, et] of Object.entries(pT)) {
              let st = (v - et + 1) % 1,
                W = (this.phase - et + 1) % 1;
              st < 0.75 && W >= 0.75 && this.onStep(it);
            }
          let w =
            b * (0.045 + 0.03 * n.dash) * Math.max(0, Math.sin(x * 2 + 0.6)) +
            y * 0.012 * Math.abs(Math.sin(x * 2));
          this.hop = w;
          let S = o ? o.joy : 0;
          (c("neck", -0.15 * S, 0, 0, n.joy),
            c("head", -0.25 * S, Math.sin(r * 3.5) * 0.2, 0, n.joy),
            c("earL", 0.1, 0, -0.35 * S, n.joy),
            c("earR", 0.1, 0, 0.35 * S, n.joy),
            c("tail", -0.7, Math.sin(r * 14) * 0.5, 0, n.joy),
            c("neck", 0.2, 0, 0, n.sad),
            c("head", 0.24, 0, 0.06, n.sad),
            c("earL", 0.42, 0, -0.2, n.sad),
            c("earR", 0.42, 0, 0.2, n.sad),
            c("tail", 0.5, 0, 0, n.sad));
          let E = pE(this, c, t),
            _ = VE(this, c, t),
            A = this.stall
              ? OE(this, l, c, t)
              : this.skill
                ? ZE(this, l, c)
                : this.foal
                  ? CE(this, c, t)
                  : ME(this, c, t),
            T = IE(this, c, t),
            N = iT(this, l, c, t),
            C = o?.y ?? 0,
            I =
              w +
              C +
              h * 0.002 * a -
              E.sink +
              E.breath +
              A.lift +
              T.lift +
              N.lift,
            L =
              1 +
              (w * 0.8 - 0.02 * n.dash) +
              (o ? o.sq * o.w : 0) +
              (A.sq ?? 0);
          o?.pose(l, c, I, L - 1);
          for (let it in s.b) {
            let et = l[it];
            et ? s.rot(it, et[0], et[1], et[2]) : s.rot(it, 0, 0, 0);
          }
          ((this.model.position.y = I), (this.model.position.z = A.z + T.z));
          let k = s.b.body;
          k &&
            k.bone.scale.set(1 / Math.sqrt(L), L, (A.long ?? 1) / Math.sqrt(L));
          let B = this.blink;
          ((B.next -= t),
            B.next <= 0 && ((B.t = 0), (B.next = 2 + Math.random() * 3.5)));
          let H = 1;
          (B.t >= 0 &&
            ((B.t += t),
            (H = 1 - Math.sin(Math.min(1, B.t / 0.16) * Math.PI) * 0.92),
            B.t > 0.16 && (B.t = -1)),
            n.joy > 0.5 && (H = Math.min(H, 0.25 + 0.75 * (1 - n.joy))),
            o && (H = Math.min(H, 1 + (o.eye - 1) * o.w)),
            (H = Math.min(H, E.eye, A.eye, T.eye, N.eye, _)),
            s.scaleUp("eyeL", H),
            s.scaleUp("eyeR", H),
            this.root.updateMatrixWorld());
          let q = VF.setFromMatrixPosition(this.root.matrixWorld),
            z = q.clone().sub(this.lastPos).divideScalar(Math.max(t, 0.001));
          this.lastPos.lengthSq() === 0 && z.set(0, 0, 0);
          let G = z.clone().sub(this.lastVel).divideScalar(Math.max(t, 0.001));
          (this.lastPos.copy(q), this.lastVel.copy(z));
          let O = new P(0, -0.45, 0)
              .addScaledVector(G, -0.012)
              .addScaledVector(z, -0.02),
            $ = w - E.sink + C + A.lift;
          ((O.y -= (($ - this.prevHop || 0) / Math.max(t, 0.001)) * 0.5),
            (this.prevHop = $),
            O.length() > 1 && O.setLength(1),
            this.dispV
              .addScaledVector(O.sub(this.disp), 60 * t)
              .multiplyScalar(Math.exp(-9 * t)),
            this.disp.addScaledVector(this.dispV, t));
          let K = new xe();
          (this.parts.fur.getWorldQuaternion(K).invert(),
            this.U.uDisp.value.copy(this.disp).applyQuaternion(K));
        }
      }));
  });
}
