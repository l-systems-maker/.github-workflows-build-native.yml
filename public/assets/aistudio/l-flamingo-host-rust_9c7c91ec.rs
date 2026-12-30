//! L-Flamingo Native Host Reference (Rust) — Contrat `l-flamingo-host/v1`
//!
//! Implémentation de référence des 4 sous-systèmes natifs que le moteur JS
//! `l-flamingo-v10.js` ne peut pas fournir seul dans un environnement pur JS :
//!   1. `JsRuntime`     -> `rquickjs` (QuickJS isolé sans eval/new Function)
//!   2. `NetworkStack`  -> `reqwest` / `rustls` (TLS 1.3, HTTP/2, HTTP/3 QUIC, Set-Cookie)
//!   3. `MediaEngine`   -> `harfbuzz_rs` + décodeurs OS (MediaCodec/VideoToolbox/VA-API)
//!   4. `OriginSandbox` -> isolation multi-processus par origine (Site Isolation)
//!
//! Dépendances Cargo recommandées :
//!   rquickjs = "0.6"
//!   reqwest = { version = "0.12", features = ["rustls-tls", "http3", "cookies"] }
//!   harfbuzz_rs = "2"
//!   wgpu = "22"

use std::collections::HashMap;

pub const HOST_SCHEMA: &str = "l-flamingo-host/v1";

#[derive(Debug, Clone)]
pub struct HostResponse {
    pub status: u16,
    pub headers: HashMap<String, String>,
    pub body: Vec<u8>,
    pub protocol: String,
}

#[derive(Debug, Clone)]
pub struct VideoStrategy {
    pub codec: String,
    pub hardware_accelerated: bool,
    pub backend: String,
}

#[derive(Debug, Clone)]
pub struct ShapedGlyph {
    pub codepoint: u32,
    pub x_advance: i32,
    pub y_advance: i32,
}

#[derive(Debug, Clone)]
pub struct ProcessHandle {
    pub process_id: String,
    pub origin: String,
    pub os_isolated: bool,
}

/// 1. Moteur JavaScript embarqué isolé (QuickJS / V8 / Hermes)
pub trait JsRuntime {
    fn execute(&mut self, code: &str, origin: &str) -> Result<String, String>;
    fn dispose(&mut self);
}

/// 2. Pile réseau native (TLS 1.3, HTTP/2, HTTP/3 QUIC, Set-Cookie serveur)
pub trait NetworkStack {
    fn fetch(&self, url: &str, method: &str, headers: &HashMap<String, String>) -> Result<HostResponse, String>;
    fn get_protocols(&self) -> Vec<&'static str> {
        vec!["h3", "h2", "http/1.1", "tls-1.3"]
    }
    fn sync_cookies(&mut self, origin_url: &str, set_cookie_headers: &[String]) -> bool;
}

/// 3. Multimédia matériel OS & typographie complexe (HarfBuzz / FreeType)
pub trait MediaEngine {
    fn decode_video(&self, src: &str, codec: &str) -> Result<VideoStrategy, String>;
    fn shape_text(&self, text: &str, lang: &str) -> Vec<ShapedGlyph>;
    fn list_system_fonts(&self) -> Vec<String>;
}

/// 4. Isolation de processus par origine (Site Isolation OS)
pub trait OriginSandbox {
    fn spawn_origin_process(&mut self, origin: &str) -> Result<ProcessHandle, String>;
    fn terminate(&mut self, process_id: &str) -> bool;
    fn get_isolation_level(&self) -> &'static str {
        "os-multi-process"
    }
}

/// Point d'assemblage de l'hôte natif complet conforme à `l-flamingo-host/v1`
pub struct LFlamingoNativeHost<J, N, M, S>
where
    J: JsRuntime,
    N: NetworkStack,
    M: MediaEngine,
    S: OriginSandbox,
{
    pub js_runtime: J,
    pub network: N,
    pub media: M,
    pub process_sandbox: S,
}

impl<J, N, M, S> LFlamingoNativeHost<J, N, M, S>
where
    J: JsRuntime,
    N: NetworkStack,
    M: MediaEngine,
    S: OriginSandbox,
{
    pub fn capabilities_summary(&self) -> String {
        format!(
            "{} | protocols={:?} | isolation={}",
            HOST_SCHEMA,
            self.network.get_protocols(),
            self.process_sandbox.get_isolation_level()
        )
    }
}
