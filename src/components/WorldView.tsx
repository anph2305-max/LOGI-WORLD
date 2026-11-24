import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Anchor,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Crosshair,
  Eye,
  Factory,
  FileText,
  Focus,
  Globe,
  Layers,
  MapPin,
  Maximize2,
  Minimize2,
  MoreHorizontal,
  Orbit,
  Package,
  Pause,
  Play,
  RotateCcw,
  Route,
  Search,
  SkipForward,
  Truck,
  Warehouse,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { INCOTERMS_DATA, INCOTERM_CODES } from '../data/incotermsData';
import { BUILDING_MAP, WORLD_BUILDINGS, buildRouteSegments } from '../data/worldBuildings';
import {
  getBuildingDistrict,
  getBuildingName,
  getBuildingRole,
  getBuildingShort,
  getBuildingSummary,
  useI18n,
} from '../i18n/translations';
import { useLogiStore } from '../store/useLogiStore';
import { CameraPresetId, DistrictSide, IncotermCode, VisualizationLayer } from '../types/logistics';
import { DISTRICT_OFFSETS } from '../world/cameraConfig';
import { LogiWorldCanvas } from '../world/LogiWorldCanvas';

export const WorldView: React.FC = () => {
  const worldContainerRef = useRef<HTMLDivElement | null>(null);
  const moreMenuRef = useRef<HTMLDivElement | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [toolbarCollapsed, setToolbarCollapsed] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [viewportW, setViewportW] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );
  const [showEventLog, setShowEventLog] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const selectedBuildingId = useLogiStore((s) => s.selectedBuildingId);
  const selectedDistrict = useLogiStore((s) => s.selectedDistrict);
  const selectBuilding = useLogiStore((s) => s.selectBuilding);
  const focusCameraOnBuilding = useLogiStore((s) => s.focusCameraOnBuilding);
  const activeLayers = useLogiStore((s) => s.activeLayers);
  const toggleLayer = useLogiStore((s) => s.toggleLayer);
  const triggerZoom = useLogiStore((s) => s.triggerZoom);
  const resetCamera = useLogiStore((s) => s.resetCamera);
  const focusCameraOnWorld = useLogiStore((s) => s.focusCameraOnWorld);
  const applyCameraPreset = useLogiStore((s) => s.applyCameraPreset);
  const activeCameraPreset = useLogiStore((s) => s.activeCameraPreset);
  const followActiveCargo = useLogiStore((s) => s.followActiveCargo);
  const setFollowActiveCargo = useLogiStore((s) => s.setFollowActiveCargo);
  const cameraTelemetry = useLogiStore((s) => s.cameraTelemetry);
  const cameraHintDismissed = useLogiStore((s) => s.cameraHintDismissed);
  const dismissCameraHint = useLogiStore((s) => s.dismissCameraHint);
  const worldSearchQuery = useLogiStore((s) => s.worldSearchQuery);
  const setWorldSearchQuery = useLogiStore((s) => s.setWorldSearchQuery);

  const shipments = useLogiStore((s) => s.shipments);
  const activeShipmentId = useLogiStore((s) => s.activeShipmentId);
  const selectShipment = useLogiStore((s) => s.selectShipment);
  const shipmentInspectorOpen = useLogiStore((s) => s.shipmentInspectorOpen);
  const setShipmentInspectorOpen = useLogiStore((s) => s.setShipmentInspectorOpen);
  const isPlaying = useLogiStore((s) => s.isPlaying);
  const togglePlay = useLogiStore((s) => s.togglePlay);
  const simSpeed = useLogiStore((s) => s.simSpeed);
  const setSimSpeed = useLogiStore((s) => s.setSimSpeed);
  const resetSimulation = useLogiStore((s) => s.resetSimulation);
  const stepSimulationForward = useLogiStore((s) => s.stepSimulationForward);
  const jumpToSegment = useLogiStore((s) => s.jumpToSegment);
  const updateActiveShipmentIncoterm = useLogiStore(
    (s) => s.updateActiveShipmentIncoterm
  );
  const events = useLogiStore((s) => s.events);
  const setActiveNav = useLogiStore((s) => s.setActiveNav);
  const openKnowledgeTopic = useLogiStore((s) => s.openKnowledgeTopic);
  const openIncidentScenario = useLogiStore((s) => s.openIncidentScenario);
  const setLabIncoterm = useLogiStore((s) => s.setLabIncoterm);

  const { language, t } = useI18n();

  const LAYER_CONTROLS: { id: VisualizationLayer; label: string }[] = [
    { id: 'cargoFlow', label: t.world.layerCargo },
    { id: 'costAllocation', label: t.world.layerCost },
    { id: 'riskTransfer', label: t.world.layerRisk },
    { id: 'documents', label: t.world.layerDocs },
    { id: 'labels', label: t.world.layerLabels },
  ];

  const activeShipment = shipments.find((s) => s.id === activeShipmentId);
  const selectedBuilding = selectedBuildingId
    ? BUILDING_MAP[selectedBuildingId]
    : null;

  const segments = activeShipment
    ? buildRouteSegments(
        activeShipment.routeNodes,
        activeShipment.transportMode,
        activeShipment.direction ?? 'export'
      )
    : [];
  const currentSegment =
    activeShipment && segments.length > 0
      ? segments[Math.min(activeShipment.currentSegmentIndex, segments.length - 1)]
      : null;

  const incotermRule = activeShipment
    ? INCOTERMS_DATA[activeShipment.incoterm]
    : INCOTERMS_DATA.FOB;

  useEffect(() => {
    let rafId = 0;
    const measure = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const w = worldContainerRef.current?.clientWidth || window.innerWidth;
        setViewportW((prev) => (prev === w ? prev : w));
      });
    };
    measure();
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      measure();
    };
    window.addEventListener('resize', measure);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', measure);
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, []);

  useEffect(() => {
    if (!moreMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreMenuOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [moreMenuOpen]);

  const toggleFullscreen = () => {
    const el = worldContainerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => setIsFullscreen((v) => !v));
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => setIsFullscreen(false));
    }
  };

  const presetItems: {
    id: CameraPresetId;
    label: string;
    priority: 'high' | 'medium';
    icon: React.ReactNode;
  }[] = [
    { id: 'overview', label: t.world.camPresets.overview, priority: 'high', icon: <Compass className="w-3.5 h-3.5" /> },
    { id: 'export', label: t.world.camPresets.export, priority: 'high', icon: <ArrowUpRight className="w-3.5 h-3.5" /> },
    { id: 'import', label: t.world.camPresets.import, priority: 'high', icon: <ArrowDownLeft className="w-3.5 h-3.5" /> },
    { id: 'top', label: t.world.camPresets.top, priority: 'medium', icon: <Eye className="w-3.5 h-3.5" /> },
    { id: 'port', label: t.world.camPresets.port, priority: 'medium', icon: <Anchor className="w-3.5 h-3.5" /> },
    { id: 'factory', label: t.world.camPresets.factory, priority: 'medium', icon: <Factory className="w-3.5 h-3.5" /> },
    { id: 'warehouse', label: t.world.camPresets.warehouse, priority: 'medium', icon: <Warehouse className="w-3.5 h-3.5" /> },
    { id: 'transport', label: t.world.camPresets.transport, priority: 'medium', icon: <Truck className="w-3.5 h-3.5" /> },
  ];

  const highPresets = presetItems.filter((p) => p.priority === 'high');
  const mediumPresets = presetItems.filter((p) => p.priority === 'medium');
  const activePresetObj = activeCameraPreset
    ? presetItems.find((p) => p.id === activeCameraPreset)
    : null;

  // Responsive priority visibility breakpoints (strictly avoids overlap & protects Shipment ID)
  const showFullPresetLabels = viewportW >= 1680;
  const showHighPresetLabels = viewportW >= 740;
  const showMediumPresetsInline = viewportW >= 1240;
  const showUtilitiesInline = viewportW >= 1040;
  const showOrbitBadgeInline = viewportW >= 960;
  const showSearchInline = viewportW >= 1520;
  const showIncotermInline = viewportW >= 860;
  const showStatusInline = viewportW >= 560;
  const hasHiddenControls =
    !showMediumPresetsInline ||
    !showUtilitiesInline ||
    !showOrbitBadgeInline ||
    !showSearchInline ||
    !showIncotermInline ||
    !showStatusInline;

  let miniCargoX = 0;
  let miniCargoZ = 0;
  if (activeShipment && currentSegment && currentSegment.waypoints.length > 0) {
    const pts = currentSegment.waypoints;
    if (pts.length === 1 || currentSegment.isStationaryDock) {
      miniCargoX = pts[0][0];
      miniCargoZ = pts[0][2];
    } else {
      const tr = Math.max(0, Math.min(1, activeShipment.segmentProgress));
      const lens: number[] = [];
      let total = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][2] - pts[i][2]);
        lens.push(l);
        total += l;
      }
      if (total < 0.001) {
        miniCargoX = pts[0][0];
        miniCargoZ = pts[0][2];
      } else {
        let target = tr * total;
        for (let i = 0; i < lens.length; i++) {
          if (target <= lens[i] || i === lens.length - 1) {
            const localT = lens[i] > 0.0001 ? Math.min(1, target / lens[i]) : 0;
            miniCargoX = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * localT;
            miniCargoZ = pts[i][2] + (pts[i + 1][2] - pts[i][2]) * localT;
            break;
          }
          target -= lens[i];
        }
      }
    }
  }
  const activeRouteDistrictKeys = new Set<string>();
  segments.forEach((s) => {
    activeRouteDistrictKeys.add(`${s.fromDistrict ?? 'export'}:${s.from}`);
    activeRouteDistrictKeys.add(`${s.toDistrict ?? 'export'}:${s.to}`);
  });

  return (
    <div
      ref={worldContainerRef}
      className="relative flex-1 w-full h-full min-h-[calc(100vh-3.5rem)] overflow-hidden select-none"
    >
      {/* Full-viewport 3D World */}
      <LogiWorldCanvas />

      {/* Unified Responsive & Collapsible Top Toolbar (3 protected regions) */}
      <div className="absolute top-3 left-3 right-3 z-20 pointer-events-none flex flex-col gap-1.5">
        {toolbarCollapsed ? (
          /* Collapsed Mode: Compact non-obstructive pill with Shipment ID, Active View & Expand button */
          <div className="pointer-events-auto inline-flex items-center gap-2 self-start lw-panel rounded-xl px-2.5 py-1 shadow-sm max-w-full transition-all duration-200">
            <div className="flex items-center gap-1.5 min-w-0">
              <Route className="w-3.5 h-3.5 text-[#168A8A] shrink-0" />
              <select
                aria-label={t.world.shipmentSelector}
                value={activeShipmentId}
                onChange={(e) => selectShipment(e.target.value)}
                className="text-xs font-semibold bg-transparent focus:outline-none cursor-pointer max-w-[140px] sm:max-w-[190px] truncate"
              >
                {shipments.map((s) => (
                  <option key={s.id} value={s.id} className="bg-[var(--bg-panel)] text-[var(--text-primary)]">
                    {s.id} · {s.title}
                  </option>
                ))}
              </select>
            </div>

            <span className="lw-muted opacity-35">|</span>

            <div className="flex items-center gap-1 text-[11px] font-medium lw-muted shrink-0">
              {activePresetObj ? activePresetObj.icon : <Orbit className="w-3.5 h-3.5 text-[#168A8A]" />}
              <span className="text-[var(--text-primary)] font-semibold">
                {activePresetObj ? activePresetObj.label : t.world.toolbarFreeView}
              </span>
            </div>

            <button
              onClick={() => setToolbarCollapsed(false)}
              aria-label={t.world.toolbarExpand}
              title={t.world.toolbarExpand}
              className="flex items-center gap-1 px-2 py-1 rounded-lg lw-surface border border-[var(--border-subtle)] text-[11px] font-semibold hover:border-[#168A8A] transition-colors shrink-0"
            >
              <ChevronDown className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.world.toolbarExpand}</span>
            </button>
          </div>
        ) : (
          /* Expanded Mode: LEFT (Shipment ID Protected) | CENTER (Adaptive Views) | RIGHT (Utilities + More + Collapse) */
          <div className="flex items-center justify-between gap-2 w-full transition-all duration-200">
            {/* LEFT REGION: Protected Shipment Information */}
            <div className="pointer-events-auto flex items-center gap-1.5 shrink-0 min-w-0">
              <div className="flex items-center gap-1.5 lw-panel rounded-xl px-2.5 py-1 shadow-sm min-w-0">
                <Route className="w-3.5 h-3.5 text-[#168A8A] shrink-0" />
                <select
                  aria-label={t.world.shipmentSelector}
                  value={activeShipmentId}
                  onChange={(e) => selectShipment(e.target.value)}
                  className="text-xs font-semibold bg-transparent focus:outline-none cursor-pointer max-w-[125px] sm:max-w-[170px] xl:max-w-[195px] truncate"
                >
                  {shipments.map((s) => (
                    <option key={s.id} value={s.id} className="bg-[var(--bg-panel)] text-[var(--text-primary)]">
                      {s.id} · {s.title}
                    </option>
                  ))}
                </select>

                {showIncotermInline && (
                  <>
                    <span className="lw-muted opacity-35">|</span>
                    <select
                      aria-label={t.world.incotermLabel}
                      title={t.world.incotermLabel}
                      value={activeShipment?.incoterm ?? 'FOB'}
                      onChange={(e) =>
                        updateActiveShipmentIncoterm(e.target.value as IncotermCode)
                      }
                      className="font-mono text-xs font-semibold text-[#168A8A] dark:text-[#4AD1D1] bg-[#168A8A]/12 px-1.5 py-0.5 rounded focus:outline-none cursor-pointer shrink-0"
                    >
                      {INCOTERM_CODES.map((code) => (
                        <option key={code} value={code} className="bg-[var(--bg-panel)] text-[var(--text-primary)]">
                          {code}
                        </option>
                      ))}
                    </select>
                  </>
                )}

                {activeShipment && showStatusInline && (
                  <>
                    <span className="lw-muted opacity-35">|</span>
                    <button
                      onClick={() => setShipmentInspectorOpen(!shipmentInspectorOpen)}
                      title={t.world.inspector}
                      className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors shrink-0 ${
                        shipmentInspectorOpen
                          ? 'bg-[#17232E] text-white dark:bg-[#168A8A]'
                          : 'bg-[#E99A43]/18 text-[#9E5B13] dark:text-[#F4B467] hover:bg-[#E99A43]/30'
                      }`}
                    >
                      <Package className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate max-w-[110px]">
                        {t.statuses[activeShipment.status] ?? activeShipment.status}
                      </span>
                    </button>
                  </>
                )}
              </div>

              {showSearchInline && (
                <>
                  <div className="flex items-center gap-1.5 lw-panel rounded-xl px-2.5 py-1 shadow-sm">
                    <Search className="w-3.5 h-3.5 lw-muted shrink-0" />
                    <input
                      value={worldSearchQuery}
                      onChange={(e) => setWorldSearchQuery(e.target.value)}
                      placeholder={language === 'vi' ? 'Tìm tòa nhà 3D...' : 'Highlight node...'}
                      className="w-24 xl:w-28 text-xs bg-transparent focus:outline-none placeholder:text-[var(--text-secondary)] select-text"
                    />
                    {worldSearchQuery && (
                      <button
                        onClick={() => setWorldSearchQuery('')}
                        className="lw-muted hover:text-[var(--text-primary)]"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  <button
                    onClick={() => setShowEventLog((v) => !v)}
                    className={`px-2.5 py-1 rounded-xl border text-xs font-semibold shadow-sm transition-colors whitespace-nowrap ${
                      showEventLog
                        ? 'bg-[#17232E] text-white border-[#17232E] dark:bg-[#168A8A] dark:border-[#168A8A]'
                        : 'lw-panel lw-muted hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {language === 'vi' ? 'Sự kiện' : 'Events'} ({events.length})
                  </button>
                </>
              )}
            </div>

            {/* CENTER REGION: Priority-Adaptive Camera Navigation */}
            <div className="pointer-events-auto flex items-center gap-0.5 lw-panel rounded-xl px-1.5 py-1 shadow-sm min-w-0 overflow-hidden">
              {highPresets.map((preset) => {
                const isActive = activeCameraPreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => applyCameraPreset(preset.id)}
                    title={preset.label}
                    aria-label={preset.label}
                    className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium transition-colors border whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#17232E] text-white border-[#17232E] dark:bg-[#168A8A] dark:border-[#168A8A]'
                        : 'border-transparent lw-muted hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
                    }`}
                  >
                    {preset.icon}
                    {showHighPresetLabels && <span>{preset.label}</span>}
                  </button>
                );
              })}

              {showMediumPresetsInline && (
                <>
                  <span className="lw-muted opacity-30 mx-0.5 shrink-0">|</span>
                  {mediumPresets.map((preset) => {
                    const isActive = activeCameraPreset === preset.id;
                    return (
                      <button
                        key={preset.id}
                        onClick={() => applyCameraPreset(preset.id)}
                        title={preset.label}
                        aria-label={preset.label}
                        className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium transition-colors border whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'bg-[#17232E] text-white border-[#17232E] dark:bg-[#168A8A] dark:border-[#168A8A]'
                            : 'border-transparent lw-muted hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
                        }`}
                      >
                        {preset.icon}
                        {showFullPresetLabels && <span>{preset.label}</span>}
                      </button>
                    );
                  })}
                </>
              )}
            </div>

            {/* RIGHT REGION: Utility Controls, Overflow "More" Menu & Collapse Toggle */}
            <div
              ref={moreMenuRef}
              className="pointer-events-auto relative flex items-center gap-0.5 lw-panel rounded-xl px-1.5 py-1 shadow-sm shrink-0"
            >
              {showOrbitBadgeInline && (
                <>
                  <div
                    title={cameraTelemetry.isInteracting ? t.world.camRotating : t.world.camRotateIndicator}
                    className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium transition-colors border ${
                      cameraTelemetry.isInteracting
                        ? 'bg-[#168A8A]/18 text-[#168A8A] dark:text-[#4AD1D1] border-[#168A8A]/50 font-semibold'
                        : 'lw-surface lw-muted border-transparent'
                    }`}
                  >
                    <Orbit className="w-3.5 h-3.5 shrink-0" />
                    <span className="font-mono text-[10px] opacity-85 tabular-nums">
                      {cameraTelemetry.azimuthDeg}°·{cameraTelemetry.elevationDeg}°
                    </span>
                  </div>
                  <span className="lw-muted opacity-30 mx-0.5">|</span>
                </>
              )}

              {showUtilitiesInline && (
                <>
                  <button
                    onClick={() => triggerZoom(1)}
                    aria-label={t.world.zoomIn}
                    title={t.world.zoomIn}
                    className="p-1.5 rounded-lg lw-muted hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => triggerZoom(-1)}
                    aria-label={t.world.zoomOut}
                    title={t.world.zoomOut}
                    className="p-1.5 rounded-lg lw-muted hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={focusCameraOnWorld}
                    aria-label={t.world.camFocusWorld}
                    title={t.world.camFocusWorld}
                    className="p-1.5 rounded-lg lw-muted hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={resetCamera}
                    aria-label={t.world.resetView}
                    title={t.world.resetView}
                    className="p-1.5 rounded-lg lw-muted hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={toggleFullscreen}
                    aria-label={isFullscreen ? t.world.exitFullscreen : t.world.fullscreen}
                    title={isFullscreen ? t.world.exitFullscreen : t.world.fullscreen}
                    className="p-1.5 rounded-lg lw-muted hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors"
                  >
                    {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  </button>
                </>
              )}

              {hasHiddenControls && (
                <button
                  onClick={() => setMoreMenuOpen((v) => !v)}
                  aria-label={t.world.toolbarMore}
                  title={t.world.toolbarMore}
                  aria-expanded={moreMenuOpen}
                  className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors border ${
                    moreMenuOpen
                      ? 'bg-[#17232E] text-white border-[#17232E] dark:bg-[#168A8A] dark:border-[#168A8A]'
                      : 'border-transparent lw-muted hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
                  }`}
                >
                  <MoreHorizontal className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t.world.toolbarMore}</span>
                </button>
              )}

              <button
                onClick={() => {
                  setMoreMenuOpen(false);
                  setToolbarCollapsed(true);
                }}
                aria-label={t.world.toolbarCollapse}
                title={t.world.toolbarCollapse}
                className="p-1.5 rounded-lg lw-muted hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>

              {/* Adaptive "More" Popover Menu for Hidden Controls */}
              {moreMenuOpen && hasHiddenControls && (
                <div className="absolute top-full right-0 mt-1.5 w-72 lw-panel rounded-xl shadow-lg p-3 space-y-3 z-30">
                  {/* Shipment tools if tucked away on smaller screens */}
                  {(!showIncotermInline || !showStatusInline || !showSearchInline) && (
                    <div className="space-y-2 pb-2.5 border-b border-[var(--border-subtle)]">
                      {!showSearchInline && (
                        <div className="flex items-center gap-1.5 lw-surface border border-[var(--border-subtle)] rounded-lg px-2 py-1">
                          <Search className="w-3.5 h-3.5 lw-muted shrink-0" />
                          <input
                            value={worldSearchQuery}
                            onChange={(e) => setWorldSearchQuery(e.target.value)}
                            placeholder={language === 'vi' ? 'Tìm tòa nhà 3D...' : 'Highlight node...'}
                            className="w-full text-xs bg-transparent focus:outline-none placeholder:text-[var(--text-secondary)] select-text"
                          />
                          {worldSearchQuery && (
                            <button
                              onClick={() => setWorldSearchQuery('')}
                              className="lw-muted hover:text-[var(--text-primary)]"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-1.5">
                        {!showIncotermInline && (
                          <select
                            aria-label={t.world.incotermLabel}
                            value={activeShipment?.incoterm ?? 'FOB'}
                            onChange={(e) =>
                              updateActiveShipmentIncoterm(e.target.value as IncotermCode)
                            }
                            className="font-mono text-xs font-semibold text-[#168A8A] dark:text-[#4AD1D1] bg-[#168A8A]/12 px-2 py-1 rounded-lg focus:outline-none cursor-pointer"
                          >
                            {INCOTERM_CODES.map((code) => (
                              <option key={code} value={code} className="bg-[var(--bg-panel)] text-[var(--text-primary)]">
                                {code}
                              </option>
                            ))}
                          </select>
                        )}
                        {!showStatusInline && activeShipment && (
                          <button
                            onClick={() => {
                              setShipmentInspectorOpen(!shipmentInspectorOpen);
                              setMoreMenuOpen(false);
                            }}
                            className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold bg-[#E99A43]/18 text-[#9E5B13] dark:text-[#F4B467]"
                          >
                            <Package className="w-3.5 h-3.5" />
                            <span>{t.statuses[activeShipment.status] ?? activeShipment.status}</span>
                          </button>
                        )}
                        {!showSearchInline && (
                          <button
                            onClick={() => {
                              setShowEventLog((v) => !v);
                              setMoreMenuOpen(false);
                            }}
                            className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors ${
                              showEventLog
                                ? 'bg-[#17232E] text-white border-[#17232E] dark:bg-[#168A8A]'
                                : 'lw-surface border-[var(--border-subtle)] lw-muted hover:text-[var(--text-primary)]'
                            }`}
                          >
                            {language === 'vi' ? 'Sự kiện' : 'Events'} ({events.length})
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Medium-priority Camera Views */}
                  {!showMediumPresetsInline && (
                    <div className="space-y-1.5">
                      <div className="text-[10px] font-semibold uppercase tracking-wider lw-muted">
                        {t.world.toolbarViewsGroup}
                      </div>
                      <div className="grid grid-cols-2 gap-1">
                        {mediumPresets.map((preset) => {
                          const isActive = activeCameraPreset === preset.id;
                          return (
                            <button
                              key={preset.id}
                              onClick={() => {
                                applyCameraPreset(preset.id);
                                setMoreMenuOpen(false);
                              }}
                              className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                                isActive
                                  ? 'bg-[#17232E] text-white border-[#17232E] dark:bg-[#168A8A] dark:border-[#168A8A]'
                                  : 'lw-surface border-transparent lw-muted hover:text-[var(--text-primary)] hover:border-[var(--border-subtle)]'
                              }`}
                            >
                              {preset.icon}
                              <span className="truncate">{preset.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Lower-priority Camera Utilities & 3D Telemetry */}
                  {(!showUtilitiesInline || !showOrbitBadgeInline) && (
                    <div className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)]">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-semibold uppercase tracking-wider lw-muted">
                          {t.world.toolbarToolsGroup}
                        </span>
                        {!showOrbitBadgeInline && (
                          <span className="inline-flex items-center gap-1 font-mono text-[10px] lw-muted">
                            <Orbit className="w-3 h-3" />
                            {cameraTelemetry.azimuthDeg}°·{cameraTelemetry.elevationDeg}°
                          </span>
                        )}
                      </div>
                      {!showUtilitiesInline && (
                        <div className="grid grid-cols-2 gap-1">
                          <button
                            onClick={() => triggerZoom(1)}
                            className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg lw-surface text-xs font-medium lw-muted hover:text-[var(--text-primary)]"
                          >
                            <ZoomIn className="w-3.5 h-3.5" />
                            <span>{t.world.zoomIn}</span>
                          </button>
                          <button
                            onClick={() => triggerZoom(-1)}
                            className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg lw-surface text-xs font-medium lw-muted hover:text-[var(--text-primary)]"
                          >
                            <ZoomOut className="w-3.5 h-3.5" />
                            <span>{t.world.zoomOut}</span>
                          </button>
                          <button
                            onClick={() => {
                              focusCameraOnWorld();
                              setMoreMenuOpen(false);
                            }}
                            className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg lw-surface text-xs font-medium lw-muted hover:text-[var(--text-primary)]"
                          >
                            <Globe className="w-3.5 h-3.5" />
                            <span>{t.world.camFocusWorld}</span>
                          </button>
                          <button
                            onClick={() => {
                              resetCamera();
                              setMoreMenuOpen(false);
                            }}
                            className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg lw-surface text-xs font-medium lw-muted hover:text-[var(--text-primary)]"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>{t.world.resetView}</span>
                          </button>
                          <button
                            onClick={() => {
                              toggleFullscreen();
                              setMoreMenuOpen(false);
                            }}
                            className="col-span-2 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg lw-surface text-xs font-medium lw-muted hover:text-[var(--text-primary)]"
                          >
                            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                            <span>{isFullscreen ? t.world.exitFullscreen : t.world.fullscreen}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Active Shipment Tracking Indicator Badge (positioned cleanly below toolbar right edge) */}
        {followActiveCargo && activeShipment && (
          <div className="pointer-events-auto self-end flex items-center gap-2 px-3 py-1 rounded-lg bg-[#168A8A] text-white text-[11px] font-medium shadow-sm">
            <Crosshair className="w-3.5 h-3.5 shrink-0" />
            <span>
              {activeShipment.id} · {t.world.camTrackingHint}
            </span>
            <button
              onClick={() => setFollowActiveCargo(false)}
              className="ml-1 px-1.5 py-0.5 rounded bg-black/25 hover:bg-black/40 text-[10px] font-semibold"
            >
              {t.world.camStopTracking}
            </button>
          </div>
        )}
      </div>

      {/* Event Log Popover */}
      {showEventLog && (
        <div className="absolute top-14 left-3 z-20 w-80 max-h-72 lw-panel rounded-xl shadow-lg p-3 overflow-y-auto">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-[var(--border-subtle)]">
            <span className="text-xs font-semibold">{t.world.eventsTitle}</span>
            <button
              onClick={() => setShowEventLog(false)}
              className="lw-muted hover:text-[var(--text-primary)]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-2">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="text-xs p-2 rounded-lg lw-surface border border-[var(--border-subtle)]"
              >
                <div className="flex items-center justify-between font-mono text-[10px] text-[#168A8A] dark:text-[#4AD1D1]">
                  <span>{ev.type}</span>
                  <span>{ev.timestamp}</span>
                </div>
                <p className="mt-0.5 leading-snug">{ev.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom-Left Compact Dual-District Interactive Mini-Map */}
      <div className="hidden xl:block absolute bottom-3 left-3 z-10 w-64 rounded-xl lw-panel shadow-sm p-2">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] font-semibold">
            {language === 'vi' ? 'Bản đồ thu gọn' : 'Mini-Map'}
          </span>
          <span className="text-[10px] font-mono lw-muted">EXP + IMP</span>
        </div>
        <div className="relative w-full h-24 rounded-lg bg-[#3B6F85]/25 border border-[var(--border-subtle)] overflow-hidden">
          {/* Export District Islands (Left) */}
          <div className="absolute left-[4.9%] top-[1.8%] w-[37.4%] h-[72.1%] rounded bg-[#B8C9B1]/65 dark:bg-[#2A3A31]/85 border border-[#45A56A]/35" />
          <div className="absolute left-[3%] top-[67%] w-[35.5%] h-[29.7%] rounded bg-[#B8C9B1]/65 dark:bg-[#2A3A31]/85 border border-[#45A56A]/35" />
          <span className="absolute left-[4%] bottom-[4%] text-[8px] font-mono font-bold text-[#168A8A] dark:text-[#4AD1D1] pointer-events-none">
            EXPORT
          </span>

          {/* Import District Islands (Right) */}
          <div className="absolute left-[59.6%] top-[1.8%] w-[37.4%] h-[72.1%] rounded bg-[#B8C9B1]/65 dark:bg-[#2A3A31]/85 border border-[#E99A43]/35" />
          <div className="absolute left-[57.7%] top-[67%] w-[35.5%] h-[29.7%] rounded bg-[#B8C9B1]/65 dark:bg-[#2A3A31]/85 border border-[#E99A43]/35" />
          <span className="absolute right-[4%] bottom-[4%] text-[8px] font-mono font-bold text-[#B3691A] dark:text-[#F4B467] pointer-events-none">
            IMPORT
          </span>

          {(['export', 'import'] as DistrictSide[]).flatMap((distSide) => {
            const [ox, , oz] = DISTRICT_OFFSETS[distSide];
            return WORLD_BUILDINGS.map((b) => {
              const leftPct = ((22 - (b.position[2] + oz)) / 106) * 100;
              const topPct = ((b.position[0] + ox + 32) / 66) * 100;
              const isSel = selectedBuildingId === b.id && selectedDistrict === distSide;
              const inRoute = activeRouteDistrictKeys.has(`${distSide}:${b.id}`);
              const distLabel = distSide === 'export' ? t.world.districtExportEn : t.world.districtImportEn;
              return (
                <button
                  key={`${distSide}:${b.id}`}
                  title={`${distLabel} · ${getBuildingName(b.id, language, b.name)}`}
                  onClick={() => selectBuilding(b.id, true, false, distSide)}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform ${
                    isSel
                      ? 'w-2.5 h-2.5 bg-[#17232E] dark:bg-white ring-2 ring-[#E99A43] z-10'
                      : inRoute
                      ? 'w-2 h-2 bg-[#168A8A]'
                      : 'w-1.5 h-1.5 bg-[#526575]/65 hover:bg-[#17232E]'
                  }`}
                />
              );
            });
          })}

          {activeShipment && (
            <div
              title={t.world.activeCargo}
              style={{
                left: `${((22 - miniCargoZ) / 106) * 100}%`,
                top: `${((miniCargoX + 32) / 66) * 100}%`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-sm bg-[#E99A43] border border-white shadow-xs z-20 pointer-events-none"
            />
          )}
        </div>
      </div>

      {/* Collapsible Compact Unified Bottom Control Dock */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center max-w-[95vw]">
        {/* First-time Interactive 3D Camera Controls Hint */}
        {!cameraHintDismissed && (
          <div className="mb-2 flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-[#17232E]/92 text-white text-[11px] font-medium shadow-md border border-white/15">
            <Orbit className="w-3.5 h-3.5 text-[#E99A43] shrink-0" />
            <span>{t.world.camControlHint}</span>
            <button
              onClick={dismissCameraHint}
              aria-label={t.world.close}
              className="p-0.5 rounded hover:bg-white/15 text-white/75 hover:text-white"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        <button
          onClick={() => setDockCollapsed((c) => !c)}
          className="flex items-center gap-1.5 px-3 py-1 rounded-t-lg lw-panel border-b-0 text-[11px] font-medium lw-muted hover:text-[var(--text-primary)] shadow-xs"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              <span>{language === 'vi' ? 'Hiện bảng điều khiển' : 'Show Controls'}</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              <span>{language === 'vi' ? 'Thu gọn' : 'Minimize'}</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="lw-panel rounded-xl shadow-lg px-3.5 py-2 flex flex-col gap-2 w-[min(860px,94vw)]">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={togglePlay}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#17232E] dark:bg-[#168A8A] text-white text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>{t.world.pause}</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>{t.world.play}</span>
                    </>
                  )}
                </button>
                <button
                  onClick={stepSimulationForward}
                  title={t.world.stepForward}
                  className="p-1.5 rounded-lg border border-[var(--border-subtle)] lw-surface lw-muted hover:text-[var(--text-primary)]"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
                <button
                  onClick={resetSimulation}
                  title={t.world.reset}
                  className="p-1.5 rounded-lg border border-[var(--border-subtle)] lw-surface lw-muted hover:text-[var(--text-primary)]"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSimSpeed(simSpeed === 1 ? 2 : 1)}
                  className="px-2 py-1 rounded-lg border border-[var(--border-subtle)] lw-surface text-xs font-mono font-semibold"
                >
                  {simSpeed}x
                </button>
              </div>

              {activeShipment && (
                <div className="flex-1 min-w-[180px] flex flex-col gap-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold truncate">
                      {currentSegment
                        ? language === 'vi' && currentSegment.stageLabelVi
                          ? currentSegment.stageLabelVi
                          : currentSegment.stageLabel
                        : t.statuses[activeShipment.status] ?? activeShipment.status}
                    </span>
                    <span className="font-mono lw-muted tabular-nums ml-2">
                      {Math.round(activeShipment.overallProgress * 100)}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full lw-surface overflow-hidden">
                    <div
                      className="h-full bg-[#168A8A] transition-all duration-150"
                      style={{
                        width: `${Math.round(activeShipment.overallProgress * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setFollowActiveCargo(!followActiveCargo)}
                  title={followActiveCargo ? t.world.camStopTracking : t.world.camTrackShipment}
                  className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    followActiveCargo
                      ? 'bg-[#168A8A] text-white border-[#168A8A]'
                      : 'border-[var(--border-subtle)] lw-surface lw-muted hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">
                    {followActiveCargo ? t.world.camStopTracking : t.world.camTrackShipment}
                  </span>
                </button>
                <button
                  onClick={() => triggerZoom(1)}
                  aria-label={t.world.zoomIn}
                  title={t.world.zoomIn}
                  className="p-1.5 rounded-lg border border-[var(--border-subtle)] lw-surface lw-muted hover:text-[var(--text-primary)]"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={() => triggerZoom(-1)}
                  aria-label={t.world.zoomOut}
                  title={t.world.zoomOut}
                  className="p-1.5 rounded-lg border border-[var(--border-subtle)] lw-surface lw-muted hover:text-[var(--text-primary)]"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  onClick={resetCamera}
                  title={t.world.resetView}
                  className="p-1.5 rounded-lg border border-[var(--border-subtle)] lw-surface lw-muted hover:text-[var(--text-primary)]"
                >
                  <Compass className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Layer Toggle Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[var(--border-subtle)]">
              <div className="flex items-center gap-1 flex-wrap">
                <span className="flex items-center gap-1 text-[11px] font-medium lw-muted mr-1">
                  <Layers className="w-3.5 h-3.5" />
                  {t.world.layers}:
                </span>
                {LAYER_CONTROLS.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => toggleLayer(l.id)}
                    className={`px-2 py-1 rounded-md text-[11px] font-medium border transition-colors whitespace-nowrap ${
                      activeLayers[l.id]
                        ? 'bg-[#168A8A]/18 text-[#168A8A] dark:text-[#4AD1D1] border-[#168A8A]/45 font-semibold'
                        : 'lw-surface lw-muted border-transparent hover:border-[var(--border-subtle)]'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>

              <button
                onClick={() => {
                  if (activeShipment) setLabIncoterm(activeShipment.incoterm);
                  setActiveNav('flow_lab');
                }}
                className="text-[11px] font-semibold text-[#168A8A] dark:text-[#4AD1D1] hover:underline whitespace-nowrap"
              >
                {incotermRule.code} · {t.world.openLab} →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Live Shipment Inspector & Timeline Drawer */}
      {shipmentInspectorOpen && activeShipment && !selectedBuilding && (
        <aside className="absolute top-16 right-3 bottom-24 z-20 w-[min(390px,92vw)] lw-panel rounded-xl shadow-xl flex flex-col overflow-hidden">
          <div className="px-4 py-3 lw-surface border-b border-[var(--border-subtle)] flex items-start justify-between gap-3">
            <div>
              <div className="text-[11px] font-mono font-semibold text-[#E99A43] flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5" />
                <span>{activeShipment.id} · {activeShipment.incoterm}</span>
              </div>
              <h2 className="text-sm font-bold mt-0.5">{activeShipment.title}</h2>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setFollowActiveCargo(!followActiveCargo)}
                title={followActiveCargo ? t.world.camStopTracking : t.world.camTrackShipment}
                className={`flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                  followActiveCargo
                    ? 'bg-[#168A8A] text-white'
                    : 'lw-panel border border-[var(--border-subtle)] lw-muted hover:text-[var(--text-primary)]'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>{followActiveCargo ? t.world.camStopTracking : t.world.camTrackShipment}</span>
              </button>
              <button
                onClick={() => setShipmentInspectorOpen(false)}
                aria-label={t.world.close}
                className="p-1.5 rounded-lg lw-muted hover:text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-2.5 rounded-lg bg-[#168A8A]/10 border border-[#168A8A]/30">
                <div className="text-[10px] font-semibold uppercase tracking-wide text-[#168A8A] dark:text-[#4AD1D1]">
                  {t.world.statusLabel}
                </div>
                <div className="text-xs font-bold mt-0.5">
                  {t.statuses[activeShipment.status] ?? activeShipment.status}
                </div>
              </div>
              <div className="p-2.5 rounded-lg lw-surface border border-[var(--border-subtle)]">
                <div className="text-[10px] font-semibold uppercase tracking-wide lw-muted">
                  {t.world.containerLabel}
                </div>
                <div className="text-xs font-bold mt-0.5">
                  {activeShipment.containerType} · {activeShipment.transportMode.toUpperCase()}
                </div>
              </div>
            </div>

            {activeShipment.activeException && (
              <div className="p-2.5 rounded-lg bg-[#D9534D]/15 border border-[#D9534D]/40 text-[#D9534D] dark:text-[#F28B86] font-semibold">
                {activeShipment.activeException}
              </div>
            )}

            <div className="p-3 rounded-lg bg-[#E99A43]/12 border border-[#E99A43]/40 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-[10px] uppercase tracking-wide font-semibold text-[#B3691A] dark:text-[#F4B467]">
                    {t.world.currentNode}
                  </div>
                  <div className="font-bold text-xs mt-0.5">
                    {getBuildingName(activeShipment.currentLocation, language, BUILDING_MAP[activeShipment.currentLocation].name)}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#E99A43] shrink-0" />
                <div className="text-right">
                  <div className="text-[10px] uppercase tracking-wide font-semibold text-[#B3691A] dark:text-[#F4B467]">
                    {t.world.nextNode}
                  </div>
                  <div className="font-bold text-xs mt-0.5">
                    {activeShipment.nextDestination
                      ? getBuildingName(activeShipment.nextDestination, language, BUILDING_MAP[activeShipment.nextDestination].name)
                      : t.statuses.Delivered}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2 rounded-lg lw-surface">
                <div className="text-[10px] lw-muted">Weight</div>
                <div className="font-mono font-semibold">{activeShipment.weightKg.toLocaleString()} kg</div>
              </div>
              <div className="p-2 rounded-lg lw-surface">
                <div className="text-[10px] lw-muted">{t.world.daysLabel}</div>
                <div className="font-mono font-semibold">{activeShipment.estimatedDays} {t.world.daysUnit}</div>
              </div>
              <div className="p-2 rounded-lg lw-surface">
                <div className="text-[10px] lw-muted">{t.world.costLabel}</div>
                <div className="font-mono font-semibold">${activeShipment.estimatedCostUsd.toLocaleString()}</div>
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--border-subtle)]">
              <h3 className="font-bold mb-2.5">{t.world.timeline}</h3>
              <div className="space-y-2">
                {segments.map((seg, idx) => {
                  const isDone =
                    activeShipment.status === 'Delivered' ||
                    idx < activeShipment.currentSegmentIndex;
                  const isActive =
                    activeShipment.status !== 'Delivered' &&
                    idx === activeShipment.currentSegmentIndex;
                  const pct = isDone
                    ? 100
                    : isActive
                    ? Math.round(activeShipment.segmentProgress * 100)
                    : 0;

                  return (
                    <button
                      key={`${seg.from}-${seg.to}-${idx}`}
                      onClick={() => jumpToSegment(idx)}
                      className={`w-full text-left p-2.5 rounded-lg border transition-colors ${
                        isActive
                          ? 'bg-[#E99A43]/15 border-[#E99A43]'
                          : isDone
                          ? 'bg-[#45A56A]/12 border-[#45A56A]/35'
                          : 'lw-surface border-transparent hover:border-[var(--border-subtle)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {isDone ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#45A56A] shrink-0" />
                          ) : isActive ? (
                            <Clock className="w-3.5 h-3.5 text-[#E99A43] shrink-0" />
                          ) : (
                            <span className="w-3.5 h-3.5 rounded-full border border-[var(--border-subtle)] shrink-0" />
                          )}
                          <div className="min-w-0">
                            <div className="font-semibold truncate">
                              {language === 'vi' && seg.stageLabelVi ? seg.stageLabelVi : seg.stageLabel}
                            </div>
                            <div className="text-[10px] lw-muted truncate">
                              {getBuildingShort(seg.from, language, BUILDING_MAP[seg.from].shortName)} →{' '}
                              {getBuildingShort(seg.to, language, BUILDING_MAP[seg.to].shortName)}
                            </div>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono lw-muted shrink-0">{pct}%</span>
                      </div>
                      <div className="mt-1.5 h-1 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-150 ${
                            isDone ? 'bg-[#45A56A]' : 'bg-[#E99A43]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="p-3 lw-surface border-t border-[var(--border-subtle)] flex items-center gap-2">
            <button
              onClick={togglePlay}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#17232E] dark:bg-[#168A8A] text-white text-xs font-semibold"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? t.world.pause : t.world.play}</span>
            </button>
            <button
              onClick={resetSimulation}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg lw-panel text-xs font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.world.reset}</span>
            </button>
          </div>
        </aside>
      )}

      {/* Contextual Right Building Inspector Panel */}
      {selectedBuilding && (
        <aside className="absolute top-16 right-3 bottom-24 z-20 w-[min(370px,92vw)] lw-panel rounded-xl shadow-xl flex flex-col overflow-hidden">
          <div className="px-4 py-3 lw-surface border-b border-[var(--border-subtle)] flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                <span
                  className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase ${
                    selectedDistrict === 'export'
                      ? 'bg-[#168A8A]/15 text-[#168A8A] dark:text-[#4AD1D1]'
                      : 'bg-[#E99A43]/18 text-[#9E5B13] dark:text-[#F4B467]'
                  }`}
                >
                  {selectedDistrict === 'export'
                    ? `${t.world.districtExportEn} · ${t.world.districtExportVi}`
                    : `${t.world.districtImportEn} · ${t.world.districtImportVi}`}
                </span>
              </div>
              <div className="text-[11px] font-medium text-[#168A8A] dark:text-[#4AD1D1] flex items-center gap-1.5">
                <MapPin className="w-3 h-3 shrink-0" />
                <span className="truncate">{getBuildingDistrict(selectedBuilding.id, language, selectedBuilding.districtLabel)}</span>
              </div>
              <h2 className="text-base font-bold mt-0.5">
                {getBuildingName(selectedBuilding.id, language, selectedBuilding.name)}
              </h2>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => focusCameraOnBuilding(selectedBuilding.id, selectedDistrict)}
                title={t.world.camFocusBuilding}
                className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#168A8A]/15 text-[#168A8A] dark:text-[#4AD1D1] hover:bg-[#168A8A]/25 text-[11px] font-semibold transition-colors"
              >
                <Focus className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.world.camFocusBuilding}</span>
              </button>
              <button
                onClick={() => selectBuilding(null, false)}
                aria-label={t.world.close}
                className="p-1.5 rounded-lg lw-muted hover:text-[var(--text-primary)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
            <div>
              <h3 className="font-semibold mb-1">{language === 'vi' ? 'Chức năng Vận hành' : 'Operational Function'}</h3>
              <p className="lw-muted leading-relaxed">
                {getBuildingSummary(selectedBuilding.id, language, selectedBuilding.functionSummary)}
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-1">{t.world.buildingRole}</h3>
              <p className="lw-muted leading-relaxed">
                {getBuildingRole(selectedBuilding.id, language, selectedBuilding.supplyChainRole)}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[var(--border-subtle)]">
              <div>
                <h4 className="font-semibold mb-1">{t.world.buildingInbound}</h4>
                <ul className="space-y-1 lw-muted">
                  {selectedBuilding.cargoFlows.inbound.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-1">{t.world.buildingOutbound}</h4>
                <ul className="space-y-1 lw-muted">
                  {selectedBuilding.cargoFlows.outbound.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--border-subtle)]">
              <h4 className="font-semibold mb-1.5">{t.world.buildingStakeholders}</h4>
              <div className="lw-muted">{selectedBuilding.stakeholders.join(' · ')}</div>
            </div>

            <div className="pt-2 border-t border-[var(--border-subtle)]">
              <h4 className="font-semibold mb-1.5">{t.world.buildingDocs}</h4>
              <ul className="space-y-1 lw-muted">
                {selectedBuilding.documents.map((doc) => (
                  <li key={doc} className="flex items-center gap-1.5">
                    <FileText className="w-3 h-3 text-[#168A8A] shrink-0" />
                    <span>{doc}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2 border-t border-[var(--border-subtle)]">
              <h4 className="font-semibold mb-1.5">{t.world.buildingEquip}</h4>
              <div className="lw-muted">{selectedBuilding.equipment.join(' · ')}</div>
            </div>
          </div>

          <div className="p-3 lw-surface border-t border-[var(--border-subtle)] flex flex-wrap gap-2">
            <button
              onClick={() => openKnowledgeTopic(selectedBuilding.relatedKnowledgeId)}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#17232E] dark:bg-[#168A8A] text-white text-xs font-medium whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{t.world.openAcademy}</span>
            </button>
            <button
              onClick={() => setActiveNav('academy')}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg lw-panel text-xs font-medium whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Docs</span>
            </button>
            {selectedBuilding.relatedIncidentId && (
              <button
                onClick={() => openIncidentScenario(selectedBuilding.relatedIncidentId!)}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#E99A43]/20 border border-[#E99A43]/50 text-[#9E5B13] dark:text-[#F4B467] text-xs font-semibold"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>{t.world.openIncident}</span>
              </button>
            )}
          </div>
        </aside>
      )}
    </div>
  );
};
