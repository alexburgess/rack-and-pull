(function () {
  'use strict';

  var _WINDOW = {};
  var _DOCUMENT = {};
  try {
    if (typeof window !== 'undefined') _WINDOW = window;
    if (typeof document !== 'undefined') _DOCUMENT = document;
  } catch (e) {} // eslint-disable-line no-empty

  var _ref = _WINDOW.navigator || {},
    _ref$userAgent = _ref.userAgent,
    userAgent = _ref$userAgent === void 0 ? '' : _ref$userAgent;
  var WINDOW = _WINDOW;
  var DOCUMENT = _DOCUMENT;
  var IS_BROWSER = !!WINDOW.document;
  var IS_DOM = !!DOCUMENT.documentElement && !!DOCUMENT.head && typeof DOCUMENT.addEventListener === 'function' && typeof DOCUMENT.createElement === 'function';
  var IS_IE = ~userAgent.indexOf('MSIE') || ~userAgent.indexOf('Trident/');

  function _arrayLikeToArray(r, a) {
    (null == a || a > r.length) && (a = r.length);
    for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
    return n;
  }
  function _arrayWithoutHoles(r) {
    if (Array.isArray(r)) return _arrayLikeToArray(r);
  }
  function _defineProperty(e, r, t) {
    return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, {
      value: t,
      enumerable: !0,
      configurable: !0,
      writable: !0
    }) : e[r] = t, e;
  }
  function _iterableToArray(r) {
    if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r);
  }
  function _nonIterableSpread() {
    throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
  }
  function ownKeys(e, r) {
    var t = Object.keys(e);
    if (Object.getOwnPropertySymbols) {
      var o = Object.getOwnPropertySymbols(e);
      r && (o = o.filter(function (r) {
        return Object.getOwnPropertyDescriptor(e, r).enumerable;
      })), t.push.apply(t, o);
    }
    return t;
  }
  function _objectSpread2(e) {
    for (var r = 1; r < arguments.length; r++) {
      var t = null != arguments[r] ? arguments[r] : {};
      r % 2 ? ownKeys(Object(t), !0).forEach(function (r) {
        _defineProperty(e, r, t[r]);
      }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) {
        Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r));
      });
    }
    return e;
  }
  function _toConsumableArray(r) {
    return _arrayWithoutHoles(r) || _iterableToArray(r) || _unsupportedIterableToArray(r) || _nonIterableSpread();
  }
  function _toPrimitive(t, r) {
    if ("object" != typeof t || !t) return t;
    var e = t[Symbol.toPrimitive];
    if (void 0 !== e) {
      var i = e.call(t, r || "default");
      if ("object" != typeof i) return i;
      throw new TypeError("@@toPrimitive must return a primitive value.");
    }
    return ("string" === r ? String : Number)(t);
  }
  function _toPropertyKey(t) {
    var i = _toPrimitive(t, "string");
    return "symbol" == typeof i ? i : i + "";
  }
  function _unsupportedIterableToArray(r, a) {
    if (r) {
      if ("string" == typeof r) return _arrayLikeToArray(r, a);
      var t = {}.toString.call(r).slice(8, -1);
      return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0;
    }
  }

  var _ht;
  var Q = {
      classic: {
        fa: "solid",
        fas: "solid",
        "fa-solid": "solid",
        far: "regular",
        "fa-regular": "regular",
        fal: "light",
        "fa-light": "light",
        fat: "thin",
        "fa-thin": "thin",
        fab: "brands",
        "fa-brands": "brands"
      },
      duotone: {
        fa: "solid",
        fad: "solid",
        "fa-solid": "solid",
        "fa-duotone": "solid",
        fadr: "regular",
        "fa-regular": "regular",
        fadl: "light",
        "fa-light": "light",
        fadt: "thin",
        "fa-thin": "thin"
      },
      sharp: {
        fa: "solid",
        fass: "solid",
        "fa-solid": "solid",
        fasr: "regular",
        "fa-regular": "regular",
        fasl: "light",
        "fa-light": "light",
        fast: "thin",
        "fa-thin": "thin"
      },
      "sharp-duotone": {
        fa: "solid",
        fasds: "solid",
        "fa-solid": "solid",
        fasdr: "regular",
        "fa-regular": "regular",
        fasdl: "light",
        "fa-light": "light",
        fasdt: "thin",
        "fa-thin": "thin"
      },
      slab: {
        "fa-regular": "regular",
        faslr: "regular"
      },
      "slab-press": {
        "fa-regular": "regular",
        faslpr: "regular"
      },
      thumbprint: {
        "fa-light": "light",
        fatl: "light"
      },
      whiteboard: {
        "fa-semibold": "semibold",
        fawsb: "semibold"
      },
      notdog: {
        "fa-solid": "solid",
        fans: "solid"
      },
      "notdog-duo": {
        "fa-solid": "solid",
        fands: "solid"
      },
      etch: {
        "fa-solid": "solid",
        faes: "solid"
      },
      graphite: {
        "fa-thin": "thin",
        fagt: "thin"
      },
      jelly: {
        "fa-regular": "regular",
        fajr: "regular"
      },
      "jelly-fill": {
        "fa-regular": "regular",
        fajfr: "regular"
      },
      "jelly-duo": {
        "fa-regular": "regular",
        fajdr: "regular"
      },
      chisel: {
        "fa-regular": "regular",
        facr: "regular"
      },
      utility: {
        "fa-semibold": "semibold",
        fausb: "semibold"
      },
      "utility-duo": {
        "fa-semibold": "semibold",
        faudsb: "semibold"
      },
      "utility-fill": {
        "fa-semibold": "semibold",
        faufsb: "semibold"
      }
    };
  var i = "classic",
    t = "duotone",
    d = "sharp",
    l = "sharp-duotone",
    f = "chisel",
    h = "etch",
    n = "graphite",
    g = "jelly",
    o = "jelly-duo",
    u = "jelly-fill",
    m = "notdog",
    e = "notdog-duo",
    y = "slab",
    p = "slab-press",
    s = "thumbprint",
    w = "utility",
    a = "utility-duo",
    x = "utility-fill",
    b = "whiteboard",
    c = "Classic",
    I = "Duotone",
    F = "Sharp",
    v = "Sharp Duotone",
    S = "Chisel",
    A = "Etch",
    P = "Graphite",
    j = "Jelly",
    B = "Jelly Duo",
    N = "Jelly Fill",
    k = "Notdog",
    D = "Notdog Duo",
    T = "Slab",
    C = "Slab Press",
    W = "Thumbprint",
    K = "Utility",
    R = "Utility Duo",
    L = "Utility Fill",
    U = "Whiteboard",
    ht = (_ht = {}, _defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_ht, i, c), t, I), d, F), l, v), f, S), h, A), n, P), g, j), o, B), u, N), _defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_ht, m, k), e, D), y, T), p, C), s, W), w, K), a, R), x, L), b, U));
  var yt = {
      classic: {
        900: "fas",
        400: "far",
        normal: "far",
        300: "fal",
        100: "fat"
      },
      duotone: {
        900: "fad",
        400: "fadr",
        300: "fadl",
        100: "fadt"
      },
      sharp: {
        900: "fass",
        400: "fasr",
        300: "fasl",
        100: "fast"
      },
      "sharp-duotone": {
        900: "fasds",
        400: "fasdr",
        300: "fasdl",
        100: "fasdt"
      },
      slab: {
        400: "faslr"
      },
      "slab-press": {
        400: "faslpr"
      },
      whiteboard: {
        600: "fawsb"
      },
      thumbprint: {
        300: "fatl"
      },
      notdog: {
        900: "fans"
      },
      "notdog-duo": {
        900: "fands"
      },
      etch: {
        900: "faes"
      },
      graphite: {
        100: "fagt"
      },
      chisel: {
        400: "facr"
      },
      jelly: {
        400: "fajr"
      },
      "jelly-fill": {
        400: "fajfr"
      },
      "jelly-duo": {
        400: "fajdr"
      },
      utility: {
        600: "fausb"
      },
      "utility-duo": {
        600: "faudsb"
      },
      "utility-fill": {
        600: "faufsb"
      }
    };
  var Mt = {
      chisel: {
        regular: "facr"
      },
      classic: {
        brands: "fab",
        light: "fal",
        regular: "far",
        solid: "fas",
        thin: "fat"
      },
      duotone: {
        light: "fadl",
        regular: "fadr",
        solid: "fad",
        thin: "fadt"
      },
      etch: {
        solid: "faes"
      },
      graphite: {
        thin: "fagt"
      },
      jelly: {
        regular: "fajr"
      },
      "jelly-duo": {
        regular: "fajdr"
      },
      "jelly-fill": {
        regular: "fajfr"
      },
      notdog: {
        solid: "fans"
      },
      "notdog-duo": {
        solid: "fands"
      },
      sharp: {
        light: "fasl",
        regular: "fasr",
        solid: "fass",
        thin: "fast"
      },
      "sharp-duotone": {
        light: "fasdl",
        regular: "fasdr",
        solid: "fasds",
        thin: "fasdt"
      },
      slab: {
        regular: "faslr"
      },
      "slab-press": {
        regular: "faslpr"
      },
      thumbprint: {
        light: "fatl"
      },
      utility: {
        semibold: "fausb"
      },
      "utility-duo": {
        semibold: "faudsb"
      },
      "utility-fill": {
        semibold: "faufsb"
      },
      whiteboard: {
        semibold: "fawsb"
      }
    };
  var Qt = {
      kit: {
        fak: "kit",
        "fa-kit": "kit"
      },
      "kit-duotone": {
        fakd: "kit-duotone",
        "fa-kit-duotone": "kit-duotone"
      }
    },
    Xt = ["kit"];
  var J = "kit",
    r = "kit-duotone",
    E = "Kit",
    _ = "Kit Duotone",
    ll = _defineProperty(_defineProperty({}, J, E), r, _);
  var sl = {
    kit: {
      "fa-kit": "fak"
    },
    "kit-duotone": {
      "fa-kit-duotone": "fakd"
    }
  };
  var nl = {
      kit: {
        fak: "fa-kit"
      },
      "kit-duotone": {
        fakd: "fa-kit-duotone"
      }
    };
  var ml = {
      kit: {
        kit: "fak"
      },
      "kit-duotone": {
        "kit-duotone": "fakd"
      }
    };

  var _wt;
  var t$1 = {
      GROUP: "duotone-group",
      SWAP_OPACITY: "swap-opacity",
      PRIMARY: "primary",
      SECONDARY: "secondary"
    };
  var h$1 = "classic",
    o$1 = "duotone",
    n$1 = "sharp",
    s$1 = "sharp-duotone",
    u$1 = "chisel",
    g$1 = "etch",
    y$1 = "graphite",
    m$1 = "jelly",
    a$1 = "jelly-duo",
    p$1 = "jelly-fill",
    w$1 = "notdog",
    e$1 = "notdog-duo",
    b$1 = "slab",
    c$1 = "slab-press",
    r$1 = "thumbprint",
    x$1 = "utility",
    i$1 = "utility-duo",
    I$1 = "utility-fill",
    F$1 = "whiteboard",
    v$1 = "Classic",
    S$1 = "Duotone",
    A$1 = "Sharp",
    P$1 = "Sharp Duotone",
    j$1 = "Chisel",
    B$1 = "Etch",
    N$1 = "Graphite",
    k$1 = "Jelly",
    D$1 = "Jelly Duo",
    C$1 = "Jelly Fill",
    T$1 = "Notdog",
    L$1 = "Notdog Duo",
    W$1 = "Slab",
    R$1 = "Slab Press",
    K$1 = "Thumbprint",
    U$1 = "Utility",
    J$1 = "Utility Duo",
    E$1 = "Utility Fill",
    _$1 = "Whiteboard",
    wt$1 = (_wt = {}, _defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_wt, h$1, v$1), o$1, S$1), n$1, A$1), s$1, P$1), u$1, j$1), g$1, B$1), y$1, N$1), m$1, k$1), a$1, D$1), p$1, C$1), _defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_defineProperty(_wt, w$1, T$1), e$1, L$1), b$1, W$1), c$1, R$1), r$1, K$1), x$1, U$1), i$1, J$1), I$1, E$1), F$1, _$1));
  var G$1 = "kit",
    d$1 = "kit-duotone",
    M$1 = "Kit",
    O = "Kit Duotone",
    dl$1 = _defineProperty(_defineProperty({}, G$1, M$1), d$1, O);
  var Hl = {
      classic: {
        "fa-brands": "fab",
        "fa-duotone": "fad",
        "fa-light": "fal",
        "fa-regular": "far",
        "fa-solid": "fas",
        "fa-thin": "fat"
      },
      duotone: {
        "fa-regular": "fadr",
        "fa-light": "fadl",
        "fa-thin": "fadt"
      },
      sharp: {
        "fa-solid": "fass",
        "fa-regular": "fasr",
        "fa-light": "fasl",
        "fa-thin": "fast"
      },
      "sharp-duotone": {
        "fa-solid": "fasds",
        "fa-regular": "fasdr",
        "fa-light": "fasdl",
        "fa-thin": "fasdt"
      },
      slab: {
        "fa-regular": "faslr"
      },
      "slab-press": {
        "fa-regular": "faslpr"
      },
      whiteboard: {
        "fa-semibold": "fawsb"
      },
      thumbprint: {
        "fa-light": "fatl"
      },
      notdog: {
        "fa-solid": "fans"
      },
      "notdog-duo": {
        "fa-solid": "fands"
      },
      etch: {
        "fa-solid": "faes"
      },
      graphite: {
        "fa-thin": "fagt"
      },
      jelly: {
        "fa-regular": "fajr"
      },
      "jelly-fill": {
        "fa-regular": "fajfr"
      },
      "jelly-duo": {
        "fa-regular": "fajdr"
      },
      chisel: {
        "fa-regular": "facr"
      },
      utility: {
        "fa-semibold": "fausb"
      },
      "utility-duo": {
        "fa-semibold": "faudsb"
      },
      "utility-fill": {
        "fa-semibold": "faufsb"
      }
    },
    Y$1 = {
      classic: ["fas", "far", "fal", "fat", "fad"],
      duotone: ["fadr", "fadl", "fadt"],
      sharp: ["fass", "fasr", "fasl", "fast"],
      "sharp-duotone": ["fasds", "fasdr", "fasdl", "fasdt"],
      slab: ["faslr"],
      "slab-press": ["faslpr"],
      whiteboard: ["fawsb"],
      thumbprint: ["fatl"],
      notdog: ["fans"],
      "notdog-duo": ["fands"],
      etch: ["faes"],
      graphite: ["fagt"],
      jelly: ["fajr"],
      "jelly-fill": ["fajfr"],
      "jelly-duo": ["fajdr"],
      chisel: ["facr"],
      utility: ["fausb"],
      "utility-duo": ["faudsb"],
      "utility-fill": ["faufsb"]
    },
    Xl = {
      classic: {
        fab: "fa-brands",
        fad: "fa-duotone",
        fal: "fa-light",
        far: "fa-regular",
        fas: "fa-solid",
        fat: "fa-thin"
      },
      duotone: {
        fadr: "fa-regular",
        fadl: "fa-light",
        fadt: "fa-thin"
      },
      sharp: {
        fass: "fa-solid",
        fasr: "fa-regular",
        fasl: "fa-light",
        fast: "fa-thin"
      },
      "sharp-duotone": {
        fasds: "fa-solid",
        fasdr: "fa-regular",
        fasdl: "fa-light",
        fasdt: "fa-thin"
      },
      slab: {
        faslr: "fa-regular"
      },
      "slab-press": {
        faslpr: "fa-regular"
      },
      whiteboard: {
        fawsb: "fa-semibold"
      },
      thumbprint: {
        fatl: "fa-light"
      },
      notdog: {
        fans: "fa-solid"
      },
      "notdog-duo": {
        fands: "fa-solid"
      },
      etch: {
        faes: "fa-solid"
      },
      graphite: {
        fagt: "fa-thin"
      },
      jelly: {
        fajr: "fa-regular"
      },
      "jelly-fill": {
        fajfr: "fa-regular"
      },
      "jelly-duo": {
        fajdr: "fa-regular"
      },
      chisel: {
        facr: "fa-regular"
      },
      utility: {
        fausb: "fa-semibold"
      },
      "utility-duo": {
        faudsb: "fa-semibold"
      },
      "utility-fill": {
        faufsb: "fa-semibold"
      }
    },
    $ = ["solid", "regular", "light", "thin", "duotone", "brands", "semibold"],
    z$1 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    q$1 = z$1.concat([11, 12, 13, 14, 15, 16, 17, 18, 19, 20]),
    H$1 = ["aw", "fw", "pull-left", "pull-right"],
    so = [].concat(_toConsumableArray(Object.keys(Y$1)), $, H$1, ["2xs", "xs", "sm", "lg", "xl", "2xl", "beat", "border", "fade", "beat-fade", "bounce", "flip-both", "flip-horizontal", "flip-vertical", "flip", "inverse", "layers", "layers-bottom-left", "layers-bottom-right", "layers-counter", "layers-text", "layers-top-left", "layers-top-right", "li", "pull-end", "pull-start", "pulse", "rotate-180", "rotate-270", "rotate-90", "rotate-by", "shake", "spin-pulse", "spin-reverse", "spin", "stack-1x", "stack-2x", "stack", "ul", "width-auto", "width-fixed", t$1.GROUP, t$1.SWAP_OPACITY, t$1.PRIMARY, t$1.SECONDARY]).concat(z$1.map(function (l) {
      return "".concat(l, "x");
    })).concat(q$1.map(function (l) {
      return "w-".concat(l);
    }));

  var NAMESPACE_IDENTIFIER = '___FONT_AWESOME___';
  var PRODUCTION = function () {
    try {
      return "production" === 'production';
    } catch (e$$1) {
      return false;
    }
  }();
  function familyProxy(obj) {
    // Defaults to the classic family if family is not available
    return new Proxy(obj, {
      get: function get(target, prop) {
        return prop in target ? target[prop] : target[i];
      }
    });
  }
  var _PREFIX_TO_STYLE = _objectSpread2({}, Q);

  // We changed FACSSClassesToStyleId in the icons repo to be canonical and as such, "classic" family does not have any
  // duotone styles.  But we do still need duotone in _PREFIX_TO_STYLE below, so we are manually adding
  // {'fa-duotone': 'duotone'}
  _PREFIX_TO_STYLE[i] = _objectSpread2(_objectSpread2(_objectSpread2(_objectSpread2({}, {
    'fa-duotone': 'duotone'
  }), Q[i]), Qt['kit']), Qt['kit-duotone']);
  var PREFIX_TO_STYLE = familyProxy(_PREFIX_TO_STYLE);
  var _STYLE_TO_PREFIX = _objectSpread2({}, Mt);

  // We changed FAStyleIdToShortPrefixId in the icons repo to be canonical and as such, "classic" family does not have any
  // duotone styles.  But we do still need duotone in _STYLE_TO_PREFIX below, so we are manually adding {duotone: 'fad'}
  _STYLE_TO_PREFIX[i] = _objectSpread2(_objectSpread2(_objectSpread2(_objectSpread2({}, {
    duotone: 'fad'
  }), _STYLE_TO_PREFIX[i]), ml['kit']), ml['kit-duotone']);
  var STYLE_TO_PREFIX = familyProxy(_STYLE_TO_PREFIX);
  var _PREFIX_TO_LONG_STYLE = _objectSpread2({}, Xl);
  _PREFIX_TO_LONG_STYLE[i] = _objectSpread2(_objectSpread2({}, _PREFIX_TO_LONG_STYLE[i]), nl['kit']);
  var PREFIX_TO_LONG_STYLE = familyProxy(_PREFIX_TO_LONG_STYLE);
  var _LONG_STYLE_TO_PREFIX = _objectSpread2({}, Hl);
  _LONG_STYLE_TO_PREFIX[i] = _objectSpread2(_objectSpread2({}, _LONG_STYLE_TO_PREFIX[i]), sl['kit']);
  var LONG_STYLE_TO_PREFIX = familyProxy(_LONG_STYLE_TO_PREFIX);
  var _FONT_WEIGHT_TO_PREFIX = _objectSpread2({}, yt);
  var FONT_WEIGHT_TO_PREFIX = familyProxy(_FONT_WEIGHT_TO_PREFIX);
  var RESERVED_CLASSES = [].concat(_toConsumableArray(Xt), _toConsumableArray(so));

  function bunker(fn) {
    try {
      for (var _len = arguments.length, args = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
        args[_key - 1] = arguments[_key];
      }
      fn.apply(void 0, args);
    } catch (e) {
      if (!PRODUCTION) {
        throw e;
      }
    }
  }

  var w$2 = WINDOW || {};
  if (!w$2[NAMESPACE_IDENTIFIER]) w$2[NAMESPACE_IDENTIFIER] = {};
  if (!w$2[NAMESPACE_IDENTIFIER].styles) w$2[NAMESPACE_IDENTIFIER].styles = {};
  if (!w$2[NAMESPACE_IDENTIFIER].hooks) w$2[NAMESPACE_IDENTIFIER].hooks = {};
  if (!w$2[NAMESPACE_IDENTIFIER].shims) w$2[NAMESPACE_IDENTIFIER].shims = [];
  var namespace = w$2[NAMESPACE_IDENTIFIER];

  function normalizeIcons(icons) {
    return Object.keys(icons).reduce(function (acc, iconName) {
      var icon = icons[iconName];
      var expanded = !!icon.icon;
      if (expanded) {
        acc[icon.iconName] = icon.icon;
      } else {
        acc[iconName] = icon;
      }
      return acc;
    }, {});
  }
  function defineIcons(prefix, icons) {
    var params = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : {};
    var _params$skipHooks = params.skipHooks,
      skipHooks = _params$skipHooks === void 0 ? false : _params$skipHooks;
    var normalized = normalizeIcons(icons);
    if (typeof namespace.hooks.addPack === 'function' && !skipHooks) {
      namespace.hooks.addPack(prefix, normalizeIcons(icons));
    } else {
      namespace.styles[prefix] = _objectSpread2(_objectSpread2({}, namespace.styles[prefix] || {}), normalized);
    }

    /**
     * Font Awesome 4 used the prefix of `fa` for all icons. With the introduction
     * of new styles we needed to differentiate between them. Prefix `fa` is now an alias
     * for `fas` so we'll ease the upgrade process for our users by automatically defining
     * this as well.
     */
    if (prefix === 'fas') {
      defineIcons('fa', icons);
    }
  }

  var icons = {
    
    "clock-eight-fifteen": [512,512,[],"e005",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M201.1 258.1l-37.8 15.6c-9.8 4.1-14.5 15.3-10.4 25.1s15.3 14.5 25.1 10.4l37.8-15.6 3.9-1.6 10.5-4.3 33.2-13.7c5.8-2.4 9.8-7.3 11.3-13l.3-1.1c.7-3.9 .3-7.8-1.2-11.2-.4-.9-.6-1.5-.6-1.5-1.2-2.2-2.8-4.2-4.8-5.9-5.5-4.5-13.1-5.6-19.6-2.9l-43.6 18.1-3.9 1.6-.1 0zm183-2.1c0-10.6-8.6-19.2-19.2-19.2l-108.9 0c-6.3 0-11.8 3-15.4 7.7l-.6 .9c-2.2 3.3-3.3 7-3.2 10.8 0 .5 0 1.1 0 1.6 .2 2.5 1 5 2.2 7.3 3.4 6.2 9.9 10.2 17 10.2l108.8 0c10.6 0 19.2-8.6 19.2-19.2l.1 0z"]],
    "clock-eight-fifty": [512,512,[],"e007",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M203 241.4L162.3 245c-10.6 .9-18.4 10.2-17.5 20.8s10.2 18.4 20.8 17.5l40.7-3.6 15.5-1.4 35.8-3.1c6.3-.6 11.5-4 14.6-9l.6-.9c1.9-3.5 2.7-7.3 2.2-11 0 0-.1-.8-.1-1.6-.5-2.4-1.4-4.9-2.8-7.1-3.9-5.9-10.8-9.3-17.9-8.6l-47 4.1-4.2 .4-.1 0zM145.1 192c-5.3 9.2-2.2 20.9 7 26.2l53.3 30.8 9.8 5.7 31.1 18c5.5 3.2 11.7 3.4 17.1 1l1-.4c3.5-1.8 6.4-4.5 8.2-7.8 .8-1.4 .8-1.4 .8-1.4 1-2.3 1.6-4.8 1.8-7.4 .2-7.1-3.5-13.8-9.7-17.3l-40.9-23.6-53.3-30.8c-9.2-5.3-20.9-2.2-26.2 7l-.1 0z"]],
    "clock-eight-fifty-five": [512,512,[],"e006",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M203.7 239.1l-.6 0-40.3 1.8c-10.6 .5-18.8 9.4-18.3 20s9.4 18.8 20 18.3l40.3-1.8 .6 0 15.6-.7 35.9-1.6c6.3-.3 11.7-3.5 15-8.3l.6-.9c2-3.4 3-7.2 2.7-10.9 0 0-.1-1.6-.1-1.6-.3-2.5-1.2-4.9-2.5-7.2-3.6-6.1-10.4-9.7-17.5-9.4l-47.2 2.1-4.2 .2-.1 0zM192 145.1c-9.2 5.3-12.3 17-7 26.2l30.8 53.3 5.7 9.8 18 31.1c3.2 5.5 8.5 8.8 14.3 9.5l1.1 .1c3.9 .2 7.7-.7 11-2.6 1.4-.8 1.4-.8 1.4-.8 2-1.4 3.8-3.3 5.2-5.5 3.7-6 3.8-13.7 .3-19.8l-23.6-40.9-30.8-53.3c-5.3-9.2-17-12.3-26.2-7l0-.1z"]],
    "clock-eight-five": [512,512,[],"e008",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M201.5 262.8l-.5 .3-35.8 18.6c-9.4 4.9-13.1 16.5-8.2 25.9s16.5 13.1 25.9 8.2l35.8-18.6 4.3-2.2 10.1-5.2 31.9-16.6c5.6-2.9 9.1-8.1 10.1-13.9l.2-1.1c.4-3.9-.3-7.8-2.1-11.1-.2-.4-.6-1.1-.6-1.1-.1-.1-.1-.2-.2-.4-1.4-2.1-3.1-4-5.3-5.5-5.9-4-13.5-4.4-19.8-1.1l-41.9 21.8-3.8 2-.1 0zM320 145.1c-9.2-5.3-20.9-2.2-26.2 7l-30.8 53.3-5.7 9.8-18 31.1c-3.2 5.5-3.4 11.7-1 17.1l.4 1c1.8 3.5 4.5 6.4 7.8 8.2 .1 .1 .2 .1 .3 .2 0 0 .6 .4 1 .6 2.3 1 4.8 1.6 7.4 1.8 7.1 .2 13.8-3.5 17.3-9.7l23.6-40.9 30.8-53.3c5.3-9.2 2.2-20.9-7-26.2l0-.1z"]],
    "clock-eight-forty": [512,512,[],"e00a",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M201.9 246.1l-.6 .1-39.7 7c-10.5 1.8-17.4 11.8-15.6 22.2s11.8 17.4 22.2 15.6l39.7-7 .6-.1 4.2-.7 11.2-2 35.4-6.2c6.2-1.1 11.1-5 13.8-10.2l.5-1c1.6-3.6 2-7.5 1.3-11.2 0 0-.3-1.6-.3-1.6-.7-2.4-1.8-4.7-3.4-6.8-4.4-5.6-11.5-8.3-18.5-7l-46.5 8.2-4.3 .7zM145.1 320c5.3 9.2 17 12.3 26.2 7l53.3-30.8 9.8-5.7 31.1-18c5.5-3.2 8.8-8.5 9.5-14.3l.1-1.1c.2-3.9-.7-7.7-2.6-11 0 0-.8-1.4-.8-1.4-1.4-2-3.3-3.8-5.5-5.2-6-3.7-13.7-3.8-19.8-.3l-40.9 23.6-53.3 30.8c-9.2 5.3-12.3 17-7 26.2l-.1 0z"]],
    "clock-eight-forty-five": [512,512,[],"e009",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M202.4 243.8l-.6 .1-40 5.3c-10.5 1.4-17.9 11-16.5 21.5s11 17.9 21.5 16.5l40-5.3 .6-.1 4.2-.6 11.3-1.5 35.6-4.7c6.3-.8 11.4-4.5 14.2-9.6l.5-1c1.7-3.5 2.3-7.4 1.8-11.1-.1-1-.2-1.2-.2-1.2 0-.2 0-.2-.1-.4-.6-2.4-1.6-4.8-3.1-6.9-4.1-5.7-11.2-8.8-18.2-7.8l-46.8 6.2-4.2 .6-.1 0zM127.9 256c0 10.6 8.6 19.2 19.2 19.2l108.9 0c6.3 0 11.8-3 15.4-7.7l.6-.9c2.2-3.3 3.3-7 3.2-10.8 0-.5 0-1.1 0-1.6-.2-2.5-1-5-2.2-7.3-3.4-6.2-9.9-10.2-17-10.2l-108.8 0c-10.6 0-19.2 8.6-19.2 19.2l-.1 0z"]],
    "clock-eight-ten": [512,512,[],"e00b",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M201.2 260.4l-.5 .2-36.5 17c-9.6 4.5-13.8 15.9-9.3 25.5s15.9 13.8 25.5 9.3l36.5-17 .5-.2 3.8-1.8 10.3-4.8 32.6-15.2c5.7-2.7 9.5-7.7 10.7-13.5l.2-1.1c.6-3.9 0-7.8-1.7-11.1 0 0 .1 .1-.5-1.1-.1-.1-.1-.2-.2-.4-1.3-2.1-3-4.1-5-5.7-5.7-4.2-13.3-5-19.7-2l-42.8 19.9-3.9 1.8zM366.9 192c-5.3-9.2-17-12.3-26.2-7l-53.3 30.8-9.8 5.7-31.1 18c-5.5 3.2-8.8 8.5-9.5 14.3l-.1 1.1c-.2 3.9 .7 7.7 2.6 11 .8 1.4 .8 1.4 .8 1.4 1.4 2 3.3 3.8 5.5 5.2 6 3.7 13.7 3.8 19.8 .3l40.9-23.6 53.3-30.8c9.2-5.3 12.3-17 7-26.2l.1 0z"]],
    "clock-eight-thirty": [512,512,[],"e00d",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M201.3 250.9l-.5 .1-38.9 10.4c-10.3 2.8-16.3 13.2-13.6 23.5s13.2 16.3 23.5 13.6l38.9-10.4 4.6-1.2 11-2.9 34.7-9.3c6.1-1.6 10.7-5.9 12.8-11.4l.4-1c1.2-3.7 1.3-7.6 .3-11.3-.3-1-.4-1.5-.4-1.5-.9-2.3-2.2-4.5-4-6.5-4.9-5.2-12.2-7.2-19.1-5.4l-45.6 12.2-4.1 1.1-.1 0zM256 384.1c10.6 0 19.2-8.6 19.2-19.2l0-108.9c0-6.3-3-11.8-7.7-15.4l-.9-.6c-3.3-2.2-7-3.3-10.8-3.2-.5 0-1.1 0-1.6 0-2.5 .2-5 1-7.3 2.2-6.2 3.4-10.2 9.9-10.2 17l0 108.8c0 10.6 8.6 19.2 19.2 19.2l0 .1z"]],
    "clock-eight-thirty-five": [512,512,[],"e00c",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M201.6 248.5l-.5 .1-39.4 8.7c-10.4 2.3-16.9 12.5-14.6 22.9s12.5 16.9 22.9 14.6l39.4-8.7 .5-.1 15.2-3.4 35.1-7.8c6.2-1.4 10.9-5.5 13.3-10.8l.4-1c1.4-3.7 1.7-7.6 .8-11.2 0-.2-.1-.2-.1-.4-.2-.7-.3-1.2-.3-1.2-.8-2.4-2-4.6-3.7-6.6-4.6-5.4-11.9-7.8-18.8-6.2l-46.1 10.2-4.1 .9-.1 0zM192 366.9c9.2 5.3 20.9 2.2 26.2-7l30.8-53.3 5.7-9.8 18-31.1c3.2-5.5 3.4-11.7 1-17.1l-.4-1c-1.8-3.5-4.5-6.4-7.8-8.2-1.4-.8-1.4-.8-1.4-.8-2.3-1-4.8-1.6-7.4-1.8-7.1-.2-13.8 3.5-17.3 9.7l-23.6 40.9-30.8 53.3c-5.3 9.2-2.2 20.9 7 26.2l0 .1z"]],
    "clock-eight-twenty": [512,512,[],"e00f",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M201 255.7l-.5 .2-37.9 13.8c-10 3.6-15.1 14.6-11.5 24.6s14.6 15.1 24.6 11.5l37.9-13.8 .5-.2 4-1.5 10.7-3.9 33.8-12.3c5.9-2.2 10.1-6.8 11.8-12.5l.3-1c.9-3.8 .7-7.7-.7-11.2-.1-.2-.4-1.1-.4-1.1-.1-.2-.1-.2-.1-.4-1.1-2.2-2.6-4.3-4.5-6.1-5.3-4.7-12.8-6.2-19.5-3.7l-44.4 16.1-4 1.5-.1 0zM366.9 320c5.3-9.2 2.2-20.9-7-26.2l-53.3-30.8-9.8-5.7-31.1-18c-5.5-3.2-11.7-3.4-17.1-1l-1 .4c-3.5 1.8-6.4 4.5-8.2 7.8 0 0-.8 1.4-.8 1.4-1 2.3-1.6 4.8-1.8 7.4-.2 7.1 3.5 13.8 9.7 17.3l40.9 23.6 53.3 30.8c9.2 5.3 20.9 2.2 26.2-7l.1 0z"]],
    "clock-eight-twenty-five": [512,512,[],"e00e",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M201.1 253.3l-.5 .2-38.5 12.1c-10.1 3.2-15.7 13.9-12.5 24.1s13.9 15.7 24.1 12.5l38.5-12.1 .5-.2 4-1.3 10.8-3.4 34.3-10.8c6-1.9 10.4-6.4 12.3-11.9l.3-1c1.1-3.8 1-7.7-.2-11.3-.2-.7-.4-1.1-.4-1.1 0-.2-.1-.2-.1-.4-1-2.3-2.4-4.4-4.2-6.3-5.1-4.9-12.5-6.7-19.3-4.6l-45 14.2-4 1.3-.1 0zM320 366.9c9.2-5.3 12.3-17 7-26.2l-30.8-53.3-5.7-9.8-18-31.1c-3.2-5.5-8.5-8.8-14.3-9.5l-1.1-.1c-3.9-.2-7.7 .7-11 2.6-.1 .1-.2 .1-.3 .2 0 0-.6 .4-1 .6-2 1.4-3.8 3.3-5.2 5.5-3.7 6-3.8 13.7-.3 19.8l23.6 40.9 30.8 53.3c5.3 9.2 17 12.3 26.2 7l0 .1z"]],
    "clock-eight-zero": [512,512,[],"e010",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M201.8 265.2l-.5 .3-34.9 20.2c-9.2 5.3-12.3 17-7 26.2s17 12.3 26.2 7l34.9-20.2 4.2-2.4 9.8-5.7 31.1-18c5.5-3.2 8.8-8.5 9.5-14.3l.1-1.1c.2-3.9-.7-7.7-2.6-11 0 0-.8-1.4-.8-1.4-1.4-2-3.3-3.8-5.5-5.2-6-3.7-13.7-3.8-19.8-.3l-40.9 23.6-3.7 2.1-.1 0zM256 127.9c-10.6 0-19.2 8.6-19.2 19.2l0 108.9c0 6.3 3 11.8 7.7 15.4l.9 .6c3.3 2.2 7 3.3 10.8 3.2 .5 0 1.1 0 1.6 0 2.5-.2 5-1 7.3-2.2 6.2-3.4 10.2-9.9 10.2-17l0-108.8c0-10.6-8.6-19.2-19.2-19.2l0-.1z"]],
    "clock-eleven-fifteen": [512,512,[],"e011",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M253.9 201.1l-15.6-37.8c-4.1-9.8-15.3-14.5-25.1-10.4s-14.5 15.3-10.4 25.1l15.6 37.8 1.6 3.9 4.3 10.5 13.7 33.2c2.4 5.8 7.3 9.8 13 11.3l1.1 .3c3.9 .7 7.8 .3 11.2-1.2 .9-.4 1.5-.6 1.5-.6 2.2-1.2 4.2-2.8 5.9-4.8 4.5-5.5 5.6-13.1 2.9-19.6l-18.1-43.6-1.6-3.9 0-.1zM384.1 256c0-10.6-8.6-19.2-19.2-19.2l-108.9 0c-6.3 0-11.8 3-15.4 7.7l-.6 .9c-2.2 3.3-3.3 7-3.2 10.8 0 .5 0 1.1 0 1.6 .2 2.5 1 5 2.2 7.3 3.4 6.2 9.9 10.2 17 10.2l108.8 0c10.6 0 19.2-8.6 19.2-19.2l.1 0z"]],
    "clock-eleven-fifty": [512,512,[],"e013",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M270.6 203L267 162.3c-.9-10.6-10.2-18.4-20.8-17.5s-18.4 10.2-17.5 20.8l3.6 40.7 1.4 15.5 3.1 35.8c.6 6.3 4 11.5 9 14.6l.9 .6c3.5 1.9 7.3 2.7 11 2.2 .8-.1 1.6-.1 1.6-.1 2.4-.5 4.9-1.4 7.1-2.8 5.9-3.9 9.3-10.8 8.6-17.9l-4.1-47-.4-4.2 0-.1zM145.1 192c-5.3 9.2-2.2 20.9 7 26.2l53.3 30.8 9.8 5.7 31.1 18c5.5 3.2 11.7 3.4 17.1 1l1-.4c3.5-1.8 6.4-4.5 8.2-7.8 .8-1.4 .8-1.4 .8-1.4 1-2.3 1.6-4.8 1.8-7.4 .2-7.1-3.5-13.8-9.7-17.3l-40.9-23.6-53.3-30.8c-9.2-5.3-20.9-2.2-26.2 7l-.1 0z"]],
    "clock-eleven-fifty-five": [512,512,[],"e012",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M272.9 203.7l0-.6-1.8-40.3c-.5-10.6-9.4-18.8-20-18.3s-18.8 9.4-18.3 20l1.8 40.3 0 .6 .7 15.6 1.6 35.9c.3 6.3 3.5 11.7 8.3 15l.9 .6c3.4 2 7.2 3 10.9 2.7 .2 0 .2 0 .4 0 .7 0 1.2-.1 1.2-.1 2.5-.3 4.9-1.2 7.2-2.5 6.1-3.6 9.7-10.4 9.4-17.5l-2.1-47.2-.2-4.2 0-.1zM192 145.1c-9.2 5.3-12.3 17-7 26.2l30.8 53.3 5.7 9.8 18 31.1c3.2 5.5 8.5 8.8 14.3 9.5l1.1 .1c3.9 .2 7.7-.7 11-2.6 1.4-.8 1.4-.8 1.4-.8 2-1.4 3.8-3.3 5.2-5.5 3.7-6 3.8-13.7 .3-19.8l-23.6-40.9-30.8-53.3c-5.3-9.2-17-12.3-26.2-7l0-.1z"]],
    "clock-eleven-five": [512,512,[],"e014",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M249.2 201.5l-.3-.5-18.6-35.8c-4.9-9.4-16.5-13.1-25.9-8.2s-13.1 16.5-8.2 25.9l18.6 35.8 2.2 4.3 5.2 10.1 16.6 31.9c2.9 5.6 8.1 9.1 13.9 10.1l1.1 .2c3.9 .4 7.8-.3 11.1-2.1 0 0 1.1-.6 1.1-.6 .1-.1 .2-.1 .4-.2 2.1-1.4 4-3.1 5.5-5.3 4-5.9 4.4-13.5 1.1-19.8l-21.8-41.9-2-3.8 0-.1zM320 145.1c-9.2-5.3-20.9-2.2-26.2 7l-30.8 53.3-5.7 9.8-18 31.1c-3.2 5.5-3.4 11.7-1 17.1l.4 1c1.8 3.5 4.5 6.4 7.8 8.2 .1 .1 .2 .1 .3 .2 0 0 .6 .4 1 .6 2.3 1 4.8 1.6 7.4 1.8 7.1 .2 13.8-3.5 17.3-9.7l23.6-40.9 30.8-53.3c5.3-9.2 2.2-20.9-7-26.2l0-.1z"]],
    "clock-eleven-forty": [512,512,[],"e016",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M265.9 201.9l-.1-.6-7-39.7c-1.8-10.5-11.8-17.4-22.2-15.6s-17.4 11.8-15.6 22.2l7 39.7 .1 .6 .7 4.2 2 11.2 6.2 35.4c1.1 6.2 5 11.1 10.2 13.8l1 .5c3.6 1.6 7.5 2 11.2 1.3 .2 0 .2 0 .4-.1 .8-.1 1.2-.2 1.2-.2 2.4-.7 4.7-1.8 6.8-3.4 5.6-4.4 8.3-11.5 7-18.5l-8.2-46.5-.7-4.3zM145.1 320c5.3 9.2 17 12.3 26.2 7l53.3-30.8 40.9-23.6c5.5-3.2 8.8-8.5 9.5-14.3l.1-1.1c.2-3.9-.7-7.7-2.6-11 0 0-.8-1.4-.8-1.4-1.4-2-3.3-3.8-5.5-5.2-6-3.7-13.7-3.8-19.8-.3l-40.9 23.6-53.3 30.8c-9.2 5.3-12.3 17-7 26.2l-.1 0z"]],
    "clock-eleven-forty-five": [512,512,[],"e015",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M268.2 202.4l-.1-.6-5.3-40c-1.4-10.5-11-17.9-21.5-16.5s-17.9 11-16.5 21.5l5.3 40 .1 .6 .6 4.2 1.5 11.3 4.7 35.6c.8 6.3 4.5 11.4 9.6 14.2l1 .5c3.5 1.7 7.4 2.3 11.1 1.8 0 0 1-.1 1.2-.2 .2 0 .2 0 .4-.1 2.4-.6 4.8-1.6 6.9-3.1 5.7-4.1 8.8-11.2 7.8-18.2l-6.2-46.8-.6-4.2 0-.1zM127.9 256c0 10.6 8.6 19.2 19.2 19.2l108.9 0c6.3 0 11.8-3 15.4-7.7l.6-.9c2.2-3.3 3.3-7 3.2-10.8 0-.5 0-1.1 0-1.6-.2-2.5-1-5-2.2-7.3-3.4-6.2-9.9-10.2-17-10.2l-108.8 0c-10.6 0-19.2 8.6-19.2 19.2l-.1 0z"]],
    "clock-eleven-ten": [512,512,[],"e017",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M251.6 201.2l-.2-.5-17-36.5c-4.5-9.6-15.9-13.8-25.5-9.3s-13.8 15.9-9.3 25.5l17 36.5 .2 .5 1.8 3.8 4.8 10.3 15.2 32.6c2.7 5.7 7.7 9.5 13.5 10.7l1.1 .2c3.9 .6 7.8 0 11.1-1.7 0 0-.1 .1 1.1-.5 .1-.1 .2-.1 .4-.2 2.1-1.3 4.1-3 5.7-5 4.2-5.7 5-13.3 2-19.7l-19.9-42.8-1.8-3.9zM366.9 192c-5.3-9.2-17-12.3-26.2-7l-53.3 30.8-9.8 5.7-31.1 18c-5.5 3.2-8.8 8.5-9.5 14.3l-.1 1.1c-.2 3.9 .7 7.7 2.6 11 .8 1.4 .8 1.4 .8 1.4 1.4 2 3.3 3.8 5.5 5.2 6 3.7 13.7 3.8 19.8 .3l40.9-23.6 53.3-30.8c9.2-5.3 12.3-17 7-26.2l.1 0z"]],
    "clock-eleven-thirty": [512,512,[],"e019",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M261.1 201.3l-.1-.5-10.4-38.9c-2.8-10.3-13.2-16.3-23.5-13.6s-16.3 13.2-13.6 23.5l10.4 38.9 1.2 4.6 2.9 11 9.3 34.7c1.6 6.1 5.9 10.7 11.4 12.8l1 .4c3.7 1.2 7.6 1.3 11.3 .3 .2 0 .2-.1 .4-.1 .9-.2 1.2-.3 1.2-.3 2.3-.9 4.5-2.2 6.5-4 5.2-4.9 7.2-12.2 5.4-19.1l-12.2-45.6-1.1-4.1 0-.1zM256 384.1c10.6 0 19.2-8.6 19.2-19.2l0-108.9c0-6.3-3-11.8-7.7-15.4l-.9-.6c-3.3-2.2-7-3.3-10.8-3.2-.5 0-1.1 0-1.6 0-2.5 .2-5 1-7.3 2.2-6.2 3.4-10.2 9.9-10.2 17l0 108.8c0 10.6 8.6 19.2 19.2 19.2l0 .1z"]],
    "clock-eleven-thirty-five": [512,512,[],"e018",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M263.5 201.6l-.1-.5-8.7-39.4c-2.3-10.4-12.5-16.9-22.9-14.6s-16.9 12.5-14.6 22.9l8.7 39.4 .1 .5 3.4 15.2 7.8 35.1c1.4 6.2 5.5 10.9 10.8 13.3l1 .4c3.7 1.4 7.6 1.7 11.2 .8 .2 0 .2-.1 .4-.1 .7-.2 1.2-.3 1.2-.3 2.4-.8 4.6-2 6.6-3.7 5.4-4.6 7.8-11.9 6.2-18.8l-10.2-46.1-.9-4.1 0-.1zM192 366.9c9.2 5.3 20.9 2.2 26.2-7l30.8-53.3 5.7-9.8 18-31.1c3.2-5.5 3.4-11.7 1-17.1l-.4-1c-1.8-3.5-4.5-6.4-7.8-8.2-1.4-.8-1.4-.8-1.4-.8-2.3-1-4.8-1.6-7.4-1.8-7.1-.2-13.8 3.5-17.3 9.7l-23.6 40.9-30.8 53.3c-5.3 9.2-2.2 20.9 7 26.2l0 .1z"]],
    "clock-eleven-twenty": [512,512,[],"e01b",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M256.3 201l-.2-.5-13.8-37.9c-3.6-10-14.6-15.1-24.6-11.5s-15.1 14.6-11.5 24.6l13.8 37.9 .2 .5 1.5 4 3.9 10.7 12.3 33.8c2.2 5.9 6.8 10.1 12.5 11.8l1 .3c3.8 .9 7.7 .7 11.2-.7 .2-.1 1.1-.4 1.1-.4 .2-.1 .2-.1 .4-.1 2.2-1.1 4.3-2.6 6.1-4.5 4.7-5.3 6.2-12.8 3.7-19.5l-16.1-44.4-1.5-4 0-.1zM366.9 320c5.3-9.2 2.2-20.9-7-26.2l-53.3-30.8-9.8-5.7-31.1-18c-5.5-3.2-11.7-3.4-17.1-1l-1 .4c-3.5 1.8-6.4 4.5-8.2 7.8 0 0-.8 1.4-.8 1.4-1 2.3-1.6 4.8-1.8 7.4-.2 7.1 3.5 13.8 9.7 17.3l40.9 23.6 53.3 30.8c9.2 5.3 20.9 2.2 26.2-7l.1 0z"]],
    "clock-eleven-twenty-five": [512,512,[],"e01a",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M258.7 201.1l-.2-.5-12.1-38.5c-3.2-10.1-13.9-15.7-24.1-12.5s-15.7 13.9-12.5 24.1l12.1 38.5 .2 .5 1.3 4 3.4 10.8 10.8 34.3c1.9 6 6.4 10.4 11.9 12.3l1 .3c3.8 1.1 7.7 1 11.3-.2 0 0 .7-.2 1.1-.4 .2 0 .2-.1 .4-.1 2.3-1 4.4-2.4 6.3-4.2 4.9-5.1 6.7-12.5 4.6-19.3l-14.2-45-1.3-4 0-.1zM320 366.9c9.2-5.3 12.3-17 7-26.2l-30.8-53.3-5.7-9.8-18-31.1c-3.2-5.5-8.5-8.8-14.3-9.5l-1.1-.1c-3.9-.2-7.7 .7-11 2.6-.1 .1-.2 .1-.3 .2 0 0-.6 .4-1 .6-2 1.4-3.8 3.3-5.2 5.5-3.7 6-3.8 13.7-.3 19.8l23.6 40.9 30.8 53.3c5.3 9.2 17 12.3 26.2 7l0 .1z"]],
    "clock-eleven-zero": [512,512,[],"e01c",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M246.8 201.8l-.3-.5-20.2-34.9c-5.3-9.2-17-12.3-26.2-7s-12.3 17-7 26.2l20.2 34.9 2.4 4.2 5.7 9.8 18 31.1c3.2 5.5 8.5 8.8 14.3 9.5l1.1 .1c3.9 .2 7.7-.7 11-2.6 1.4-.8 1.4-.8 1.4-.8 2-1.4 3.8-3.3 5.2-5.5 3.7-6 3.8-13.7 .3-19.8l-23.6-40.9-2.1-3.7 0-.1zm9.2-73.9c-10.6 0-19.2 8.6-19.2 19.2l0 108.9c0 6.3 3 11.8 7.7 15.4l.9 .6c3.3 2.2 7 3.3 10.8 3.2 .5 0 1.1 0 1.6 0 2.5-.2 5-1 7.3-2.2 6.2-3.4 10.2-9.9 10.2-17l0-108.8c0-10.6-8.6-19.2-19.2-19.2l0-.1z"]],
    "clock-five-fifteen": [512,512,[],"e01d",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M258.1 310.9l15.6 37.8c4.1 9.8 15.3 14.5 25.1 10.4s14.5-15.3 10.4-25.1l-15.6-37.8-1.6-3.9-4.3-10.5-13.7-33.2c-2.4-5.8-7.3-9.8-13-11.3l-1.1-.3c-3.9-.7-7.8-.3-11.2 1.2 0 0-.9 .4-1.5 .6-2.2 1.2-4.2 2.8-5.9 4.8-4.5 5.5-5.6 13.1-2.9 19.6l18.1 43.6 1.6 3.9 0 .1zm126-54.9c0-10.6-8.6-19.2-19.2-19.2l-108.9 0c-6.3 0-11.8 3-15.4 7.7l-.6 .9c-2.2 3.3-3.3 7-3.2 10.8 0 .5 0 1.1 0 1.6 .2 2.5 1 5 2.2 7.3 3.4 6.2 9.9 10.2 17 10.2l108.8 0c10.6 0 19.2-8.6 19.2-19.2l.1 0z"]],
    "clock-five-fifty": [512,512,[],"e01f",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M241.4 309l3.6 40.7c.9 10.6 10.2 18.4 20.8 17.5s18.4-10.2 17.5-20.8l-3.6-40.7-1.4-15.5-3.1-35.8c-.6-6.3-4-11.5-9-14.6l-.9-.6c-3.5-1.9-7.3-2.7-11-2.2 0 0-.1 0-1.2 .1-.2 0-.2 0-.4 0-2.4 .5-4.9 1.4-7.1 2.8-5.9 3.9-9.3 10.8-8.6 17.9l4.1 47 .4 4.2 0 .1zM145.1 192c-5.3 9.2-2.2 20.9 7 26.2l53.3 30.8 9.8 5.7 31.1 18c5.5 3.2 11.7 3.4 17.1 1l1-.4c3.5-1.8 6.4-4.5 8.2-7.8 .8-1.4 .8-1.4 .8-1.4 1-2.3 1.6-4.8 1.8-7.4 .2-7.1-3.5-13.8-9.7-17.3l-40.9-23.6-53.3-30.8c-9.2-5.3-20.9-2.2-26.2 7l-.1 0z"]],
    "clock-five-fifty-five": [512,512,[],"e01e",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M239.1 308.3l0 .6 1.8 40.3c.5 10.6 9.4 18.8 20 18.3s18.8-9.4 18.3-20l-1.8-40.3 0-.6-.7-15.6-1.6-35.9c-.3-6.3-3.5-11.7-8.3-15l-.9-.6c-3.4-2-7.2-3-10.9-2.7-.2 0-.2 0-.4 0 0 0-.7 0-1.2 .1-2.5 .3-4.9 1.2-7.2 2.5-6.1 3.6-9.7 10.4-9.4 17.5l2.1 47.2 .2 4.2 0 .1zM192 145.1c-9.2 5.3-12.3 17-7 26.2l30.8 53.3 5.7 9.8 18 31.1c3.2 5.5 8.5 8.8 14.3 9.5l1.1 .1c3.9 .2 7.7-.7 11-2.6 1.4-.8 1.4-.8 1.4-.8 2-1.4 3.8-3.3 5.2-5.5 3.7-6 3.8-13.7 .3-19.8l-23.6-40.9-30.8-53.3c-5.3-9.2-17-12.3-26.2-7l0-.1z"]],
    "clock-five-five": [512,512,[],"e020",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M262.8 310.5l.3 .5 18.6 35.8c4.9 9.4 16.5 13.1 25.9 8.2s13.1-16.5 8.2-25.9l-18.6-35.8-2.2-4.3-5.2-10.1-16.6-31.9c-2.9-5.6-8.1-9.1-13.9-10.1l-1.1-.2c-3.9-.4-7.8 .3-11.1 2.1 0 0-.4 .2-1.1 .6-.1 .1-.2 .1-.4 .2-2.1 1.4-4 3.1-5.5 5.3-4 5.9-4.4 13.5-1.1 19.8l21.8 41.9 2 3.8 0 .1zM320 145.1c-9.2-5.3-20.9-2.2-26.2 7l-30.8 53.3-5.7 9.8-18 31.1c-3.2 5.5-3.4 11.7-1 17.1l.4 1c1.8 3.5 4.5 6.4 7.8 8.2 .1 .1 .2 .1 .3 .2 0 0 .6 .4 1 .6 2.3 1 4.8 1.6 7.4 1.8 7.1 .2 13.8-3.5 17.3-9.7l23.6-40.9 30.8-53.3c5.3-9.2 2.2-20.9-7-26.2l0-.1z"]],
    "clock-five-forty": [512,512,[],"e022",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M246.1 310.1l.1 .6 7 39.7c1.8 10.5 11.8 17.4 22.2 15.6s17.4-11.8 15.6-22.2l-7-39.7-.1-.6-.7-4.2-2-11.2-6.2-35.4c-1.1-6.2-5-11.1-10.2-13.8l-1-.5c-3.6-1.6-7.5-2-11.2-1.3-.2 0-.2 0-.4 .1 0 0-.8 .1-1.2 .2-2.4 .7-4.7 1.8-6.8 3.4-5.6 4.4-8.3 11.5-7 18.5l8.2 46.5 .7 4.3zm-101 10c5.3 9.2 17 12.3 26.2 7l53.3-30.8 9.8-5.7 31.1-18c5.5-3.2 8.8-8.5 9.5-14.3l.1-1.1c.2-3.9-.7-7.7-2.6-11 0 0-.8-1.4-.8-1.4-1.4-2-3.3-3.8-5.5-5.2-6-3.7-13.7-3.8-19.8-.3l-40.9 23.6-53.3 30.8c-9.2 5.3-12.3 17-7 26.2l-.1 0z"]],
    "clock-five-forty-five": [512,512,[],"e021",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M243.8 309.6l.1 .6 5.3 40c1.4 10.5 11 17.9 21.5 16.5s17.9-11 16.5-21.5l-5.3-40-.1-.6-.6-4.2-1.5-11.3-4.7-35.6c-.8-6.3-4.5-11.4-9.6-14.2l-1-.5c-3.5-1.7-7.4-2.3-11.1-1.8 0 0-1 .1-1.2 .2-.2 0-.2 0-.4 .1-2.4 .6-4.8 1.6-6.9 3.1-5.7 4.1-8.8 11.2-7.8 18.2l6.2 46.8 .6 4.2 0 .1zM127.9 256c0 10.6 8.6 19.2 19.2 19.2l108.9 0c6.3 0 11.8-3 15.4-7.7l.6-.9c2.2-3.3 3.3-7 3.2-10.8 0-.5 0-1.1 0-1.6-.2-2.5-1-5-2.2-7.3-3.4-6.2-9.9-10.2-17-10.2l-108.8 0c-10.6 0-19.2 8.6-19.2 19.2l-.1 0z"]],
    "clock-five-ten": [512,512,[],"e023",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M260.4 310.8l.2 .5 17 36.5c4.5 9.6 15.9 13.8 25.5 9.3s13.8-15.9 9.3-25.5l-17-36.5-.2-.5-1.8-3.8-4.8-10.3-15.2-32.6c-2.7-5.7-7.7-9.5-13.5-10.7L259 237c-3.9-.6-7.8 0-11.1 1.7 0 0 .1-.1-1.1 .5-.1 .1-.2 .1-.4 .2-2.1 1.3-4.1 3-5.7 5-4.2 5.7-5 13.3-2 19.7l19.9 42.8 1.8 3.9zM366.9 192c-5.3-9.2-17-12.3-26.2-7l-53.3 30.8-9.8 5.7-31.1 18c-5.5 3.2-8.8 8.5-9.5 14.3l-.1 1.1c-.2 3.9 .7 7.7 2.6 11 .8 1.4 .8 1.4 .8 1.4 1.4 2 3.3 3.8 5.5 5.2 6 3.7 13.7 3.8 19.8 .3l40.9-23.6 53.3-30.8c9.2-5.3 12.3-17 7-26.2l.1 0z"]],
    "clock-five-thirty": [512,512,[],"e025",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M250.9 310.7l.1 .5 10.4 38.9c2.8 10.3 13.2 16.3 23.5 13.6s16.3-13.2 13.6-23.5l-10.4-38.9-1.2-4.6-2.9-11-9.3-34.7c-1.6-6.1-5.9-10.7-11.4-12.8l-1-.4c-3.7-1.2-7.6-1.3-11.3-.3 0 0-1 .3-1.5 .4-2.3 .9-4.5 2.2-6.5 4-5.2 4.9-7.2 12.2-5.4 19.1l12.2 45.6 1.1 4.1 0 .1zm5.1 73.4c10.6 0 19.2-8.6 19.2-19.2l0-108.9c0-6.3-3-11.8-7.7-15.4l-.9-.6c-3.3-2.2-7-3.3-10.8-3.2-.5 0-1.1 0-1.6 0-2.5 .2-5 1-7.3 2.2-6.2 3.4-10.2 9.9-10.2 17l0 108.8c0 10.6 8.6 19.2 19.2 19.2l0 .1z"]],
    "clock-five-thirty-five": [512,512,[],"e024",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M248.5 310.4l.1 .5 8.7 39.4c2.3 10.4 12.5 16.9 22.9 14.6s16.9-12.5 14.6-22.9l-8.7-39.4-.1-.5-3.4-15.2-7.8-35.1c-1.4-6.2-5.5-10.9-10.8-13.3l-1-.4c-3.7-1.4-7.6-1.7-11.2-.8 0 0-1.6 .3-1.6 .3-2.4 .8-4.6 2-6.6 3.7-5.4 4.6-7.8 11.9-6.2 18.8l10.2 46.1 .9 4.1 0 .1zM192 366.9c9.2 5.3 20.9 2.2 26.2-7l30.8-53.3 5.7-9.8 18-31.1c3.2-5.5 3.4-11.7 1-17.1l-.4-1c-1.8-3.5-4.5-6.4-7.8-8.2-1.4-.8-1.4-.8-1.4-.8-2.3-1-4.8-1.6-7.4-1.8-7.1-.2-13.8 3.5-17.3 9.7l-23.6 40.9-30.8 53.3c-5.3 9.2-2.2 20.9 7 26.2l0 .1z"]],
    "clock-five-twenty": [512,512,[],"e027",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M255.7 311l.2 .5 13.8 37.9c3.6 10 14.6 15.1 24.6 11.5s15.1-14.6 11.5-24.6l-13.8-37.9-.2-.5-1.5-4-3.9-10.7-12.3-33.8c-2.2-5.9-6.8-10.1-12.5-11.8l-1-.3c-3.8-.9-7.7-.7-11.2 .7 0 0-.2 .1-1.1 .4-.2 .1-.2 .1-.4 .1-2.2 1.1-4.3 2.6-6.1 4.5-4.7 5.3-6.2 12.8-3.7 19.5l16.1 44.4 1.5 4 0 .1zM366.9 320c5.3-9.2 2.2-20.9-7-26.2l-53.3-30.8-9.8-5.7-31.1-18c-5.5-3.2-11.7-3.4-17.1-1l-1 .4c-3.5 1.8-6.4 4.5-8.2 7.8 0 0-.8 1.4-.8 1.4-1 2.3-1.6 4.8-1.8 7.4-.2 7.1 3.5 13.8 9.7 17.3l40.9 23.6 53.3 30.8c9.2 5.3 20.9 2.2 26.2-7l.1 0z"]],
    "clock-five-twenty-five": [512,512,[],"e026",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M253.3 310.9l.2 .5 12.1 38.5c3.2 10.1 13.9 15.7 24.1 12.5s15.7-13.9 12.5-24.1l-12.1-38.5-.2-.5-1.3-4-3.4-10.8-10.8-34.3c-1.9-6-6.4-10.4-11.9-12.3l-1-.3c-3.8-1.1-7.7-1-11.3 .2 0 0-.7 .2-1.1 .4-.2 0-.2 .1-.4 .1-2.3 1-4.4 2.4-6.3 4.2-4.9 5.1-6.7 12.5-4.6 19.3l14.2 45 1.3 4 0 .1zm66.8 56c9.2-5.3 12.3-17 7-26.2l-30.8-53.3-5.7-9.8-18-31.1c-3.2-5.5-8.5-8.8-14.3-9.5l-1.1-.1c-3.9-.2-7.7 .7-11 2.6-.1 .1-.2 .1-.3 .2 0 0-.6 .4-1 .6-2 1.4-3.8 3.3-5.2 5.5-3.7 6-3.8 13.7-.3 19.8l23.6 40.9 30.8 53.3c5.3 9.2 17 12.3 26.2 7l0 .1z"]],
    "clock-five-zero": [512,512,[],"e028",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M265.2 310.2l.3 .5 20.2 34.9c5.3 9.2 17 12.3 26.2 7s12.3-17 7-26.2l-20.2-34.9-2.4-4.2-5.7-9.8-18-31.1c-3.2-5.5-8.5-8.8-14.3-9.5l-1.1-.1c-3.9-.2-7.7 .7-11 2.6-.1 .1-.2 .1-.3 .2 0 0-.6 .4-1 .6-2 1.4-3.8 3.3-5.2 5.5-3.7 6-3.8 13.7-.3 19.8l23.6 40.9 2.1 3.7 0 .1zM256 127.9c-10.6 0-19.2 8.6-19.2 19.2l0 108.9c0 6.3 3 11.8 7.7 15.4l.9 .6c3.3 2.2 7 3.3 10.8 3.2 .5 0 1.1 0 1.6 0 2.5-.2 5-1 7.3-2.2 6.2-3.4 10.2-9.9 10.2-17l0-108.8c0-10.6-8.6-19.2-19.2-19.2l0-.1z"]],
    "clock-four-fifteen": [512,512,[],"e029",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M285.2 302.5l.4 .3 32 24.5c8.4 6.5 20.4 4.9 26.9-3.5s4.9-20.4-3.5-26.9l-32-24.5-3.8-2.9-9-6.9-28.5-21.9c-5-3.8-11.2-4.9-16.9-3.3l-1 .3c-3.7 1.3-6.9 3.6-9.1 6.6 0 0-.9 1.2-1 1.3-1.3 2.1-2.3 4.5-2.7 7.1-1.1 7 1.7 14.1 7.3 18.4l37.4 28.7 3.4 2.6 .1 0zM384.1 256c0-10.6-8.6-19.2-19.2-19.2l-108.9 0c-6.3 0-11.8 3-15.4 7.7l-.6 .9c-2.2 3.3-3.3 7-3.2 10.8 0 .5 0 1.1 0 1.6 .2 2.5 1 5 2.2 7.3 3.4 6.2 9.9 10.2 17 10.2l108.8 0c10.6 0 19.2-8.6 19.2-19.2l.1 0z"]],
    "clock-four-fifty": [512,512,[],"e02b",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M269.9 309.2l.3 .5 23.1 33c6.1 8.7 18 10.8 26.7 4.7s10.8-18 4.7-26.7l-23.1-33-2.8-3.9-6.5-9.3-20.6-29.4c-3.6-5.2-9.2-8-15.1-8.2l-1.1 0c-3.9 .1-7.6 1.4-10.7 3.6-.1 .1-.2 .1-.3 .2 0 0-.3 .2-1 .7-1.9 1.6-3.5 3.6-4.7 5.9-3.2 6.3-2.6 14 1.5 19.8l27.1 38.7 2.4 3.5 0 .1zM145.1 192c-5.3 9.2-2.2 20.9 7 26.2l53.3 30.8 9.8 5.7 31.1 18c5.5 3.2 11.7 3.4 17.1 1l1-.4c3.5-1.8 6.4-4.5 8.2-7.8 .8-1.4 .8-1.4 .8-1.4 1-2.3 1.6-4.8 1.8-7.4 .2-7.1-3.5-13.8-9.7-17.3l-40.9-23.6-53.3-30.8c-9.2-5.3-20.9-2.2-26.2 7l-.1 0z"]],
    "clock-four-fifty-five": [512,512,[],"e02a",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M267.6 309.7l.3 .5 21.7 34c5.7 9 17.5 11.6 26.5 5.9s11.6-17.5 5.9-26.5l-21.7-34-2.6-4-6.1-9.6-19.3-30.3c-3.4-5.3-8.9-8.4-14.7-8.8l-1.1-.1c-3.9-.1-7.7 1-10.8 3.1 0 0-.2 .1-1 .6-.1 .1-.2 .1-.3 .2-2 1.5-3.7 3.5-5 5.7-3.5 6.2-3.2 13.8 .6 19.8l25.4 39.8 2.3 3.6 0 .1zM192 145.1c-9.2 5.3-12.3 17-7 26.2l30.8 53.3 5.7 9.8 18 31.1c3.2 5.5 8.5 8.8 14.3 9.5l1.1 .1c3.9 .2 7.7-.7 11-2.6 1.4-.8 1.4-.8 1.4-.8 2-1.4 3.8-3.3 5.2-5.5 3.7-6 3.8-13.7 .3-19.8l-23.6-40.9-30.8-53.3c-5.3-9.2-17-12.3-26.2-7l0-.1z"]],
    "clock-four-five": [512,512,[],"e02c",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M289.2 299.8l.5 .3 34 21.7c9 5.7 20.8 3.1 26.5-5.9s3.1-20.8-5.9-26.5l-34-21.7-4-2.6-9.6-6.1-30.3-19.3c-5.3-3.4-11.6-3.9-17.1-1.8l-1 .4c-3.6 1.6-6.5 4.2-8.5 7.4 0 0-.3 .4-.9 1.3-1.1 2.2-1.9 4.7-2.1 7.3-.5 7.1 2.9 13.9 8.9 17.7l39.8 25.4 3.6 2.3zM320 145.1c-9.2-5.3-20.9-2.2-26.2 7l-30.8 53.3-5.7 9.8-18 31.1c-3.2 5.5-3.4 11.7-1 17.1l.4 1c1.8 3.5 4.5 6.4 7.8 8.2 .1 .1 .2 .1 .3 .2 0 0 .6 .4 1 .6 2.3 1 4.8 1.6 7.4 1.8 7.1 .2 13.8-3.5 17.3-9.7l23.6-40.9 30.8-53.3c5.3-9.2 2.2-20.9-7-26.2l0-.1z"]],
    "clock-four-forty": [512,512,[],"e02e",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M274.5 307.8l.4 .4 25.9 30.9c6.8 8.2 18.9 9.2 27 2.4s9.2-18.9 2.4-27l-25.9-30.9-3.1-3.7-7.3-8.7-23.1-27.5c-4.1-4.8-9.9-7.2-15.8-6.8l-1.1 .1c-3.9 .5-7.5 2-10.3 4.5 0 0-.4 .3-1.2 1-1.7 1.8-3.2 3.9-4.2 6.3-2.6 6.6-1.4 14.1 3.2 19.6l30.3 36.2 2.8 3.3zM145.1 320c5.3 9.2 17 12.3 26.2 7l53.3-30.8 9.8-5.7 31.1-18c5.5-3.2 8.8-8.5 9.5-14.3l.1-1.1c.2-3.9-.7-7.7-2.6-11 0 0-.8-1.4-.8-1.4-1.4-2-3.3-3.8-5.5-5.2-6-3.7-13.7-3.8-19.8-.3l-40.9 23.6-53.3 30.8c-9.2 5.3-12.3 17-7 26.2l-.1 0z"]],
    "clock-four-forty-five": [512,512,[],"e02d",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M272.2 308.5l.3 .4 24.5 32c6.5 8.4 18.5 10 26.9 3.5s10-18.5 3.5-26.9l-24.5-32-2.9-3.8-6.9-9-21.9-28.5c-3.8-5-9.6-7.6-15.4-7.5l-1.1 0c-3.9 .3-7.6 1.7-10.5 4 0 0-.9 .7-1 .7-.1 .1-.2 .1-.3 .2-1.8 1.7-3.4 3.8-4.5 6.1-2.9 6.5-2 14.1 2.3 19.7l28.7 37.4 2.6 3.4 0 .1zM127.9 256c0 10.6 8.6 19.2 19.2 19.2l108.9 0c6.3 0 11.8-3 15.4-7.7l.6-.9c2.2-3.3 3.3-7 3.2-10.8 0-.5 0-1.1 0-1.6-.2-2.5-1-5-2.2-7.3-3.4-6.2-9.9-10.2-17-10.2l-108.8 0c-10.6 0-19.2 8.6-19.2 19.2l-.1 0z"]],
    "clock-four-ten": [512,512,[],"e02f",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M287.2 301.2l.5 .3 33 23.1c8.7 6.1 20.6 4 26.7-4.7s4-20.6-4.7-26.7l-33-23.1-.5-.3-3.5-2.4-9.3-6.5-29.4-20.6c-5.2-3.6-11.4-4.4-17-2.5l-1 .4c-3.7 1.4-6.7 3.9-8.8 7 0 0-.9 1.3-.9 1.3-1.2 2.2-2.1 4.6-2.4 7.2-.8 7 2.3 14 8.1 18.1l38.7 27.1 3.5 2.4 .1 0zM366.9 192c-5.3-9.2-17-12.3-26.2-7l-53.3 30.8-9.8 5.7-31.1 18c-5.5 3.2-8.8 8.5-9.5 14.3l-.1 1.1c-.2 3.9 .7 7.7 2.6 11 .8 1.4 .8 1.4 .8 1.4 1.4 2 3.3 3.8 5.5 5.2 6 3.7 13.7 3.8 19.8 .3l40.9-23.6 53.3-30.8c9.2-5.3 12.3-17 7-26.2l.1 0z"]],
    "clock-four-thirty": [512,512,[],"e031",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M278.9 306l28.9 28.9c7.5 7.5 19.6 7.5 27.2 0s7.5-19.6 0-27.2l-65.3-65.3c-4.5-4.5-10.5-6.3-16.3-5.4l-1.1 .2c-3.8 .8-7.3 2.7-9.9 5.4 0 0 0 0-1.1 1.1-1.6 1.9-2.8 4.2-3.6 6.7-2 6.8-.2 14.2 4.9 19.2l36.4 36.4 .1 .1zM256 384.1c10.6 0 19.2-8.6 19.2-19.2l0-108.9c0-6.3-3-11.8-7.7-15.4l-.9-.6c-3.3-2.2-7-3.3-10.8-3.2-.5 0-1.1 0-1.6 0-2.5 .2-5 1-7.3 2.2-6.2 3.4-10.2 9.9-10.2 17l0 108.8c0 10.6 8.6 19.2 19.2 19.2l0 .1z"]],
    "clock-four-thirty-five": [512,512,[],"e030",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M276.7 306.9l.4 .4 27.2 29.7c7.2 7.8 19.3 8.4 27.1 1.2s8.4-19.3 1.2-27.1l-27.2-29.7-3.2-3.5-31.9-34.9c-4.3-4.7-10.2-6.7-16-6.1l-1.1 .1c-3.9 .6-7.4 2.3-10.1 4.9 0 0-.8 .8-1.2 1.1-1.7 1.9-3 4.1-3.9 6.5-2.3 6.7-.8 14.2 4 19.4l31.9 34.8 2.9 3.1 .1 .1zm-84.7 60c9.2 5.3 20.9 2.2 26.2-7l30.8-53.3 5.7-9.8 18-31.1c3.2-5.5 3.4-11.7 1-17.1l-.4-1c-1.8-3.5-4.5-6.4-7.8-8.2-1.4-.8-1.4-.8-1.4-.8-2.3-1-4.8-1.6-7.4-1.8-7.1-.2-13.8 3.5-17.3 9.7l-23.6 40.9-30.8 53.3c-5.3 9.2-2.2 20.9 7 26.2l0 .1z"]],
    "clock-four-twenty": [512,512,[],"e033",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M283.2 303.8l.4 .4 30.9 25.9c8.2 6.8 20.2 5.8 27-2.4s5.8-20.2-2.4-27l-30.9-25.9-3.7-3.1-8.7-7.3-27.5-23.1c-4.8-4.1-11-5.3-16.7-4l-1.1 .3c-3.8 1.1-7 3.3-9.4 6.2-.3 .4-1 1.2-1 1.2-1.4 2.1-2.5 4.4-3 7-1.4 6.9 1.1 14.2 6.5 18.7l36.2 30.3 3.2 2.7 .1 .1zM366.9 320c5.3-9.2 2.2-20.9-7-26.2l-53.3-30.8-9.8-5.7-31.1-18c-5.5-3.2-11.7-3.4-17.1-1l-1 .4c-3.5 1.8-6.4 4.5-8.2 7.8 0 0-.8 1.4-.8 1.4-1 2.3-1.6 4.8-1.8 7.4-.2 7.1 3.5 13.8 9.7 17.3l40.9 23.6 53.3 30.8c9.2 5.3 20.9 2.2 26.2-7l.1 0z"]],
    "clock-four-twenty-five": [512,512,[],"e032",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M281.1 304.9l.4 .4 29.7 27.2c7.8 7.2 19.9 6.7 27.1-1.2s6.7-19.9-1.2-27.1l-29.7-27.2-3.5-3.2-34.9-31.9c-4.7-4.3-10.7-5.8-16.5-4.7l-1.1 .2c-3.8 1-7.2 3-9.7 5.8 0 0-.8 .8-1.1 1.2-1.5 2-2.6 4.3-3.3 6.8-1.7 6.9 .4 14.2 5.7 19l34.8 31.9 3.1 2.9 .1 .1zm39 62c9.2-5.3 12.3-17 7-26.2l-30.8-53.3-5.7-9.8-18-31.1c-3.2-5.5-8.5-8.8-14.3-9.5l-1.1-.1c-3.9-.2-7.7 .7-11 2.6-.1 .1-.2 .1-.3 .2 0 0-.6 .4-1 .6-2 1.4-3.8 3.3-5.2 5.5-3.7 6-3.8 13.7-.3 19.8l23.6 40.9 30.8 53.3c5.3 9.2 17 12.3 26.2 7l0 .1z"]],
    "clock-four-zero": [512,512,[],"e034",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M291.1 298.3l.5 .3 34.9 20.2c9.2 5.3 20.9 2.2 26.2-7s2.2-20.9-7-26.2l-34.9-20.2-4.2-2.4-9.8-5.7-31.1-18c-5.5-3.2-11.7-3.4-17.1-1l-1 .4c-3.5 1.8-6.4 4.5-8.2 7.8 0 0-.8 1.4-.8 1.4-1 2.3-1.6 4.8-1.8 7.4-.2 7.1 3.5 13.8 9.7 17.3l40.9 23.6 3.7 2.1 .1 0zM256 127.9c-10.6 0-19.2 8.6-19.2 19.2l0 108.9c0 6.3 3 11.8 7.7 15.4l.9 .6c3.3 2.2 7 3.3 10.8 3.2 .5 0 1.1 0 1.6 0 2.5-.2 5-1 7.3-2.2 6.2-3.4 10.2-9.9 10.2-17l0-108.8c0-10.6-8.6-19.2-19.2-19.2l0-.1z"]],
    "clock-nine-fifteen": [512,512,[],"e035",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M207.4 230.3l-.6-.1-40-5.3c-10.5-1.4-20.2 6-21.5 16.5s6 20.2 16.5 21.5l40 5.3 .6 .1 4.2 .6 11.3 1.5 35.6 4.7c6.3 .8 12.1-1.4 16.2-5.6l.7-.8c2.6-3 4.2-6.6 4.6-10.3 .1-1 .2-1.2 .2-1.2 0-.2 0-.2 .1-.4 .1-2.5-.3-5-1.2-7.5-2.5-6.6-8.5-11.4-15.6-12.3l-46.8-6.2-4.2-.6-.1 0zM384.1 256c0-10.6-8.6-19.2-19.2-19.2l-108.9 0c-6.3 0-11.8 3-15.4 7.7l-.6 .9c-2.2 3.3-3.3 7-3.2 10.8 0 .5 0 1.1 0 1.6 .2 2.5 1 5 2.2 7.3 3.4 6.2 9.9 10.2 17 10.2l108.8 0c10.6 0 19.2-8.6 19.2-19.2l.1 0z"]],
    "clock-nine-fifty": [512,512,[],"e037",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M217.4 216.9l-.5-.2-36.5-17c-9.6-4.5-21-.4-25.5 9.3s-.4 21 9.3 25.5l36.5 17 .5 .2 3.8 1.8 10.3 4.8 32.6 15.2c5.7 2.7 12 2.3 17.2-.5l1-.5c3.3-2.1 5.9-5 7.5-8.4 0 0-.1 .1 .5-1.1 .1-.1 .1-.2 .2-.4 .8-2.3 1.2-4.9 1.1-7.5-.4-7.1-4.7-13.4-11.1-16.4l-42.8-19.9-3.8-1.8-.1 0zM145.1 192c-5.3 9.2-2.2 20.9 7 26.2l53.3 30.8 9.8 5.7 31.1 18c5.5 3.2 11.7 3.4 17.1 1l1-.4c3.5-1.8 6.4-4.5 8.2-7.8 .8-1.4 .8-1.4 .8-1.4 1-2.3 1.6-4.8 1.8-7.4 .2-7.1-3.5-13.8-9.7-17.3l-40.9-23.6-53.3-30.8c-9.2-5.3-20.9-2.2-26.2 7l-.1 0z"]],
    "clock-nine-fifty-five": [512,512,[],"e036",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M219.1 215.3l-.5-.3-35.8-18.6c-9.4-4.9-21-1.3-25.9 8.2s-1.3 21 8.2 25.9l35.8 18.6 4.3 2.2 10.1 5.2 31.9 16.6c5.6 2.9 11.9 2.8 17.2 .3l1-.5c3.4-1.9 6.2-4.7 7.8-8.1 .2-.4 .6-1.1 .6-1.1 .1-.1 .1-.2 .2-.4 .9-2.3 1.4-4.8 1.4-7.5-.1-7.1-4.1-13.6-10.4-16.9l-41.9-21.8-3.8-2-.1 0zM192 145.1c-9.2 5.3-12.3 17-7 26.2l30.8 53.3 5.7 9.8 18 31.1c3.2 5.5 8.5 8.8 14.3 9.5l1.1 .1c3.9 .2 7.7-.7 11-2.6 1.4-.8 1.4-.8 1.4-.8 2-1.4 3.8-3.3 5.2-5.5 3.7-6 3.8-13.7 .3-19.8l-23.6-40.9-30.8-53.3c-5.3-9.2-17-12.3-26.2-7l0-.1z"]],
    "clock-nine-five": [512,512,[],"e038",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M205.4 234.7l-.6 0-40.3-1.8c-10.6-.5-19.6 7.7-20 18.3s7.7 19.6 18.3 20l40.3 1.8 .6 0 15.6 .7 35.9 1.6c6.3 .3 12-2.4 15.7-7l.7-.9c2.3-3.2 3.6-6.9 3.7-10.7 0-.2 0-.2 0-.4 0-.7 .1-1.2 .1-1.2-.1-2.5-.7-5-1.8-7.4-3.1-6.4-9.5-10.6-16.6-10.9l-47.2-2.1-4.2-.2-.1 0zM320 145.1c-9.2-5.3-20.9-2.2-26.2 7l-30.8 53.3-5.7 9.8-18 31.1c-3.2 5.5-3.4 11.7-1 17.1l.4 1c1.8 3.5 4.5 6.4 7.8 8.2 .1 .1 .2 .1 .3 .2 0 0 .6 .4 1 .6 2.3 1 4.8 1.6 7.4 1.8 7.1 .2 13.8-3.5 17.3-9.7l23.6-40.9 30.8-53.3c5.3-9.2 2.2-20.9-7-26.2l0-.1z"]],
    "clock-nine-forty": [512,512,[],"e03a",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M214.1 220.4l-.5-.2-37.9-13.8c-10-3.6-21 1.5-24.6 11.5s1.5 21 11.5 24.6l37.9 13.8 .5 .2 4 1.5 10.7 3.9 33.8 12.3c5.9 2.2 12.1 1.3 17.1-2l.9-.6c3.2-2.3 5.5-5.5 6.7-9.1 .1-.2 .4-1.1 .4-1.1 .1-.2 .1-.2 .1-.4 .6-2.4 .8-5 .5-7.6-1-7-5.8-12.9-12.5-15.4l-44.4-16.1-4.1-1.5zm-69 99.6c5.3 9.2 17 12.3 26.2 7l53.3-30.8 9.8-5.7 31.1-18c5.5-3.2 8.8-8.5 9.5-14.3l.1-1.1c.2-3.9-.7-7.7-2.6-11 0 0-.8-1.4-.8-1.4-1.4-2-3.3-3.8-5.5-5.2-6-3.7-13.7-3.8-19.8-.3l-40.9 23.6-53.3 30.8c-9.2 5.3-12.3 17-7 26.2l-.1 0z"]],
    "clock-nine-forty-five": [512,512,[],"e039",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M215.7 218.6L177.9 203c-9.8-4.1-21 .6-25.1 10.4s.6 21 10.4 25.1l37.8 15.6 3.9 1.6 10.5 4.3 33.2 13.7c5.8 2.4 12.1 1.8 17.1-1.2l.9-.6c3.3-2.2 5.7-5.2 7.1-8.8 .4-.9 .6-1.5 .6-1.5 .7-2.4 1-4.9 .8-7.6-.7-7.1-5.3-13.2-11.9-15.9l-43.6-18.1-3.9-1.6-.1 0zM127.9 256c0 10.6 8.6 19.2 19.2 19.2l108.9 0c6.3 0 11.8-3 15.4-7.7l.6-.9c2.2-3.3 3.3-7 3.2-10.8 0-.5 0-1.1 0-1.6-.2-2.5-1-5-2.2-7.3-3.4-6.2-9.9-10.2-17-10.2l-108.8 0c-10.6 0-19.2 8.6-19.2 19.2l-.1 0z"]],
    "clock-nine-ten": [512,512,[],"e03b",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M206.3 232.5l-40.7-3.6c-10.6-.9-19.9 6.9-20.8 17.5s6.9 19.9 17.5 20.8l40.7 3.6 15.5 1.4 35.8 3.1c6.3 .6 12.1-1.9 16-6.3l.7-.8c2.4-3.1 3.9-6.7 4.1-10.5 0 0 .1-.8 .1-1.6 0-2.5-.5-5-1.5-7.4-2.8-6.5-9-11-16.1-11.6l-47-4.1-4.3-.4zM366.9 192c-5.3-9.2-17-12.3-26.2-7l-53.3 30.8-9.8 5.7-31.1 18c-5.5 3.2-8.8 8.5-9.5 14.3l-.1 1.1c-.2 3.9 .7 7.7 2.6 11 .8 1.4 .8 1.4 .8 1.4 1.4 2 3.3 3.8 5.5 5.2 6 3.7 13.7 3.8 19.8 .3l40.9-23.6 53.3-30.8c9.2-5.3 12.3-17 7-26.2l.1 0z"]],
    "clock-nine-thirty": [512,512,[],"e03d",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M211.2 224.2l-.5-.1-38.9-10.4c-10.3-2.8-20.8 3.3-23.5 13.6s3.3 20.8 13.6 23.5l38.9 10.4 4.6 1.2 11 2.9 34.7 9.3c6.1 1.6 12.2 .2 16.8-3.4l.8-.7c2.9-2.6 5-6 5.9-9.6 .3-1 .4-1.5 .4-1.5 .4-2.5 .4-5-.2-7.6-1.6-6.9-7-12.4-13.8-14.2l-45.6-12.2-4.1-1.1-.1 0zM256 384.1c10.6 0 19.2-8.6 19.2-19.2l0-108.9c0-6.3-3-11.8-7.7-15.4l-.9-.6c-3.3-2.2-7-3.3-10.8-3.2-.5 0-1.1 0-1.6 0-2.5 .2-5 1-7.3 2.2-6.2 3.4-10.2 9.9-10.2 17l0 108.8c0 10.6 8.6 19.2 19.2 19.2l0 .1z"]],
    "clock-nine-thirty-five": [512,512,[],"e03c",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M212.6 222.3l-.5-.2-38.5-12.1c-10.1-3.2-20.9 2.4-24.1 12.5s2.4 20.9 12.5 24.1l38.5 12.1 .5 .2 4 1.3 10.8 3.4 34.3 10.8c6 1.9 12.2 .7 17-2.7l.9-.6c3-2.5 5.2-5.7 6.3-9.3 .2-.7 .4-1.1 .4-1.1 0-.2 .1-.2 .1-.4 .5-2.4 .6-5 .1-7.6-1.3-7-6.4-12.7-13.2-14.8l-45-14.2-4-1.3-.1 0zM192 366.9c9.2 5.3 20.9 2.2 26.2-7l30.8-53.3 5.7-9.8 18-31.1c3.2-5.5 3.4-11.7 1-17.1l-.4-1c-1.8-3.5-4.5-6.4-7.8-8.2-1.4-.8-1.4-.8-1.4-.8-2.3-1-4.8-1.6-7.4-1.8-7.1-.2-13.8 3.5-17.3 9.7l-23.6 40.9-30.8 53.3c-5.3 9.2-2.2 20.9 7 26.2l0 .1z"]],
    "clock-nine-twenty": [512,512,[],"e03f",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M208.6 228.2l-.6-.1-39.7-7c-10.5-1.8-20.4 5.1-22.2 15.6s5.1 20.4 15.6 22.2l39.7 7 .6 .1 4.2 .7 11.2 2 35.4 6.2c6.2 1.1 12.2-.9 16.5-4.9l.8-.8c2.7-2.9 4.5-6.4 5-10.1 0-.2 0-.2 .1-.4 .1-.8 .2-1.2 .2-1.2 .2-2.5-.1-5.1-.9-7.5-2.2-6.7-8-11.7-15-13l-46.5-8.2-4.2-.7-.1 0zM366.9 320c5.3-9.2 2.2-20.9-7-26.2l-53.3-30.8-9.8-5.7-31.1-18c-5.5-3.2-11.7-3.4-17.1-1l-1 .4c-3.5 1.8-6.4 4.5-8.2 7.8 0 0-.8 1.4-.8 1.4-1 2.3-1.6 4.8-1.8 7.4-.2 7.1 3.5 13.8 9.7 17.3l40.9 23.6 53.3 30.8c9.2 5.3 20.9 2.2 26.2-7l.1 0z"]],
    "clock-nine-twenty-five": [512,512,[],"e03e",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M209.8 226.2l-.5-.1-39.4-8.7c-10.4-2.3-20.6 4.2-22.9 14.6s4.2 20.6 14.6 22.9l39.4 8.7 .5 .1 15.2 3.4 35.1 7.8c6.2 1.4 12.2-.3 16.7-4.2l.8-.7c2.8-2.7 4.7-6.2 5.5-9.9 0-.2 .1-.2 .1-.4 .2-.7 .3-1.2 .3-1.2 .3-2.5 .1-5.1-.5-7.6-1.9-6.8-7.5-12.1-14.4-13.6l-46.1-10.2-4.2-.9zM320 366.9c9.2-5.3 12.3-17 7-26.2l-30.8-53.3-5.7-9.8-18-31.1c-3.2-5.5-8.5-8.8-14.3-9.5l-1.1-.1c-3.9-.2-7.7 .7-11 2.6-.1 .1-.2 .1-.3 .2 0 0-.6 .4-1 .6-2 1.4-3.8 3.3-5.2 5.5-3.7 6-3.8 13.7-.3 19.8l23.6 40.9 30.8 53.3c5.3 9.2 17 12.3 26.2 7l0 .1z"]],
    "clock-nine-zero": [512,512,[],"e040",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M204.5 236.9l-40.9 0c-10.6 0-19.2 8.6-19.2 19.2s8.6 19.2 19.2 19.2l92.4 0c6.3 0 11.8-3 15.4-7.7l.6-.9c2.2-3.3 3.3-7 3.2-10.8 0-.5 0-1.1 0-1.6-.2-2.5-1-5-2.2-7.3-3.4-6.2-9.9-10.2-17-10.2l-51.5 0zm51.5-109c-10.6 0-19.2 8.6-19.2 19.2l0 108.9c0 6.3 3 11.8 7.7 15.4l.9 .6c3.3 2.2 7 3.3 10.8 3.2 .5 0 1.1 0 1.6 0 2.5-.2 5-1 7.3-2.2 6.2-3.4 10.2-9.9 10.2-17l0-108.8c0-10.6-8.6-19.2-19.2-19.2l0-.1z"]],
    "clock-one-fifteen": [512,512,[],"e041",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M302.5 226.8l.3-.4 24.5-32c6.5-8.4 4.9-20.4-3.5-26.9s-20.4-4.9-26.9 3.5l-24.5 32-2.9 3.8-6.9 9-21.9 28.5c-3.8 5-4.9 11.2-3.3 16.9l.3 1c1.3 3.7 3.6 6.9 6.6 9.1 0 0 1.2 .9 1.3 1 2.1 1.3 4.5 2.3 7.1 2.7 7 1.1 14.1-1.7 18.4-7.3l28.7-37.4 2.6-3.4 0-.1zM384.1 256c0-10.6-8.6-19.2-19.2-19.2l-108.9 0c-6.3 0-11.8 3-15.4 7.7l-.6 .9c-2.2 3.3-3.3 7-3.2 10.8 0 .5 0 1.1 0 1.6 .2 2.5 1 5 2.2 7.3 3.4 6.2 9.9 10.2 17 10.2l108.8 0c10.6 0 19.2-8.6 19.2-19.2l.1 0z"]],
    "clock-one-fifty": [512,512,[],"e043",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M309.2 242.1l.5-.3 33-23.1c8.7-6.1 10.8-18 4.7-26.7s-18-10.8-26.7-4.7l-33 23.1-3.9 2.8-9.3 6.5-29.4 20.6c-5.2 3.6-8 9.2-8.2 15.1l0 1.1c.1 3.9 1.4 7.6 3.6 10.7 .1 .1 .1 .2 .2 .3 .2 .3 .7 1 .7 1 1.6 1.9 3.6 3.5 5.9 4.7 6.3 3.2 14 2.6 19.8-1.5l38.7-27.1 3.5-2.4 .1 0zM145.1 192c-5.3 9.2-2.2 20.9 7 26.2l53.3 30.8 9.8 5.7 31.1 18c5.5 3.2 11.7 3.4 17.1 1l1-.4c3.5-1.8 6.4-4.5 8.2-7.8 .8-1.4 .8-1.4 .8-1.4 1-2.3 1.6-4.8 1.8-7.4 .2-7.1-3.5-13.8-9.7-17.3l-40.9-23.6-53.3-30.8c-9.2-5.3-20.9-2.2-26.2 7l-.1 0z"]],
    "clock-one-fifty-five": [512,512,[],"e042",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M309.7 244.4l.5-.3 34-21.7c9-5.7 11.6-17.5 5.9-26.5s-17.5-11.6-26.5-5.9l-34 21.7-4 2.6-9.6 6.1-30.3 19.3c-5.3 3.4-8.4 8.9-8.8 14.7l-.1 1.1c-.1 3.9 1 7.7 3.1 10.8 0 0 .3 .4 .9 1.3 1.5 2 3.5 3.7 5.7 5 6.2 3.5 13.8 3.2 19.8-.6l39.8-25.4 3.6-2.3 .1 0zM192 145.1c-9.2 5.3-12.3 17-7 26.2l30.8 53.3 5.7 9.8 18 31.1c3.2 5.5 8.5 8.8 14.3 9.5l1.1 .1c3.9 .2 7.7-.7 11-2.6 1.4-.8 1.4-.8 1.4-.8 2-1.4 3.8-3.3 5.2-5.5 3.7-6 3.8-13.7 .3-19.8l-23.6-40.9-30.8-53.3c-5.3-9.2-17-12.3-26.2-7l0-.1z"]],
    "clock-one-five": [512,512,[],"e044",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M299.8 222.8l.3-.5 21.7-34c5.7-9 3.1-20.8-5.9-26.5s-20.8-3.1-26.5 5.9l-21.7 34-2.6 4-6.1 9.6-19.3 30.3c-3.4 5.3-3.9 11.6-1.8 17.1l.4 1c1.6 3.6 4.2 6.5 7.4 8.5 0 0 .2 .1 1 .6 .1 .1 .2 .1 .3 .2 2.2 1.1 4.7 1.9 7.3 2.1 7.1 .5 13.9-2.9 17.7-8.9l25.4-39.8 2.3-3.6zM320 145.1c-9.2-5.3-20.9-2.2-26.2 7l-30.8 53.3-5.7 9.8-18 31.1c-3.2 5.5-3.4 11.7-1 17.1l.4 1c1.8 3.5 4.5 6.4 7.8 8.2 .1 .1 .2 .1 .3 .2 0 0 .6 .4 1 .6 2.3 1 4.8 1.6 7.4 1.8 7.1 .2 13.8-3.5 17.3-9.7l23.6-40.9 30.8-53.3c5.3-9.2 2.2-20.9-7-26.2l0-.1z"]],
    "clock-one-forty": [512,512,[],"e046",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M307.8 237.5l.4-.4 30.9-25.9c8.2-6.8 9.2-18.9 2.4-27s-18.9-9.2-27-2.4l-30.9 25.9-3.7 3.1-8.7 7.3-27.5 23.1c-4.8 4.1-7.2 9.9-6.8 15.8l.1 1.1c.5 3.9 2 7.5 4.5 10.3 .3 .4 1 1.2 1 1.2 1.8 1.7 3.9 3.2 6.3 4.2 6.6 2.6 14.1 1.4 19.6-3.2l36.2-30.3 3.3-2.8zM145.1 320c5.3 9.2 17 12.3 26.2 7l53.3-30.8 9.8-5.7 31.1-18c5.5-3.2 8.8-8.5 9.5-14.3l.1-1.1c.2-3.9-.7-7.7-2.6-11 0 0-.8-1.4-.8-1.4-1.4-2-3.3-3.8-5.5-5.2-6-3.7-13.7-3.8-19.8-.3l-40.9 23.6-53.3 30.8c-9.2 5.3-12.3 17-7 26.2l-.1 0z"]],
    "clock-one-forty-five": [512,512,[],"e045",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M308.5 239.8l.4-.3 32-24.5c8.4-6.5 10-18.5 3.5-26.9s-18.5-10-26.9-3.5l-32 24.5-3.8 2.9-9 6.9-28.5 21.9c-5 3.8-7.6 9.6-7.5 15.4l0 1.1c.3 3.9 1.7 7.6 4 10.5 0 0 .7 .9 .7 1 .1 .1 .1 .2 .2 .3 1.7 1.8 3.8 3.4 6.1 4.5 6.5 2.9 14.1 2 19.7-2.3l37.4-28.7 3.4-2.6 .1 0zM127.9 256c0 10.6 8.6 19.2 19.2 19.2l108.9 0c6.3 0 11.8-3 15.4-7.7l.6-.9c2.2-3.3 3.3-7 3.2-10.8 0-.5 0-1.1 0-1.6-.2-2.5-1-5-2.2-7.3-3.4-6.2-9.9-10.2-17-10.2l-108.8 0c-10.6 0-19.2 8.6-19.2 19.2l-.1 0z"]],
    "clock-one-ten": [512,512,[],"e047",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M301.2 224.8l.3-.5 23.1-33c6.1-8.7 4-20.6-4.7-26.7s-20.6-4-26.7 4.7l-23.1 33-.3 .5-2.4 3.5-6.5 9.3-20.6 29.4c-3.6 5.2-4.4 11.4-2.5 17l.4 1c1.4 3.7 3.9 6.7 7 8.8 .1 .1 .2 .1 .3 .2 0 0 .3 .2 1 .7 2.2 1.2 4.6 2.1 7.2 2.4 7 .8 14-2.3 18.1-8.1l27.1-38.7 2.4-3.5 0-.1zM366.9 192c-5.3-9.2-17-12.3-26.2-7l-53.3 30.8-9.8 5.7-31.1 18c-5.5 3.2-8.8 8.5-9.5 14.3l-.1 1.1c-.2 3.9 .7 7.7 2.6 11 .8 1.4 .8 1.4 .8 1.4 1.4 2 3.3 3.8 5.5 5.2 6 3.7 13.7 3.8 19.8 .3l40.9-23.6 53.3-30.8c9.2-5.3 12.3-17 7-26.2l.1 0z"]],
    "clock-one-thirty": [512,512,[],"e049",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M306 233.1l28.9-28.9c7.5-7.5 7.5-19.6 0-27.2s-19.6-7.5-27.2 0l-65.3 65.3c-4.5 4.5-6.3 10.5-5.4 16.3l.2 1.1c.8 3.8 2.7 7.3 5.4 9.9 0 0 .1 .1 1.1 1.1 1.9 1.6 4.2 2.8 6.7 3.6 6.8 2 14.2 .2 19.2-4.9l36.4-36.4 .1-.1zm-50 151c10.6 0 19.2-8.6 19.2-19.2l0-108.9c0-6.3-3-11.8-7.7-15.4l-.9-.6c-3.3-2.2-7-3.3-10.8-3.2-.5 0-1.1 0-1.6 0-2.5 .2-5 1-7.3 2.2-6.2 3.4-10.2 9.9-10.2 17l0 108.8c0 10.6 8.6 19.2 19.2 19.2l0 .1z"]],
    "clock-one-thirty-five": [512,512,[],"e048",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M306.9 235.3l.4-.4 29.7-27.2c7.8-7.2 8.4-19.3 1.2-27.1s-19.3-8.4-27.1-1.2l-29.7 27.2-3.5 3.2-34.9 31.9c-4.7 4.3-6.7 10.2-6.1 16l.1 1.1c.6 3.9 2.3 7.4 4.9 10.1 0 0 .8 .8 1.1 1.2 1.9 1.7 4.1 3 6.5 3.9 6.7 2.3 14.2 .8 19.4-4l34.8-31.9 3.1-2.9 .1-.1zM192 366.9c9.2 5.3 20.9 2.2 26.2-7l30.8-53.3 5.7-9.8 18-31.1c3.2-5.5 3.4-11.7 1-17.1l-.4-1c-1.8-3.5-4.5-6.4-7.8-8.2-1.4-.8-1.4-.8-1.4-.8-2.3-1-4.8-1.6-7.4-1.8-7.1-.2-13.8 3.5-17.3 9.7l-23.6 40.9-30.8 53.3c-5.3 9.2-2.2 20.9 7 26.2l0 .1z"]],
    "clock-one-twenty": [512,512,[],"e04b",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M303.8 228.8l.4-.4 25.9-30.9c6.8-8.2 5.8-20.2-2.4-27s-20.2-5.8-27 2.4l-25.9 30.9-3.1 3.7-7.3 8.7-23.1 27.5c-4.1 4.8-5.3 11-4 16.7l.3 1.1c1.1 3.8 3.3 7 6.2 9.4 0 0 .4 .3 1.2 1 2.1 1.4 4.4 2.5 7 3 6.9 1.4 14.2-1.1 18.7-6.5l30.3-36.2 2.7-3.2 .1-.1zM366.9 320c5.3-9.2 2.2-20.9-7-26.2l-53.3-30.8-9.8-5.7-31.1-18c-5.5-3.2-11.7-3.4-17.1-1l-1 .4c-3.5 1.8-6.4 4.5-8.2 7.8 0 0-.8 1.4-.8 1.4-1 2.3-1.6 4.8-1.8 7.4-.2 7.1 3.5 13.8 9.7 17.3l40.9 23.6 53.3 30.8c9.2 5.3 20.9 2.2 26.2-7l.1 0z"]],
    "clock-one-twenty-five": [512,512,[],"e04a",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M304.9 230.9l.4-.4 27.2-29.7c7.2-7.8 6.7-19.9-1.2-27.1s-19.9-6.7-27.1 1.2l-27.2 29.7-3.2 3.5-31.9 34.9c-4.3 4.7-5.8 10.7-4.7 16.5l.2 1.1c1 3.8 3 7.2 5.8 9.7 0 0 .8 .8 1.2 1.1 2 1.5 4.3 2.6 6.8 3.3 6.9 1.7 14.2-.4 19-5.7l31.9-34.8 2.9-3.1 .1-.1zm15.1 136c9.2-5.3 12.3-17 7-26.2l-30.8-53.3-5.7-9.8-18-31.1c-3.2-5.5-8.5-8.8-14.3-9.5l-1.1-.1c-3.9-.2-7.7 .7-11 2.6-.1 .1-.2 .1-.3 .2 0 0-.6 .4-1 .6-2 1.4-3.8 3.3-5.2 5.5-3.7 6-3.8 13.7-.3 19.8l23.6 40.9 30.8 53.3c5.3 9.2 17 12.3 26.2 7l0 .1z"]],
    "clock-one-zero": [512,512,[],"e04c",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M298.3 220.9l.3-.5 20.2-34.9c5.3-9.2 2.2-20.9-7-26.2s-20.9-2.2-26.2 7l-20.2 34.9-2.4 4.2-5.7 9.8-18 31.1c-3.2 5.5-3.4 11.7-1 17.1l.4 1c1.8 3.5 4.5 6.4 7.8 8.2 .1 .1 .2 .1 .3 .2 0 0 .6 .4 1 .6 2.3 1 4.8 1.6 7.4 1.8 7.1 .2 13.8-3.5 17.3-9.7l23.6-40.9 2.1-3.7 0-.1zm-42.3-93c-10.6 0-19.2 8.6-19.2 19.2l0 108.9c0 6.3 3 11.8 7.7 15.4l.9 .6c3.3 2.2 7 3.3 10.8 3.2 .5 0 1.1 0 1.6 0 2.5-.2 5-1 7.3-2.2 6.2-3.4 10.2-9.9 10.2-17l0-108.8c0-10.6-8.6-19.2-19.2-19.2l0-.1z"]],
    "clock-seven-fifteen": [512,512,[],"e04d",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M209.5 285.2l-.3 .4-24.5 32c-6.5 8.4-4.9 20.4 3.5 26.9s20.4 4.9 26.9-3.5l24.5-32 2.9-3.8 6.9-9 21.9-28.5c3.8-5 4.9-11.2 3.3-16.9l-.3-1c-1.3-3.7-3.6-6.9-6.6-9.1-1.2-.9-1.3-1-1.3-1-2.1-1.3-4.5-2.3-7.1-2.7-7-1.1-14.1 1.7-18.4 7.3l-28.7 37.4-2.6 3.4 0 .1zM384.1 256c0-10.6-8.6-19.2-19.2-19.2l-108.9 0c-6.3 0-11.8 3-15.4 7.7l-.6 .9c-2.2 3.3-3.3 7-3.2 10.8 0 .5 0 1.1 0 1.6 .2 2.5 1 5 2.2 7.3 3.4 6.2 9.9 10.2 17 10.2l108.8 0c10.6 0 19.2-8.6 19.2-19.2l.1 0z"]],
    "clock-seven-fifty": [512,512,[],"e04f",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M202.8 269.9l-.5 .3-33 23.1c-8.7 6.1-10.8 18-4.7 26.7s18 10.8 26.7 4.7l33-23.1 13.2-9.3 29.4-20.6c5.2-3.6 8-9.2 8.2-15.1l0-1.1c-.1-3.9-1.4-7.6-3.6-10.7-.1-.1-.1-.2-.2-.3-.2-.3-.7-1-.7-1-1.6-1.9-3.6-3.5-5.9-4.7-6.3-3.2-14-2.6-19.8 1.5l-38.7 27.1-3.5 2.4-.1 0zM145.1 192c-5.3 9.2-2.2 20.9 7 26.2l53.3 30.8 9.8 5.7 31.1 18c5.5 3.2 11.7 3.4 17.1 1l1-.4c3.5-1.8 6.4-4.5 8.2-7.8 .8-1.4 .8-1.4 .8-1.4 1-2.3 1.6-4.8 1.8-7.4 .2-7.1-3.5-13.8-9.7-17.3l-40.9-23.6-53.3-30.8c-9.2-5.3-20.9-2.2-26.2 7l-.1 0z"]],
    "clock-seven-fifty-five": [512,512,[],"e04e",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M202.3 267.6l-.5 .3-34 21.7c-9 5.7-11.6 17.5-5.9 26.5s17.5 11.6 26.5 5.9l34-21.7 4-2.6 9.6-6.1 30.3-19.3c5.3-3.4 8.4-8.9 8.8-14.7l.1-1.1c.1-3.9-1-7.7-3.1-10.8-.3-.4-.9-1.3-.9-1.3-1.5-2-3.5-3.7-5.7-5-6.2-3.5-13.8-3.2-19.8 .6l-39.8 25.4-3.6 2.3-.1 0zM192 145.1c-9.2 5.3-12.3 17-7 26.2l30.8 53.3 5.7 9.8 18 31.1c3.2 5.5 8.5 8.8 14.3 9.5l1.1 .1c3.9 .2 7.7-.7 11-2.6 1.4-.8 1.4-.8 1.4-.8 2-1.4 3.8-3.3 5.2-5.5 3.7-6 3.8-13.7 .3-19.8l-23.6-40.9-30.8-53.3c-5.3-9.2-17-12.3-26.2-7l0-.1z"]],
    "clock-seven-five": [512,512,[],"e050",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M212.2 289.2l-.3 .5-21.7 34c-5.7 9-3.1 20.8 5.9 26.5s20.8 3.1 26.5-5.9l21.7-34 2.6-4 6.1-9.6 19.3-30.3c3.4-5.3 3.9-11.6 1.8-17.1l-.4-1c-1.6-3.6-4.2-6.5-7.4-8.5-.4-.3-1.3-.9-1.3-.9-2.2-1.1-4.7-1.9-7.3-2.1-7.1-.5-13.9 2.9-17.7 8.9l-25.4 39.8-2.3 3.6zM320 145.1c-9.2-5.3-20.9-2.2-26.2 7l-30.8 53.3-5.7 9.8-18 31.1c-3.2 5.5-3.4 11.7-1 17.1l.4 1c1.8 3.5 4.5 6.4 7.8 8.2 .1 .1 .2 .1 .3 .2 0 0 .6 .4 1 .6 2.3 1 4.8 1.6 7.4 1.8 7.1 .2 13.8-3.5 17.3-9.7l23.6-40.9 30.8-53.3c5.3-9.2 2.2-20.9-7-26.2l0-.1z"]],
    "clock-seven-forty": [512,512,[],"e052",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M204.2 274.5l-.4 .4-30.9 25.9c-8.2 6.8-9.2 18.9-2.4 27s18.9 9.2 27 2.4l30.9-25.9 3.7-3.1 8.7-7.3 27.5-23.1c4.8-4.1 7.2-9.9 6.8-15.8l-.1-1.1c-.5-3.9-2-7.5-4.5-10.3-.4-.4-1-1.2-1-1.2-1.8-1.7-3.9-3.2-6.3-4.2-6.6-2.6-14.1-1.4-19.6 3.2l-36.2 30.3-3.2 2.7-.1 .1zM145.1 320c5.3 9.2 17 12.3 26.2 7l53.3-30.8 9.8-5.7 31.1-18c5.5-3.2 8.8-8.5 9.5-14.3l.1-1.1c.2-3.9-.7-7.7-2.6-11 0 0-.8-1.4-.8-1.4-1.4-2-3.3-3.8-5.5-5.2-6-3.7-13.7-3.8-19.8-.3l-40.9 23.6-53.3 30.8c-9.2 5.3-12.3 17-7 26.2l-.1 0z"]],
    "clock-seven-forty-five": [512,512,[],"e051",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M203.5 272.2l-.4 .3-32 24.5c-8.4 6.5-10 18.5-3.5 26.9s18.5 10 26.9 3.5l32-24.5 3.8-2.9 9-6.9 28.5-21.9c5-3.8 7.6-9.6 7.5-15.4l0-1.1c-.3-3.9-1.7-7.6-4-10.5 0 0-.9-1.2-1-1.3-1.7-1.8-3.8-3.4-6.1-4.5-6.5-2.9-14.1-2-19.7 2.3l-37.4 28.7-3.4 2.6-.1 0zM127.9 256c0 10.6 8.6 19.2 19.2 19.2l108.9 0c6.3 0 11.8-3 15.4-7.7l.6-.9c2.2-3.3 3.3-7 3.2-10.8 0-.5 0-1.1 0-1.6-.2-2.5-1-5-2.2-7.3-3.4-6.2-9.9-10.2-17-10.2l-108.8 0c-10.6 0-19.2 8.6-19.2 19.2l-.1 0z"]],
    "clock-seven-ten": [512,512,[],"e053",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M210.8 287.2l-.3 .5-23.1 33c-6.1 8.7-4 20.6 4.7 26.7s20.6 4 26.7-4.7l23.1-33 2.8-3.9 6.5-9.3 20.6-29.4c3.6-5.2 4.4-11.4 2.5-17l-.4-1c-1.4-3.7-3.9-6.7-7-8.8-.1-.1-.2-.1-.3-.2-.3-.2-1-.7-1-.7-2.2-1.2-4.6-2.1-7.2-2.4-7-.8-14 2.3-18.1 8.1l-27.1 38.7-2.4 3.5 0 .1zM366.9 192c-5.3-9.2-17-12.3-26.2-7l-53.3 30.8-9.8 5.7-31.1 18c-5.5 3.2-8.8 8.5-9.5 14.3l-.1 1.1c-.2 3.9 .7 7.7 2.6 11 .8 1.4 .8 1.4 .8 1.4 1.4 2 3.3 3.8 5.5 5.2 6 3.7 13.7 3.8 19.8 .3l40.9-23.6 53.3-30.8c9.2-5.3 12.3-17 7-26.2l.1 0z"]],
    "clock-seven-thirty": [512,512,[],"e055",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M206 278.9l-28.9 28.9c-7.5 7.5-7.5 19.6 0 27.2s19.6 7.5 27.2 0l65.3-65.3c4.5-4.5 6.3-10.5 5.4-16.3l-.2-1.1c-.8-3.8-2.7-7.3-5.4-9.9-.1-.1-1.1-1.1-1.1-1.1-1.9-1.6-4.2-2.8-6.7-3.6-6.8-2-14.2-.2-19.2 4.9l-36.4 36.4-.1 .1zm50 105.2c10.6 0 19.2-8.6 19.2-19.2l0-108.9c0-6.3-3-11.8-7.7-15.4l-.9-.6c-3.3-2.2-7-3.3-10.8-3.2-.5 0-1.1 0-1.6 0-2.5 .2-5 1-7.3 2.2-6.2 3.4-10.2 9.9-10.2 17l0 108.8c0 10.6 8.6 19.2 19.2 19.2l0 .1z"]],
    "clock-seven-thirty-five": [512,512,[],"e054",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M205.1 276.7l-.4 .4-29.7 27.2c-7.8 7.2-8.4 19.3-1.2 27.1s19.3 8.4 27.1 1.2l29.7-27.2 3.5-3.2 34.9-31.9c4.7-4.3 6.7-10.2 6.1-16l-.1-1.1c-.6-3.9-2.3-7.4-4.9-10.1-.8-.8-1.1-1.2-1.1-1.2-1.9-1.7-4.1-3-6.5-3.9-6.7-2.3-14.2-.8-19.4 4l-34.8 31.9-3.1 2.9-.1 .1zM192 366.9c9.2 5.3 20.9 2.2 26.2-7l30.8-53.3 5.7-9.8 18-31.1c3.2-5.5 3.4-11.7 1-17.1l-.4-1c-1.8-3.5-4.5-6.4-7.8-8.2-1.4-.8-1.4-.8-1.4-.8-2.3-1-4.8-1.6-7.4-1.8-7.1-.2-13.8 3.5-17.3 9.7l-23.6 40.9-30.8 53.3c-5.3 9.2-2.2 20.9 7 26.2l0 .1z"]],
    "clock-seven-twenty": [512,512,[],"e057",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M208.2 283.2l-.4 .4-25.9 30.9c-6.8 8.2-5.8 20.2 2.4 27s20.2 5.8 27-2.4l25.9-30.9 3.1-3.7 7.3-8.7 23.1-27.5c4.1-4.8 5.3-11 4-16.7l-.3-1.1c-1.1-3.8-3.3-7-6.2-9.4-.1-.1-.2-.2-.3-.3-.8-.7-.9-.8-.9-.8-2.1-1.4-4.4-2.5-7-3-6.9-1.4-14.2 1.1-18.7 6.5l-30.3 36.2-2.7 3.2-.1 .1zM366.9 320c5.3-9.2 2.2-20.9-7-26.2l-53.3-30.8-9.8-5.7-31.1-18c-5.5-3.2-11.7-3.4-17.1-1l-1 .4c-3.5 1.8-6.4 4.5-8.2 7.8 0 0-.8 1.4-.8 1.4-1 2.3-1.6 4.8-1.8 7.4-.2 7.1 3.5 13.8 9.7 17.3l40.9 23.6 53.3 30.8c9.2 5.3 20.9 2.2 26.2-7l.1 0z"]],
    "clock-seven-twenty-five": [512,512,[],"e056",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M207.1 281.1l-.4 .4-27.2 29.7c-7.2 7.8-6.7 19.9 1.2 27.1s19.9 6.7 27.1-1.2l27.2-29.7 3.2-3.5 31.9-34.9c4.3-4.7 5.8-10.7 4.7-16.5l-.2-1.1c-1-3.8-3-7.2-5.8-9.7-1.2-1.1-1.2-1.1-1.2-1.1-2-1.5-4.3-2.6-6.8-3.3-6.9-1.7-14.2 .4-19 5.7l-31.9 34.8-2.9 3.1-.1 .1zM320 366.9c9.2-5.3 12.3-17 7-26.2l-30.8-53.3-5.7-9.8-18-31.1c-3.2-5.5-8.5-8.8-14.3-9.5l-1.1-.1c-3.9-.2-7.7 .7-11 2.6-.1 .1-.2 .1-.3 .2 0 0-.6 .4-1 .6-2 1.4-3.8 3.3-5.2 5.5-3.7 6-3.8 13.7-.3 19.8l23.6 40.9 30.8 53.3c5.3 9.2 17 12.3 26.2 7l0 .1z"]],
    "clock-seven-zero": [512,512,[],"e058",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M213.7 291.1l-.3 .5-20.2 34.9c-5.3 9.2-2.2 20.9 7 26.2s20.9 2.2 26.2-7l20.2-34.9 2.4-4.2 5.7-9.8 18-31.1c3.2-5.5 3.4-11.7 1-17.1l-.4-1c-1.8-3.5-4.5-6.4-7.8-8.2-1.4-.8-1.4-.8-1.4-.8-2.3-1-4.8-1.6-7.4-1.8-7.1-.2-13.8 3.5-17.3 9.7l-23.6 40.9-2.1 3.7 0 .1zM256 127.9c-10.6 0-19.2 8.6-19.2 19.2l0 108.9c0 6.3 3 11.8 7.7 15.4l.9 .6c3.3 2.2 7 3.3 10.8 3.2 .5 0 1.1 0 1.6 0 2.5-.2 5-1 7.3-2.2 6.2-3.4 10.2-9.9 10.2-17l0-108.8c0-10.6-8.6-19.2-19.2-19.2l0-.1z"]],
    "clock-six-fifteen": [512,512,[],"e059",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M230.3 304.6l-.1 .6-5.3 40c-1.4 10.5 6 20.2 16.5 21.5s20.2-6 21.5-16.5l5.3-40 .1-.6 .6-4.2 1.5-11.3 4.7-35.6c.8-6.3-1.4-12.1-5.6-16.2l-.8-.7c-3-2.6-6.6-4.2-10.3-4.6 0 0-1.6-.2-1.6-.2-2.5-.1-5 .3-7.5 1.2-6.6 2.5-11.4 8.5-12.3 15.6l-6.2 46.8-.6 4.2 0 .1zM384.1 256c0-10.6-8.6-19.2-19.2-19.2l-108.9 0c-6.3 0-11.8 3-15.4 7.7l-.6 .9c-2.2 3.3-3.3 7-3.2 10.8 0 .5 0 1.1 0 1.6 .2 2.5 1 5 2.2 7.3 3.4 6.2 9.9 10.2 17 10.2l108.8 0c10.6 0 19.2-8.6 19.2-19.2l.1 0z"]],
    "clock-six-fifty": [512,512,[],"e05b",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M216.9 294.6l-.2 .5-17 36.5c-4.5 9.6-.4 21 9.3 25.5s21 .4 25.5-9.3l17-36.5 .2-.5 1.8-3.8 4.8-10.3 15.2-32.6c2.7-5.7 2.3-12-.5-17.2l-.5-1c-2.1-3.3-5-5.9-8.4-7.5 0 0 .1 .1-1.1-.5-.1-.1-.2-.1-.4-.2-2.3-.8-4.9-1.2-7.5-1.1-7.1 .4-13.4 4.7-16.4 11.1l-19.9 42.8-1.8 3.8 0 .1zM145.1 192c-5.3 9.2-2.2 20.9 7 26.2l53.3 30.8 9.8 5.7 31.1 18c5.5 3.2 11.7 3.4 17.1 1l1-.4c3.5-1.8 6.4-4.5 8.2-7.8 .8-1.4 .8-1.4 .8-1.4 1-2.3 1.6-4.8 1.8-7.4 .2-7.1-3.5-13.8-9.7-17.3l-40.9-23.6-53.3-30.8c-9.2-5.3-20.9-2.2-26.2 7l-.1 0z"]],
    "clock-six-fifty-five": [512,512,[],"e05a",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M215.3 292.9l-.3 .5-18.6 35.8c-4.9 9.4-1.3 21 8.2 25.9s21 1.3 25.9-8.2l18.6-35.8 2.2-4.3 5.2-10.1 16.6-31.9c2.9-5.6 2.8-11.9 .3-17.2l-.5-1c-1.9-3.4-4.7-6.2-8.1-7.8 0 0-.4-.2-1.1-.6-.1-.1-.2-.1-.4-.2-2.3-.9-4.8-1.4-7.5-1.4-7.1 .1-13.6 4.1-16.9 10.4l-21.8 41.9-2 3.8 0 .1zM192 145.1c-9.2 5.3-12.3 17-7 26.2l30.8 53.3 5.7 9.8 18 31.1c3.2 5.5 8.5 8.8 14.3 9.5l1.1 .1c3.9 .2 7.7-.7 11-2.6 1.4-.8 1.4-.8 1.4-.8 2-1.4 3.8-3.3 5.2-5.5 3.7-6 3.8-13.7 .3-19.8l-23.6-40.9-30.8-53.3c-5.3-9.2-17-12.3-26.2-7l0-.1z"]],
    "clock-six-five": [512,512,[],"e05c",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M234.7 306.6l0 .6-1.8 40.3c-.5 10.6 7.7 19.6 18.3 20s19.6-7.7 20-18.3l1.8-40.3 0-.6 .7-15.6 1.6-35.9c.3-6.3-2.4-12-7-15.7l-.9-.7c-3.2-2.3-6.9-3.6-10.7-3.7-.2 0-.2 0-.4 0-.7 0-1.2-.1-1.2-.1-2.5 .1-5 .7-7.4 1.8-6.4 3.1-10.6 9.5-10.9 16.6l-2.1 47.2-.2 4.2 0 .1zM320 145.1c-9.2-5.3-20.9-2.2-26.2 7l-30.8 53.3-5.7 9.8-18 31.1c-3.2 5.5-3.4 11.7-1 17.1l.4 1c1.8 3.5 4.5 6.4 7.8 8.2 .1 .1 .2 .1 .3 .2 0 0 .6 .4 1 .6 2.3 1 4.8 1.6 7.4 1.8 7.1 .2 13.8-3.5 17.3-9.7l23.6-40.9 30.8-53.3c5.3-9.2 2.2-20.9-7-26.2l0-.1z"]],
    "clock-six-forty": [512,512,[],"e05e",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M220.4 297.9l-.2 .5-13.8 37.9c-3.6 10 1.5 21 11.5 24.6s21-1.5 24.6-11.5l13.8-37.9 .2-.5 1.5-4 3.9-10.7 12.3-33.8c2.2-5.9 1.3-12.1-2-17.1l-.6-.9c-2.3-3.2-5.5-5.5-9.1-6.7-.2-.1-1.1-.4-1.1-.4-.2-.1-.2-.1-.4-.1-2.4-.6-5-.8-7.6-.5-7 1-12.9 5.8-15.4 12.5l-16.1 44.4-1.5 4.1zM145.1 320c5.3 9.2 17 12.3 26.2 7l53.3-30.8 9.8-5.7 31.1-18c5.5-3.2 8.8-8.5 9.5-14.3l.1-1.1c.2-3.9-.7-7.7-2.6-11 0 0-.8-1.4-.8-1.4-1.4-2-3.3-3.8-5.5-5.2-6-3.7-13.7-3.8-19.8-.3l-40.9 23.6-53.3 30.8c-9.2 5.3-12.3 17-7 26.2l-.1 0z"]],
    "clock-six-forty-five": [512,512,[],"e05d",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M218.6 296.3L203 334.1c-4.1 9.8 .6 21 10.4 25.1s21-.6 25.1-10.4l15.6-37.8 1.6-3.9 4.3-10.5 13.7-33.2c2.4-5.8 1.8-12.1-1.2-17.1l-.6-.9c-2.2-3.3-5.2-5.7-8.8-7.1-.9-.4-1.5-.6-1.5-.6-2.4-.7-4.9-1-7.6-.8-7.1 .7-13.2 5.3-15.9 11.9l-18.1 43.6-1.6 3.9 0 .1zM127.9 256c0 10.6 8.6 19.2 19.2 19.2l108.9 0c6.3 0 11.8-3 15.4-7.7l.6-.9c2.2-3.3 3.3-7 3.2-10.8 0-.5 0-1.1 0-1.6-.2-2.5-1-5-2.2-7.3-3.4-6.2-9.9-10.2-17-10.2l-108.8 0c-10.6 0-19.2 8.6-19.2 19.2l-.1 0z"]],
    "clock-six-ten": [512,512,[],"e05f",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M232.5 305.7l-3.6 40.7c-.9 10.6 6.9 19.9 17.5 20.8s19.9-6.9 20.8-17.5l3.6-40.7 1.4-15.5 3.1-35.8c.6-6.3-1.9-12.1-6.3-16l-.8-.7c-3.1-2.4-6.7-3.9-10.5-4.1-.8-.1-1.6-.1-1.6-.1-2.5 0-5 .5-7.4 1.5-6.5 2.8-11 9-11.6 16.1l-4.1 47-.4 4.3zM366.9 192c-5.3-9.2-17-12.3-26.2-7l-53.3 30.8-9.8 5.7-31.1 18c-5.5 3.2-8.8 8.5-9.5 14.3l-.1 1.1c-.2 3.9 .7 7.7 2.6 11 .8 1.4 .8 1.4 .8 1.4 1.4 2 3.3 3.8 5.5 5.2 6 3.7 13.7 3.8 19.8 .3l40.9-23.6 53.3-30.8c9.2-5.3 12.3-17 7-26.2l.1 0z"]],
    "clock-six-thirty": [512,512,[],"e061",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M224.2 300.8l-.1 .5-10.4 38.9c-2.8 10.3 3.3 20.8 13.6 23.5s20.8-3.3 23.5-13.6l10.4-38.9 1.2-4.6 2.9-11 9.3-34.7c1.6-6.1 .2-12.2-3.4-16.8l-.7-.8c-2.6-2.9-6-5-9.6-5.9-.2 0-.2-.1-.4-.1-.9-.2-1.2-.3-1.2-.3-2.5-.4-5-.4-7.6 .2-6.9 1.6-12.4 7-14.2 13.8l-12.2 45.6-1.1 4.1 0 .1zM256 384.1c10.6 0 19.2-8.6 19.2-19.2l0-108.9c0-6.3-3-11.8-7.7-15.4l-.9-.6c-3.3-2.2-7-3.3-10.8-3.2-.5 0-1.1 0-1.6 0-2.5 .2-5 1-7.3 2.2-6.2 3.4-10.2 9.9-10.2 17l0 108.8c0 10.6 8.6 19.2 19.2 19.2l0 .1z"]],
    "clock-six-thirty-five": [512,512,[],"e060",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M222.3 299.4l-.2 .5-12.1 38.5c-3.2 10.1 2.4 20.9 12.5 24.1s20.9-2.4 24.1-12.5l12.1-38.5 .2-.5 1.3-4 3.4-10.8 10.8-34.3c1.9-6 .7-12.2-2.7-17l-.6-.9c-2.5-3-5.7-5.2-9.3-6.3 0 0-1.5-.5-1.5-.5-2.4-.5-5-.6-7.6-.1-7 1.3-12.7 6.4-14.8 13.2l-14.2 45-1.3 4 0 .1zM192 366.9c9.2 5.3 20.9 2.2 26.2-7l30.8-53.3 5.7-9.8 18-31.1c3.2-5.5 3.4-11.7 1-17.1l-.4-1c-1.8-3.5-4.5-6.4-7.8-8.2-1.4-.8-1.4-.8-1.4-.8-2.3-1-4.8-1.6-7.4-1.8-7.1-.2-13.8 3.5-17.3 9.7l-23.6 40.9-30.8 53.3c-5.3 9.2-2.2 20.9 7 26.2l0 .1z"]],
    "clock-six-twenty": [512,512,[],"e063",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M228.2 303.4l-.1 .6-7 39.7c-1.8 10.5 5.1 20.4 15.6 22.2s20.4-5.1 22.2-15.6l7-39.7 .1-.6 .7-4.2 2-11.2 6.2-35.4c1.1-6.2-.9-12.2-4.9-16.5l-.8-.8c-2.9-2.7-6.4-4.5-10.1-5-.2 0-.2 0-.4-.1-.8-.1-1.2-.2-1.2-.2-2.5-.2-5.1 .1-7.5 .9-6.7 2.2-11.7 8-13 15l-8.2 46.5-.7 4.2 0 .1zM366.9 320c5.3-9.2 2.2-20.9-7-26.2l-53.3-30.8-9.8-5.7-31.1-18c-5.5-3.2-11.7-3.4-17.1-1l-1 .4c-3.5 1.8-6.4 4.5-8.2 7.8 0 0-.8 1.4-.8 1.4-1 2.3-1.6 4.8-1.8 7.4-.2 7.1 3.5 13.8 9.7 17.3l40.9 23.6 53.3 30.8c9.2 5.3 20.9 2.2 26.2-7l.1 0z"]],
    "clock-six-twenty-five": [512,512,[],"e062",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M226.2 302.2l-.1 .5-8.7 39.4c-2.3 10.4 4.2 20.6 14.6 22.9s20.6-4.2 22.9-14.6l8.7-39.4 .1-.5 3.4-15.2 7.8-35.1c1.4-6.2-.3-12.2-4.2-16.7l-.7-.8c-2.7-2.8-6.2-4.7-9.9-5.5 0 0-1.6-.3-1.6-.3-2.5-.3-5.1-.1-7.6 .5-6.8 1.9-12.1 7.5-13.6 14.4l-10.2 46.1-.9 4.1 0 .1zM320 366.9c9.2-5.3 12.3-17 7-26.2l-30.8-53.3-5.7-9.8-18-31.1c-3.2-5.5-8.5-8.8-14.3-9.5l-1.1-.1c-3.9-.2-7.7 .7-11 2.6-.1 .1-.2 .1-.3 .2 0 0-.6 .4-1 .6-2 1.4-3.8 3.3-5.2 5.5-3.7 6-3.8 13.7-.3 19.8l23.6 40.9 30.8 53.3c5.3 9.2 17 12.3 26.2 7l0 .1z"]],
    "clock-six-zero": [512,512,[],"e064",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M236.9 307.5l0 40.9c0 10.6 8.6 19.2 19.2 19.2s19.2-8.6 19.2-19.2l0-92.4c0-6.3-3-11.8-7.7-15.4l-.9-.6c-3.3-2.2-7-3.3-10.8-3.2-.5 0-1.1 0-1.6 0-2.5 .2-5 1-7.3 2.2-6.2 3.4-10.2 9.9-10.2 17l0 51.5zM256 127.9c-10.6 0-19.2 8.6-19.2 19.2l0 108.9c0 6.3 3 11.8 7.7 15.4l.9 .6c3.3 2.2 7 3.3 10.8 3.2 .5 0 1.1 0 1.6 0 2.5-.2 5-1 7.3-2.2 6.2-3.4 10.2-9.9 10.2-17l0-108.8c0-10.6-8.6-19.2-19.2-19.2l0-.1z"]],
    "clock-ten-fifteen": [512,512,[],"e065",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M226.8 209.5l-.4-.3-32-24.5c-8.4-6.5-20.4-4.9-26.9 3.5s-4.9 20.4 3.5 26.9l32 24.5 3.8 2.9 9 6.9 28.5 21.9c5 3.8 11.2 4.9 16.9 3.3l1-.3c3.7-1.3 6.9-3.6 9.1-6.6 0 0 .9-1.2 1-1.3 1.3-2.1 2.3-4.5 2.7-7.1 1.1-7-1.7-14.1-7.3-18.4l-37.4-28.7-3.4-2.6-.1 0zM384.1 256c0-10.6-8.6-19.2-19.2-19.2l-108.9 0c-6.3 0-11.8 3-15.4 7.7l-.6 .9c-2.2 3.3-3.3 7-3.2 10.8 0 .5 0 1.1 0 1.6 .2 2.5 1 5 2.2 7.3 3.4 6.2 9.9 10.2 17 10.2l108.8 0c10.6 0 19.2-8.6 19.2-19.2l.1 0z"]],
    "clock-ten-fifty": [512,512,[],"e067",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M242.1 202.8l-.3-.5-23.1-33c-6.1-8.7-18-10.8-26.7-4.7s-10.8 18-4.7 26.7l23.1 33 .3 .5 2.4 3.5 6.5 9.3 20.6 29.4c3.6 5.2 9.2 8 15.1 8.2l1.1 0c3.9-.1 7.6-1.4 10.7-3.6 0 0 1.3-.9 1.3-.9 1.9-1.6 3.5-3.6 4.7-5.9 3.2-6.3 2.6-14-1.5-19.8l-27.1-38.7-2.4-3.5 0-.1zm-97-10.9c-5.3 9.2-2.2 20.9 7 26.2l53.3 30.8 9.8 5.7 31.1 18c5.5 3.2 11.7 3.4 17.1 1l1-.4c3.5-1.8 6.4-4.5 8.2-7.8 .8-1.4 .8-1.4 .8-1.4 1-2.3 1.6-4.8 1.8-7.4 .2-7.1-3.5-13.8-9.7-17.3l-40.9-23.6-53.3-30.8c-9.2-5.3-20.9-2.2-26.2 7l-.1 0z"]],
    "clock-ten-fifty-five": [512,512,[],"e066",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M244.4 202.3l-.3-.5-21.7-34c-5.7-9-17.5-11.6-26.5-5.9s-11.6 17.5-5.9 26.5l21.7 34 2.6 4 6.1 9.6 19.3 30.3c3.4 5.3 8.9 8.4 14.7 8.8l1.1 .1c3.9 .1 7.7-1 10.8-3.1 .4-.3 1.3-.9 1.3-.9 2-1.5 3.7-3.5 5-5.7 3.5-6.2 3.2-13.8-.6-19.8l-25.4-39.8-2.3-3.6 0-.1zM192 145.1c-9.2 5.3-12.3 17-7 26.2l30.8 53.3 5.7 9.8 18 31.1c3.2 5.5 8.5 8.8 14.3 9.5l1.1 .1c3.9 .2 7.7-.7 11-2.6 1.4-.8 1.4-.8 1.4-.8 2-1.4 3.8-3.3 5.2-5.5 3.7-6 3.8-13.7 .3-19.8l-23.6-40.9-30.8-53.3c-5.3-9.2-17-12.3-26.2-7l0-.1z"]],
    "clock-ten-five": [512,512,[],"e068",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M222.8 212.2l-.5-.3-34-21.7c-9-5.7-20.8-3.1-26.5 5.9s-3.1 20.8 5.9 26.5l34 21.7 4 2.6 9.6 6.1 30.3 19.3c5.3 3.4 11.6 3.9 17.1 1.8l1-.4c3.6-1.6 6.5-4.2 8.5-7.4 .3-.4 .9-1.3 .9-1.3 1.1-2.2 1.9-4.7 2.1-7.3 .5-7.1-2.9-13.9-8.9-17.7l-39.8-25.4-3.6-2.3zM320 145.1c-9.2-5.3-20.9-2.2-26.2 7l-30.8 53.3-5.7 9.8-18 31.1c-3.2 5.5-3.4 11.7-1 17.1l.4 1c1.8 3.5 4.5 6.4 7.8 8.2 .1 .1 .2 .1 .3 .2 0 0 .6 .4 1 .6 2.3 1 4.8 1.6 7.4 1.8 7.1 .2 13.8-3.5 17.3-9.7l23.6-40.9 30.8-53.3c5.3-9.2 2.2-20.9-7-26.2l0-.1z"]],
    "clock-ten-forty": [512,512,[],"e06a",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M237.5 204.2l-.4-.4-25.9-30.9c-6.8-8.2-18.9-9.2-27-2.4s-9.2 18.9-2.4 27l25.9 30.9 3.1 3.7 7.3 8.7 23.1 27.5c4.1 4.8 9.9 7.2 15.8 6.8l1.1-.1c3.9-.5 7.5-2 10.3-4.5 .1-.1 .2-.2 .3-.3 .9-.7 .9-.8 .9-.8 1.7-1.8 3.2-3.9 4.2-6.3 2.6-6.6 1.4-14.1-3.2-19.6l-30.3-36.2-2.7-3.2-.1-.1zM145.1 320c5.3 9.2 17 12.3 26.2 7l53.3-30.8 9.8-5.7 31.1-18c5.5-3.2 8.8-8.5 9.5-14.3l.1-1.1c.2-3.9-.7-7.7-2.6-11 0 0-.8-1.4-.8-1.4-1.4-2-3.3-3.8-5.5-5.2-6-3.7-13.7-3.8-19.8-.3l-40.9 23.6-53.3 30.8c-9.2 5.3-12.3 17-7 26.2l-.1 0z"]],
    "clock-ten-forty-five": [512,512,[],"e069",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M239.8 203.5l-.3-.4-24.5-32c-6.5-8.4-18.5-10-26.9-3.5s-10 18.5-3.5 26.9l24.5 32 2.9 3.8 6.9 9 21.9 28.5c3.8 5 9.6 7.6 15.4 7.5l1.1 0c3.9-.3 7.6-1.7 10.5-4 0 0 .9-.7 1-.7 .1-.1 .2-.1 .3-.2 1.8-1.7 3.4-3.8 4.5-6.1 2.9-6.5 2-14.1-2.3-19.7l-28.7-37.4-2.6-3.4 0-.1zM127.9 256c0 10.6 8.6 19.2 19.2 19.2l108.9 0c6.3 0 11.8-3 15.4-7.7l.6-.9c2.2-3.3 3.3-7 3.2-10.8 0-.5 0-1.1 0-1.6-.2-2.5-1-5-2.2-7.3-3.4-6.2-9.9-10.2-17-10.2l-108.8 0c-10.6 0-19.2 8.6-19.2 19.2l-.1 0z"]],
    "clock-ten-ten": [512,512,[],"e06b",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M224.8 210.8l-.5-.3-33-23.1c-8.7-6.1-20.6-4-26.7 4.7s-4 20.6 4.7 26.7l33 23.1 .5 .3 3.5 2.4 9.3 6.5 29.4 20.6c5.2 3.6 11.4 4.4 17 2.5l1-.4c3.7-1.4 6.7-3.9 8.8-7 .1-.1 .1-.2 .2-.3 .2-.3 .7-1 .7-1 1.2-2.2 2.1-4.6 2.4-7.2 .8-7-2.3-14-8.1-18.1l-38.7-27.1-3.5-2.4-.1 0zM366.9 192c-5.3-9.2-17-12.3-26.2-7l-53.3 30.8-9.8 5.7-31.1 18c-5.5 3.2-8.8 8.5-9.5 14.3l-.1 1.1c-.2 3.9 .7 7.7 2.6 11 .8 1.4 .8 1.4 .8 1.4 1.4 2 3.3 3.8 5.5 5.2 6 3.7 13.7 3.8 19.8 .3l40.9-23.6 53.3-30.8c9.2-5.3 12.3-17 7-26.2l.1 0z"]],
    "clock-ten-thirty": [512,512,[],"e06d",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M233.1 206l-28.9-28.9c-7.5-7.5-19.6-7.5-27.2 0s-7.5 19.6 0 27.2l65.3 65.3c4.5 4.5 10.5 6.3 16.3 5.4l1.1-.2c3.8-.8 7.3-2.7 9.9-5.4 .1-.1 1.1-1.1 1.1-1.1 1.6-1.9 2.8-4.2 3.6-6.7 2-6.8 .2-14.2-4.9-19.2l-36.4-36.4-.1-.1zm22.9 178c10.6 0 19.2-8.6 19.2-19.2l0-108.9c0-6.3-3-11.8-7.7-15.4l-.9-.6c-3.3-2.2-7-3.3-10.8-3.2-.5 0-1.1 0-1.6 0-2.5 .2-5 1-7.3 2.2-6.2 3.4-10.2 9.9-10.2 17l0 108.8c0 10.6 8.6 19.2 19.2 19.2l0 .1z"]],
    "clock-ten-thirty-five": [512,512,[],"e06c",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M235.3 205.1l-.4-.4-27.2-29.7c-7.2-7.8-19.3-8.4-27.1-1.2s-8.4 19.3-1.2 27.1l27.2 29.7 3.2 3.5 31.9 34.9c4.3 4.7 10.2 6.7 16 6.1l1.1-.1c3.9-.6 7.4-2.3 10.1-4.9 1.2-1.1 1.2-1.1 1.2-1.1 1.7-1.9 3-4.1 3.9-6.5 2.3-6.7 .8-14.2-4-19.4l-31.9-34.8-2.9-3.1-.1-.1zM192 366.9c9.2 5.3 20.9 2.2 26.2-7l30.8-53.3 5.7-9.8 18-31.1c3.2-5.5 3.4-11.7 1-17.1l-.4-1c-1.8-3.5-4.5-6.4-7.8-8.2-1.4-.8-1.4-.8-1.4-.8-2.3-1-4.8-1.6-7.4-1.8-7.1-.2-13.8 3.5-17.3 9.7l-23.6 40.9-30.8 53.3c-5.3 9.2-2.2 20.9 7 26.2l0 .1z"]],
    "clock-ten-twenty": [512,512,[],"e06f",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M228.8 208.2l-.4-.4-30.9-25.9c-8.2-6.8-20.2-5.8-27 2.4s-5.8 20.2 2.4 27l30.9 25.9 3.7 3.1 8.7 7.3 27.5 23.1c4.8 4.1 11 5.3 16.7 4l1.1-.3c3.8-1.1 7-3.3 9.4-6.2 .3-.4 1-1.2 1-1.2 1.4-2.1 2.5-4.4 3-7 1.4-6.9-1.1-14.2-6.5-18.7l-36.2-30.3-3.2-2.7-.1-.1zM366.9 320c5.3-9.2 2.2-20.9-7-26.2l-53.3-30.8-9.8-5.7-31.1-18c-5.5-3.2-11.7-3.4-17.1-1l-1 .4c-3.5 1.8-6.4 4.5-8.2 7.8 0 0-.8 1.4-.8 1.4-1 2.3-1.6 4.8-1.8 7.4-.2 7.1 3.5 13.8 9.7 17.3l40.9 23.6 53.3 30.8c9.2 5.3 20.9 2.2 26.2-7l.1 0z"]],
    "clock-ten-twenty-five": [512,512,[],"e06e",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M230.9 207.1l-.4-.4-29.7-27.2c-7.8-7.2-19.9-6.7-27.1 1.2s-6.7 19.9 1.2 27.1l29.7 27.2 3.5 3.2 34.9 31.9c4.7 4.3 10.7 5.8 16.5 4.7l1.1-.2c3.8-1 7.2-3 9.7-5.8 .8-.8 1.1-1.2 1.1-1.2 1.5-2 2.6-4.3 3.3-6.8 1.7-6.9-.4-14.2-5.7-19l-34.8-31.9-3.1-2.9-.1-.1zM320 366.9c9.2-5.3 12.3-17 7-26.2l-30.8-53.3-23.6-40.9c-3.2-5.5-8.5-8.8-14.3-9.5l-1.1-.1c-3.9-.2-7.7 .7-11 2.6-.1 .1-.2 .1-.3 .2 0 0-.6 .4-1 .6-2 1.4-3.8 3.3-5.2 5.5-3.7 6-3.8 13.7-.3 19.8l23.6 40.9 30.8 53.3c5.3 9.2 17 12.3 26.2 7l0 .1z"]],
    "clock-ten-zero": [512,512,[],"e070",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M220.9 213.7l-.5-.3-34.9-20.2c-9.2-5.3-20.9-2.2-26.2 7s-2.2 20.9 7 26.2l34.9 20.2 4.2 2.4 9.8 5.7 31.1 18c5.5 3.2 11.7 3.4 17.1 1l1-.4c3.5-1.8 6.4-4.5 8.2-7.8 .8-1.4 .8-1.4 .8-1.4 1-2.3 1.6-4.8 1.8-7.4 .2-7.1-3.5-13.8-9.7-17.3l-40.9-23.6-3.7-2.1-.1 0zM256 127.9c-10.6 0-19.2 8.6-19.2 19.2l0 108.9c0 6.3 3 11.8 7.7 15.4l.9 .6c3.3 2.2 7 3.3 10.8 3.2 .5 0 1.1 0 1.6 0 2.5-.2 5-1 7.3-2.2 6.2-3.4 10.2-9.9 10.2-17l0-108.8c0-10.6-8.6-19.2-19.2-19.2l0-.1z"]],
    "clock-three-fifteen": [512,512,[],"e071",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M304.6 281.7l.6 .1 40 5.3c10.5 1.4 20.2-6 21.5-16.5s-6-20.2-16.5-21.5l-40-5.3-.6-.1-4.2-.6-11.3-1.5-35.6-4.7c-6.3-.8-12.1 1.4-16.2 5.6l-.7 .8c-2.6 3-4.2 6.6-4.6 10.3 0 0-.1 1-.2 1.2 0 .2 0 .2-.1 .4-.1 2.5 .3 5 1.2 7.5 2.5 6.6 8.5 11.4 15.6 12.3l46.8 6.2 4.2 .6 .1 0zM384.1 256c0-10.6-8.6-19.2-19.2-19.2l-108.9 0c-6.3 0-11.8 3-15.4 7.7l-.6 .9c-2.2 3.3-3.3 7-3.2 10.8 0 .5 0 1.1 0 1.6 .2 2.5 1 5 2.2 7.3 3.4 6.2 9.9 10.2 17 10.2l108.8 0c10.6 0 19.2-8.6 19.2-19.2l.1 0z"]],
    "clock-three-fifty": [512,512,[],"e073",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M294.6 295.1l.5 .2 36.5 17c9.6 4.5 21 .4 25.5-9.3s.4-21-9.3-25.5l-36.5-17-.5-.2-3.8-1.8-10.3-4.8-32.6-15.2c-5.7-2.7-12-2.3-17.2 .5l-1 .5c-3.3 2.1-5.9 5-7.5 8.4 0 0 .1-.1-.5 1.1-.1 .1-.1 .2-.2 .4-.8 2.3-1.2 4.9-1.1 7.5 .4 7.1 4.7 13.4 11.1 16.4l42.8 19.9 3.8 1.8 .1 0zM145.1 192c-5.3 9.2-2.2 20.9 7 26.2l53.3 30.8 9.8 5.7 31.1 18c5.5 3.2 11.7 3.4 17.1 1l1-.4c3.5-1.8 6.4-4.5 8.2-7.8 .8-1.4 .8-1.4 .8-1.4 1-2.3 1.6-4.8 1.8-7.4 .2-7.1-3.5-13.8-9.7-17.3l-40.9-23.6-53.3-30.8c-9.2-5.3-20.9-2.2-26.2 7l-.1 0z"]],
    "clock-three-fifty-five": [512,512,[],"e072",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M292.9 296.7l.5 .3 35.8 18.6c9.4 4.9 21 1.3 25.9-8.2s1.3-21-8.2-25.9l-35.8-18.6-4.3-2.2-10.1-5.2-31.9-16.6c-5.6-2.9-11.9-2.8-17.2-.3l-1 .5c-3.4 1.9-6.2 4.7-7.8 8.1 0 0-.2 .4-.6 1.1-.1 .1-.1 .2-.2 .4-.9 2.3-1.4 4.8-1.4 7.5 .1 7.1 4.1 13.6 10.4 16.9l41.9 21.8 3.8 2 .1 0zM192 145.1c-9.2 5.3-12.3 17-7 26.2l30.8 53.3 5.7 9.8 18 31.1c3.2 5.5 8.5 8.8 14.3 9.5l1.1 .1c3.9 .2 7.7-.7 11-2.6 1.4-.8 1.4-.8 1.4-.8 2-1.4 3.8-3.3 5.2-5.5 3.7-6 3.8-13.7 .3-19.8l-23.6-40.9-30.8-53.3c-5.3-9.2-17-12.3-26.2-7l0-.1z"]],
    "clock-three-five": [512,512,[],"e074",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M306.6 277.3l.6 0 40.3 1.8c10.6 .5 19.6-7.7 20-18.3s-7.7-19.6-18.3-20l-40.3-1.8-.6 0-15.6-.7-35.9-1.6c-6.3-.3-12 2.4-15.7 7l-.7 .9c-2.3 3.2-3.6 6.9-3.7 10.7 0 0-.1 1.6-.1 1.6 .1 2.5 .7 5 1.8 7.4 3.1 6.4 9.5 10.6 16.6 10.9l47.2 2.1 4.2 .2 .1 0zM320 145.1c-9.2-5.3-20.9-2.2-26.2 7l-30.8 53.3-5.7 9.8-18 31.1c-3.2 5.5-3.4 11.7-1 17.1l.4 1c1.8 3.5 4.5 6.4 7.8 8.2 .1 .1 .2 .1 .3 .2 0 0 .6 .4 1 .6 2.3 1 4.8 1.6 7.4 1.8 7.1 .2 13.8-3.5 17.3-9.7l23.6-40.9 30.8-53.3c5.3-9.2 2.2-20.9-7-26.2l0-.1z"]],
    "clock-three-forty": [512,512,[],"e076",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M297.9 291.6l.5 .2 37.9 13.8c10 3.6 21-1.5 24.6-11.5s-1.5-21-11.5-24.6l-37.9-13.8-.5-.2-4-1.5-10.7-3.9-33.8-12.3c-5.9-2.2-12.1-1.3-17.1 2l-.9 .6c-3.2 2.3-5.5 5.5-6.7 9.1-.1 .2-.4 1.1-.4 1.1-.1 .2-.1 .2-.1 .4-.6 2.4-.8 5-.5 7.6 1 7 5.8 12.9 12.5 15.4l44.4 16.1 4.1 1.5zM145.1 320c5.3 9.2 17 12.3 26.2 7l53.3-30.8 9.8-5.7 31.1-18c5.5-3.2 8.8-8.5 9.5-14.3l.1-1.1c.2-3.9-.7-7.7-2.6-11 0 0-.8-1.4-.8-1.4-1.4-2-3.3-3.8-5.5-5.2-6-3.7-13.7-3.8-19.8-.3l-40.9 23.6-53.3 30.8c-9.2 5.3-12.3 17-7 26.2l-.1 0z"]],
    "clock-three-forty-five": [512,512,[],"e075",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M296.3 293.4L334.1 309c9.8 4.1 21-.6 25.1-10.4s-.6-21-10.4-25.1l-37.8-15.6-3.9-1.6-10.5-4.3-33.2-13.7c-5.8-2.4-12.1-1.8-17.1 1.2l-.9 .6c-3.3 2.2-5.7 5.2-7.1 8.8 0 0-.1 .3-.5 1.1-.1 .1-.1 .2-.2 .4-.7 2.4-1 4.9-.8 7.6 .7 7.1 5.3 13.2 11.9 15.9l43.6 18.1 3.9 1.6 .1 0zM127.9 256c0 10.6 8.6 19.2 19.2 19.2l108.9 0c6.3 0 11.8-3 15.4-7.7l.6-.9c2.2-3.3 3.3-7 3.2-10.8 0-.5 0-1.1 0-1.6-.2-2.5-1-5-2.2-7.3-3.4-6.2-9.9-10.2-17-10.2l-108.8 0c-10.6 0-19.2 8.6-19.2 19.2l-.1 0z"]],
    "clock-three-ten": [512,512,[],"e077",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M305.7 279.5l40.7 3.6c10.6 .9 19.9-6.9 20.8-17.5s-6.9-19.9-17.5-20.8l-40.7-3.6-15.5-1.4-35.8-3.1c-6.3-.6-12.1 1.9-16 6.3l-.7 .8c-2.4 3.1-3.9 6.7-4.1 10.5 0 0-.1 .8-.1 1.6 0 2.5 .5 5 1.5 7.4 2.8 6.5 9 11 16.1 11.6l47 4.1 4.3 .4zM366.9 192c-5.3-9.2-17-12.3-26.2-7l-53.3 30.8-9.8 5.7-31.1 18c-5.5 3.2-8.8 8.5-9.5 14.3l-.1 1.1c-.2 3.9 .7 7.7 2.6 11 .8 1.4 .8 1.4 .8 1.4 1.4 2 3.3 3.8 5.5 5.2 6 3.7 13.7 3.8 19.8 .3l40.9-23.6 53.3-30.8c9.2-5.3 12.3-17 7-26.2l.1 0z"]],
    "clock-three-thirty": [512,512,[],"e079",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M300.8 287.8l.5 .1 38.9 10.4c10.3 2.8 20.8-3.3 23.5-13.6s-3.3-20.8-13.6-23.5l-38.9-10.4-4.6-1.2-11-2.9-34.7-9.3c-6.1-1.6-12.2-.2-16.8 3.4l-.8 .7c-2.9 2.6-5 6-5.9 9.6 0 0-.3 1-.4 1.5-.4 2.5-.4 5 .2 7.6 1.6 6.9 7 12.4 13.8 14.2l45.6 12.2 4.1 1.1 .1 0zM256 384.1c10.6 0 19.2-8.6 19.2-19.2l0-108.9c0-6.3-3-11.8-7.7-15.4l-.9-.6c-3.3-2.2-7-3.3-10.8-3.2-.5 0-1.1 0-1.6 0-2.5 .2-5 1-7.3 2.2-6.2 3.4-10.2 9.9-10.2 17l0 108.8c0 10.6 8.6 19.2 19.2 19.2l0 .1z"]],
    "clock-three-thirty-five": [512,512,[],"e078",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M299.4 289.7l.5 .2 38.5 12.1c10.1 3.2 20.9-2.4 24.1-12.5s-2.4-20.9-12.5-24.1l-38.5-12.1-.5-.2-4-1.3-10.8-3.4-34.3-10.8c-6-1.9-12.2-.7-17 2.7l-.9 .6c-3 2.5-5.2 5.7-6.3 9.3 0 0-.2 .7-.4 1.1 0 .2-.1 .2-.1 .4-.5 2.4-.6 5-.1 7.6 1.3 7 6.4 12.7 13.2 14.8l45 14.2 4 1.3 .1 0zM192 366.9c9.2 5.3 20.9 2.2 26.2-7l30.8-53.3 5.7-9.8 18-31.1c3.2-5.5 3.4-11.7 1-17.1l-.4-1c-1.8-3.5-4.5-6.4-7.8-8.2-1.4-.8-1.4-.8-1.4-.8-2.3-1-4.8-1.6-7.4-1.8-7.1-.2-13.8 3.5-17.3 9.7l-23.6 40.9-30.8 53.3c-5.3 9.2-2.2 20.9 7 26.2l0 .1z"]],
    "clock-three-twenty": [512,512,[],"e07b",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M303.4 283.8l.6 .1 39.7 7c10.5 1.8 20.4-5.1 22.2-15.6s-5.1-20.4-15.6-22.2l-39.7-7-.6-.1-4.2-.7-11.2-2-35.4-6.2c-6.2-1.1-12.2 .9-16.5 4.9l-.8 .8c-2.7 2.9-4.5 6.4-5 10.1 0 0-.3 1.6-.3 1.6-.2 2.5 .1 5.1 .9 7.5 2.2 6.7 8 11.7 15 13l46.5 8.2 4.2 .7 .1 0zM366.9 320c5.3-9.2 2.2-20.9-7-26.2l-53.3-30.8-9.8-5.7-31.1-18c-5.5-3.2-11.7-3.4-17.1-1l-1 .4c-3.5 1.8-6.4 4.5-8.2 7.8 0 0-.8 1.4-.8 1.4-1 2.3-1.6 4.8-1.8 7.4-.2 7.1 3.5 13.8 9.7 17.3l40.9 23.6 53.3 30.8c9.2 5.3 20.9 2.2 26.2-7l.1 0z"]],
    "clock-three-twenty-five": [512,512,[],"e07a",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M302.2 285.8l.5 .1 39.4 8.7c10.4 2.3 20.6-4.2 22.9-14.6s-4.2-20.6-14.6-22.9l-39.4-8.7-.5-.1-15.2-3.4-35.1-7.8c-6.2-1.4-12.2 .3-16.7 4.2l-.8 .7c-2.8 2.7-4.7 6.2-5.5 9.9 0 .2-.1 .2-.1 .4 0 0-.2 .7-.3 1.2-.3 2.5-.1 5.1 .5 7.6 1.9 6.8 7.5 12.1 14.4 13.6l46.1 10.2 4.1 .9 .1 0zM320 366.9c9.2-5.3 12.3-17 7-26.2l-30.8-53.3-5.7-9.8-18-31.1c-3.2-5.5-8.5-8.8-14.3-9.5l-1.1-.1c-3.9-.2-7.7 .7-11 2.6-.1 .1-.2 .1-.3 .2 0 0-.6 .4-1 .6-2 1.4-3.8 3.3-5.2 5.5-3.7 6-3.8 13.7-.3 19.8l23.6 40.9 30.8 53.3c5.3 9.2 17 12.3 26.2 7l0 .1z"]],
    "clock-three-zero": [512,512,[],"e07c",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M307.5 275.1l40.9 0c10.6 0 19.2-8.6 19.2-19.2s-8.6-19.2-19.2-19.2l-92.4 0c-6.3 0-11.8 3-15.4 7.7l-.6 .9c-2.2 3.3-3.3 7-3.2 10.8 0 .5 0 1.1 0 1.6 .2 2.5 1 5 2.2 7.3 3.4 6.2 9.9 10.2 17 10.2l51.5 0zM256 127.9c-10.6 0-19.2 8.6-19.2 19.2l0 108.9c0 6.3 3 11.8 7.7 15.4l.9 .6c3.3 2.2 7 3.3 10.8 3.2 .5 0 1.1 0 1.6 0 2.5-.2 5-1 7.3-2.2 6.2-3.4 10.2-9.9 10.2-17l0-108.8c0-10.6-8.6-19.2-19.2-19.2l0-.1z"]],
    "clock-twelve-fifteen": [512,512,[],"e07d",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M281.7 207.4l.1-.6 5.3-40c1.4-10.5-6-20.2-16.5-21.5s-20.2 6-21.5 16.5l-5.3 40-.1 .6-.6 4.2-1.5 11.3-4.7 35.6c-.8 6.3 1.4 12.1 5.6 16.2l.8 .7c3 2.6 6.6 4.2 10.3 4.6 0 0 1 .1 1.2 .2 .2 0 .2 0 .4 .1 2.5 .1 5-.3 7.5-1.2 6.6-2.5 11.4-8.5 12.3-15.6l6.2-46.8 .6-4.2 0-.1zM384.1 256c0-10.6-8.6-19.2-19.2-19.2l-108.9 0c-6.3 0-11.8 3-15.4 7.7l-.6 .9c-2.2 3.3-3.3 7-3.2 10.8 0 .5 0 1.1 0 1.6 .2 2.5 1 5 2.2 7.3 3.4 6.2 9.9 10.2 17 10.2l108.8 0c10.6 0 19.2-8.6 19.2-19.2l.1 0z"]],
    "clock-twelve-fifty": [512,512,[],"e07f",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M295.1 217.4l.2-.5 17-36.5c4.5-9.6 .4-21-9.3-25.5s-21-.4-25.5 9.3l-17 36.5-.2 .5-1.8 3.8-4.8 10.3-15.2 32.6c-2.7 5.7-2.3 12 .5 17.2l.5 1c2.1 3.3 5 5.9 8.4 7.5 0 0-.1-.1 1.1 .5 .1 .1 .2 .1 .4 .2 2.3 .8 4.9 1.2 7.5 1.1 7.1-.4 13.4-4.7 16.4-11.1l19.9-42.8 1.8-3.8 0-.1zM145.1 192c-5.3 9.2-2.2 20.9 7 26.2l53.3 30.8 9.8 5.7 31.1 18c5.5 3.2 11.7 3.4 17.1 1l1-.4c3.5-1.8 6.4-4.5 8.2-7.8 .8-1.4 .8-1.4 .8-1.4 1-2.3 1.6-4.8 1.8-7.4 .2-7.1-3.5-13.8-9.7-17.3l-40.9-23.6-53.3-30.8c-9.2-5.3-20.9-2.2-26.2 7l-.1 0z"]],
    "clock-twelve-fifty-five": [512,512,[],"e07e",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M296.7 219.1l.3-.5 18.6-35.8c4.9-9.4 1.3-21-8.2-25.9s-21-1.3-25.9 8.2l-18.6 35.8-2.2 4.3-5.2 10.1-16.6 31.9c-2.9 5.6-2.8 11.9-.3 17.2l.5 1c1.9 3.4 4.7 6.2 8.1 7.8 0 0 .4 .2 1.1 .6 .1 .1 .2 .1 .4 .2 2.3 .9 4.8 1.4 7.5 1.4 7.1-.1 13.6-4.1 16.9-10.4l21.8-41.9 2-3.8 0-.1zM192 145.1c-9.2 5.3-12.3 17-7 26.2l30.8 53.3 5.7 9.8 18 31.1c3.2 5.5 8.5 8.8 14.3 9.5l1.1 .1c3.9 .2 7.7-.7 11-2.6 1.4-.8 1.4-.8 1.4-.8 2-1.4 3.8-3.3 5.2-5.5 3.7-6 3.8-13.7 .3-19.8l-23.6-40.9-30.8-53.3c-5.3-9.2-17-12.3-26.2-7l0-.1z"]],
    "clock-twelve-five": [512,512,[],"e080",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M277.3 205.4l0-.6 1.8-40.3c.5-10.6-7.7-19.6-18.3-20s-19.6 7.7-20 18.3l-1.8 40.3 0 .6-.7 15.6-1.6 35.9c-.3 6.3 2.4 12 7 15.7l.9 .7c3.2 2.3 6.9 3.6 10.7 3.7 .2 0 .2 0 .4 0 0 0 .7 0 1.2 .1 2.5-.1 5-.7 7.4-1.8 6.4-3.1 10.6-9.5 10.9-16.6l2.1-47.2 .2-4.2 0-.1zM320 145.1c-9.2-5.3-20.9-2.2-26.2 7l-30.8 53.3-5.7 9.8-18 31.1c-3.2 5.5-3.4 11.7-1 17.1l.4 1c1.8 3.5 4.5 6.4 7.8 8.2 .1 .1 .2 .1 .3 .2 0 0 .6 .4 1 .6 2.3 1 4.8 1.6 7.4 1.8 7.1 .2 13.8-3.5 17.3-9.7l23.6-40.9 30.8-53.3c5.3-9.2 2.2-20.9-7-26.2l0-.1z"]],
    "clock-twelve-forty": [512,512,[],"e082",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M291.6 214.1l.2-.5 13.8-37.9c3.6-10-1.5-21-11.5-24.6s-21 1.5-24.6 11.5l-13.8 37.9-.2 .5-1.5 4-3.9 10.7-12.3 33.8c-2.2 5.9-1.3 12.1 2 17.1l.6 .9c2.3 3.2 5.5 5.5 9.1 6.7 0 0 .2 .1 1.1 .4 .2 .1 .2 .1 .4 .1 2.4 .6 5 .8 7.6 .5 7-1 12.9-5.8 15.4-12.5l16.1-44.4 1.5-4.1zM145.1 320c5.3 9.2 17 12.3 26.2 7l53.3-30.8 9.8-5.7 31.1-18c5.5-3.2 8.8-8.5 9.5-14.3l.1-1.1c.2-3.9-.7-7.7-2.6-11 0 0-.8-1.4-.8-1.4-1.4-2-3.3-3.8-5.5-5.2-6-3.7-13.7-3.8-19.8-.3l-40.9 23.6-53.3 30.8c-9.2 5.3-12.3 17-7 26.2l-.1 0z"]],
    "clock-twelve-forty-five": [512,512,[],"e081",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M293.4 215.7L309 177.9c4.1-9.8-.6-21-10.4-25.1s-21 .6-25.1 10.4l-15.6 37.8-1.6 3.9-4.3 10.5-13.7 33.2c-2.4 5.8-1.8 12.1 1.2 17.1l.6 .9c2.2 3.3 5.2 5.7 8.8 7.1 0 0 .9 .4 1.5 .6 2.4 .7 4.9 1 7.6 .8 7.1-.7 13.2-5.3 15.9-11.9l18.1-43.6 1.6-3.9 0-.1zM127.9 256c0 10.6 8.6 19.2 19.2 19.2l108.9 0c6.3 0 11.8-3 15.4-7.7l.6-.9c2.2-3.3 3.3-7 3.2-10.8 0-.5 0-1.1 0-1.6-.2-2.5-1-5-2.2-7.3-3.4-6.2-9.9-10.2-17-10.2l-108.8 0c-10.6 0-19.2 8.6-19.2 19.2l-.1 0z"]],
    "clock-twelve-ten": [512,512,[],"e083",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M279.5 206.3l3.6-40.7c.9-10.6-6.9-19.9-17.5-20.8s-19.9 6.9-20.8 17.5l-3.6 40.7-1.4 15.5-3.1 35.8c-.6 6.3 1.9 12.1 6.3 16l.8 .7c3.1 2.4 6.7 3.9 10.5 4.1 0 0 .1 0 1.2 .1 .2 0 .2 0 .4 0 2.5 0 5-.5 7.4-1.5 6.5-2.8 11-9 11.6-16.1l4.1-47 .4-4.3zM366.9 192c-5.3-9.2-17-12.3-26.2-7l-53.3 30.8-9.8 5.7-31.1 18c-5.5 3.2-8.8 8.5-9.5 14.3l-.1 1.1c-.2 3.9 .7 7.7 2.6 11 .8 1.4 .8 1.4 .8 1.4 1.4 2 3.3 3.8 5.5 5.2 6 3.7 13.7 3.8 19.8 .3l40.9-23.6 53.3-30.8c9.2-5.3 12.3-17 7-26.2l.1 0z"]],
    "clock-twelve-thirty": [512,512,[],"e085",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M287.8 211.2l.1-.5 10.4-38.9c2.8-10.3-3.3-20.8-13.6-23.5s-20.8 3.3-23.5 13.6l-10.4 38.9-1.2 4.6-2.9 11-9.3 34.7c-1.6 6.1-.2 12.2 3.4 16.8l.7 .8c2.6 2.9 6 5 9.6 5.9 0 0 1 .3 1.5 .4 2.5 .4 5 .4 7.6-.2 6.9-1.6 12.4-7 14.2-13.8l12.2-45.6 1.1-4.1 0-.1zM256 384.1c10.6 0 19.2-8.6 19.2-19.2l0-108.9c0-6.3-3-11.8-7.7-15.4l-.9-.6c-3.3-2.2-7-3.3-10.8-3.2-.5 0-1.1 0-1.6 0-2.5 .2-5 1-7.3 2.2-6.2 3.4-10.2 9.9-10.2 17l0 108.8c0 10.6 8.6 19.2 19.2 19.2l0 .1z"]],
    "clock-twelve-thirty-five": [512,512,[],"e084",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M289.7 212.6l.2-.5 12.1-38.5c3.2-10.1-2.4-20.9-12.5-24.1s-20.9 2.4-24.1 12.5l-12.1 38.5-.2 .5-1.3 4-3.4 10.8-10.8 34.3c-1.9 6-.7 12.2 2.7 17l.6 .9c2.5 3 5.7 5.2 9.3 6.3 0 0 .7 .2 1.1 .4 .2 0 .2 .1 .4 .1 2.4 .5 5 .6 7.6 .1 7-1.3 12.7-6.4 14.8-13.2l14.2-45 1.3-4 0-.1zM192 366.9c9.2 5.3 20.9 2.2 26.2-7l30.8-53.3 5.7-9.8 18-31.1c3.2-5.5 3.4-11.7 1-17.1l-.4-1c-1.8-3.5-4.5-6.4-7.8-8.2-1.4-.8-1.4-.8-1.4-.8-2.3-1-4.8-1.6-7.4-1.8-7.1-.2-13.8 3.5-17.3 9.7l-23.6 40.9-30.8 53.3c-5.3 9.2-2.2 20.9 7 26.2l0 .1z"]],
    "clock-twelve-twenty": [512,512,[],"e087",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M283.8 208.6l.1-.6 7-39.7c1.8-10.5-5.1-20.4-15.6-22.2s-20.4 5.1-22.2 15.6l-7 39.7-.1 .6-.7 4.2-2 11.2-6.2 35.4c-1.1 6.2 .9 12.2 4.9 16.5l.8 .8c2.9 2.7 6.4 4.5 10.1 5 .2 0 .2 0 .4 .1 0 0 .8 .1 1.2 .2 2.5 .2 5.1-.1 7.5-.9 6.7-2.2 11.7-8 13-15l8.2-46.5 .7-4.2 0-.1zM366.9 320c5.3-9.2 2.2-20.9-7-26.2l-53.3-30.8-9.8-5.7-31.1-18c-5.5-3.2-11.7-3.4-17.1-1l-1 .4c-3.5 1.8-6.4 4.5-8.2 7.8 0 0-.8 1.4-.8 1.4-1 2.3-1.6 4.8-1.8 7.4-.2 7.1 3.5 13.8 9.7 17.3l40.9 23.6 53.3 30.8c9.2 5.3 20.9 2.2 26.2-7l.1 0z"]],
    "clock-twelve-twenty-five": [512,512,[],"e086",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M285.8 209.8l.1-.5 8.7-39.4c2.3-10.4-4.2-20.6-14.6-22.9s-20.6 4.2-22.9 14.6l-8.7 39.4-.1 .5-3.4 15.2-7.8 35.1c-1.4 6.2 .3 12.2 4.2 16.7l.7 .8c2.7 2.8 6.2 4.7 9.9 5.5 .2 0 .2 .1 .4 .1 .7 .2 1.2 .3 1.2 .3 2.5 .3 5.1 .1 7.6-.5 6.8-1.9 12.1-7.5 13.6-14.4l10.2-46.1 .9-4.1 0-.1zM320 366.9c9.2-5.3 12.3-17 7-26.2l-30.8-53.3-5.7-9.8-18-31.1c-3.2-5.5-8.5-8.8-14.3-9.5l-1.1-.1c-3.9-.2-7.7 .7-11 2.6-.1 .1-.2 .1-.3 .2 0 0-.6 .4-1 .6-2 1.4-3.8 3.3-5.2 5.5-3.7 6-3.8 13.7-.3 19.8l23.6 40.9 30.8 53.3c5.3 9.2 17 12.3 26.2 7l0 .1z"]],
    "clock-twelve-zero": [512,512,[],"e088",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M275.1 204.5l0-40.9c0-10.6-8.6-19.2-19.2-19.2s-19.2 8.6-19.2 19.2l0 92.4c0 6.3 3 11.8 7.7 15.4l.9 .6c3.3 2.2 7 3.3 10.8 3.2 .5 0 1.1 0 1.6 0 2.5-.2 5-1 7.3-2.2 6.2-3.4 10.2-9.9 10.2-17l0-51.5zM256 127.9c-10.6 0-19.2 8.6-19.2 19.2l0 108.9c0 6.3 3 11.8 7.7 15.4l.9 .6c3.3 2.2 7 3.3 10.8 3.2 .5 0 1.1 0 1.6 0 2.5-.2 5-1 7.3-2.2 6.2-3.4 10.2-9.9 10.2-17l0-108.8c0-10.6-8.6-19.2-19.2-19.2l0-.1z"]],
    "clock-two-fifteen": [512,512,[],"e089",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M310.9 253.9l37.8-15.6c9.8-4.1 14.5-15.3 10.4-25.1s-15.3-14.5-25.1-10.4l-37.8 15.6-3.9 1.6-10.5 4.3-33.2 13.7c-5.8 2.4-9.8 7.3-11.3 13l-.3 1.1c-.7 3.9-.3 7.8 1.2 11.2 0 0 .1 .3 .5 1.1 .1 .1 .1 .2 .2 .4 1.2 2.2 2.8 4.2 4.8 5.9 5.5 4.5 13.1 5.6 19.6 2.9l43.6-18.1 3.9-1.6 .1 0zm73.2 2.1c0-10.6-8.6-19.2-19.2-19.2l-108.9 0c-6.3 0-11.8 3-15.4 7.7l-.6 .9c-2.2 3.3-3.3 7-3.2 10.8 0 .5 0 1.1 0 1.6 .2 2.5 1 5 2.2 7.3 3.4 6.2 9.9 10.2 17 10.2l108.8 0c10.6 0 19.2-8.6 19.2-19.2l.1 0z"]],
    "clock-two-fifty": [512,512,[],"e08b",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M309 270.6l40.7-3.6c10.6-.9 18.4-10.2 17.5-20.8s-10.2-18.4-20.8-17.5l-40.7 3.6-15.5 1.4-35.8 3.1c-6.3 .6-11.5 4-14.6 9l-.6 .9c-1.9 3.5-2.7 7.3-2.2 11 0 0 .1 .8 .1 1.6 .5 2.4 1.4 4.9 2.8 7.1 3.9 5.9 10.8 9.3 17.9 8.6l47-4.1 4.2-.4 .1 0zM145.1 192c-5.3 9.2-2.2 20.9 7 26.2l53.3 30.8 9.8 5.7 31.1 18c5.5 3.2 11.7 3.4 17.1 1l1-.4c3.5-1.8 6.4-4.5 8.2-7.8 .8-1.4 .8-1.4 .8-1.4 1-2.3 1.6-4.8 1.8-7.4 .2-7.1-3.5-13.8-9.7-17.3l-40.9-23.6-53.3-30.8c-9.2-5.3-20.9-2.2-26.2 7l-.1 0z"]],
    "clock-two-fifty-five": [512,512,[],"e08a",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M308.3 272.9l.6 0 40.3-1.8c10.6-.5 18.8-9.4 18.3-20s-9.4-18.8-20-18.3l-40.3 1.8-.6 0-15.6 .7-35.9 1.6c-6.3 .3-11.7 3.5-15 8.3l-.6 .9c-2 3.4-3 7.2-2.7 10.9 0 .2 0 .2 0 .4 0 .7 .1 1.2 .1 1.2 .3 2.5 1.2 4.9 2.5 7.2 3.6 6.1 10.4 9.7 17.5 9.4l47.2-2.1 4.2-.2 .1 0zM192 145.1c-9.2 5.3-12.3 17-7 26.2l30.8 53.3 5.7 9.8 18 31.1c3.2 5.5 8.5 8.8 14.3 9.5l1.1 .1c3.9 .2 7.7-.7 11-2.6 1.4-.8 1.4-.8 1.4-.8 2-1.4 3.8-3.3 5.2-5.5 3.7-6 3.8-13.7 .3-19.8l-23.6-40.9-30.8-53.3c-5.3-9.2-17-12.3-26.2-7l0-.1z"]],
    "clock-two-five": [512,512,[],"e08c",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M310.5 249.2l.5-.3 35.8-18.6c9.4-4.9 13.1-16.5 8.2-25.9s-16.5-13.1-25.9-8.2l-35.8 18.6-4.3 2.2-10.1 5.2-31.9 16.6c-5.6 2.9-9.1 8.1-10.1 13.9l-.2 1.1c-.4 3.9 .3 7.8 2.1 11.1 0 0 .6 1.1 .6 1.1 .1 .1 .1 .2 .2 .4 1.4 2.1 3.1 4 5.3 5.5 5.9 4 13.5 4.4 19.8 1.1l41.9-21.8 3.8-2 .1 0zM320 145.1c-9.2-5.3-20.9-2.2-26.2 7l-30.8 53.3-5.7 9.8-18 31.1c-3.2 5.5-3.4 11.7-1 17.1l.4 1c1.8 3.5 4.5 6.4 7.8 8.2 .1 .1 .2 .1 .3 .2 0 0 .6 .4 1 .6 2.3 1 4.8 1.6 7.4 1.8 7.1 .2 13.8-3.5 17.3-9.7l23.6-40.9 30.8-53.3c5.3-9.2 2.2-20.9-7-26.2l0-.1z"]],
    "clock-two-forty": [512,512,[],"e08e",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M310.1 265.9l.6-.1 39.7-7c10.5-1.8 17.4-11.8 15.6-22.2s-11.8-17.4-22.2-15.6l-39.7 7-.6 .1-4.2 .7-11.2 2-35.4 6.2c-6.2 1.1-11.1 5-13.8 10.2l-.5 1c-1.6 3.6-2 7.5-1.3 11.2 0 .2 0 .2 .1 .4 .1 .8 .2 1.2 .2 1.2 .7 2.4 1.8 4.7 3.4 6.8 4.4 5.6 11.5 8.3 18.5 7l46.5-8.2 4.2-.7 .1 0zM145.1 320c5.3 9.2 17 12.3 26.2 7l53.3-30.8 9.8-5.7 31.1-18c5.5-3.2 8.8-8.5 9.5-14.3l.1-1.1c.2-3.9-.7-7.7-2.6-11 0 0-.8-1.4-.8-1.4-1.4-2-3.3-3.8-5.5-5.2-6-3.7-13.7-3.8-19.8-.3l-40.9 23.6-53.3 30.8c-9.2 5.3-12.3 17-7 26.2l-.1 0z"]],
    "clock-two-forty-five": [512,512,[],"e08d",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M309.6 268.2l.6-.1 40-5.3c10.5-1.4 17.9-11 16.5-21.5s-11-17.9-21.5-16.5l-40 5.3-.6 .1-4.2 .6-11.3 1.5-35.6 4.7c-6.3 .8-11.4 4.5-14.2 9.6l-.5 1c-1.7 3.5-2.3 7.4-1.8 11.1 0 0 .2 1.6 .2 1.6 .6 2.4 1.6 4.8 3.1 6.9 4.1 5.7 11.2 8.8 18.2 7.8l46.8-6.2 4.2-.6 .1 0zM127.9 256c0 10.6 8.6 19.2 19.2 19.2l108.9 0c6.3 0 11.8-3 15.4-7.7l.6-.9c2.2-3.3 3.3-7 3.2-10.8 0-.5 0-1.1 0-1.6-.2-2.5-1-5-2.2-7.3-3.4-6.2-9.9-10.2-17-10.2l-108.8 0c-10.6 0-19.2 8.6-19.2 19.2l-.1 0z"]],
    "clock-two-ten": [512,512,[],"e08f",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M310.8 251.6l.5-.2 36.5-17c9.6-4.5 13.8-15.9 9.3-25.5s-15.9-13.8-25.5-9.3l-36.5 17-.5 .2-3.8 1.8-10.3 4.8-32.6 15.2c-5.7 2.7-9.5 7.7-10.7 13.5L237 253c-.6 3.9 0 7.8 1.7 11.1 0 0-.1-.1 .5 1.1 .1 .1 .1 .2 .2 .4 1.3 2.1 3 4.1 5 5.7 5.7 4.2 13.3 5 19.7 2l42.8-19.9 3.9-1.8zM366.9 192c-5.3-9.2-17-12.3-26.2-7l-53.3 30.8-9.8 5.7-31.1 18c-5.5 3.2-8.8 8.5-9.5 14.3l-.1 1.1c-.2 3.9 .7 7.7 2.6 11 .8 1.4 .8 1.4 .8 1.4 1.4 2 3.3 3.8 5.5 5.2 6 3.7 13.7 3.8 19.8 .3l40.9-23.6 53.3-30.8c9.2-5.3 12.3-17 7-26.2l.1 0z"]],
    "clock-two-thirty": [512,512,[],"e091",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M310.7 261.1l.5-.1 38.9-10.4c10.3-2.8 16.3-13.2 13.6-23.5s-13.2-16.3-23.5-13.6l-38.9 10.4-4.6 1.2-11 2.9-34.7 9.3c-6.1 1.6-10.7 5.9-12.8 11.4l-.4 1c-1.2 3.7-1.3 7.6-.3 11.3 0 0 .3 1 .4 1.5 .9 2.3 2.2 4.5 4 6.5 4.9 5.2 12.2 7.2 19.1 5.4l45.6-12.2 4.1-1.1 .1 0zM256 384.1c10.6 0 19.2-8.6 19.2-19.2l0-108.9c0-6.3-3-11.8-7.7-15.4l-.9-.6c-3.3-2.2-7-3.3-10.8-3.2-.5 0-1.1 0-1.6 0-2.5 .2-5 1-7.3 2.2-6.2 3.4-10.2 9.9-10.2 17l0 108.8c0 10.6 8.6 19.2 19.2 19.2l0 .1z"]],
    "clock-two-thirty-five": [512,512,[],"e090",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M310.4 263.5l.5-.1 39.4-8.7c10.4-2.3 16.9-12.5 14.6-22.9s-12.5-16.9-22.9-14.6l-39.4 8.7-.5 .1-15.2 3.4-35.1 7.8c-6.2 1.4-10.9 5.5-13.3 10.8l-.4 1c-1.4 3.7-1.7 7.6-.8 11.2 0 .2 .1 .2 .1 .4 0 0 .2 .7 .3 1.2 .8 2.4 2 4.6 3.7 6.6 4.6 5.4 11.9 7.8 18.8 6.2l46.1-10.2 4.1-.9 .1 0zM192 366.9c9.2 5.3 20.9 2.2 26.2-7l30.8-53.3 5.7-9.8 18-31.1c3.2-5.5 3.4-11.7 1-17.1l-.4-1c-1.8-3.5-4.5-6.4-7.8-8.2-1.4-.8-1.4-.8-1.4-.8-2.3-1-4.8-1.6-7.4-1.8-7.1-.2-13.8 3.5-17.3 9.7l-23.6 40.9-30.8 53.3c-5.3 9.2-2.2 20.9 7 26.2l0 .1z"]],
    "clock-two-twenty": [512,512,[],"e093",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M311 256.3l.5-.2 37.9-13.8c10-3.6 15.1-14.6 11.5-24.6s-14.6-15.1-24.6-11.5l-37.9 13.8-.5 .2-4 1.5-10.7 3.9-33.8 12.3c-5.9 2.2-10.1 6.8-11.8 12.5l-.3 1c-.9 3.8-.7 7.7 .7 11.2 .1 .2 .4 1.1 .4 1.1 .1 .2 .1 .2 .1 .4 1.1 2.2 2.6 4.3 4.5 6.1 5.3 4.7 12.8 6.2 19.5 3.7l44.4-16.1 4-1.5 .1 0zm56 63.7c5.3-9.2 2.2-20.9-7-26.2l-53.3-30.8-9.8-5.7-31.1-18c-5.5-3.2-11.7-3.4-17.1-1l-1 .4c-3.5 1.8-6.4 4.5-8.2 7.8 0 0-.8 1.4-.8 1.4-1 2.3-1.6 4.8-1.8 7.4-.2 7.1 3.5 13.8 9.7 17.3l40.9 23.6 53.3 30.8c9.2 5.3 20.9 2.2 26.2-7l.1 0z"]],
    "clock-two-twenty-five": [512,512,[],"e092",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M310.9 258.7l.5-.2 38.5-12.1c10.1-3.2 15.7-13.9 12.5-24.1s-13.9-15.7-24.1-12.5l-38.5 12.1-.5 .2-4 1.3-10.8 3.4-34.3 10.8c-6 1.9-10.4 6.4-12.3 11.9l-.3 1c-1.1 3.8-1 7.7 .2 11.3 0 0 .5 1.5 .5 1.5 1 2.3 2.4 4.4 4.2 6.3 5.1 4.9 12.5 6.7 19.3 4.6l45-14.2 4-1.3 .1 0zM320 366.9c9.2-5.3 12.3-17 7-26.2l-30.8-53.3-5.7-9.8-18-31.1c-3.2-5.5-8.5-8.8-14.3-9.5l-1.1-.1c-3.9-.2-7.7 .7-11 2.6-.1 .1-.2 .1-.3 .2 0 0-.6 .4-1 .6-2 1.4-3.8 3.3-5.2 5.5-3.7 6-3.8 13.7-.3 19.8l23.6 40.9 30.8 53.3c5.3 9.2 17 12.3 26.2 7l0 .1z"]],
    "clock-two-zero": [512,512,[],"e094",["M256 51.2a204.8 204.8 0 1 0 0 409.6 204.8 204.8 0 1 0 0-409.6z","M310.2 246.8l.5-.3 34.9-20.2c9.2-5.3 12.3-17 7-26.2s-17-12.3-26.2-7l-34.9 20.2-4.2 2.4-9.8 5.7-31.1 18c-5.5 3.2-8.8 8.5-9.5 14.3l-.1 1.1c-.2 3.9 .7 7.7 2.6 11 .8 1.4 .8 1.4 .8 1.4 1.4 2 3.3 3.8 5.5 5.2 6 3.7 13.7 3.8 19.8 .3l40.9-23.6 3.7-2.1 .1 0zM256 127.9c-10.6 0-19.2 8.6-19.2 19.2l0 108.9c0 6.3 3 11.8 7.7 15.4l.9 .6c3.3 2.2 7 3.3 10.8 3.2 .5 0 1.1 0 1.6 0 2.5-.2 5-1 7.3-2.2 6.2-3.4 10.2-9.9 10.2-17l0-108.8c0-10.6-8.6-19.2-19.2-19.2l0-.1z"]],
    "duotone-solid-bag-shopping-slash": [640,512,[],"e003",["M320-32C258.1-32 208 18.1 208 80l0 48-16 0 50.3 50.3c5 2.4 9 6.4 11.3 11.3l262.2 262.2 0 0C533.3 434.5 544 410.5 544 384l0-208c0-26.5-21.5-48-48-48l-64 0 0-48c0-61.9-50.1-112-112-112zM256 80c0-35.3 28.7-64 64-64s64 28.7 64 64l0 48-128 0 0-48zM107.3 145.1c-7 8.4-11.3 19.1-11.3 30.9l0 208c0 53 43 96 96 96l250.2 0-256-256-48-48 0 0-30.9-30.9zM384 200c0-13.3 10.7-24 24-24s24 10.7 24 24-10.7 24-24 24-24-10.7-24-24z","M39-24.9c8.8-8.8 22.7-9.3 32.1-1.7l1.8 1.7 528 528 1.7 1.8c7.7 9.4 7.1 23.3-1.7 32.1s-22.7 9.3-32.1 1.7L567 537 39 9 37.3 7.2C29.7-2.2 30.2-16.1 39-24.9z"]],
    "duotone-solid-bookmark-slash": [640,512,[],"e001",["M192 0c-35.3 0-64 28.7-64 64l384 384 0 0 0-384c0-35.3-28.7-64-64-64L192 0zM128 165.8L128 480c0 11.5 6.2 22.2 16.2 27.8 4.9 2.7 10.3 4.1 15.8 4.1 5.7 0 11.4-1.5 16.4-4.5L320 421.3 463.5 507.4c3.1 1.9 6.5 3.2 10 3.9L128 165.8z","M39-24.9c8.8-8.8 22.7-9.3 32.1-1.7l1.8 1.7 528 528 1.7 1.8c7.7 9.4 7.1 23.3-1.7 32.1s-22.7 9.3-32.1 1.7L567 537 39 9 37.3 7.2C29.7-2.2 30.2-16.1 39-24.9z"]],
    "duotone-solid-paper-plane-top-rotate-right": [640,512,[],"e000",["M96.8 0C78.7 0 64 14.8 64 33 64 37.6 65 42.2 66.8 46.4l72 161.9c4.7 10.7 14.9 17.9 26.5 18.9L322 240.8c7.8 .7 13.9 7.3 13.9 15.2s-6 14.5-13.9 15.2L165.3 284.8c-11.6 1-21.8 8.3-26.5 18.9l-72 161.9c-1.8 4.2-2.8 8.8-2.8 13.4 0 18.2 14.7 33 32.8 33 4.7 0 9.4-1 13.7-3l193.9-89.3c6.3-100.3 89.7-179.7 191.6-179.7 26.8 0 52.3 5.5 75.5 15.4 9.4-7.5 20.8-12.6 33.3-14.5-3.6-8.2-10.1-15-18.6-18.9L110.5 3c-4.3-2-9-3-13.7-3z","M616 288c13.3 0 24 10.7 24 24l0 80c0 13.3-10.7 24-24 24l-80 0c-13.3 0-24-10.7-24-24s10.7-24 24-24l24.5 0c-20.7-20-40.1-32-64.5-32l-9.2 .4c-21.4 2.1-42.3 11.3-58.7 27.7l-3.4 3.6c-33 36.5-33 92.2 0 128.6l3.4 3.6c36.3 36.3 94.5 37.5 132.2 3.4l3.6-3.4 3.7-3.9 1.8-1.8c9-8.2 22.9-8.4 32.2-.1s10.6 22.1 3.4 32l-1.6 1.9-5.5 5.8-5.4 5.1C536 590 448.7 588.3 394.3 533.8l-5.1-5.4c-49.4-54.7-49.4-138.2 0-192.9l5.1-5.4c26.4-26.4 60.4-40.4 94.9-42l6.9-.2c40.3 0 71 19.9 96 43.6l0-19.6c0-13.3 10.7-24 24-24z"]],
    "duotone-solid-person-burst-slash": [640,512,[],"e004",["M204-55.9c-13.3 0-24 10.7-24 24l0 48c0 13.3 10.7 24 24 24s24-10.7 24-24l0-48c0-13.3-10.7-24-24-24zM352.4-32c-30.9 0-56 25.1-56 56s25.1 56 56 56 56-25.1 56-56-25.1-56-56-56zM79.6-4.4c-5.2 0-10.5 1.7-14.8 5.1l67.6 67.6c7.4-9.4 6.8-23-1.9-31.7L96.5 2.7C91.9-2 85.7-4.4 79.6-4.4zM352.4 112c-42.2 0-82 20-107.2 53.9l-6.5 8.8 193.7 193.7 0 0 0-131.7 46.3 62.4t0 0c6.3 8.5 16 12.9 25.7 12.9 6.6 0 13.3-2.1 19.1-6.3 14.2-10.6 17.1-30.6 6.6-44.8l-70.5-95C434.4 132 394.6 112 352.4 112zM28 120.1c-13.3 0-24 10.7-24 24s10.7 24 24 24l48 0c13.3 0 24-10.7 24-24 0-2.6-.4-5.1-1.2-7.5L83.5 121.3c-2.4-.8-4.9-1.2-7.5-1.2l-48 0zm85.5 90.5c-6.1 0-12.3 2.4-17 7.1L62.6 251.6c-9.4 9.3-9.3 24.5 0 33.9 4.7 4.7 10.8 7 16.9 7s12.3-2.3 17-7l33.9-33.9c9.4-9.3 9.3-24.5 0-33.9-4.6-4.7-10.8-7.1-16.9-7.1zm81.8 22.5l-20.6 27.8c-10.6 14.2-7.6 34.2 6.6 44.8 5.7 4.3 12.4 6.3 19.1 6.3 9.8 0 19.5-4.5 25.7-12.9l15-20.2-42.2-42.2-3.6-3.6zm77.1 77.1l0 201.8c0 17.7 14.3 32 32 32s32-14.3 32-32l0-137.8 0 0-38.2-38.2-25.8-25.8zm96 96l0 105.8c0 17.7 14.3 32 32 32s32-14.3 32-32l0-41.8 0 0-64-64z","M39-24.9c8.8-8.8 22.7-9.3 32.1-1.7l1.8 1.7 528 528 1.7 1.8c7.7 9.4 7.1 23.3-1.7 32.1s-22.7 9.3-32.1 1.7L567 537 39 9 37.3 7.2C29.7-2.2 30.2-16.1 39-24.9z"]],
    "duotone-solid-rings-wedding-circle-plus-bl": [640,512,[],"e096",["M192 0c-6.1 0-11.6 3.4-14.3 8.8l0 .1-16 32c-2.3 4.5-2.3 9.8 0 14.3l24.6 49.1C119.9 125.6 70.6 185.2 64.6 257.2l0 0c20.9-9.5 43.8-15.4 67.9-16.8 13.6-46.5 56.6-80.3 107.5-80.3t0 0 0 0c26.5 0 50.9 9.3 70.1 24.7-31.4 18.6-56.4 46.7-71.2 80.3 20 11.4 37.8 26.3 52.4 43.8l0 0c7.7-30.8 28.1-56.5 55.3-71.4 3.5 10.9 5.4 22.5 5.4 34.5 0 21.1-5.8 40.8-16 57.7l0 6.3c0 24 13.2 45 32.8 55.9 29.3-31.4 47.2-73.6 47.2-119.9 0-78.5-51.4-144.9-122.3-167.7l24.6-49.2c2.3-4.5 2.3-9.8 0-14.3l-16-32C299.6 3.4 294.1 0 288 0L192 0zM436.1 163.7c13.3 24 22.3 50.7 26 79.1 30.1 20.1 49.9 54.3 49.9 93.2 0 61.9-50.1 112-112 112-23.8 0-45.9-7.4-64-20.1 0 1.4 0 2.7 0 4.1 0 22.2-3.8 43.6-10.7 63.4 22.7 10.7 48 16.6 74.7 16.6 97.2 0 176-78.8 176-176 0-84.8-60-155.6-139.9-172.3z","M144 288c79.5 0 144 64.5 144 144S223.5 576 144 576 0 511.5 0 432 64.5 288 144 288zm0 64c-8.8 0-16 7.2-16 16l0 48-48 0c-8.8 0-16 7.2-16 16s7.2 16 16 16l48 0 0 48c0 8.8 7.2 16 16 16s16-7.2 16-16l0-48 48 0c8.8 0 16-7.2 16-16s-7.2-16-16-16l-48 0 0-48c0-8.8-7.2-16-16-16z"]],
    "duotone-solid-ticket-slash": [640,512,[],"e002",["M128 64l64 64 272 0c17.7 0 32 14.3 32 32l0 192c0 17.7-14.3 32-32 32 0 0 0 0 0 0l-16 0 64 64 32 0c35.3 0 64-28.7 64-64l0-64c0-8.8-7.4-15.7-15.7-18.6-18.8-6.5-32.3-24.4-32.3-45.4s13.5-38.9 32.3-45.4c8.3-2.9 15.7-9.8 15.7-18.6l0-64c0-35.3-28.7-64-64-64L128 64zM48 85.8C38 97 32 111.8 32 128l0 64c0 8.8 7.4 15.7 15.7 18.6 18.8 6.5 32.3 24.4 32.3 45.4s-13.5 38.9-32.3 45.4C39.4 304.3 32 311.2 32 320l0 64c0 35.3 28.7 64 64 64l0 0 314.2 0-64-64-170.2 0c-17.7 0-32-14.3-32-32l0-170.2 0 0-53.8-53.8 0 0-42.2-42.2zM240 176l160 160 48 0 0-160-208 0zm-48 53.8L192 336 298.2 336 192 229.8z","M39-24.9c8.8-8.8 22.7-9.3 32.1-1.7l1.8 1.7 528 528 1.7 1.8c7.7 9.4 7.1 23.3-1.7 32.1s-22.7 9.3-32.1 1.7L567 537 39 9 37.3 7.2C29.7-2.2 30.2-16.1 39-24.9z"]]

  };
  var prefixes = [null    ,'fakd',
    ,'fa-kit-duotone'
];
  bunker(function () {
    for (var _i = 0, _prefixes = prefixes; _i < _prefixes.length; _i++) {
      var prefix = _prefixes[_i];
      if (!prefix) continue;
      defineIcons(prefix, icons);
    }
  });

}());
