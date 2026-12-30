/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Play, RotateCcw, Search } from 'lucide-react';

type TabKey = 'preview' | 'conformance' | 'host' | 'commands';

interface TestResult {
  name: string;
  passed: boolean;
  detail: string;
}

interface ConformanceReport {
  total: number;
  passed: number;
  tests: TestResult[];
}

interface FlmtCommand {
  type: number;
  semanticType: string;
  x: number;
  y: number;
  w: number;
  h: number;
  radius: number;
  strokeWidth: number;
  opacity: number;
  fontSize: number;
  lineHeight: number;
  colorRgba: number;
  flags: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  focused: boolean;
  align: string;
  nodeId: number;
  text: string;
  extra: {
    gradient?: { angle?: number; stops?: number[][] };
    boxShadow?: { ox?: number; oy?: number; blur?: number; color?: number[] };
    src?: string;
    href?: string;
  } | null;
}

interface RenderStats {
  ok: boolean;
  backend: string;
  commandCount: number;
  frameBytes?: number;
  elapsedMs: number;
  fallbackReason?: string;
  reason?: string;
}

interface LFlamingoGlobal {
  version: string;
  schema: string;
  transpiler: (html: string, opts?: Record<string, unknown>) => unknown;
  exporterVersJsiFrame: (scene: unknown, opts?: Record<string, unknown>) => {
    commandBuffer: ArrayBuffer;
    stringBuffer: ArrayBuffer;
    extras: unknown[];
    commandCount: number;
    stringBytes: number;
    totalBytes: number;
  };
  decoderJsiCommands: (
    commandBuffer: ArrayBuffer,
    stringBuffer: ArrayBuffer | null,
    commandCount?: number,
    extras?: unknown[] | null
  ) => FlmtCommand[];
  rendreSurMarteauNoir: (
    source: string,
    targetCanvas: HTMLCanvasElement,
    opts?: Record<string, unknown>
  ) => RenderStats;
  executerTestsConformite: () => ConformanceReport;
  contratHoteNatif: () => {
    schema: string;
    engineVersion: string;
    requiredForFullBrowserParity: Record<string, { purpose: string; methods: string[] }>;
    optionalExtensions: Record<string, string[]>;
    pureJsFallbackHonesty: string;
  };
  verifierAdaptateurHote: (host?: unknown) => {
    schema: string;
    adapterFormat: string;
    ready: boolean;
    connectedSubsystems: number;
    totalSubsystems: number;
    surfaceConnected: boolean;
    report: Record<string, { ok: boolean; missing: string[] }>;
  };
  bootstrapHost?: (opts?: Record<string, unknown>) => {
    ok: boolean;
    mode: string;
    status: {
      schema: string;
      adapterFormat: string;
      ready: boolean;
      connectedSubsystems: number;
      totalSubsystems: number;
      surfaceConnected: boolean;
      report: Record<string, { ok: boolean; missing: string[] }>;
    };
  };
  NATIVE_HOST_BUNDLE?: {
    schema: string;
    bundleVersion: string;
    abi: string;
    files: Record<string, { step: number; language: string; role: string; content: string }>;
  };
  HostBridge: {
    schema: string;
    creerAdaptateurReference: (impls?: Record<string, unknown>) => unknown;
    PLAN_INTEGRATION_NATIF: Record<string, string>;
    RUST_HOST_SPEC: {
      schema: string;
      status: string;
      recommendedCrates: Record<string, string>;
      source: string;
    };
  };
}

declare global {
  interface Window {
    LFlamingo?: LFlamingoGlobal;
  }
}

const PRESETS: Record<string, { label: string; html: string }> = {
  table: {
    label: 'Table et dégradé',
    html: `<style>
  .badge::before { content: "★ "; color: #38bdf8; }
  .note::after { content: " (v11.1)"; color: #2563eb; }
  .sticky-bar { position: sticky; top: 8px; }
</style>
<div style="padding:20px;font-size:14px">
  <div class="sticky-bar" style="background:linear-gradient(135deg,#0f172a,#2563eb);color:#ffffff;padding:18px;border-radius:10px;margin-bottom:16px">
    <h1 style="font-size:20px;margin:0 0 6px 0">L-Flamingo v11.1.0</h1>
    <p class="badge" style="margin:0;opacity:0.95">QuickJS + V8 simultanés · <b>FLMT/v1</b> (64 o) · <i>Marteau Noir 8.1</i></p>
  </div>
  <table style="width:100%;margin-bottom:14px">
    <thead>
      <tr>
        <th colspan="2">Sous-système</th>
        <th>Mode</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td rowspan="2">JS Dual</td>
        <td>QuickJS (rquickjs)</td>
        <td>Léger</td>
      </tr>
      <tr>
        <td>V8 (rusty_v8)</td>
        <td>JIT + Tier-Up</td>
      </tr>
      <tr>
        <td>Réseau</td>
        <td>safeFetch → network.fetch</td>
        <td>TLS 1.3 / H3</td>
      </tr>
    </tbody>
  </table>
  <hr style="margin:12px 0" />
  <p class="note" style="margin:0 0 10px 0;color:#475569">Pseudo-éléments ::before / ::after & getComputedStyle actifs</p>
  <div style="display:flex;gap:10px;align-items:center">
    <input placeholder="Rechercher sur la page..." />
    <button style="background:#0f172a;color:#ffffff;padding:8px 16px;border-radius:6px">Valider</button>
  </div>
</div>`,
  },
  article: {
    label: 'Article sobre',
    html: `<article style="padding:24px;max-width:640px">
  <h1 style="font-size:24px;margin:0 0 8px 0">Architecture en fichier unique</h1>
  <p style="color:#475569;margin:0 0 14px 0">Un moteur conçu pour rendre HTML, CSS et médias sans prétendre cloner Blink ni Gecko.</p>
  <hr style="margin:14px 0" />
  <p style="margin:0 0 12px 0">Chaque élément est compilé en commandes binaires <b>FLMT/v1</b> de 64 octets, avec préservation des <i>styles</i>, de la sémantique et du découpage <u>overflow: hidden</u>.</p>
  <div style="overflow:hidden;border:1px solid #cbd5e1;border-radius:8px;padding:12px;background:#f8fafc">
    <p style="margin:0">Conteneur découpé proprement par une paire explicite CLIP_START / CLIP_END.</p>
  </div>
</article>`,
  },
  form: {
    label: 'Formulaire',
    html: `<section style="padding:24px">
  <h2 style="font-size:18px;margin:0 0 12px 0">Connexion sécurisée</h2>
  <p style="color:#475569;margin:0 0 12px 0">Cookies SameSite évalués par site registrable (eTLD+1) et blocage anti-SSRF actif.</p>
  <div style="display:flex;flex-direction:column;gap:10px;max-width:340px">
    <input placeholder="nom@exemple.fr" />
    <input placeholder="Mot de passe" />
    <div style="display:flex;gap:8px;margin-top:4px">
      <button style="background:#0f172a;color:#ffffff;padding:9px 18px;border-radius:6px">Se connecter</button>
      <button style="background:#e2e8f0;color:#0f172a;padding:9px 18px;border-radius:6px">Annuler</button>
    </div>
  </div>
</section>`,
  },
};

const ASSET_URL = '/assets/aistudio/l-flamingo-v11.js';

export default function App() {
  const [engine, setEngine] = useState<LFlamingoGlobal | null>(null);
  const [activeTab, setActiveTab] = useState<TabKey>('preview');
  const [presetKey, setPresetKey] = useState<string>('table');
  const [htmlInput, setHtmlInput] = useState<string>(PRESETS.table.html);
  const [canvasTheme, setCanvasTheme] = useState<'light' | 'dark'>('light');
  const [renderStats, setRenderStats] = useState<RenderStats | null>(null);
  const [commands, setCommands] = useState<FlmtCommand[]>([]);
  const [commandSearch, setCommandSearch] = useState<string>('');
  const [testSearch, setTestSearch] = useState<string>('');
  const [report, setReport] = useState<ConformanceReport | null>(null);
  const [copiedRust, setCopiedRust] = useState<boolean>(false);
  const [copiedSource, setCopiedSource] = useState<boolean>(false);
  const [selectedBundleFile, setSelectedBundleFile] = useState<string>('Cargo.toml');
  const [downloading, setDownloading] = useState<boolean>(false);
  const [downloadStatus, setDownloadStatus] = useState<{ kind: 'info' | 'ok' | 'error'; text: string } | null>(null);
  const [fileSizeBytes, setFileSizeBytes] = useState<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const pick = () => {
      if (window.LFlamingo) {
        setEngine(window.LFlamingo);
        return true;
      }
      return false;
    };
    if (pick()) return;
    const id = window.setInterval(() => {
      if (pick()) window.clearInterval(id);
    }, 50);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!engine) return;
    setReport(engine.executerTestsConformite());
  }, [engine]);

  useEffect(() => {
    let cancelled = false;
    fetch(ASSET_URL, { method: 'HEAD', cache: 'no-store', credentials: 'same-origin' })
      .then((res) => {
        if (!res.ok) return;
        const len = Number(res.headers.get('content-length') || 0);
        if (!cancelled && len > 0) setFileSizeBytes(len);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const runRender = (sourceHtml = htmlInput, theme = canvasTheme) => {
    if (!engine) return;
    const width = 620;
    const height = 400;
    try {
      const scene = engine.transpiler(sourceHtml, { largeur: width, hauteur: height, theme });
      const frame = engine.exporterVersJsiFrame(scene, { viewportWidth: width, viewportHeight: height });
      const decoded = engine.decoderJsiCommands(frame.commandBuffer, frame.stringBuffer, frame.commandCount, frame.extras);
      setCommands(decoded);

      if (canvasRef.current) {
        const stats = engine.rendreSurMarteauNoir(sourceHtml, canvasRef.current, {
          width,
          height,
          background: theme === 'dark' ? '#0f172a' : '#ffffff',
          theme,
          transpile: { largeur: width, hauteur: height, theme },
        });
        setRenderStats(stats);
      } else {
        setRenderStats({
          ok: true,
          backend: 'flmt-frame-ready',
          commandCount: frame.commandCount,
          frameBytes: frame.totalBytes,
          elapsedMs: 0,
        });
      }
    } catch (err) {
      setRenderStats({
        ok: false,
        backend: 'error',
        commandCount: 0,
        elapsedMs: 0,
        reason: err instanceof Error ? err.message : String(err),
      });
    }
  };

  useEffect(() => {
    if (engine && activeTab === 'preview') {
      runRender(htmlInput, canvasTheme);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine, activeTab, canvasTheme]);

  const hostContract = useMemo(() => (engine ? engine.contratHoteNatif() : null), [engine]);
  const hostCheck = useMemo(() => {
    if (!engine) return null;
    if (typeof engine.bootstrapHost === 'function') {
      const res = engine.bootstrapHost({
        install: false,
        desktopFfi: {
          lf_js_execute: () => 'ok',
          lf_engine_destroy: () => {},
          lf_network_fetch: () => '{"status":200}',
          lf_network_sync_cookies: () => 1,
          lf_media_decode_video_gpu: () => 1,
          lf_media_shape_text: () => '[]',
          lf_media_list_system_fonts: () => '["Plus Jakarta Sans","JetBrains Mono"]',
          lf_surface_submit_flmt: () => 1,
        },
      });
      return res.status;
    }
    const sampleAdapter = engine.HostBridge.creerAdaptateurReference({
      quickjs: { execute: () => 'qjs', dispose: () => {} },
      v8: { execute: () => 'v8', dispose: () => {} },
      decodeVideo: (src: string, codec: string) => ({ src, codec }),
      shapeText: (text: string) => ({ text }),
      listSystemFonts: () => ['Plus Jakarta Sans', 'JetBrains Mono'],
      spawnOriginProcess: (origin: string) => ({ processId: 'p1', origin, osIsolated: true }),
      submitFrame: () => {},
    });
    return engine.verifierAdaptateurHote(sampleAdapter);
  }, [engine]);

  const bundleFiles = useMemo(() => {
    if (!engine?.NATIVE_HOST_BUNDLE) return [];
    return Object.entries(engine.NATIVE_HOST_BUNDLE.files);
  }, [engine]);

  const activeBundleEntry = useMemo(() => {
    if (!engine?.NATIVE_HOST_BUNDLE) return null;
    return engine.NATIVE_HOST_BUNDLE.files[selectedBundleFile] || null;
  }, [engine, selectedBundleFile]);

  const filteredTests = useMemo(() => {
    if (!report) return [];
    const q = testSearch.trim().toLowerCase();
    if (!q) return report.tests;
    return report.tests.filter(
      (t) => t.name.toLowerCase().includes(q) || t.detail.toLowerCase().includes(q)
    );
  }, [report, testSearch]);

  const filteredCommands = useMemo(() => {
    const q = commandSearch.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (c) =>
        c.semanticType.toLowerCase().includes(q) ||
        c.text.toLowerCase().includes(q) ||
        String(c.nodeId).includes(q)
    );
  }, [commands, commandSearch]);

  const handlePreset = (key: string) => {
    setPresetKey(key);
    const next = PRESETS[key].html;
    setHtmlInput(next);
    runRender(next, canvasTheme);
  };

  const handleCopyBundleFile = async () => {
    if (!engine) return;
    const content = activeBundleEntry ? activeBundleEntry.content : engine.HostBridge.RUST_HOST_SPEC.source;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedRust(true);
      window.setTimeout(() => setCopiedRust(false), 1800);
    } catch {
      setCopiedRust(false);
    }
  };

  const handleDownloadBundleFile = () => {
    if (!activeBundleEntry) return;
    const blob = new Blob([activeBundleEntry.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = selectedBundleFile.split('/').pop() || selectedBundleFile;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
  };

  const fetchVerifiedBundle = async (): Promise<Uint8Array> => {
    const res = await fetch(ASSET_URL, { cache: 'no-store', credentials: 'same-origin' });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} lors du chargement du fichier`);
    }
    const buf = new Uint8Array(await res.arrayBuffer());
    const preview = new TextDecoder().decode(buf.subarray(0, 240));
    if (/^\s*<!doctype|^\s*<html/i.test(preview) || !preview.includes('L-Flamingo v11.')) {
      throw new Error(
        `Le serveur a renvoyé une page (${buf.byteLength} o) au lieu du script JS. Vérifie l’accès direct à ${ASSET_URL}.`
      );
    }
    setFileSizeBytes(buf.byteLength);
    return buf;
  };

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    setDownloadStatus({ kind: 'info', text: 'Téléchargement et vérification en cours…' });
    try {
      const bytes = await fetchVerifiedBundle();
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'text/javascript;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'l-flamingo-v11.js';
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
      const kb = (bytes.byteLength / 1024).toFixed(1).replace('.', ',');
      setDownloadStatus({
        kind: 'ok',
        text: `Fichier complet téléchargé : ${kb} Ko (${bytes.byteLength.toLocaleString('fr-FR')} octets).`,
      });
    } catch (err) {
      setDownloadStatus({
        kind: 'error',
        text: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setDownloading(false);
    }
  };

  const handleCopySource = async () => {
    try {
      const bytes = await fetchVerifiedBundle();
      const text = new TextDecoder().decode(bytes);
      await navigator.clipboard.writeText(text);
      setCopiedSource(true);
      const kb = (bytes.byteLength / 1024).toFixed(1).replace('.', ',');
      setDownloadStatus({
        kind: 'ok',
        text: `Code source complet copié : ${kb} Ko (${bytes.byteLength.toLocaleString('fr-FR')} octets).`,
      });
      window.setTimeout(() => setCopiedSource(false), 2000);
    } catch (err) {
      setDownloadStatus({
        kind: 'error',
        text: err instanceof Error ? err.message : String(err),
      });
    }
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'preview', label: 'Aperçu' },
    { key: 'conformance', label: 'Conformité' },
    { key: 'host', label: 'Contrat hôte' },
    { key: 'commands', label: 'Commandes' },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top Bar Contract: 3 clean single-row zones */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6">
          <button
            type="button"
            onClick={() => setActiveTab('preview')}
            className="shrink-0 whitespace-nowrap text-lg font-bold tracking-tight text-slate-900"
          >
            L-Flamingo
          </button>

          <nav className="flex items-center gap-6 overflow-x-auto text-sm font-medium">
            {tabs.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`shrink-0 whitespace-nowrap border-b-2 py-5 transition-colors duration-150 ${
                    active
                      ? 'border-slate-900 text-slate-900'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleDownload}
            disabled={downloading}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-slate-800 disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{downloading ? 'Vérification…' : 'Télécharger .js'}</span>
          </button>
        </div>
      </header>

      {/* Main Preview Header Banner (entête de la preview) */}
      <section className="border-b border-slate-200 bg-slate-50/70">
        <div className="mx-auto max-w-6xl px-6 py-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <h1
                className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl"
                style={{ textWrap: 'balance' }}
              >
                L-Flamingo {engine ? `v${engine.version}` : 'v11.1.0'}
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                <span>Fichier unique</span>
                <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                <span>QuickJS + V8 simultanés</span>
                <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                <span>Marteau Noir 8.1</span>
                <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
                <span>l-flamingo-host/v1</span>
              </p>
            </div>
            <div className="flex flex-col items-start gap-2 md:items-end">
              <div className="flex flex-wrap items-center gap-3">
                <p className="font-mono text-xs text-slate-500">
                  l-flamingo-v11.js
                  {fileSizeBytes !== null
                    ? ` · ${(fileSizeBytes / 1024).toFixed(1).replace('.', ',')} Ko (${fileSizeBytes.toLocaleString('fr-FR')} o)`
                    : ''}
                </p>
                <button
                  type="button"
                  onClick={handleCopySource}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900"
                >
                  {copiedSource ? (
                    <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedSource ? 'Copié' : 'Copier tout'}</span>
                </button>
              </div>
              {downloadStatus && (
                <p
                  className={`text-xs ${
                    downloadStatus.kind === 'error'
                      ? 'text-red-700'
                      : downloadStatus.kind === 'ok'
                        ? 'text-emerald-700'
                        : 'text-slate-500'
                  }`}
                >
                  {downloadStatus.text}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 divide-y divide-slate-200 border-t border-slate-200 pt-5 md:grid-cols-4 md:divide-x md:divide-y-0">
            <div className="pb-4 md:pb-0 md:pr-6">
              <p className="text-xs font-medium text-slate-500">Version unifiée</p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900">
                {engine ? engine.version : '—'}
              </p>
            </div>
            <div className="pb-4 md:px-6 md:pb-0">
              <p className="text-xs font-medium text-slate-500">Tests de conformité</p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900">
                {report ? `${report.passed} / ${report.total}` : '—'}
              </p>
            </div>
            <div className="pt-4 md:px-6 md:pt-0">
              <p className="text-xs font-medium text-slate-500">ABI binaire</p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900">
                64 o / cmd
              </p>
            </div>
            <div className="pt-4 md:pl-6 md:pt-0">
              <p className="text-xs font-medium text-slate-500">eval / new Function</p>
              <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900">
                0
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-6 py-8">
        {!engine ? (
          <div className="border border-slate-200 bg-white px-6 py-12 text-center text-sm text-slate-600">
            Chargement du moteur unifié L-Flamingo v11.1.0…
          </div>
        ) : activeTab === 'preview' ? (
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-2">
            {/* HTML Source Editor */}
            <div className="flex flex-col">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-slate-900">Source HTML et CSS</h2>
                <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                  {Object.entries(PRESETS).map(([key, preset]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handlePreset(key)}
                      className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                        presetKey === key
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                value={htmlInput}
                onChange={(e) => setHtmlInput(e.target.value)}
                spellCheck={false}
                aria-label="Source HTML et CSS"
                className="min-h-[380px] flex-1 resize-y rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800 focus:border-slate-400 focus:outline-none"
              />

              <div className="mt-3 flex items-center justify-between gap-4">
                <p className="text-xs text-slate-500">
                  Tables colspan/rowspan, dégradés, ombres et clips FLMT/v1 rendus en direct.
                </p>
                <button
                  type="button"
                  onClick={() => runRender(htmlInput, canvasTheme)}
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-slate-800"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Rendre</span>
                </button>
              </div>
            </div>

            {/* Live Canvas Output */}
            <div className="flex flex-col">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-slate-900">Rendu en direct</h2>
                <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setCanvasTheme('light')}
                    className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                      canvasTheme === 'light'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Clair
                  </button>
                  <button
                    type="button"
                    onClick={() => setCanvasTheme('dark')}
                    className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                      canvasTheme === 'dark'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Sombre
                  </button>
                </div>
              </div>

              <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                <canvas
                  ref={canvasRef}
                  width={620}
                  height={400}
                  className="block h-[400px] w-full object-contain"
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                <span>
                  Backend : <strong className="font-mono font-medium text-slate-900">{renderStats?.backend || '—'}</strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="tabular-nums">
                  Commandes : <strong className="font-mono font-medium text-slate-900">{renderStats?.commandCount ?? 0}</strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="tabular-nums">
                  Trame : <strong className="font-mono font-medium text-slate-900">{renderStats?.frameBytes ?? 0} o</strong>
                </span>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <span className="tabular-nums">
                  Temps : <strong className="font-mono font-medium text-slate-900">{renderStats?.elapsedMs ?? 0} ms</strong>
                </span>
              </div>
              {renderStats && !renderStats.ok && renderStats.reason && (
                <p className="mt-2 text-xs text-red-700">Erreur : {renderStats.reason}</p>
              )}
            </div>
          </div>
        ) : activeTab === 'conformance' ? (
          <div>
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Suite de conformité intégrée</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {report ? `${report.passed} tests réussis sur ${report.total}` : 'Exécution en attente'}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                  <input
                    type="text"
                    value={testSearch}
                    onChange={(e) => setTestSearch(e.target.value)}
                    placeholder="Filtrer les tests…"
                    className="w-56 rounded-lg border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setReport(engine.executerTestsConformite())}
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-900 transition-colors duration-150 hover:bg-slate-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Relancer</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Test</th>
                    <th className="px-4 py-3">Statut</th>
                    <th className="px-4 py-3">Détail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {filteredTests.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-4 py-8 text-center text-xs text-slate-500">
                        Aucun test ne correspond au filtre.
                      </td>
                    </tr>
                  ) : (
                    filteredTests.map((t) => (
                      <tr key={t.name} className="hover:bg-slate-50/70">
                        <td className="px-4 py-3 text-xs font-medium text-slate-900">{t.name}</td>
                        <td className={`whitespace-nowrap px-4 py-3 text-xs font-semibold ${t.passed ? 'text-emerald-700' : 'text-red-700'}`}>
                          {t.passed ? 'Réussi' : 'Échec'}
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-slate-600">{t.detail}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : activeTab === 'host' ? (
          <div className="space-y-8">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Contrat unifié {hostContract?.schema}</h2>
              <p className="mt-1 text-xs text-slate-600">
                Vérification de l’adaptateur intégré :{' '}
                <strong className="font-semibold text-slate-900">
                  {hostCheck ? `${hostCheck.connectedSubsystems}/${hostCheck.totalSubsystems} sous-systèmes prêts` : '—'}
                </strong>
                {hostCheck?.surfaceConnected ? ' · Surface GPU connectée' : ''}
              </p>

              <div className="mt-4 overflow-x-auto rounded-lg border border-slate-200">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <tr>
                      <th className="px-4 py-3">Sous-système</th>
                      <th className="px-4 py-3">Méthodes requises</th>
                      <th className="px-4 py-3">Rôle</th>
                      <th className="px-4 py-3">Vérification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {hostContract &&
                      Object.entries(hostContract.requiredForFullBrowserParity).map(([name, spec]) => {
                        const ok = hostCheck?.report[name]?.ok;
                        return (
                          <tr key={name}>
                            <td className="whitespace-nowrap px-4 py-3 font-mono text-xs font-semibold text-slate-900">{name}</td>
                            <td className="px-4 py-3 font-mono text-xs text-slate-600">{spec.methods.join(', ')}</td>
                            <td className="px-4 py-3 text-xs text-slate-600">{spec.purpose}</td>
                            <td className={`whitespace-nowrap px-4 py-3 text-xs font-semibold ${ok ? 'text-emerald-700' : 'text-red-700'}`}>
                              {ok ? 'Conforme' : 'Manquant'}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Bundle natif intégré ({bundleFiles.length || 0} fichiers · Étapes 1 à 5)
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {activeBundleEntry
                      ? `Étape ${activeBundleEntry.step} · ${activeBundleEntry.role} (${activeBundleEntry.content.length.toLocaleString('fr-FR')} o)`
                      : 'Tout est embarqué dans l-flamingo-v11.js et exportable fichier par fichier.'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {activeBundleEntry && (
                    <button
                      type="button"
                      onClick={handleDownloadBundleFile}
                      className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-900 transition-colors duration-150 hover:bg-slate-50"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Exporter</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyBundleFile}
                    className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-900 transition-colors duration-150 hover:bg-slate-50"
                  >
                    {copiedRust ? <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                    <span>{copiedRust ? 'Copié' : 'Copier'}</span>
                  </button>
                </div>
              </div>

              {bundleFiles.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-1.5 border-b border-slate-200 pb-3">
                  {bundleFiles.map(([path, meta]) => {
                    const active = selectedBundleFile === path;
                    return (
                      <button
                        key={path}
                        type="button"
                        onClick={() => setSelectedBundleFile(path)}
                        className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1.5 font-mono text-xs transition-colors duration-150 ${
                          active
                            ? 'bg-slate-900 text-white'
                            : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        {meta.step}. {path}
                      </button>
                    );
                  })}
                </div>
              )}

              <pre className="max-h-[460px] overflow-auto rounded-lg border border-slate-200 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100">
                <code>{activeBundleEntry ? activeBundleEntry.content : engine.HostBridge.RUST_HOST_SPEC.source}</code>
              </pre>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Commandes binaires FLMT/v1 (64 octets)</h2>
                <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                  {commands.length} commandes générées depuis l’éditeur HTML actif
                </p>
              </div>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  type="text"
                  value={commandSearch}
                  onChange={(e) => setCommandSearch(e.target.value)}
                  placeholder="Filtrer type ou texte…"
                  className="w-56 rounded-lg border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3 text-right">#</th>
                    <th className="px-4 py-3">Sémantique</th>
                    <th className="px-4 py-3 text-right">Géométrie</th>
                    <th className="px-4 py-3">Styles</th>
                    <th className="px-4 py-3">Contenu / Extra</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {filteredCommands.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-xs text-slate-500">
                        Aucune commande trouvée.
                      </td>
                    </tr>
                  ) : (
                    filteredCommands.map((cmd) => {
                      const flags = [
                        cmd.bold ? 'gras' : '',
                        cmd.italic ? 'italique' : '',
                        cmd.underline ? 'souligné' : '',
                        cmd.align !== 'left' ? cmd.align : '',
                      ].filter(Boolean);
                      const extras = [
                        cmd.extra?.gradient ? 'gradient' : '',
                        cmd.extra?.boxShadow ? 'shadow' : '',
                        cmd.extra?.src ? 'src' : '',
                      ].filter(Boolean);
                      return (
                        <tr key={cmd.nodeId} className="hover:bg-slate-50/70">
                          <td className="px-4 py-2.5 text-right font-mono text-xs tabular-nums text-slate-500">
                            {cmd.nodeId}
                          </td>
                          <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs font-medium text-slate-900">
                            {cmd.semanticType}
                          </td>
                          <td className="whitespace-nowrap px-4 py-2.5 text-right font-mono text-xs tabular-nums text-slate-600">
                            {Math.round(cmd.x)}, {Math.round(cmd.y)} · {Math.round(cmd.w)}×{Math.round(cmd.h)}
                          </td>
                          <td className="px-4 py-2.5 text-xs text-slate-600">
                            {flags.length ? flags.join(', ') : '—'}
                          </td>
                          <td className="max-w-xs truncate px-4 py-2.5 font-mono text-xs text-slate-700">
                            {cmd.text || (extras.length ? extras.join(', ') : '—')}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
