import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Anchor,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  Bell,
  BookOpen,
  CheckCircle2,
  Clock,
  Compass,
  Crosshair,
  Eye,
  Factory,
  FileText,
  Focus,
  Globe,
  Leaf,
  MapPin,
  Maximize2,
  Minimize2,
  Orbit,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Play,
  RotateCcw,
  Route,
  Search,
  SkipForward,
  Truck,
  Warehouse,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { computeShipmentEmissions } from '../data/greenLogisticsData';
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
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [showEventLog, setShowEventLog] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const selectedBuildingId = useLogiStore((s) => s.selectedBuildingId);
  const selectedDistrict = useLogiStore((s) => s.selectedDistrict);
  const selectBuilding = useLogiStore((s) => s.selectBuilding);
  const focusCameraOnBuilding = useLogiStore((s) => s.focusCameraOnBuilding);
  const activeLayers = useLogiStore((s) => s.activeLayers);
  const toggleLayer = useLogiStore((s) => s.toggleLayer);
  const greenMode = useLogiStore((s) => s.greenMode);
  const toggleGreenMode = useLogiStore((s) => s.toggleGreenMode);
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

  const LAYER_CONTROLS: { id: VisualizationLayer; shortLabel: string; fullLabel: string }[] = [
    { id: 'cargoFlow', shortLabel: t.world.sidebarLayersShort.cargoFlow, fullLabel: t.world.layerCargo },
    { id: 'costAllocation', shortLabel: t.world.sidebarLayersShort.costAllocation, fullLabel: t.world.layerCost },
    { id: 'riskTransfer', shortLabel: t.world.sidebarLayersShort.riskTransfer, fullLabel: t.world.layerRisk },
    { id: 'documents', shortLabel: t.world.sidebarLayersShort.documents, fullLabel: t.world.layerDocs },
    { id: 'emissions', shortLabel: t.world.sidebarLayersShort.emissions, fullLabel: t.world.layerEmissions },
    { id: 'labels', shortLabel: t.world.sidebarLayersShort.labels, fullLabel: t.world.layerLabels },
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
  const emissionsMetrics = activeShipment
    ? computeShipmentEmissions(activeShipment, greenMode)
    : null;

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, []);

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
    icon: React.ReactNode;
  }[] = [
    { id: 'overview', label: t.world.camPresets.overview, icon: <Compass className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'export', label: t.world.camPresets.export, icon: <ArrowUpRight className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'import', label: t.world.camPresets.import, icon: <ArrowDownLeft className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'top', label: t.world.camPresets.top, icon: <Eye className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'port', label: t.world.camPresets.port, icon: <Anchor className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'factory', label: t.world.camPresets.factory, icon: <Factory className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'warehouse', label: t.world.camPresets.warehouse, icon: <Warehouse className="w-3.5 h-3.5 shrink-0" /> },
    { id: 'transport', label: t.world.camPresets.transport, icon: <Truck className="w-3.5 h-3.5 shrink-0" /> },
  ];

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
      className="relative flex-1 min-h-0 w-full h-full overflow-hidden select-none"
    >
      {/* Full-viewport 3D World */}
      <LogiWorldCanvas />

      {/* Left Vertical Collapsible Control Sidebar */}
      {sidebarCollapsed ? (
        <aside className="absolute top-3 left-3 z-20 w-12 max-h-[calc(100%-1.5rem)] lw-panel backdrop-blur-md rounded-xl shadow-lg p-1.5 flex flex-col items-center gap-1.5 overflow-y-auto">
          <button
            onClick={() => setSidebarCollapsed(false)}
            aria-label={t.world.toolbarExpand}
            title={t.world.toolbarExpand}
            className="w-9 h-9 rounded-lg flex items-center justify-center lw-surface border border-[var(--border-subtle)] hover:border-[#168A8A] text-[var(--text-primary)] transition-colors shrink-0"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>

          {activeShipment && (
            <button
              onClick={() => setShipmentInspectorOpen(!shipmentInspectorOpen)}
              title={`${activeShipment.id} · ${t.world.inspector}`}
              aria-label={t.world.inspector}
              className={`w-9 h-9 rounded-lg flex items-center justify-center border transition-colors shrink-0 ${
                shipmentInspectorOpen
                  ? 'bg-[#17232E] text-white border-[#17232E] dark:bg-[#168A8A] dark:border-[#168A8A]'
                  : 'lw-surface border-[var(--border-subtle)] text-[#9E5B13] dark:text-[#F4B467] hover:border-[#E99A43]'
              }`}
            >
              <Package className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={toggleGreenMode}
            title={t.world.greenModeLabel}
            aria-label={t.world.greenModeLabel}
            className={`w-9 h-9 rounded-lg flex items-center justify-center border transition-colors shrink-0 ${
              greenMode
                ? 'bg-[#3E9B63] text-white border-[#3E9B63]'
                : 'lw-surface border-[var(--border-subtle)] lw-muted hover:border-[#3E9B63]'
            }`}
          >
            <Leaf className="w-4 h-4" />
          </button>

          <button
            onClick={() => toggleLayer('emissions')}
            title={t.world.co2HeatmapBtn}
            aria-label={t.world.co2HeatmapBtn}
            className={`w-9 h-9 rounded-lg flex items-center justify-center border transition-colors shrink-0 ${
              activeLayers.emissions
                ? 'bg-[#D98A3C] text-white border-[#D98A3C]'
                : 'lw-surface border-[var(--border-subtle)] lw-muted hover:border-[#D98A3C]'
            }`}
          >
            <Zap className="w-4 h-4" />
          </button>

          <div className="w-6 h-px bg-[var(--border-subtle)] my-0.5 shrink-0" />

          {presetItems.slice(0, 3).map((preset) => {
            const isActive = activeCameraPreset === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => applyCameraPreset(preset.id)}
                title={preset.label}
                aria-label={preset.label}
                className={`w-9 h-9 rounded-lg flex items-center justify-center border transition-colors shrink-0 ${
                  isActive
                    ? 'bg-[#17232E] text-white border-[#17232E] dark:bg-[#168A8A] dark:border-[#168A8A]'
                    : 'border-transparent lw-muted hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
                }`}
              >
                {preset.icon}
              </button>
            );
          })}

          <div className="w-6 h-px bg-[var(--border-subtle)] my-0.5 shrink-0" />

          <button
            onClick={() => triggerZoom(1)}
            title={t.world.zoomIn}
            aria-label={t.world.zoomIn}
            className="w-9 h-9 rounded-lg flex items-center justify-center lw-muted hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors shrink-0"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => triggerZoom(-1)}
            title={t.world.zoomOut}
            aria-label={t.world.zoomOut}
            className="w-9 h-9 rounded-lg flex items-center justify-center lw-muted hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors shrink-0"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={resetCamera}
            title={t.world.resetView}
            aria-label={t.world.resetView}
            className="w-9 h-9 rounded-lg flex items-center justify-center lw-muted hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowEventLog((v) => !v)}
            title={t.world.eventsTitle}
            aria-label={t.world.eventsTitle}
            className={`relative w-9 h-9 rounded-lg flex items-center justify-center border transition-colors shrink-0 ${
              showEventLog
                ? 'bg-[#17232E] text-white border-[#17232E] dark:bg-[#168A8A] dark:border-[#168A8A]'
                : 'border-transparent lw-muted hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
            }`}
          >
            <Bell className="w-4 h-4" />
            {events.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[#E99A43] text-[#17232E] text-[9px] font-bold flex items-center justify-center tabular-nums">
                {events.length > 9 ? '9+' : events.length}
              </span>
            )}
          </button>
          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? t.world.exitFullscreen : t.world.fullscreen}
            aria-label={isFullscreen ? t.world.exitFullscreen : t.world.fullscreen}
            className="w-9 h-9 rounded-lg flex items-center justify-center lw-muted hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors shrink-0"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </aside>
      ) : (
        <aside className="absolute top-3 left-3 bottom-3 z-20 w-[272px] max-w-[calc(100vw-1.5rem)] lw-panel backdrop-blur-md rounded-xl shadow-lg flex flex-col overflow-hidden">
          {/* Sidebar Header */}
          <div className="px-3 py-2 lw-surface border-b border-[var(--border-subtle)] flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5 min-w-0">
              <Route className="w-4 h-4 text-[#168A8A] shrink-0" />
              <span className="text-xs font-bold tracking-tight truncate">
                {t.world.viewHeading}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => setShowEventLog((v) => !v)}
                title={t.world.eventsTitle}
                className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-semibold transition-colors ${
                  showEventLog
                    ? 'bg-[#17232E] text-white border-[#17232E] dark:bg-[#168A8A] dark:border-[#168A8A]'
                    : 'lw-panel border-[var(--border-subtle)] lw-muted hover:text-[var(--text-primary)]'
                }`}
              >
                <Bell className="w-3 h-3 shrink-0" />
                <span className="tabular-nums">{events.length}</span>
              </button>
              <button
                onClick={() => setSidebarCollapsed(true)}
                aria-label={t.world.toolbarCollapse}
                title={t.world.toolbarCollapse}
                className="p-1.5 rounded-lg lw-muted hover:text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] transition-colors"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Sidebar Body */}
          <div className="flex-1 min-h-0 overflow-y-auto p-2.5 space-y-3">
            {/* Section 1: Shipment & Green Mode */}
            <section className="space-y-2">
              <select
                aria-label={t.world.shipmentSelector}
                value={activeShipmentId}
                onChange={(e) => selectShipment(e.target.value)}
                className="w-full text-xs font-semibold lw-surface border border-[var(--border-subtle)] rounded-lg px-2 py-1.5 focus:outline-none focus:border-[#168A8A] cursor-pointer"
              >
                {shipments.map((s) => (
                  <option key={s.id} value={s.id} className="bg-[var(--bg-panel)] text-[var(--text-primary)]">
                    {s.id} · {s.title}
                  </option>
                ))}
              </select>

              {activeShipment && (
                <div className="flex items-center gap-1.5">
                  <select
                    aria-label={t.world.incotermLabel}
                    title={t.world.incotermLabel}
                    value={activeShipment.incoterm}
                    onChange={(e) =>
                      updateActiveShipmentIncoterm(e.target.value as IncotermCode)
                    }
                    className="font-mono text-xs font-bold text-[#168A8A] dark:text-[#4AD1D1] bg-[#168A8A]/12 border border-[#168A8A]/35 px-2 py-1 rounded-lg focus:outline-none cursor-pointer shrink-0"
                  >
                    {INCOTERM_CODES.map((code) => (
                      <option key={code} value={code} className="bg-[var(--bg-panel)] text-[var(--text-primary)]">
                        {code}
                      </option>
                    ))}
                  </select>

                  <button
                    onClick={() => setShipmentInspectorOpen(!shipmentInspectorOpen)}
                    title={t.world.inspector}
                    className={`flex-1 min-w-0 flex items-center justify-between gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                      shipmentInspectorOpen
                        ? 'bg-[#17232E] text-white border-[#17232E] dark:bg-[#168A8A] dark:border-[#168A8A]'
                        : 'bg-[#E99A43]/15 text-[#9E5B13] dark:text-[#F4B467] border-[#E99A43]/35 hover:bg-[#E99A43]/25'
                    }`}
                  >
                    <span className="flex items-center gap-1 min-w-0">
                      <Package className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {t.statuses[activeShipment.status] ?? activeShipment.status}
                      </span>
                    </span>
                  </button>
                </div>
              )}

              <button
                onClick={toggleGreenMode}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg text-[11px] font-semibold border transition-colors text-left ${
                  greenMode
                    ? 'bg-[#3E9B63]/18 text-[#226B41] dark:text-[#6EE7A8] border-[#3E9B63]/60'
                    : 'lw-surface lw-muted border-[var(--border-subtle)] hover:border-[#3E9B63]/50'
                }`}
              >
                <span className="flex items-center gap-1.5 min-w-0 leading-snug">
                  <Leaf className="w-3.5 h-3.5 shrink-0 text-[#3E9B63] dark:text-[#6EE7A8]" />
                  <span>{greenMode ? t.world.greenModeLabel : t.world.tradModeLabel}</span>
                </span>
                <span
                  className={`font-mono text-[10px] px-1.5 py-0.5 rounded shrink-0 ${
                    greenMode
                      ? 'bg-[#3E9B63] text-white'
                      : 'bg-black/10 dark:bg-white/10 lw-muted'
                  }`}
                >
                  {greenMode ? 'ON' : 'OFF'}
                </span>
              </button>
            </section>

            {/* Section 2: Emissions & Energy (GLEC v3) */}
            {activeShipment && emissionsMetrics && (
              <section className="pt-2.5 border-t border-[var(--border-subtle)] space-y-2">
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold">
                    <Zap className="w-3.5 h-3.5 text-[#3E9B63] shrink-0" />
                    <span className="leading-tight">{t.world.emissionsHudTitle}</span>
                  </div>
                  <button
                    onClick={() => toggleLayer('emissions')}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                      activeLayers.emissions
                        ? 'bg-[#3E9B63] text-white border-[#3E9B63]'
                        : 'lw-surface lw-muted border-[var(--border-subtle)] hover:border-[#3E9B63]'
                    }`}
                  >
                    {activeLayers.emissions ? t.world.co2HeatmapActive : t.world.co2HeatmapBtn}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-1.5 text-center">
                  <div className="px-1.5 py-2 rounded-lg lw-surface border border-[var(--border-subtle)] flex flex-col justify-between">
                    <div className="text-[10px] leading-tight lw-muted">
                      {t.world.emissionsCo2}
                    </div>
                    <div className="text-xs font-mono font-bold tabular-nums mt-1">
                      {emissionsMetrics.totalKgCO2e.toLocaleString()}
                    </div>
                  </div>
                  <div className="px-1.5 py-2 rounded-lg lw-surface border border-[var(--border-subtle)] flex flex-col justify-between">
                    <div className="text-[10px] leading-tight lw-muted">
                      {t.world.emissionsEnergy}
                    </div>
                    <div className="text-xs font-mono font-bold tabular-nums mt-1">
                      {emissionsMetrics.totalEnergyMJ.toLocaleString()}
                    </div>
                  </div>
                  <div className="px-1.5 py-2 rounded-lg lw-surface border border-[var(--border-subtle)] flex flex-col justify-between">
                    <div className="text-[10px] leading-tight lw-muted">
                      {t.world.emissionsSaved}
                    </div>
                    <div className="text-xs font-mono font-bold tabular-nums mt-1 text-[#3E9B63] dark:text-[#6EE7A8]">
                      {greenMode ? `-${emissionsMetrics.greenReductionPercent}%` : '0%'}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Section 3: Camera & Display Layers */}
            <section className="pt-2.5 border-t border-[var(--border-subtle)] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider lw-muted">
                  {t.world.toolbarViewsGroup}
                </span>
                <div
                  title={cameraTelemetry.isInteracting ? t.world.camRotating : t.world.camRotateIndicator}
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono tabular-nums border ${
                    cameraTelemetry.isInteracting
                      ? 'bg-[#168A8A]/18 text-[#168A8A] dark:text-[#4AD1D1] border-[#168A8A]/50 font-semibold'
                      : 'lw-surface lw-muted border-transparent'
                  }`}
                >
                  <Orbit className="w-3 h-3 shrink-0" />
                  <span>{cameraTelemetry.azimuthDeg}°·{cameraTelemetry.elevationDeg}°</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1">
                {presetItems.map((preset) => {
                  const isActive = activeCameraPreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      onClick={() => applyCameraPreset(preset.id)}
                      className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-medium border transition-colors ${
                        isActive
                          ? 'bg-[#17232E] text-white border-[#17232E] dark:bg-[#168A8A] dark:border-[#168A8A]'
                          : 'lw-surface border-transparent lw-muted hover:text-[var(--text-primary)] hover:border-[var(--border-subtle)]'
                      }`}
                    >
                      {preset.icon}
                      <span className="leading-tight text-left">{preset.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Quick Camera Utilities + Node Highlight Search */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => triggerZoom(1)}
                  aria-label={t.world.zoomIn}
                  title={t.world.zoomIn}
                  className="flex-1 flex items-center justify-center py-1.5 rounded-lg lw-surface border border-[var(--border-subtle)] lw-muted hover:text-[var(--text-primary)] hover:border-[#168A8A] transition-colors"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => triggerZoom(-1)}
                  aria-label={t.world.zoomOut}
                  title={t.world.zoomOut}
                  className="flex-1 flex items-center justify-center py-1.5 rounded-lg lw-surface border border-[var(--border-subtle)] lw-muted hover:text-[var(--text-primary)] hover:border-[#168A8A] transition-colors"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={focusCameraOnWorld}
                  aria-label={t.world.camFocusWorld}
                  title={t.world.camFocusWorld}
                  className="flex-1 flex items-center justify-center py-1.5 rounded-lg lw-surface border border-[var(--border-subtle)] lw-muted hover:text-[var(--text-primary)] hover:border-[#168A8A] transition-colors"
                >
                  <Globe className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={resetCamera}
                  aria-label={t.world.resetView}
                  title={t.world.resetView}
                  className="flex-1 flex items-center justify-center py-1.5 rounded-lg lw-surface border border-[var(--border-subtle)] lw-muted hover:text-[var(--text-primary)] hover:border-[#168A8A] transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={toggleFullscreen}
                  aria-label={isFullscreen ? t.world.exitFullscreen : t.world.fullscreen}
                  title={isFullscreen ? t.world.exitFullscreen : t.world.fullscreen}
                  className="flex-1 flex items-center justify-center py-1.5 rounded-lg lw-surface border border-[var(--border-subtle)] lw-muted hover:text-[var(--text-primary)] hover:border-[#168A8A] transition-colors"
                >
                  {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                </button>
              </div>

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
                    aria-label={t.world.close}
                    className="lw-muted hover:text-[var(--text-primary)]"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Display Layers Chips */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-bold uppercase tracking-wider lw-muted">
                  {t.world.layers}
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {LAYER_CONTROLS.map((l) => (
                    <button
                      key={l.id}
                      onClick={() => toggleLayer(l.id)}
                      title={l.fullLabel}
                      className={`px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors text-left ${
                        activeLayers[l.id]
                          ? 'bg-[#168A8A]/18 text-[#168A8A] dark:text-[#4AD1D1] border-[#168A8A]/50 font-semibold'
                          : 'lw-surface lw-muted border-transparent hover:border-[var(--border-subtle)]'
                      }`}
                    >
                      {l.shortLabel}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Section 4: Embedded Dual-District Minimap */}
            <section className="pt-2.5 border-t border-[var(--border-subtle)] space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider lw-muted">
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
            </section>
          </div>
        </aside>
      )}

      {/* Active Cargo Follow Indicator Pill (top-right when no right drawer obscures it) */}
      {followActiveCargo && activeShipment && !shipmentInspectorOpen && !selectedBuilding && (
        <div className="absolute top-3 right-3 z-10 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#168A8A] text-white text-[11px] font-medium shadow-md">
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

      {/* Event Log Popover */}
      {showEventLog && (
        <div
          className={`absolute top-3 z-30 w-80 max-w-[calc(100vw-5rem)] max-h-80 lw-panel backdrop-blur-md rounded-xl shadow-xl p-3 overflow-y-auto transition-all duration-200 ${
            sidebarCollapsed ? 'left-[68px]' : 'left-[68px] md:left-[296px]'
          }`}
        >
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-[var(--border-subtle)]">
            <span className="text-xs font-semibold">{t.world.eventsTitle}</span>
            <button
              onClick={() => setShowEventLog(false)}
              aria-label={t.world.close}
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

      {/* Slim Single-Pill Bottom Playback Bar */}
      <div
        className={`absolute bottom-3 right-3 z-10 pointer-events-none flex flex-col items-center transition-all duration-200 ${
          sidebarCollapsed ? 'left-[68px]' : 'left-[68px] md:left-[296px]'
        }`}
      >
        {!cameraHintDismissed && (
          <div className="pointer-events-auto mb-2 flex items-center gap-2.5 px-3 py-1 rounded-full bg-[#17232E]/90 text-white text-[11px] font-medium shadow-md border border-white/15 backdrop-blur-xs">
            <Orbit className="w-3.5 h-3.5 text-[#E99A43] shrink-0" />
            <span>{t.world.camControlHint}</span>
            <button
              onClick={dismissCameraHint}
              aria-label={t.world.close}
              className="p-0.5 rounded-full hover:bg-white/15 text-white/75 hover:text-white"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        <div className="pointer-events-auto lw-panel backdrop-blur-md rounded-full shadow-lg px-2.5 py-1.5 flex items-center gap-2 max-w-full">
          <button
            onClick={togglePlay}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#17232E] dark:bg-[#168A8A] text-white text-xs font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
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
            aria-label={t.world.stepForward}
            className="p-1.5 rounded-full border border-[var(--border-subtle)] lw-surface lw-muted hover:text-[var(--text-primary)] shrink-0"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={resetSimulation}
            title={t.world.reset}
            aria-label={t.world.reset}
            className="p-1.5 rounded-full border border-[var(--border-subtle)] lw-surface lw-muted hover:text-[var(--text-primary)] shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setSimSpeed(simSpeed === 1 ? 2 : 1)}
            className="px-2 py-1 rounded-full border border-[var(--border-subtle)] lw-surface text-xs font-mono font-semibold tabular-nums shrink-0"
          >
            {simSpeed}x
          </button>

          {activeShipment && (
            <div className="hidden sm:flex flex-col gap-0.5 min-w-[140px] w-48 md:w-56 px-1">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-semibold truncate">
                  {currentSegment
                    ? language === 'vi' && currentSegment.stageLabelVi
                      ? currentSegment.stageLabelVi
                      : currentSegment.stageLabel
                    : t.statuses[activeShipment.status] ?? activeShipment.status}
                </span>
                <span className="font-mono lw-muted tabular-nums shrink-0">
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

          <button
            onClick={() => setFollowActiveCargo(!followActiveCargo)}
            title={followActiveCargo ? t.world.camStopTracking : t.world.camTrackShipment}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              followActiveCargo
                ? 'bg-[#168A8A] text-white border-[#168A8A]'
                : 'border-[var(--border-subtle)] lw-surface lw-muted hover:text-[var(--text-primary)]'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden lg:inline">
              {followActiveCargo ? t.world.camStopTracking : t.world.followCargo}
            </span>
          </button>

          <button
            onClick={() => {
              if (activeShipment) setLabIncoterm(activeShipment.incoterm);
              setActiveNav('flow_lab');
            }}
            className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#168A8A]/12 text-[#168A8A] dark:text-[#4AD1D1] text-xs font-semibold hover:bg-[#168A8A]/20 transition-colors whitespace-nowrap shrink-0"
          >
            <span>{incotermRule.code} · {t.world.openLab} →</span>
          </button>
        </div>
      </div>

      {/* Live Shipment Inspector & Timeline Drawer */}
      {shipmentInspectorOpen && activeShipment && !selectedBuilding && (
        <aside className="absolute top-3 right-3 bottom-16 z-20 w-[min(390px,92vw)] lw-panel backdrop-blur-md rounded-xl shadow-xl flex flex-col overflow-hidden">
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
                <div className="font-mono font-semibold tabular-nums">{activeShipment.weightKg.toLocaleString()} kg</div>
              </div>
              <div className="p-2 rounded-lg lw-surface">
                <div className="text-[10px] lw-muted">{t.world.daysLabel}</div>
                <div className="font-mono font-semibold tabular-nums">{activeShipment.estimatedDays} {t.world.daysUnit}</div>
              </div>
              <div className="p-2 rounded-lg lw-surface">
                <div className="text-[10px] lw-muted">{t.world.costLabel}</div>
                <div className="font-mono font-semibold tabular-nums">${activeShipment.estimatedCostUsd.toLocaleString()}</div>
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
                        <span className="text-[10px] font-mono lw-muted tabular-nums shrink-0">{pct}%</span>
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
        <aside className="absolute top-3 right-3 bottom-16 z-20 w-[min(370px,92vw)] lw-panel backdrop-blur-md rounded-xl shadow-xl flex flex-col overflow-hidden">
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
