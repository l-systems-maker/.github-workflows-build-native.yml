/*!
 * L-Flamingo Native Host Bridge SDK v1.0.0
 * Contrat d'interface officiel pour brancher les 4 briques natives impossibles en pur JS :
 *   1. jsRuntime      : QuickJS / V8 / JavaScriptCore (exécution JS tierce isolée sans eval/new Function)
 *   2. network        : Pile réseau native TLS 1.3, HTTP/2, HTTP/3 (QUIC) et cookies serveur Set-Cookie
 *   3. media          : Décodage vidéo matériel H.264/VP9/AV1, WebGPU et Text Shaping HarfBuzz/FreeType
 *   4. processSandbox : Isolation OS multi-processus (Site Isolation par origine)
 *
 * Usage :
 *   const bridge = LFlamingoHostBridge.creerAdaptateurReference({ ...implsNatives });
 *   const check  = LFlamingo.verifierAdaptateurHote(bridge);
 *   // -> { schema: 'l-flamingo-host/v1', ready: true/false, connectedSubsystems: 0..4 }
 */
(function (root) {
  "use strict";

  const HOST_SCHEMA = "l-flamingo-host/v1";

  function creerAdaptateurReference(nativeImpls = {}) {
    const impl = nativeImpls || {};
    const processes = new Map();
    let seq = 1;

    return {
      schema: HOST_SCHEMA,

      // 1. Moteur JS natif isolé (QuickJS / V8 / JavaScriptCore)
      jsRuntime: {
        execute(code, context) {
          if (typeof impl.executeJS === "function") {
            return impl.executeJS(String(code || ""), context || {});
          }
          throw new Error("Adaptateur natif jsRuntime manquant (branche QuickJS/V8/JSC).");
        },
        dispose() {
          if (typeof impl.disposeJS === "function") return impl.disposeJS();
        },
      },

      // 2. Pile réseau native (TLS 1.3, HTTP/2, HTTP/3 QUIC, Set-Cookie serveur)
      network: {
        async fetch(url, init) {
          if (typeof impl.nativeFetch === "function") {
            return impl.nativeFetch(url, init || {});
          }
          if (typeof fetch === "function") return fetch(url, init || {});
          throw new Error("Pile réseau native indisponible.");
        },
        getProtocols() {
          if (typeof impl.getProtocols === "function") return impl.getProtocols();
          return ["https-delegated-to-host"];
        },
        syncCookies(url, headers) {
          if (typeof impl.syncCookies === "function") {
            return impl.syncCookies(url, headers || {});
          }
          return false;
        },
      },

      // 3. Multimédia OS (H.264/VP9/AV1, WebGPU, HarfBuzz/FreeType)
      media: {
        decodeVideo(src, codec) {
          if (typeof impl.decodeVideo === "function") {
            return impl.decodeVideo(src, codec || "h264");
          }
          return { delegated: true, backend: "host-os-required", src, codec: codec || "h264" };
        },
        shapeText(text, opts) {
          if (typeof impl.shapeText === "function") {
            return impl.shapeText(String(text || ""), opts || {});
          }
          return { delegated: true, backend: "harfbuzz-host-required", text: String(text || "") };
        },
        listSystemFonts() {
          if (typeof impl.listSystemFonts === "function") return impl.listSystemFonts();
          return ["system-ui", "sans-serif", "serif", "monospace"];
        },
      },

      // 4. Isolation OS multi-processus (Site Isolation par origine)
      processSandbox: {
        spawnOriginProcess(origin) {
          if (typeof impl.spawnOriginProcess === "function") {
            return impl.spawnOriginProcess(String(origin || ""));
          }
          const id = "proc_logical_" + seq++;
          processes.set(id, { origin: String(origin || ""), osIsolated: false, createdAt: Date.now() });
          return { processId: id, osIsolated: false };
        },
        terminate(processId) {
          if (typeof impl.terminateProcess === "function") {
            return impl.terminateProcess(processId);
          }
          return processes.delete(processId);
        },
        getIsolationLevel() {
          return typeof impl.spawnOriginProcess === "function" ? "os-multi-process" : "js-logical-only";
        },
      },
    };
  }

  /**
   * Plan d'intégration recommandé pour un hôte natif (Rust / C++ / Android / Swift).
   */
  const PLAN_INTEGRATION_NATIF = Object.freeze({
    schema: HOST_SCHEMA,
    rust: "wry / reqwest (rustls TLS 1.3 + h2/h3 QUIC) + rquickjs + harfbuzz_rs + wgpu",
    cpp: "QuickJS / V8 + libcurl (nghttp2/ngtcp2 HTTP/3) + FFmpeg/VideoToolbox + HarfBuzz + Dawn",
    android: "WebView/Cronet (HTTP/3 QUIC) + QuickJS JNI + MediaCodec + HarfBuzz + isolatedProcess",
    swift: "URLSession (TLS 1.3 / HTTP/3) + JavaScriptCore + VideoToolbox + CoreText + XPC",
  });

  const Bridge = {
    schema: HOST_SCHEMA,
    creerAdaptateurReference,
    PLAN_INTEGRATION_NATIF,
  };

  if (typeof module === "object" && module && module.exports) {
    module.exports = Bridge;
  } else if (root) {
    root.LFlamingoHostBridge = Bridge;
  }
})(typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : this));
