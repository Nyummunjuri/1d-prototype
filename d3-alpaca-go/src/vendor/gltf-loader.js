// vendor/gltf-loader — recovered from Alpaca Go v1; edit this source directly.
// initialize() is scheduled by src/main.js to retain original startup order.
import { oe } from "../platform/bundle-helpers.js";
import {
  $e,
  $l,
  $n,
  At,
  Bh,
  De,
  Di,
  Dl,
  Dn,
  El,
  Es,
  Fi,
  Fl,
  Ge,
  Gt,
  Ia,
  Ji,
  Ki,
  Ks,
  Mn,
  Mr,
  Oe,
  P,
  Pg,
  Ph,
  Qe,
  Qr,
  Re,
  Ro,
  Sa,
  Se,
  Sr,
  Tl,
  Tn,
  Ts,
  Ue,
  Ui,
  Ul,
  Wn,
  Ws,
  Wt,
  Ye,
  Yr,
  Ys,
  Yt,
  Ze,
  Zi,
  Zr,
  Zt,
  _e,
  as,
  cn,
  cs,
  hs,
  ii,
  ni,
  pi,
  qe,
  sn,
  to,
  wa,
  wh,
  wr,
  xa,
  xe,
  ya,
  yt,
} from "./three-runtime.js";
var zg,
  $y,
  Gg,
  Ce,
  Ky,
  jy,
  Zy,
  Jy,
  Qy,
  tb,
  eb,
  nb,
  ib,
  sb,
  rb,
  ob,
  ab,
  lb,
  cb,
  hb,
  Vg,
  ub,
  oE,
  rp,
  nE,
  db,
  fb,
  pb,
  mb,
  Wg,
  gN,
  gb,
  Js,
  Wh,
  iE,
  sE,
  qy,
  vb,
  ka,
  vN,
  Xy,
  wN,
  yb,
  aE;
function Bg(i, t = !1) {
  let e = i[0].index !== null,
    n = new Set(Object.keys(i[0].attributes)),
    s = new Set(Object.keys(i[0].morphAttributes)),
    r = {},
    o = {},
    a = i[0].morphTargetsRelative,
    l = new Zt(),
    c = 0;
  for (let h = 0; h < i.length; ++h) {
    let u = i[h],
      d = 0;
    if (e !== (u.index !== null))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            h +
            ". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.",
        ),
        null
      );
    for (let f in u.attributes) {
      if (!n.has(f))
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              h +
              '. All geometries must have compatible attributes; make sure "' +
              f +
              '" attribute exists among all geometries, or in none of them.',
          ),
          null
        );
      (r[f] === void 0 && (r[f] = []), r[f].push(u.attributes[f]), d++);
    }
    if (d !== n.size)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            h +
            ". Make sure all geometries have the same number of attributes.",
        ),
        null
      );
    if (a !== u.morphTargetsRelative)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
            h +
            ". .morphTargetsRelative must be consistent throughout all geometries.",
        ),
        null
      );
    for (let f in u.morphAttributes) {
      if (!s.has(f))
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              h +
              ".  .morphAttributes must be consistent throughout all geometries.",
          ),
          null
        );
      (o[f] === void 0 && (o[f] = []), o[f].push(u.morphAttributes[f]));
    }
    if (t) {
      let f;
      if (e) f = u.index.count;
      else if (u.attributes.position !== void 0)
        f = u.attributes.position.count;
      else
        return (
          console.error(
            "THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index " +
              h +
              ". The geometry must have either an index or a position attribute",
          ),
          null
        );
      (l.addGroup(c, f, h), (c += f));
    }
  }
  if (e) {
    let h = 0,
      u = [];
    for (let d = 0; d < i.length; ++d) {
      let f = i[d].index;
      for (let p = 0; p < f.count; ++p) u.push(f.getX(p) + h);
      h += i[d].attributes.position.count;
    }
    l.setIndex(u);
  }
  for (let h in r) {
    let u = tE(r[h]);
    if (!u)
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " +
            h +
            " attribute.",
        ),
        null
      );
    l.setAttribute(h, u);
  }
  for (let h in o) {
    let u = o[h][0].length;
    if (u !== 0) {
      ((l.morphAttributes = l.morphAttributes || {}),
        (l.morphAttributes[h] = []));
      for (let d = 0; d < u; ++d) {
        let f = [];
        for (let m = 0; m < o[h].length; ++m) f.push(o[h][m][d]);
        let p = tE(f);
        if (!p)
          return (
            console.error(
              "THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the " +
                h +
                " morphAttribute.",
            ),
            null
          );
        l.morphAttributes[h].push(p);
      }
    }
  }
  return l;
}
function tE(i) {
  let t,
    e,
    n,
    s = -1,
    r = 0;
  for (let c = 0; c < i.length; ++c) {
    let h = i[c];
    if ((t === void 0 && (t = h.array.constructor), t !== h.array.constructor))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.",
        ),
        null
      );
    if ((e === void 0 && (e = h.itemSize), e !== h.itemSize))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.",
        ),
        null
      );
    if ((n === void 0 && (n = h.normalized), n !== h.normalized))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.",
        ),
        null
      );
    if ((s === -1 && (s = h.gpuType), s !== h.gpuType))
      return (
        console.error(
          "THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.",
        ),
        null
      );
    r += h.count * e;
  }
  let o = new t(r),
    a = new Gt(o, e, n),
    l = 0;
  for (let c = 0; c < i.length; ++c) {
    let h = i[c];
    if (h.isInterleavedBufferAttribute) {
      let u = l / e;
      for (let d = 0, f = h.count; d < f; d++)
        for (let p = 0; p < e; p++) {
          let m = h.getComponent(d, p);
          a.setComponent(d + u, p, m);
        }
    } else o.set(h.array, l);
    l += h.count * e;
  }
  return (s !== void 0 && (a.gpuType = s), a);
}
function Wy(i, t) {
  if (t === Pg)
    return (
      console.warn(
        "THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles.",
      ),
      i
    );
  if (t === $l || t === Bh) {
    let e = i.getIndex();
    if (e === null) {
      let r = [],
        o = i.getAttribute("position");
      if (o !== void 0) {
        for (let a = 0; a < o.count; a++) r.push(a);
        (i.setIndex(r), (e = i.getIndex()));
      } else
        return (
          console.error(
            "THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible.",
          ),
          i
        );
    }
    let n = e.count - 2,
      s = [];
    if (t === $l)
      for (let r = 1; r <= n; r++)
        (s.push(e.getX(0)), s.push(e.getX(r)), s.push(e.getX(r + 1)));
    else
      for (let r = 0; r < n; r++)
        r % 2 === 0
          ? (s.push(e.getX(r)), s.push(e.getX(r + 1)), s.push(e.getX(r + 2)))
          : (s.push(e.getX(r + 2)), s.push(e.getX(r + 1)), s.push(e.getX(r)));
    return (
      s.length / 3 !== n &&
        console.error(
          "THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.",
        ),
      i.setIndex(s),
      i.clearGroups(),
      i
    );
  } else
    return (
      console.error(
        "THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",
        t,
      ),
      i
    );
}
function Hg(i) {
  let t = new Map(),
    e = new Map(),
    n = i.clone();
  return (
    eE(i, n, function (s, r) {
      (t.set(r, s), e.set(s, r));
    }),
    n.traverse(function (s) {
      if (!s.isSkinnedMesh) return;
      let r = s,
        o = t.get(s),
        a = o.skeleton.bones;
      ((r.skeleton = o.skeleton.clone()),
        r.bindMatrix.copy(o.bindMatrix),
        (r.skeleton.bones = a.map(function (l) {
          return e.get(l);
        })),
        r.bind(r.skeleton, r.bindMatrix));
    }),
    n
  );
}
function eE(i, t, e) {
  e(i, t);
  for (let n = 0; n < i.children.length; n++)
    eE(i.children[n], t.children[n], e);
}
function mN() {
  let i = {};
  return {
    get: function (t) {
      return i[t];
    },
    add: function (t, e) {
      i[t] = e;
    },
    remove: function (t) {
      delete i[t];
    },
    removeAll: function () {
      i = {};
    },
  };
}
function Un(i, t, e) {
  let n = i.json.materials[t];
  return n.extensions && n.extensions[e] ? n.extensions[e] : null;
}
function xN(i) {
  return (
    i.DefaultMaterial === void 0 &&
      (i.DefaultMaterial = new Ys({
        color: 16777215,
        emissive: 0,
        metalness: 1,
        roughness: 1,
        transparent: !1,
        depthTest: !0,
        side: Ts,
      })),
    i.DefaultMaterial
  );
}
function Yl(i, t, e) {
  for (let n in e.extensions)
    i[n] === void 0 &&
      ((t.userData.gltfExtensions = t.userData.gltfExtensions || {}),
      (t.userData.gltfExtensions[n] = e.extensions[n]));
}
function io(i, t) {
  t.extras !== void 0 &&
    (typeof t.extras == "object"
      ? Object.assign(i.userData, t.extras)
      : console.warn(
          "THREE.GLTFLoader: Ignoring primitive type .extras, " + t.extras,
        ));
}
function yN(i, t, e) {
  let n = !1,
    s = !1,
    r = !1;
  for (let c = 0, h = t.length; c < h; c++) {
    let u = t[c];
    if (
      (u.POSITION !== void 0 && (n = !0),
      u.NORMAL !== void 0 && (s = !0),
      u.COLOR_0 !== void 0 && (r = !0),
      n && s && r)
    )
      break;
  }
  if (!n && !s && !r) return Promise.resolve(i);
  let o = [],
    a = [],
    l = [];
  for (let c = 0, h = t.length; c < h; c++) {
    let u = t[c];
    if (n) {
      let d =
        u.POSITION !== void 0
          ? e.getDependency("accessor", u.POSITION)
          : i.attributes.position;
      o.push(d);
    }
    if (s) {
      let d =
        u.NORMAL !== void 0
          ? e.getDependency("accessor", u.NORMAL)
          : i.attributes.normal;
      a.push(d);
    }
    if (r) {
      let d =
        u.COLOR_0 !== void 0
          ? e.getDependency("accessor", u.COLOR_0)
          : i.attributes.color;
      l.push(d);
    }
  }
  return Promise.all([Promise.all(o), Promise.all(a), Promise.all(l)]).then(
    function (c) {
      let h = c[0],
        u = c[1],
        d = c[2];
      return (
        n && (i.morphAttributes.position = h),
        s && (i.morphAttributes.normal = u),
        r && (i.morphAttributes.color = d),
        (i.morphTargetsRelative = !0),
        i
      );
    },
  );
}
function bN(i, t) {
  if ((i.updateMorphTargets(), t.weights !== void 0))
    for (let e = 0, n = t.weights.length; e < n; e++)
      i.morphTargetInfluences[e] = t.weights[e];
  if (t.extras && Array.isArray(t.extras.targetNames)) {
    let e = t.extras.targetNames;
    if (i.morphTargetInfluences.length === e.length) {
      i.morphTargetDictionary = {};
      for (let n = 0, s = e.length; n < s; n++)
        i.morphTargetDictionary[e[n]] = n;
    } else
      console.warn(
        "THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.",
      );
  }
}
function _N(i) {
  let t,
    e = i.extensions && i.extensions[Ce.KHR_DRACO_MESH_COMPRESSION];
  if (
    (e
      ? (t = "draco:" + e.bufferView + ":" + e.indices + ":" + Yy(e.attributes))
      : (t = i.indices + ":" + Yy(i.attributes) + ":" + i.mode),
    i.targets !== void 0)
  )
    for (let n = 0, s = i.targets.length; n < s; n++)
      t += ":" + Yy(i.targets[n]);
  return t;
}
function Yy(i) {
  let t = "",
    e = Object.keys(i).sort();
  for (let n = 0, s = e.length; n < s; n++) t += e[n] + ":" + i[e[n]] + ";";
  return t;
}
function xb(i) {
  switch (i) {
    case Int8Array:
      return 1 / 127;
    case Uint8Array:
      return 1 / 255;
    case Int16Array:
      return 1 / 32767;
    case Uint16Array:
      return 1 / 65535;
    default:
      throw new Error(
        "THREE.GLTFLoader: Unsupported normalized accessor component type.",
      );
  }
}
function MN(i) {
  return i.search(/\.jpe?g($|\?)/i) > 0 || i.search(/^data\:image\/jpeg/) === 0
    ? "image/jpeg"
    : i.search(/\.webp($|\?)/i) > 0 || i.search(/^data\:image\/webp/) === 0
      ? "image/webp"
      : i.search(/\.ktx2($|\?)/i) > 0 || i.search(/^data\:image\/ktx2/) === 0
        ? "image/ktx2"
        : "image/png";
}
function SN(i, t, e) {
  let n = t.attributes,
    s = new Dn();
  if (n.POSITION !== void 0) {
    let a = e.json.accessors[n.POSITION],
      l = a.min,
      c = a.max;
    if (l !== void 0 && c !== void 0) {
      if (
        (s.set(new P(l[0], l[1], l[2]), new P(c[0], c[1], c[2])), a.normalized)
      ) {
        let h = xb(Wh[a.componentType]);
        (s.min.multiplyScalar(h), s.max.multiplyScalar(h));
      }
    } else {
      console.warn(
        "THREE.GLTFLoader: Missing min/max properties for accessor POSITION.",
      );
      return;
    }
  } else return;
  let r = t.targets;
  if (r !== void 0) {
    let a = new P(),
      l = new P();
    for (let c = 0, h = r.length; c < h; c++) {
      let u = r[c];
      if (u.POSITION !== void 0) {
        let d = e.json.accessors[u.POSITION],
          f = d.min,
          p = d.max;
        if (f !== void 0 && p !== void 0) {
          if (
            (l.setX(Math.max(Math.abs(f[0]), Math.abs(p[0]))),
            l.setY(Math.max(Math.abs(f[1]), Math.abs(p[1]))),
            l.setZ(Math.max(Math.abs(f[2]), Math.abs(p[2]))),
            d.normalized)
          ) {
            let m = xb(Wh[d.componentType]);
            l.multiplyScalar(m);
          }
          a.max(l);
        } else
          console.warn(
            "THREE.GLTFLoader: Missing min/max properties for accessor POSITION.",
          );
      }
    }
    s.expandByVector(a);
  }
  i.boundingBox = s;
  let o = new Qe();
  (s.getCenter(o.center),
    (o.radius = s.min.distanceTo(s.max) / 2),
    (i.boundingSphere = o));
}
function rE(i, t, e) {
  let n = t.attributes,
    s = [];
  function r(o, a) {
    return e.getDependency("accessor", o).then(function (l) {
      i.setAttribute(a, l);
    });
  }
  for (let o in n) {
    let a = vb[o] || o.toLowerCase();
    a in i.attributes || s.push(r(n[o], a));
  }
  if (t.indices !== void 0 && !i.index) {
    let o = e.getDependency("accessor", t.indices).then(function (a) {
      i.setIndex(a);
    });
    s.push(o);
  }
  return (
    Se.workingColorSpace !== Wn &&
      "COLOR_0" in n &&
      console.warn(
        `THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Se.workingColorSpace}" not supported.`,
      ),
    io(i, t),
    SN(i, t, e),
    Promise.all(s).then(function () {
      return t.targets !== void 0 ? yN(i, t.targets, e) : i;
    })
  );
}
export {
  Bg,
  tE,
  Wy,
  zg,
  Hg,
  eE,
  $y,
  mN,
  Un,
  xN,
  Yl,
  io,
  yN,
  bN,
  _N,
  Yy,
  xb,
  MN,
  SN,
  rE,
  Gg,
  Ce,
  Ky,
  jy,
  Zy,
  Jy,
  Qy,
  tb,
  eb,
  nb,
  ib,
  sb,
  rb,
  ob,
  ab,
  lb,
  cb,
  hb,
  Vg,
  ub,
  oE,
  rp,
  nE,
  db,
  fb,
  pb,
  mb,
  Wg,
  gN,
  gb,
  Js,
  Wh,
  iE,
  sE,
  qy,
  vb,
  ka,
  vN,
  Xy,
  wN,
  yb,
  aE,
};
export function initialize() {
  zg = oe(() => {
    Ue();
  });
  $y = oe(() => {
    Ue();
  });
  aE = oe(() => {
    Ue();
    zg();
    $y();
    Gg = class extends ii {
      constructor(t) {
        (super(t),
          (this.dracoLoader = null),
          (this.ktx2Loader = null),
          (this.meshoptDecoder = null),
          (this.pluginCallbacks = []),
          this.register(function (e) {
            return new Jy(e);
          }),
          this.register(function (e) {
            return new Qy(e);
          }),
          this.register(function (e) {
            return new lb(e);
          }),
          this.register(function (e) {
            return new cb(e);
          }),
          this.register(function (e) {
            return new hb(e);
          }),
          this.register(function (e) {
            return new eb(e);
          }),
          this.register(function (e) {
            return new nb(e);
          }),
          this.register(function (e) {
            return new ib(e);
          }),
          this.register(function (e) {
            return new sb(e);
          }),
          this.register(function (e) {
            return new Zy(e);
          }),
          this.register(function (e) {
            return new rb(e);
          }),
          this.register(function (e) {
            return new tb(e);
          }),
          this.register(function (e) {
            return new ab(e);
          }),
          this.register(function (e) {
            return new ob(e);
          }),
          this.register(function (e) {
            return new Ky(e);
          }),
          this.register(function (e) {
            return new Vg(e, Ce.EXT_MESHOPT_COMPRESSION);
          }),
          this.register(function (e) {
            return new Vg(e, Ce.KHR_MESHOPT_COMPRESSION);
          }),
          this.register(function (e) {
            return new ub(e);
          }));
      }
      load(t, e, n, s) {
        let r = this,
          o;
        if (this.resourcePath !== "") o = this.resourcePath;
        else if (this.path !== "") {
          let c = Ks.extractUrlBase(t);
          o = Ks.resolveURL(c, this.path);
        } else o = Ks.extractUrlBase(t);
        this.manager.itemStart(t);
        let a = function (c) {
            (s ? s(c) : console.error(c),
              r.manager.itemError(t),
              r.manager.itemEnd(t));
          },
          l = new Zi(this.manager);
        (l.setPath(this.path),
          l.setResponseType("arraybuffer"),
          l.setRequestHeader(this.requestHeader),
          l.setWithCredentials(this.withCredentials),
          l.load(
            t,
            function (c) {
              try {
                r.parse(
                  c,
                  o,
                  function (h) {
                    (e(h), r.manager.itemEnd(t));
                  },
                  a,
                );
              } catch (h) {
                a(h);
              }
            },
            n,
            a,
          ));
      }
      setDRACOLoader(t) {
        return ((this.dracoLoader = t), this);
      }
      setKTX2Loader(t) {
        return ((this.ktx2Loader = t), this);
      }
      setMeshoptDecoder(t) {
        return ((this.meshoptDecoder = t), this);
      }
      register(t) {
        return (
          this.pluginCallbacks.indexOf(t) === -1 &&
            this.pluginCallbacks.push(t),
          this
        );
      }
      unregister(t) {
        return (
          this.pluginCallbacks.indexOf(t) !== -1 &&
            this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(t), 1),
          this
        );
      }
      parse(t, e, n, s) {
        let r,
          o = {},
          a = {},
          l = new TextDecoder();
        if (typeof t == "string") r = JSON.parse(t);
        else if (t instanceof ArrayBuffer) {
          if (l.decode(new Uint8Array(t, 0, 4)) === oE) {
            try {
              o[Ce.KHR_BINARY_GLTF] = new db(t);
            } catch (u) {
              s && s(u);
              return;
            }
            r = JSON.parse(o[Ce.KHR_BINARY_GLTF].content);
          } else r = JSON.parse(l.decode(t));
        } else r = t;
        if (r.asset === void 0 || r.asset.version[0] < 2) {
          s &&
            s(
              new Error(
                "THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported.",
              ),
            );
          return;
        }
        let c = new yb(r, {
          path: e || this.resourcePath || "",
          crossOrigin: this.crossOrigin,
          requestHeader: this.requestHeader,
          manager: this.manager,
          ktx2Loader: this.ktx2Loader,
          meshoptDecoder: this.meshoptDecoder,
        });
        c.fileLoader.setRequestHeader(this.requestHeader);
        for (let h = 0; h < this.pluginCallbacks.length; h++) {
          let u = this.pluginCallbacks[h](c);
          (u.name ||
            console.error(
              "THREE.GLTFLoader: Invalid plugin found: missing name",
            ),
            (a[u.name] = u),
            (o[u.name] = !0));
        }
        if (r.extensionsUsed)
          for (let h = 0; h < r.extensionsUsed.length; ++h) {
            let u = r.extensionsUsed[h],
              d = r.extensionsRequired || [];
            switch (u) {
              case Ce.KHR_MATERIALS_UNLIT:
                o[u] = new jy();
                break;
              case Ce.KHR_DRACO_MESH_COMPRESSION:
                o[u] = new fb(r, this.dracoLoader);
                break;
              case Ce.KHR_TEXTURE_TRANSFORM:
                o[u] = new pb();
                break;
              case Ce.KHR_MESH_QUANTIZATION:
                o[u] = new mb();
                break;
              default:
                d.indexOf(u) >= 0 &&
                  a[u] === void 0 &&
                  console.warn(
                    'THREE.GLTFLoader: Unknown extension "' + u + '".',
                  );
            }
          }
        (c.setExtensions(o), c.setPlugins(a), c.parse(n, s));
      }
      parseAsync(t, e) {
        let n = this;
        return new Promise(function (s, r) {
          n.parse(t, e, s, r);
        });
      }
    };
    ((Ce = {
      KHR_BINARY_GLTF: "KHR_binary_glTF",
      KHR_DRACO_MESH_COMPRESSION: "KHR_draco_mesh_compression",
      KHR_LIGHTS_PUNCTUAL: "KHR_lights_punctual",
      KHR_MATERIALS_CLEARCOAT: "KHR_materials_clearcoat",
      KHR_MATERIALS_DISPERSION: "KHR_materials_dispersion",
      KHR_MATERIALS_IOR: "KHR_materials_ior",
      KHR_MATERIALS_SHEEN: "KHR_materials_sheen",
      KHR_MATERIALS_SPECULAR: "KHR_materials_specular",
      KHR_MATERIALS_TRANSMISSION: "KHR_materials_transmission",
      KHR_MATERIALS_IRIDESCENCE: "KHR_materials_iridescence",
      KHR_MATERIALS_ANISOTROPY: "KHR_materials_anisotropy",
      KHR_MATERIALS_UNLIT: "KHR_materials_unlit",
      KHR_MATERIALS_VOLUME: "KHR_materials_volume",
      KHR_TEXTURE_BASISU: "KHR_texture_basisu",
      KHR_TEXTURE_TRANSFORM: "KHR_texture_transform",
      KHR_MESH_QUANTIZATION: "KHR_mesh_quantization",
      KHR_MATERIALS_EMISSIVE_STRENGTH: "KHR_materials_emissive_strength",
      EXT_MATERIALS_BUMP: "EXT_materials_bump",
      EXT_TEXTURE_WEBP: "EXT_texture_webp",
      EXT_TEXTURE_AVIF: "EXT_texture_avif",
      EXT_MESHOPT_COMPRESSION: "EXT_meshopt_compression",
      KHR_MESHOPT_COMPRESSION: "KHR_meshopt_compression",
      EXT_MESH_GPU_INSTANCING: "EXT_mesh_gpu_instancing",
    }),
      (Ky = class {
        constructor(t) {
          ((this.parser = t),
            (this.name = Ce.KHR_LIGHTS_PUNCTUAL),
            (this.cache = {
              refs: {},
              uses: {},
            }));
        }
        _markDefs() {
          let t = this.parser,
            e = this.parser.json.nodes || [];
          for (let n = 0, s = e.length; n < s; n++) {
            let r = e[n];
            r.extensions &&
              r.extensions[this.name] &&
              r.extensions[this.name].light !== void 0 &&
              t._addNodeRef(this.cache, r.extensions[this.name].light);
          }
        }
        _loadLight(t) {
          let e = this.parser,
            n = "light:" + t,
            s = e.cache.get(n);
          if (s) return s;
          let r = e.json,
            l = (((r.extensions && r.extensions[this.name]) || {}).lights ||
              [])[t],
            c,
            h = new At(16777215);
          l.color !== void 0 &&
            h.setRGB(l.color[0], l.color[1], l.color[2], Wn);
          let u = l.range !== void 0 ? l.range : 0;
          switch (l.type) {
            case "directional":
              ((c = new Ul(h)),
                c.target.position.set(0, 0, -1),
                c.add(c.target));
              break;
            case "point":
              ((c = new Dl(h)), (c.distance = u));
              break;
            case "spot":
              ((c = new Fl(h)),
                (c.distance = u),
                (l.spot = l.spot || {}),
                (l.spot.innerConeAngle =
                  l.spot.innerConeAngle !== void 0 ? l.spot.innerConeAngle : 0),
                (l.spot.outerConeAngle =
                  l.spot.outerConeAngle !== void 0
                    ? l.spot.outerConeAngle
                    : Math.PI / 4),
                (c.angle = l.spot.outerConeAngle),
                (c.penumbra =
                  1 - l.spot.innerConeAngle / l.spot.outerConeAngle),
                c.target.position.set(0, 0, -1),
                c.add(c.target));
              break;
            default:
              throw new Error(
                "THREE.GLTFLoader: Unexpected light type: " + l.type,
              );
          }
          return (
            c.position.set(0, 0, 0),
            io(c, l),
            l.intensity !== void 0 && (c.intensity = l.intensity),
            (c.name = e.createUniqueName(l.name || "light_" + t)),
            (s = Promise.resolve(c)),
            e.cache.add(n, s),
            s
          );
        }
        getDependency(t, e) {
          if (t === "light") return this._loadLight(e);
        }
        createNodeAttachment(t) {
          let e = this,
            n = this.parser,
            r = n.json.nodes[t],
            a = ((r.extensions && r.extensions[this.name]) || {}).light;
          return a === void 0
            ? null
            : this._loadLight(a).then(function (l) {
                return n._getNodeRef(e.cache, a, l);
              });
        }
      }),
      (jy = class {
        constructor() {
          this.name = Ce.KHR_MATERIALS_UNLIT;
        }
        getMaterialType() {
          return Tn;
        }
        extendParams(t, e, n) {
          let s = [];
          ((t.color = new At(1, 1, 1)), (t.opacity = 1));
          let r = e.pbrMetallicRoughness;
          if (r) {
            if (Array.isArray(r.baseColorFactor)) {
              let o = r.baseColorFactor;
              (t.color.setRGB(o[0], o[1], o[2], Wn), (t.opacity = o[3]));
            }
            r.baseColorTexture !== void 0 &&
              s.push(n.assignTexture(t, "map", r.baseColorTexture, Ye));
          }
          return Promise.all(s);
        }
      }),
      (Zy = class {
        constructor(t) {
          ((this.parser = t), (this.name = Ce.KHR_MATERIALS_EMISSIVE_STRENGTH));
        }
        extendMaterialParams(t, e) {
          let n = Un(this.parser, t, this.name);
          return (
            n === null ||
              (n.emissiveStrength !== void 0 &&
                (e.emissiveIntensity = n.emissiveStrength)),
            Promise.resolve()
          );
        }
      }),
      (Jy = class {
        constructor(t) {
          ((this.parser = t), (this.name = Ce.KHR_MATERIALS_CLEARCOAT));
        }
        getMaterialType(t) {
          return Un(this.parser, t, this.name) !== null ? Ui : null;
        }
        extendMaterialParams(t, e) {
          let n = Un(this.parser, t, this.name);
          if (n === null) return Promise.resolve();
          let s = [];
          if (
            (n.clearcoatFactor !== void 0 && (e.clearcoat = n.clearcoatFactor),
            n.clearcoatTexture !== void 0 &&
              s.push(
                this.parser.assignTexture(
                  e,
                  "clearcoatMap",
                  n.clearcoatTexture,
                ),
              ),
            n.clearcoatRoughnessFactor !== void 0 &&
              (e.clearcoatRoughness = n.clearcoatRoughnessFactor),
            n.clearcoatRoughnessTexture !== void 0 &&
              s.push(
                this.parser.assignTexture(
                  e,
                  "clearcoatRoughnessMap",
                  n.clearcoatRoughnessTexture,
                ),
              ),
            n.clearcoatNormalTexture !== void 0 &&
              (s.push(
                this.parser.assignTexture(
                  e,
                  "clearcoatNormalMap",
                  n.clearcoatNormalTexture,
                ),
              ),
              n.clearcoatNormalTexture.scale !== void 0))
          ) {
            let r = n.clearcoatNormalTexture.scale;
            e.clearcoatNormalScale = new yt(r, r);
          }
          return Promise.all(s);
        }
      }),
      (Qy = class {
        constructor(t) {
          ((this.parser = t), (this.name = Ce.KHR_MATERIALS_DISPERSION));
        }
        getMaterialType(t) {
          return Un(this.parser, t, this.name) !== null ? Ui : null;
        }
        extendMaterialParams(t, e) {
          let n = Un(this.parser, t, this.name);
          return (
            n === null ||
              (e.dispersion = n.dispersion !== void 0 ? n.dispersion : 0),
            Promise.resolve()
          );
        }
      }),
      (tb = class {
        constructor(t) {
          ((this.parser = t), (this.name = Ce.KHR_MATERIALS_IRIDESCENCE));
        }
        getMaterialType(t) {
          return Un(this.parser, t, this.name) !== null ? Ui : null;
        }
        extendMaterialParams(t, e) {
          let n = Un(this.parser, t, this.name);
          if (n === null) return Promise.resolve();
          let s = [];
          return (
            n.iridescenceFactor !== void 0 &&
              (e.iridescence = n.iridescenceFactor),
            n.iridescenceTexture !== void 0 &&
              s.push(
                this.parser.assignTexture(
                  e,
                  "iridescenceMap",
                  n.iridescenceTexture,
                ),
              ),
            n.iridescenceIor !== void 0 &&
              (e.iridescenceIOR = n.iridescenceIor),
            e.iridescenceThicknessRange === void 0 &&
              (e.iridescenceThicknessRange = [100, 400]),
            n.iridescenceThicknessMinimum !== void 0 &&
              (e.iridescenceThicknessRange[0] = n.iridescenceThicknessMinimum),
            n.iridescenceThicknessMaximum !== void 0 &&
              (e.iridescenceThicknessRange[1] = n.iridescenceThicknessMaximum),
            n.iridescenceThicknessTexture !== void 0 &&
              s.push(
                this.parser.assignTexture(
                  e,
                  "iridescenceThicknessMap",
                  n.iridescenceThicknessTexture,
                ),
              ),
            Promise.all(s)
          );
        }
      }),
      (eb = class {
        constructor(t) {
          ((this.parser = t), (this.name = Ce.KHR_MATERIALS_SHEEN));
        }
        getMaterialType(t) {
          return Un(this.parser, t, this.name) !== null ? Ui : null;
        }
        extendMaterialParams(t, e) {
          let n = Un(this.parser, t, this.name);
          if (n === null) return Promise.resolve();
          let s = [];
          if (
            ((e.sheenColor = new At(0, 0, 0)),
            (e.sheenRoughness = 0),
            (e.sheen = 1),
            n.sheenColorFactor !== void 0)
          ) {
            let r = n.sheenColorFactor;
            e.sheenColor.setRGB(r[0], r[1], r[2], Wn);
          }
          return (
            n.sheenRoughnessFactor !== void 0 &&
              (e.sheenRoughness = n.sheenRoughnessFactor),
            n.sheenColorTexture !== void 0 &&
              s.push(
                this.parser.assignTexture(
                  e,
                  "sheenColorMap",
                  n.sheenColorTexture,
                  Ye,
                ),
              ),
            n.sheenRoughnessTexture !== void 0 &&
              s.push(
                this.parser.assignTexture(
                  e,
                  "sheenRoughnessMap",
                  n.sheenRoughnessTexture,
                ),
              ),
            Promise.all(s)
          );
        }
      }),
      (nb = class {
        constructor(t) {
          ((this.parser = t), (this.name = Ce.KHR_MATERIALS_TRANSMISSION));
        }
        getMaterialType(t) {
          return Un(this.parser, t, this.name) !== null ? Ui : null;
        }
        extendMaterialParams(t, e) {
          let n = Un(this.parser, t, this.name);
          if (n === null) return Promise.resolve();
          let s = [];
          return (
            n.transmissionFactor !== void 0 &&
              (e.transmission = n.transmissionFactor),
            n.transmissionTexture !== void 0 &&
              s.push(
                this.parser.assignTexture(
                  e,
                  "transmissionMap",
                  n.transmissionTexture,
                ),
              ),
            Promise.all(s)
          );
        }
      }),
      (ib = class {
        constructor(t) {
          ((this.parser = t), (this.name = Ce.KHR_MATERIALS_VOLUME));
        }
        getMaterialType(t) {
          return Un(this.parser, t, this.name) !== null ? Ui : null;
        }
        extendMaterialParams(t, e) {
          let n = Un(this.parser, t, this.name);
          if (n === null) return Promise.resolve();
          let s = [];
          ((e.thickness = n.thicknessFactor !== void 0 ? n.thicknessFactor : 0),
            n.thicknessTexture !== void 0 &&
              s.push(
                this.parser.assignTexture(
                  e,
                  "thicknessMap",
                  n.thicknessTexture,
                ),
              ),
            (e.attenuationDistance = n.attenuationDistance || 1 / 0));
          let r = n.attenuationColor || [1, 1, 1];
          return (
            (e.attenuationColor = new At().setRGB(r[0], r[1], r[2], Wn)),
            Promise.all(s)
          );
        }
      }),
      (sb = class {
        constructor(t) {
          ((this.parser = t), (this.name = Ce.KHR_MATERIALS_IOR));
        }
        getMaterialType(t) {
          return Un(this.parser, t, this.name) !== null ? Ui : null;
        }
        extendMaterialParams(t, e) {
          let n = Un(this.parser, t, this.name);
          return (
            n === null ||
              ((e.ior = n.ior !== void 0 ? n.ior : 1.5),
              e.ior === 0 && (e.ior = 1e3)),
            Promise.resolve()
          );
        }
      }),
      (rb = class {
        constructor(t) {
          ((this.parser = t), (this.name = Ce.KHR_MATERIALS_SPECULAR));
        }
        getMaterialType(t) {
          return Un(this.parser, t, this.name) !== null ? Ui : null;
        }
        extendMaterialParams(t, e) {
          let n = Un(this.parser, t, this.name);
          if (n === null) return Promise.resolve();
          let s = [];
          ((e.specularIntensity =
            n.specularFactor !== void 0 ? n.specularFactor : 1),
            n.specularTexture !== void 0 &&
              s.push(
                this.parser.assignTexture(
                  e,
                  "specularIntensityMap",
                  n.specularTexture,
                ),
              ));
          let r = n.specularColorFactor || [1, 1, 1];
          return (
            (e.specularColor = new At().setRGB(r[0], r[1], r[2], Wn)),
            n.specularColorTexture !== void 0 &&
              s.push(
                this.parser.assignTexture(
                  e,
                  "specularColorMap",
                  n.specularColorTexture,
                  Ye,
                ),
              ),
            Promise.all(s)
          );
        }
      }),
      (ob = class {
        constructor(t) {
          ((this.parser = t), (this.name = Ce.EXT_MATERIALS_BUMP));
        }
        getMaterialType(t) {
          return Un(this.parser, t, this.name) !== null ? Ui : null;
        }
        extendMaterialParams(t, e) {
          let n = Un(this.parser, t, this.name);
          if (n === null) return Promise.resolve();
          let s = [];
          return (
            (e.bumpScale = n.bumpFactor !== void 0 ? n.bumpFactor : 1),
            n.bumpTexture !== void 0 &&
              s.push(this.parser.assignTexture(e, "bumpMap", n.bumpTexture)),
            Promise.all(s)
          );
        }
      }),
      (ab = class {
        constructor(t) {
          ((this.parser = t), (this.name = Ce.KHR_MATERIALS_ANISOTROPY));
        }
        getMaterialType(t) {
          return Un(this.parser, t, this.name) !== null ? Ui : null;
        }
        extendMaterialParams(t, e) {
          let n = Un(this.parser, t, this.name);
          if (n === null) return Promise.resolve();
          let s = [];
          return (
            n.anisotropyStrength !== void 0 &&
              (e.anisotropy = n.anisotropyStrength),
            n.anisotropyRotation !== void 0 &&
              (e.anisotropyRotation = n.anisotropyRotation),
            n.anisotropyTexture !== void 0 &&
              s.push(
                this.parser.assignTexture(
                  e,
                  "anisotropyMap",
                  n.anisotropyTexture,
                ),
              ),
            Promise.all(s)
          );
        }
      }),
      (lb = class {
        constructor(t) {
          ((this.parser = t), (this.name = Ce.KHR_TEXTURE_BASISU));
        }
        loadTexture(t) {
          let e = this.parser,
            n = e.json,
            s = n.textures[t];
          if (!s.extensions || !s.extensions[this.name]) return null;
          let r = s.extensions[this.name],
            o = e.options.ktx2Loader;
          if (!o) {
            if (
              n.extensionsRequired &&
              n.extensionsRequired.indexOf(this.name) >= 0
            )
              throw new Error(
                "THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures",
              );
            return null;
          }
          return e.loadTextureImage(t, r.source, o);
        }
      }),
      (cb = class {
        constructor(t) {
          ((this.parser = t), (this.name = Ce.EXT_TEXTURE_WEBP));
        }
        loadTexture(t) {
          let e = this.name,
            n = this.parser,
            s = n.json,
            r = s.textures[t];
          if (!r.extensions || !r.extensions[e]) return null;
          let o = r.extensions[e],
            a = s.images[o.source],
            l = n.textureLoader;
          if (a.uri) {
            let c = n.options.manager.getHandler(a.uri);
            c !== null && (l = c);
          }
          return n.loadTextureImage(t, o.source, l);
        }
      }),
      (hb = class {
        constructor(t) {
          ((this.parser = t), (this.name = Ce.EXT_TEXTURE_AVIF));
        }
        loadTexture(t) {
          let e = this.name,
            n = this.parser,
            s = n.json,
            r = s.textures[t];
          if (!r.extensions || !r.extensions[e]) return null;
          let o = r.extensions[e],
            a = s.images[o.source],
            l = n.textureLoader;
          if (a.uri) {
            let c = n.options.manager.getHandler(a.uri);
            c !== null && (l = c);
          }
          return n.loadTextureImage(t, o.source, l);
        }
      }),
      (Vg = class {
        constructor(t, e) {
          ((this.name = e), (this.parser = t));
        }
        loadBufferView(t) {
          let e = this.parser.json,
            n = e.bufferViews[t];
          if (n.extensions && n.extensions[this.name]) {
            let s = n.extensions[this.name],
              r = this.parser.getDependency("buffer", s.buffer),
              o = this.parser.options.meshoptDecoder;
            if (!o || !o.supported) {
              if (
                e.extensionsRequired &&
                e.extensionsRequired.indexOf(this.name) >= 0
              )
                throw new Error(
                  "THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files",
                );
              return null;
            }
            return r.then(function (a) {
              let l = s.byteOffset || 0,
                c = s.byteLength || 0,
                h = s.count,
                u = s.byteStride,
                d = new Uint8Array(a, l, c);
              return o.decodeGltfBufferAsync
                ? o
                    .decodeGltfBufferAsync(h, u, d, s.mode, s.filter)
                    .then(function (f) {
                      return f.buffer;
                    })
                : o.ready.then(function () {
                    let f = new ArrayBuffer(h * u);
                    return (
                      o.decodeGltfBuffer(
                        new Uint8Array(f),
                        h,
                        u,
                        d,
                        s.mode,
                        s.filter,
                      ),
                      f
                    );
                  });
            });
          } else return null;
        }
      }),
      (ub = class {
        constructor(t) {
          ((this.name = Ce.EXT_MESH_GPU_INSTANCING), (this.parser = t));
        }
        createNodeMesh(t) {
          let e = this.parser.json,
            n = e.nodes[t];
          if (!n.extensions || !n.extensions[this.name] || n.mesh === void 0)
            return null;
          let s = e.meshes[n.mesh];
          for (let c of s.primitives)
            if (
              c.mode !== Js.TRIANGLES &&
              c.mode !== Js.TRIANGLE_STRIP &&
              c.mode !== Js.TRIANGLE_FAN &&
              c.mode !== void 0
            )
              return null;
          let o = n.extensions[this.name].attributes,
            a = [],
            l = {};
          for (let c in o)
            a.push(
              this.parser
                .getDependency("accessor", o[c])
                .then((h) => ((l[c] = h), l[c])),
            );
          return a.length < 1
            ? null
            : (a.push(this.parser.createNodeMesh(t)),
              Promise.all(a).then((c) => {
                let h = c.pop(),
                  u = h.isGroup ? h.children : [h],
                  d = c[0].count,
                  f = [];
                for (let p of u) {
                  let m = new Yt(),
                    g = new P(),
                    v = new xe(),
                    x = new P(1, 1, 1),
                    b = new Ws(p.geometry, p.material, d);
                  for (let w = 0; w < d; w++)
                    (l.TRANSLATION && g.fromBufferAttribute(l.TRANSLATION, w),
                      l.ROTATION && v.fromBufferAttribute(l.ROTATION, w),
                      l.SCALE && x.fromBufferAttribute(l.SCALE, w),
                      b.setMatrixAt(w, m.compose(g, v, x)));
                  let y = null;
                  for (let w in l)
                    if (w === "_COLOR_0") {
                      let S = l[w];
                      b.instanceColor = new Ze(
                        S.array,
                        S.itemSize,
                        S.normalized,
                      );
                    } else if (
                      w !== "TRANSLATION" &&
                      w !== "ROTATION" &&
                      w !== "SCALE"
                    ) {
                      if (y === null) {
                        let E = b.geometry;
                        ((y = new Zt()), (y.name = E.name));
                        for (let _ in E.attributes)
                          y.setAttribute(_, E.attributes[_]);
                        for (let _ in E.morphAttributes)
                          y.morphAttributes[_] = E.morphAttributes[_];
                        (E.index !== null && y.setIndex(E.index),
                          (y.morphTargetsRelative = E.morphTargetsRelative));
                        for (let _ of E.groups)
                          y.addGroup(_.start, _.count, _.materialIndex);
                        (E.boundingBox !== null &&
                          (y.boundingBox = E.boundingBox.clone()),
                          E.boundingSphere !== null &&
                            (y.boundingSphere = E.boundingSphere.clone()),
                          (y.drawRange.start = E.drawRange.start),
                          (y.drawRange.count = E.drawRange.count),
                          (y.userData = Object.assign({}, E.userData)),
                          (b.geometry = y));
                      }
                      let S = l[w];
                      y.setAttribute(
                        w,
                        new Ze(S.array, S.itemSize, S.normalized),
                      );
                    }
                  (Oe.prototype.copy.call(b, p),
                    this.parser.assignFinalMaterial(b),
                    f.push(b));
                }
                return h.isGroup ? (h.clear(), h.add(...f), h) : f[0];
              }));
        }
      }),
      (oE = "glTF"),
      (rp = 12),
      (nE = {
        JSON: 1313821514,
        BIN: 5130562,
      }),
      (db = class {
        constructor(t) {
          ((this.name = Ce.KHR_BINARY_GLTF),
            (this.content = null),
            (this.body = null));
          let e = new DataView(t, 0, rp),
            n = new TextDecoder();
          if (
            ((this.header = {
              magic: n.decode(new Uint8Array(t.slice(0, 4))),
              version: e.getUint32(4, !0),
              length: e.getUint32(8, !0),
            }),
            this.header.magic !== oE)
          )
            throw new Error(
              "THREE.GLTFLoader: Unsupported glTF-Binary header.",
            );
          if (this.header.version < 2)
            throw new Error("THREE.GLTFLoader: Legacy binary file detected.");
          let s = this.header.length - rp,
            r = new DataView(t, rp),
            o = 0;
          for (; o < s;) {
            let a = r.getUint32(o, !0);
            o += 4;
            let l = r.getUint32(o, !0);
            if (((o += 4), l === nE.JSON)) {
              let c = new Uint8Array(t, rp + o, a);
              this.content = n.decode(c);
            } else if (l === nE.BIN) {
              let c = rp + o;
              this.body = t.slice(c, c + a);
            }
            o += a;
          }
          if (this.content === null)
            throw new Error("THREE.GLTFLoader: JSON content not found.");
        }
      }),
      (fb = class {
        constructor(t, e) {
          if (!e)
            throw new Error(
              "THREE.GLTFLoader: No DRACOLoader instance provided.",
            );
          ((this.name = Ce.KHR_DRACO_MESH_COMPRESSION),
            (this.json = t),
            (this.dracoLoader = e),
            this.dracoLoader.preload());
        }
        decodePrimitive(t, e) {
          let n = this.json,
            s = this.dracoLoader,
            r = t.extensions[this.name].bufferView,
            o = t.extensions[this.name].attributes,
            a = {},
            l = {},
            c = {};
          for (let h in o) {
            let u = vb[h] || h.toLowerCase();
            a[u] = o[h];
          }
          for (let h in t.attributes) {
            let u = vb[h] || h.toLowerCase();
            if (o[h] !== void 0) {
              let d = n.accessors[t.attributes[h]],
                f = Wh[d.componentType];
              ((c[u] = f.name), (l[u] = d.normalized === !0));
            }
          }
          return e.getDependency("bufferView", r).then(function (h) {
            return new Promise(function (u, d) {
              s.decodeDracoFile(
                h,
                function (f) {
                  for (let p in f.attributes) {
                    let m = f.attributes[p],
                      g = l[p];
                    g !== void 0 && (m.normalized = g);
                  }
                  u(f);
                },
                a,
                c,
                Wn,
                d,
              );
            });
          });
        }
      }),
      (pb = class {
        constructor() {
          this.name = Ce.KHR_TEXTURE_TRANSFORM;
        }
        extendTexture(t, e) {
          if (
            (e.texCoord === void 0 || e.texCoord === t.channel) &&
            e.offset === void 0 &&
            e.rotation === void 0 &&
            e.scale === void 0
          )
            return t;
          if (
            ((t = t.clone()),
            e.texCoord !== void 0 && (t.channel = e.texCoord),
            e.offset !== void 0 && t.offset.fromArray(e.offset),
            e.rotation !== void 0 && (t.rotation = e.rotation),
            e.scale !== void 0 && t.repeat.fromArray(e.scale),
            e.rotation !== void 0)
          ) {
            let n = Math.cos(t.rotation),
              s = Math.sin(t.rotation);
            (t.matrix.set(
              t.repeat.x * n,
              t.repeat.y * s,
              t.offset.x,
              -t.repeat.x * s,
              t.repeat.y * n,
              t.offset.y,
              0,
              0,
              1,
            ),
              (t.matrixAutoUpdate = !1));
          }
          return ((t.needsUpdate = !0), t);
        }
      }),
      (mb = class {
        constructor() {
          this.name = Ce.KHR_MESH_QUANTIZATION;
        }
      }),
      (Wg = class extends Mr {
        constructor(t, e, n, s) {
          super(t, e, n, s);
        }
        copySampleValue_(t) {
          let e = this.resultBuffer,
            n = this.sampleValues,
            s = this.valueSize,
            r = t * s * 3 + s;
          for (let o = 0; o !== s; o++) e[o] = n[r + o];
          return e;
        }
        interpolate_(t, e, n, s) {
          let r = this.resultBuffer,
            o = this.sampleValues,
            a = this.valueSize,
            l = a * 2,
            c = a * 3,
            h = s - e,
            u = (n - e) / h,
            d = u * u,
            f = d * u,
            p = t * c,
            m = p - c,
            g = -2 * f + 3 * d,
            v = f - d,
            x = 1 - g,
            b = v - d + u;
          for (let y = 0; y !== a; y++) {
            let w = o[m + y + a],
              S = o[m + y + l] * h,
              E = o[p + y + a],
              _ = o[p + y] * h;
            r[y] = x * w + b * S + g * E + v * _;
          }
          return r;
        }
      }),
      (gN = new xe()),
      (gb = class extends Wg {
        interpolate_(t, e, n, s) {
          let r = super.interpolate_(t, e, n, s);
          return (gN.fromArray(r).normalize().toArray(r), r);
        }
      }),
      (Js = {
        FLOAT: 5126,
        FLOAT_MAT3: 35675,
        FLOAT_MAT4: 35676,
        FLOAT_VEC2: 35664,
        FLOAT_VEC3: 35665,
        FLOAT_VEC4: 35666,
        LINEAR: 9729,
        REPEAT: 10497,
        SAMPLER_2D: 35678,
        POINTS: 0,
        LINES: 1,
        LINE_LOOP: 2,
        LINE_STRIP: 3,
        TRIANGLES: 4,
        TRIANGLE_STRIP: 5,
        TRIANGLE_FAN: 6,
        UNSIGNED_BYTE: 5121,
        UNSIGNED_SHORT: 5123,
      }),
      (Wh = {
        5120: Int8Array,
        5121: Uint8Array,
        5122: Int16Array,
        5123: Uint16Array,
        5125: Uint32Array,
        5126: Float32Array,
      }),
      (iE = {
        9728: cn,
        9729: _e,
        9984: Ph,
        9985: Ia,
        9986: Ro,
        9987: pi,
      }),
      (sE = {
        33071: ni,
        33648: as,
        10497: Fi,
      }),
      (qy = {
        SCALAR: 1,
        VEC2: 2,
        VEC3: 3,
        VEC4: 4,
        MAT2: 4,
        MAT3: 9,
        MAT4: 16,
      }),
      (vb = {
        POSITION: "position",
        NORMAL: "normal",
        TANGENT: "tangent",
        TEXCOORD_0: "uv",
        TEXCOORD_1: "uv1",
        TEXCOORD_2: "uv2",
        TEXCOORD_3: "uv3",
        COLOR_0: "color",
        WEIGHTS_0: "skinWeight",
        JOINTS_0: "skinIndex",
      }),
      (ka = {
        scale: "scale",
        translation: "position",
        rotation: "quaternion",
        weights: "morphTargetInfluences",
      }),
      (vN = {
        CUBICSPLINE: void 0,
        LINEAR: ya,
        STEP: xa,
      }),
      (Xy = {
        OPAQUE: "OPAQUE",
        MASK: "MASK",
        BLEND: "BLEND",
      }));
    ((wN = new Yt()),
      (yb = class {
        constructor(t = {}, e = {}) {
          ((this.json = t),
            (this.extensions = {}),
            (this.plugins = {}),
            (this.options = e),
            (this.cache = new mN()),
            (this.associations = new Map()),
            (this.primitiveCache = {}),
            (this.nodeCache = {}),
            (this.meshCache = {
              refs: {},
              uses: {},
            }),
            (this.cameraCache = {
              refs: {},
              uses: {},
            }),
            (this.lightCache = {
              refs: {},
              uses: {},
            }),
            (this.sourceCache = {}),
            (this.textureCache = {}),
            (this.nodeNamesUsed = {}));
          let n = !1,
            s = -1,
            r = !1,
            o = -1;
          if (typeof navigator < "u" && typeof navigator.userAgent < "u") {
            let a = navigator.userAgent;
            n = /^((?!chrome|android).)*safari/i.test(a) === !0;
            let l = a.match(/Version\/(\d+)/);
            ((s = n && l ? parseInt(l[1], 10) : -1),
              (r = a.indexOf("Firefox") > -1),
              (o = r ? a.match(/Firefox\/([0-9]+)\./)[1] : -1));
          }
          (typeof createImageBitmap > "u" || (n && s < 17) || (r && o < 98)
            ? (this.textureLoader = new to(this.options.manager))
            : (this.textureLoader = new wh(this.options.manager)),
            this.textureLoader.setCrossOrigin(this.options.crossOrigin),
            this.textureLoader.setRequestHeader(this.options.requestHeader),
            (this.fileLoader = new Zi(this.options.manager)),
            this.fileLoader.setResponseType("arraybuffer"),
            this.options.crossOrigin === "use-credentials" &&
              this.fileLoader.setWithCredentials(!0));
        }
        setExtensions(t) {
          this.extensions = t;
        }
        setPlugins(t) {
          this.plugins = t;
        }
        parse(t, e) {
          let n = this,
            s = this.json,
            r = this.extensions;
          (this.cache.removeAll(),
            (this.nodeCache = {}),
            this._invokeAll(function (o) {
              return o._markDefs && o._markDefs();
            }),
            Promise.all(
              this._invokeAll(function (o) {
                return o.beforeRoot && o.beforeRoot();
              }),
            )
              .then(function () {
                return Promise.all([
                  n.getDependencies("scene"),
                  n.getDependencies("animation"),
                  n.getDependencies("camera"),
                ]);
              })
              .then(function (o) {
                let a = {
                  scene: o[0][s.scene || 0],
                  scenes: o[0],
                  animations: o[1],
                  cameras: o[2],
                  asset: s.asset,
                  parser: n,
                  userData: {},
                };
                return (
                  Yl(r, a, s),
                  io(a, s),
                  Promise.all(
                    n._invokeAll(function (l) {
                      return l.afterRoot && l.afterRoot(a);
                    }),
                  ).then(function () {
                    for (let l of a.scenes) l.updateMatrixWorld();
                    t(a);
                  })
                );
              })
              .catch(e));
        }
        _markDefs() {
          let t = this.json.nodes || [],
            e = this.json.skins || [],
            n = this.json.meshes || [];
          for (let s = 0, r = e.length; s < r; s++) {
            let o = e[s].joints;
            for (let a = 0, l = o.length; a < l; a++) t[o[a]].isBone = !0;
          }
          for (let s = 0, r = t.length; s < r; s++) {
            let o = t[s];
            (o.mesh !== void 0 &&
              (this._addNodeRef(this.meshCache, o.mesh),
              o.skin !== void 0 && (n[o.mesh].isSkinnedMesh = !0)),
              o.camera !== void 0 &&
                this._addNodeRef(this.cameraCache, o.camera));
          }
        }
        _addNodeRef(t, e) {
          e !== void 0 &&
            (t.refs[e] === void 0 && (t.refs[e] = t.uses[e] = 0), t.refs[e]++);
        }
        _getNodeRef(t, e, n) {
          if (t.refs[e] <= 1) return n;
          let s = n.clone(),
            r = (o, a) => {
              let l = this.associations.get(o);
              l != null && this.associations.set(a, l);
              for (let [c, h] of o.children.entries()) r(h, a.children[c]);
            };
          return (r(n, s), (s.name += "_instance_" + t.uses[e]++), s);
        }
        _invokeOne(t) {
          let e = Object.values(this.plugins);
          e.push(this);
          for (let n = 0; n < e.length; n++) {
            let s = t(e[n]);
            if (s) return s;
          }
          return null;
        }
        _invokeAll(t) {
          let e = Object.values(this.plugins);
          e.unshift(this);
          let n = [];
          for (let s = 0; s < e.length; s++) {
            let r = t(e[s]);
            r && n.push(r);
          }
          return n;
        }
        getDependency(t, e) {
          let n = t + ":" + e,
            s = this.cache.get(n);
          if (!s) {
            switch (t) {
              case "scene":
                s = this.loadScene(e);
                break;
              case "node":
                s = this._invokeOne(function (r) {
                  return r.loadNode && r.loadNode(e);
                });
                break;
              case "mesh":
                s = this._invokeOne(function (r) {
                  return r.loadMesh && r.loadMesh(e);
                });
                break;
              case "accessor":
                s = this.loadAccessor(e);
                break;
              case "bufferView":
                s = this._invokeOne(function (r) {
                  return r.loadBufferView && r.loadBufferView(e);
                });
                break;
              case "buffer":
                s = this.loadBuffer(e);
                break;
              case "material":
                s = this._invokeOne(function (r) {
                  return r.loadMaterial && r.loadMaterial(e);
                });
                break;
              case "texture":
                s = this._invokeOne(function (r) {
                  return r.loadTexture && r.loadTexture(e);
                });
                break;
              case "skin":
                s = this.loadSkin(e);
                break;
              case "animation":
                s = this._invokeOne(function (r) {
                  return r.loadAnimation && r.loadAnimation(e);
                });
                break;
              case "camera":
                s = this.loadCamera(e);
                break;
              default:
                if (
                  ((s = this._invokeOne(function (r) {
                    return (
                      r != this && r.getDependency && r.getDependency(t, e)
                    );
                  })),
                  !s)
                )
                  throw new Error("Unknown type: " + t);
                break;
            }
            this.cache.add(n, s);
          }
          return s;
        }
        getDependencies(t) {
          let e = this.cache.get(t);
          if (!e) {
            let n = this,
              s = this.json[t + (t === "mesh" ? "es" : "s")] || [];
            ((e = Promise.all(
              s.map(function (r, o) {
                return n.getDependency(t, o);
              }),
            )),
              this.cache.add(t, e));
          }
          return e;
        }
        loadBuffer(t) {
          let e = this.json.buffers[t],
            n = this.fileLoader;
          if (e.type && e.type !== "arraybuffer")
            throw new Error(
              "THREE.GLTFLoader: " + e.type + " buffer type is not supported.",
            );
          if (e.uri === void 0 && t === 0)
            return Promise.resolve(this.extensions[Ce.KHR_BINARY_GLTF].body);
          let s = this.options;
          return new Promise(function (r, o) {
            n.load(Ks.resolveURL(e.uri, s.path), r, void 0, function () {
              o(
                new Error(
                  'THREE.GLTFLoader: Failed to load buffer "' + e.uri + '".',
                ),
              );
            });
          });
        }
        loadBufferView(t) {
          let e = this.json.bufferViews[t];
          return this.getDependency("buffer", e.buffer).then(function (n) {
            let s = e.byteLength || 0,
              r = e.byteOffset || 0;
            return n.slice(r, r + s);
          });
        }
        loadAccessor(t) {
          let e = this,
            n = this.json,
            s = this.json.accessors[t];
          if (s.bufferView === void 0 && s.sparse === void 0) {
            let o = qy[s.type],
              a = Wh[s.componentType],
              l = s.normalized === !0,
              c = new a(s.count * o);
            return Promise.resolve(new Gt(c, o, l));
          }
          let r = [];
          return (
            s.bufferView !== void 0
              ? r.push(this.getDependency("bufferView", s.bufferView))
              : r.push(null),
            s.sparse !== void 0 &&
              (r.push(
                this.getDependency("bufferView", s.sparse.indices.bufferView),
              ),
              r.push(
                this.getDependency("bufferView", s.sparse.values.bufferView),
              )),
            Promise.all(r).then(function (o) {
              let a = o[0],
                l = qy[s.type],
                c = Wh[s.componentType],
                h = c.BYTES_PER_ELEMENT,
                u = h * l,
                d = s.byteOffset || 0,
                f =
                  s.bufferView !== void 0
                    ? n.bufferViews[s.bufferView].byteStride
                    : void 0,
                p = s.normalized === !0,
                m,
                g;
              if (f && f !== u) {
                let v = Math.floor(d / f),
                  x =
                    "InterleavedBuffer:" +
                    s.bufferView +
                    ":" +
                    s.componentType +
                    ":" +
                    v +
                    ":" +
                    s.count,
                  b = e.cache.get(x);
                (b ||
                  ((m = new c(a, v * f, (s.count * f) / h)),
                  (b = new Yr(m, f / h)),
                  e.cache.add(x, b)),
                  (g = new cs(b, l, (d % f) / h, p)));
              } else
                (a === null
                  ? (m = new c(s.count * l))
                  : (m = new c(a, d, s.count * l)),
                  (g = new Gt(m, l, p)));
              if (s.sparse !== void 0) {
                let v = qy.SCALAR,
                  x = Wh[s.sparse.indices.componentType],
                  b = s.sparse.indices.byteOffset || 0,
                  y = s.sparse.values.byteOffset || 0,
                  w = new x(o[1], b, s.sparse.count * v),
                  S = new c(o[2], y, s.sparse.count * l);
                (a !== null &&
                  (g = new Gt(g.array.slice(), g.itemSize, g.normalized)),
                  (g.normalized = !1));
                for (let E = 0, _ = w.length; E < _; E++) {
                  let A = w[E];
                  if (
                    (g.setX(A, S[E * l]),
                    l >= 2 && g.setY(A, S[E * l + 1]),
                    l >= 3 && g.setZ(A, S[E * l + 2]),
                    l >= 4 && g.setW(A, S[E * l + 3]),
                    l >= 5)
                  )
                    throw new Error(
                      "THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.",
                    );
                }
                g.normalized = p;
              }
              return g;
            })
          );
        }
        loadTexture(t) {
          let e = this.json,
            n = this.options,
            r = e.textures[t].source,
            o = e.images[r],
            a = this.textureLoader;
          if (o.uri) {
            let l = n.manager.getHandler(o.uri);
            l !== null && (a = l);
          }
          return this.loadTextureImage(t, r, a);
        }
        loadTextureImage(t, e, n) {
          let s = this,
            r = this.json,
            o = r.textures[t],
            a = r.images[e],
            l = (a.uri || a.bufferView) + ":" + o.sampler;
          if (this.textureCache[l]) return this.textureCache[l];
          let c = this.loadImageSource(e, n)
            .then(function (h) {
              ((h.flipY = !1),
                (h.name = o.name || a.name || ""),
                h.name === "" &&
                  typeof a.uri == "string" &&
                  a.uri.startsWith("data:image/") === !1 &&
                  (h.name = a.uri));
              let d = (r.samplers || {})[o.sampler] || {};
              return (
                (h.magFilter = iE[d.magFilter] || _e),
                (h.minFilter = iE[d.minFilter] || pi),
                (h.wrapS = sE[d.wrapS] || Fi),
                (h.wrapT = sE[d.wrapT] || Fi),
                (h.generateMipmaps =
                  !h.isCompressedTexture &&
                  h.minFilter !== cn &&
                  h.minFilter !== _e),
                s.associations.set(h, {
                  textures: t,
                }),
                h
              );
            })
            .catch(function () {
              return null;
            });
          return ((this.textureCache[l] = c), c);
        }
        loadImageSource(t, e) {
          let n = this,
            s = this.json,
            r = this.options;
          if (this.sourceCache[t] !== void 0)
            return this.sourceCache[t].then((u) => u.clone());
          let o = s.images[t],
            a = self.URL || self.webkitURL,
            l = o.uri || "",
            c = !1;
          if (o.bufferView !== void 0)
            l = n.getDependency("bufferView", o.bufferView).then(function (u) {
              c = !0;
              let d = new Blob([u], {
                type: o.mimeType,
              });
              return ((l = a.createObjectURL(d)), l);
            });
          else if (o.uri === void 0)
            throw new Error(
              "THREE.GLTFLoader: Image " + t + " is missing URI and bufferView",
            );
          let h = Promise.resolve(l)
            .then(function (u) {
              return new Promise(function (d, f) {
                let p = d;
                (e.isImageBitmapLoader === !0 &&
                  (p = function (m) {
                    let g = new Ge(m);
                    ((g.needsUpdate = !0), d(g));
                  }),
                  e.load(Ks.resolveURL(u, r.path), p, void 0, f));
              });
            })
            .then(function (u) {
              return (
                c === !0 && a.revokeObjectURL(l),
                io(u, o),
                (u.userData.mimeType = o.mimeType || MN(o.uri)),
                u
              );
            })
            .catch(function (u) {
              throw (
                console.error("THREE.GLTFLoader: Couldn't load texture", l),
                u
              );
            });
          return ((this.sourceCache[t] = h), h);
        }
        assignTexture(t, e, n, s) {
          let r = this;
          return this.getDependency("texture", n.index).then(function (o) {
            if (!o) return null;
            if (
              (n.texCoord !== void 0 &&
                n.texCoord > 0 &&
                ((o = o.clone()), (o.channel = n.texCoord)),
              r.extensions[Ce.KHR_TEXTURE_TRANSFORM])
            ) {
              let a =
                n.extensions !== void 0
                  ? n.extensions[Ce.KHR_TEXTURE_TRANSFORM]
                  : void 0;
              if (a) {
                let l = r.associations.get(o);
                ((o = r.extensions[Ce.KHR_TEXTURE_TRANSFORM].extendTexture(
                  o,
                  a,
                )),
                  r.associations.set(o, l));
              }
            }
            return (s !== void 0 && (o.colorSpace = s), (t[e] = o), o);
          });
        }
        assignFinalMaterial(t) {
          let e = t.geometry,
            n = t.material,
            s = e.attributes.tangent === void 0,
            r = e.attributes.color !== void 0,
            o = e.attributes.normal === void 0;
          if (t.isPoints) {
            let a = "PointsMaterial:" + n.uuid,
              l = this.cache.get(a);
            (l ||
              ((l = new Sa()),
              Mn.prototype.copy.call(l, n),
              l.color.copy(n.color),
              (l.map = n.map),
              (l.sizeAttenuation = !1),
              this.cache.add(a, l)),
              (n = l));
          } else if (t.isLine) {
            let a = "LineBasicMaterial:" + n.uuid,
              l = this.cache.get(a);
            (l ||
              ((l = new $n()),
              Mn.prototype.copy.call(l, n),
              l.color.copy(n.color),
              (l.map = n.map),
              this.cache.add(a, l)),
              (n = l));
          }
          if (s || r || o) {
            let a = "ClonedMaterial:" + n.uuid + ":";
            (s && (a += "derivative-tangents:"),
              r && (a += "vertex-colors:"),
              o && (a += "flat-shading:"));
            let l = this.cache.get(a);
            (l ||
              ((l = n.clone()),
              r && (l.vertexColors = !0),
              o && (l.flatShading = !0),
              s &&
                (l.normalScale && (l.normalScale.y *= -1),
                l.clearcoatNormalScale && (l.clearcoatNormalScale.y *= -1)),
              this.cache.add(a, l),
              this.associations.set(l, this.associations.get(n))),
              (n = l));
          }
          t.material = n;
        }
        getMaterialType() {
          return Ys;
        }
        loadMaterial(t) {
          let e = this,
            n = this.json,
            s = this.extensions,
            r = n.materials[t],
            o,
            a = {},
            l = r.extensions || {},
            c = [];
          if (l[Ce.KHR_MATERIALS_UNLIT]) {
            let u = s[Ce.KHR_MATERIALS_UNLIT];
            ((o = u.getMaterialType()), c.push(u.extendParams(a, r, e)));
          } else {
            let u = r.pbrMetallicRoughness || {};
            if (
              ((a.color = new At(1, 1, 1)),
              (a.opacity = 1),
              Array.isArray(u.baseColorFactor))
            ) {
              let d = u.baseColorFactor;
              (a.color.setRGB(d[0], d[1], d[2], Wn), (a.opacity = d[3]));
            }
            (u.baseColorTexture !== void 0 &&
              c.push(e.assignTexture(a, "map", u.baseColorTexture, Ye)),
              (a.metalness =
                u.metallicFactor !== void 0 ? u.metallicFactor : 1),
              (a.roughness =
                u.roughnessFactor !== void 0 ? u.roughnessFactor : 1),
              u.metallicRoughnessTexture !== void 0 &&
                (c.push(
                  e.assignTexture(
                    a,
                    "metalnessMap",
                    u.metallicRoughnessTexture,
                  ),
                ),
                c.push(
                  e.assignTexture(
                    a,
                    "roughnessMap",
                    u.metallicRoughnessTexture,
                  ),
                )),
              (o = this._invokeOne(function (d) {
                return d.getMaterialType && d.getMaterialType(t);
              })),
              c.push(
                Promise.all(
                  this._invokeAll(function (d) {
                    return (
                      d.extendMaterialParams && d.extendMaterialParams(t, a)
                    );
                  }),
                ),
              ));
          }
          r.doubleSided === !0 && (a.side = sn);
          let h = r.alphaMode || Xy.OPAQUE;
          if (
            (h === Xy.BLEND
              ? ((a.transparent = !0), (a.depthWrite = !1))
              : ((a.transparent = !1),
                h === Xy.MASK &&
                  (a.alphaTest =
                    r.alphaCutoff !== void 0 ? r.alphaCutoff : 0.5)),
            r.normalTexture !== void 0 &&
              o !== Tn &&
              (c.push(e.assignTexture(a, "normalMap", r.normalTexture)),
              (a.normalScale = new yt(1, 1)),
              r.normalTexture.scale !== void 0))
          ) {
            let u = r.normalTexture.scale;
            a.normalScale.set(u, u);
          }
          if (
            (r.occlusionTexture !== void 0 &&
              o !== Tn &&
              (c.push(e.assignTexture(a, "aoMap", r.occlusionTexture)),
              r.occlusionTexture.strength !== void 0 &&
                (a.aoMapIntensity = r.occlusionTexture.strength)),
            r.emissiveFactor !== void 0 && o !== Tn)
          ) {
            let u = r.emissiveFactor;
            a.emissive = new At().setRGB(u[0], u[1], u[2], Wn);
          }
          return (
            r.emissiveTexture !== void 0 &&
              o !== Tn &&
              c.push(e.assignTexture(a, "emissiveMap", r.emissiveTexture, Ye)),
            Promise.all(c).then(function () {
              let u = new o(a);
              return (
                r.name && (u.name = r.name),
                io(u, r),
                e.associations.set(u, {
                  materials: t,
                }),
                r.extensions && Yl(s, u, r),
                u
              );
            })
          );
        }
        createUniqueName(t) {
          let e = $e.sanitizeNodeName(t || "");
          return e in this.nodeNamesUsed
            ? e + "_" + ++this.nodeNamesUsed[e]
            : ((this.nodeNamesUsed[e] = 0), e);
        }
        loadGeometries(t) {
          let e = this,
            n = this.extensions,
            s = this.primitiveCache;
          function r(a) {
            return n[Ce.KHR_DRACO_MESH_COMPRESSION]
              .decodePrimitive(a, e)
              .then(function (l) {
                return rE(l, a, e);
              });
          }
          let o = [];
          for (let a = 0, l = t.length; a < l; a++) {
            let c = t[a],
              h = _N(c),
              u = s[h];
            if (u) o.push(u.promise);
            else {
              let d;
              (c.extensions && c.extensions[Ce.KHR_DRACO_MESH_COMPRESSION]
                ? (d = r(c))
                : (d = rE(new Zt(), c, e)),
                c.mode === Js.TRIANGLE_STRIP
                  ? (d = d.then((f) => Wy(f, Bh)))
                  : c.mode === Js.TRIANGLE_FAN &&
                    (d = d.then((f) => Wy(f, $l))),
                (s[h] = {
                  primitive: c,
                  promise: d,
                }),
                o.push(d));
            }
          }
          return Promise.all(o);
        }
        loadMesh(t) {
          let e = this,
            n = this.json,
            s = this.extensions,
            r = n.meshes[t],
            o = r.primitives,
            a = [];
          for (let l = 0, c = o.length; l < c; l++) {
            let h =
              o[l].material === void 0
                ? xN(this.cache)
                : this.getDependency("material", o[l].material);
            a.push(h);
          }
          return (
            a.push(e.loadGeometries(o)),
            Promise.all(a).then(async function (l) {
              let c = l.slice(0, l.length - 1),
                h = l[l.length - 1],
                u = [];
              for (let f = 0, p = h.length; f < p; f++) {
                let m = h[f],
                  g = o[f],
                  v,
                  x = c[f];
                if (
                  g.mode === Js.TRIANGLES ||
                  g.mode === Js.TRIANGLE_STRIP ||
                  g.mode === Js.TRIANGLE_FAN ||
                  g.mode === void 0
                ) {
                  let b = r.isSkinnedMesh === !0,
                    y =
                      m.hasAttribute("skinIndex") &&
                      m.hasAttribute("skinWeight");
                  (b &&
                    y === !1 &&
                    console.warn(
                      "THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled.",
                    ),
                    (v = b && y ? new hs(m, x) : new Wt(m, x)),
                    v.isSkinnedMesh === !0 && v.normalizeSkinWeights());
                } else if (g.mode === Js.LINES) v = new Ki(m, x);
                else if (g.mode === Js.LINE_STRIP) v = new Es(m, x);
                else if (g.mode === Js.LINE_LOOP) v = new Tl(m, x);
                else if (g.mode === Js.POINTS) v = new Di(m, x);
                else
                  throw new Error(
                    "THREE.GLTFLoader: Primitive mode unsupported: " + g.mode,
                  );
                (Object.keys(v.geometry.morphAttributes).length > 0 && bN(v, r),
                  (v.name = e.createUniqueName(r.name || "mesh_" + t)),
                  io(v, r),
                  g.extensions && Yl(s, v, g),
                  e.assignFinalMaterial(v),
                  u.push(v));
              }
              for (let f = 0, p = u.length; f < p; f++)
                e.associations.set(u[f], {
                  meshes: t,
                  primitives: f,
                });
              if (u.length === 1) return (r.extensions && Yl(s, u[0], r), u[0]);
              let d = new De();
              (r.extensions && Yl(s, d, r),
                e.associations.set(d, {
                  meshes: t,
                }));
              for (let f = 0, p = u.length; f < p; f++) d.add(u[f]);
              return d;
            })
          );
        }
        loadCamera(t) {
          let e,
            n = this.json.cameras[t],
            s = n[n.type];
          if (!s) {
            console.warn("THREE.GLTFLoader: Missing camera parameters.");
            return;
          }
          return (
            n.type === "perspective"
              ? (e = new qe(
                  Re.radToDeg(s.yfov),
                  s.aspectRatio || 1,
                  s.znear || 1,
                  s.zfar || 2e6,
                ))
              : n.type === "orthographic" &&
                (e = new Ji(-s.xmag, s.xmag, s.ymag, -s.ymag, s.znear, s.zfar)),
            n.name && (e.name = this.createUniqueName(n.name)),
            io(e, n),
            Promise.resolve(e)
          );
        }
        loadSkin(t) {
          let e = this.json.skins[t],
            n = [];
          for (let s = 0, r = e.joints.length; s < r; s++)
            n.push(this._loadNodeShallow(e.joints[s]));
          return (
            e.inverseBindMatrices !== void 0
              ? n.push(this.getDependency("accessor", e.inverseBindMatrices))
              : n.push(null),
            Promise.all(n).then(function (s) {
              let r = s.pop(),
                o = s,
                a = [],
                l = [];
              for (let c = 0, h = o.length; c < h; c++) {
                let u = o[c];
                if (u) {
                  a.push(u);
                  let d = new Yt();
                  (r !== null && d.fromArray(r.array, c * 16), l.push(d));
                } else
                  console.warn(
                    'THREE.GLTFLoader: Joint "%s" could not be found.',
                    e.joints[c],
                  );
              }
              return new El(a, l);
            })
          );
        }
        loadAnimation(t) {
          let e = this.json,
            n = this,
            s = e.animations[t],
            r = s.name ? s.name : "animation_" + t,
            o = [],
            a = [],
            l = [],
            c = [],
            h = [];
          for (let u = 0, d = s.channels.length; u < d; u++) {
            let f = s.channels[u],
              p = s.samplers[f.sampler],
              m = f.target,
              g = m.node,
              v = s.parameters !== void 0 ? s.parameters[p.input] : p.input,
              x = s.parameters !== void 0 ? s.parameters[p.output] : p.output;
            m.node !== void 0 &&
              (o.push(this.getDependency("node", g)),
              a.push(this.getDependency("accessor", v)),
              l.push(this.getDependency("accessor", x)),
              c.push(p),
              h.push(m));
          }
          return Promise.all([
            Promise.all(o),
            Promise.all(a),
            Promise.all(l),
            Promise.all(c),
            Promise.all(h),
          ]).then(function (u) {
            let d = u[0],
              f = u[1],
              p = u[2],
              m = u[3],
              g = u[4],
              v = [];
            for (let b = 0, y = d.length; b < y; b++) {
              let w = d[b],
                S = f[b],
                E = p[b],
                _ = m[b],
                A = g[b];
              if (w === void 0) continue;
              w.updateMatrix && w.updateMatrix();
              let T = n._createAnimationTracks(w, S, E, _, A);
              if (T) for (let N = 0; N < T.length; N++) v.push(T[N]);
            }
            let x = new Sr(r, void 0, v);
            return (io(x, s), x);
          });
        }
        createNodeMesh(t) {
          let e = this.json,
            n = this,
            s = e.nodes[t];
          return s.mesh === void 0
            ? null
            : n.getDependency("mesh", s.mesh).then(function (r) {
                let o = n._getNodeRef(n.meshCache, s.mesh, r);
                return (
                  s.weights !== void 0 &&
                    o.traverse(function (a) {
                      if (a.isMesh)
                        for (let l = 0, c = s.weights.length; l < c; l++)
                          a.morphTargetInfluences[l] = s.weights[l];
                    }),
                  o
                );
              });
        }
        loadNode(t) {
          let e = this.json,
            n = this,
            s = e.nodes[t],
            r = n._loadNodeShallow(t),
            o = [],
            a = s.children || [];
          for (let c = 0, h = a.length; c < h; c++)
            o.push(n.getDependency("node", a[c]));
          let l =
            s.skin === void 0
              ? Promise.resolve(null)
              : n.getDependency("skin", s.skin);
          return Promise.all([r, Promise.all(o), l]).then(function (c) {
            let h = c[0],
              u = c[1],
              d = c[2];
            d !== null &&
              h.traverse(function (f) {
                f.isSkinnedMesh && f.bind(d, wN);
              });
            for (let f = 0, p = u.length; f < p; f++) h.add(u[f]);
            if (h.userData.pivot !== void 0 && u.length > 0) {
              let f = h.userData.pivot,
                p = u[0];
              ((h.pivot = new P().fromArray(f)),
                (h.position.x -= f[0]),
                (h.position.y -= f[1]),
                (h.position.z -= f[2]),
                p.position.set(0, 0, 0),
                delete h.userData.pivot);
            }
            return h;
          });
        }
        _loadNodeShallow(t) {
          let e = this.json,
            n = this.extensions,
            s = this;
          if (this.nodeCache[t] !== void 0) return this.nodeCache[t];
          let r = e.nodes[t],
            o = r.name ? s.createUniqueName(r.name) : "",
            a = [],
            l = s._invokeOne(function (c) {
              return c.createNodeMesh && c.createNodeMesh(t);
            });
          return (
            l && a.push(l),
            r.camera !== void 0 &&
              a.push(
                s.getDependency("camera", r.camera).then(function (c) {
                  return s._getNodeRef(s.cameraCache, r.camera, c);
                }),
              ),
            s
              ._invokeAll(function (c) {
                return c.createNodeAttachment && c.createNodeAttachment(t);
              })
              .forEach(function (c) {
                a.push(c);
              }),
            (this.nodeCache[t] = Promise.all(a).then(function (c) {
              let h;
              if (
                (r.isBone === !0
                  ? (h = new wa())
                  : c.length > 1
                    ? (h = new De())
                    : c.length === 1
                      ? (h = c[0])
                      : (h = new Oe()),
                h !== c[0])
              )
                for (let u = 0, d = c.length; u < d; u++) h.add(c[u]);
              if (
                (r.name && ((h.userData.name = r.name), (h.name = o)),
                io(h, r),
                r.extensions && Yl(n, h, r),
                r.matrix !== void 0)
              ) {
                let u = new Yt();
                (u.fromArray(r.matrix), h.applyMatrix4(u));
              } else
                (r.translation !== void 0 &&
                  h.position.fromArray(r.translation),
                  r.rotation !== void 0 && h.quaternion.fromArray(r.rotation),
                  r.scale !== void 0 && h.scale.fromArray(r.scale));
              if (!s.associations.has(h)) s.associations.set(h, {});
              else if (r.mesh !== void 0 && s.meshCache.refs[r.mesh] > 1) {
                let u = s.associations.get(h);
                s.associations.set(h, {
                  ...u,
                });
              }
              return ((s.associations.get(h).nodes = t), h);
            })),
            this.nodeCache[t]
          );
        }
        loadScene(t) {
          let e = this.extensions,
            n = this.json.scenes[t],
            s = this,
            r = new De();
          (n.name && (r.name = s.createUniqueName(n.name)),
            io(r, n),
            n.extensions && Yl(e, r, n));
          let o = n.nodes || [],
            a = [];
          for (let l = 0, c = o.length; l < c; l++)
            a.push(s.getDependency("node", o[l]));
          return Promise.all(a).then(function (l) {
            for (let h = 0, u = l.length; h < u; h++) {
              let d = l[h];
              d.parent !== null ? r.add(Hg(d)) : r.add(d);
            }
            let c = (h) => {
              let u = new Map();
              for (let [d, f] of s.associations)
                (d instanceof Mn || d instanceof Ge) && u.set(d, f);
              return (
                h.traverse((d) => {
                  let f = s.associations.get(d);
                  f != null && u.set(d, f);
                }),
                u
              );
            };
            return ((s.associations = c(r)), r);
          });
        }
        _createAnimationTracks(t, e, n, s, r) {
          let o = [],
            a = t.name ? t.name : t.uuid,
            l = [];
          function c(f) {
            f.morphTargetInfluences && l.push(f.name ? f.name : f.uuid);
          }
          ka[r.path] === ka.weights
            ? (c(t), t.isGroup && t.children.forEach(c))
            : l.push(a);
          let h;
          switch (ka[r.path]) {
            case ka.weights:
              h = Zr;
              break;
            case ka.rotation:
              h = wr;
              break;
            case ka.translation:
            case ka.scale:
              h = Qr;
              break;
            default:
              n.itemSize === 1 ? (h = Zr) : (h = Qr);
              break;
          }
          let u = s.interpolation !== void 0 ? vN[s.interpolation] : ya,
            d = this._getArrayFromAccessor(n);
          for (let f = 0, p = l.length; f < p; f++) {
            let m = new h(l[f] + "." + ka[r.path], e.array, d, u);
            (s.interpolation === "CUBICSPLINE" &&
              this._createCubicSplineTrackInterpolant(m),
              o.push(m));
          }
          return o;
        }
        _getArrayFromAccessor(t) {
          let e = t.array;
          if (t.normalized) {
            let n = xb(e.constructor),
              s = new Float32Array(e.length);
            for (let r = 0, o = e.length; r < o; r++) s[r] = e[r] * n;
            e = s;
          }
          return e;
        }
        _createCubicSplineTrackInterpolant(t) {
          ((t.createInterpolant = function (n) {
            let s = this instanceof wr ? gb : Wg;
            return new s(this.times, this.values, this.getValueSize() / 3, n);
          }),
            (t.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline =
              !0));
        }
      }));
  });
}
