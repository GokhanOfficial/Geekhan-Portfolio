import { useEffect, useRef, useState } from "react";
import { MoveHorizontal, Pause, Play, RotateCcw } from "lucide-react";
import { useLang } from "@/lib/lang";
import type { mountAnatomy } from "@/lib/anatomy";

type Controller = ReturnType<typeof mountAnatomy>;

let brain: ArrayBuffer | undefined;

async function loadBrainGeometry(signal: AbortSignal) {
  if (brain) return brain;
  const response = await fetch("/anatomy/brain.bin", { signal });
  if (!response.ok) throw new Error("Missing geometry");
  brain = await response.arrayBuffer();
  return brain;
}

export function Anatomy() {
  const tr = useLang().lang === "tr";
  const canvas = useRef<HTMLCanvasElement>(null);
  const plate = useRef<HTMLElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const scene = useRef<Controller | null>(null);
  const drag = useRef<{ x: number; y: number; active: boolean; pointerId: number } | null>(null);
  const [moved, setMoved] = useState(false);
  const [state, setState] = useState<"loading" | "ready" | "fallback">("loading");
  const ready = state === "ready";
  const [paused, setPaused] = useState(true);

  useEffect(() => {
    const target = canvas.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => setPaused(reduce.matches);
    motion();
    reduce.addEventListener("change", motion);

    const controller = new AbortController();
    const { signal } = controller;
    let loading = false;
    let restoreTimer: ReturnType<typeof setTimeout> | null = null;

    function fallback() {
      controller.abort();
      setMoved(false);
      if (restoreTimer) {
        clearTimeout(restoreTimer);
        restoreTimer = null;
      }
      scene.current?.dispose();
      scene.current = null;
      setState("fallback");
    }

    async function init() {
      if (import.meta.env.SSR || loading) return;
      loading = true;
      // A browser may expose the WebGL2 type but refuse a context. Probe the
      // actual canvas before downloading either the renderer or the MRI mesh.
      const gl = target.getContext("webgl2", {
        alpha: true,
        antialias: window.devicePixelRatio < 1.5,
        powerPreference: "low-power",
      });
      if (!gl) return fallback();
      const [{ mountAnatomy }, data] = await Promise.all([
        import("@/lib/anatomy"),
        loadBrainGeometry(signal),
      ]);
      loading = false;
      if (signal.aborted || gl.isContextLost()) return;
      const ctrl = mountAnatomy(gl, target, data, layer.current!, plate.current!);
      scene.current = ctrl;
      if (ctrl.software) setPaused(true);
      setState("ready");
    }

    function onContextLost(e: Event) {
      e.preventDefault();
      scene.current?.pauseForContextLoss();
      if (restoreTimer) clearTimeout(restoreTimer);
      restoreTimer = setTimeout(() => {
        if (!signal.aborted) fallback();
      }, 4000);
    }

    function onContextRestored() {
      if (restoreTimer) {
        clearTimeout(restoreTimer);
        restoreTimer = null;
      }
      try {
        if (scene.current) scene.current.restoreAfterContextLoss();
        else start();
      } catch {
        fallback();
      }
    }

    function start() {
      void init().catch(() => {
        if (!signal.aborted) fallback();
      });
    }

    target.addEventListener("webglcontextlost", onContextLost, { signal });
    target.addEventListener("webglcontextrestored", onContextRestored, { signal });
    if (typeof WebGL2RenderingContext === "undefined") fallback();
    else start();

    return () => {
      controller.abort();
      if (restoreTimer) clearTimeout(restoreTimer);
      reduce.removeEventListener("change", motion);
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    scene.current?.play(!paused);
  }, [ready, paused]);

  const label = tr ? "Beyin, omurilik ve sinirler" : "Brain, spinal cord and nerves";
  const hintId = "anatomy-hint";

  function rotate(x: number, y: number) {
    setMoved(true);
    scene.current?.rotate(x, y);
  }

  return (
    <>
      <div ref={layer} className="anatomy-layer" data-state={state} data-paused={paused}>
        <div className="anatomy-viewport">
          <canvas aria-hidden="true" ref={canvas} />
        </div>
        <div className="plate-notes" aria-hidden="true">
          <span>
            <em>{tr ? "Omurilik" : "Spinal cord"}</em>
          </span>
          <span>
            <em>{tr ? "Sinir kökleri" : "Nerve roots"}</em>
          </span>
          <span>
            <em>{tr ? "Lomber pleksus" : "Lumbar plexus"}</em>
          </span>
        </div>
      </div>
      <div className="motion-rail">
        <button
          type="button"
          className="round motion-toggle"
          onClick={() => setPaused(!paused)}
          aria-pressed={paused}
          aria-label={
            paused
              ? tr
                ? "Hareketi başlat"
                : "Play motion"
              : tr
                ? "Hareketi durdur"
                : "Pause motion"
          }
        >
          {paused ? <Play size={14} /> : <Pause size={14} />}
        </button>
      </div>
      <figure ref={plate} className="anatomy" aria-label={ready ? label : undefined}>
        <svg className="draft" viewBox="0 0 528 500" aria-hidden="true">
          <g fill="none" stroke="currentColor">
            <circle cx="264" cy="205" r="189" />
            <circle cx="264" cy="205" r="199" strokeDasharray="1 5" />
            <path d="M264 0V500M26 205H502" strokeDasharray="4 5" />
            <path d="M66 49h12m-6 -6v12M452 49h12m-6 -6v12M66 392h12m-6 -6v12M452 392h12m-6 -6v12" />
          </g>
        </svg>
        {!ready && (
          <img
            className="still"
            src="/anatomy/print.webp"
            width="959"
            height="908"
            decoding="async"
            alt={label}
          />
        )}
        <div
          className="rotate-area"
          aria-hidden={ready ? undefined : true}
          aria-label={ready ? label : undefined}
          aria-roledescription={
            ready ? (tr ? "etkileşimli 3B model" : "interactive 3D model") : undefined
          }
          aria-describedby={ready ? hintId : undefined}
          role={ready ? "group" : undefined}
          tabIndex={ready ? 0 : -1}
          onPointerDown={(e) => {
            if (!ready || !e.isPrimary || e.button !== 0) return;
            const immediate = e.pointerType !== "touch";
            if (immediate) e.currentTarget.setPointerCapture(e.pointerId);
            drag.current = {
              x: e.clientX,
              y: e.clientY,
              active: immediate,
              pointerId: e.pointerId,
            };
          }}
          onLostPointerCapture={() => {
            drag.current = null;
          }}
          onPointerCancel={() => {
            drag.current = null;
          }}
          onPointerUp={() => {
            drag.current = null;
          }}
          onPointerMove={(e) => {
            const current = drag.current;
            if (!current || !e.isPrimary || e.pointerId !== current.pointerId) return;
            const dx = e.clientX - current.x;
            const dy = e.clientY - current.y;
            if (!current.active) {
              // Defer capture on touch until horizontal drag intent is clear so vertical scroll works naturally.
              if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
              if (Math.abs(dy) > Math.abs(dx)) {
                drag.current = null;
                return;
              }
              current.active = true;
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                /* Pointer capture optional on synthetic events. */
              }
            }
            rotate(dx * 0.009, dy * 0.003);
            current.x = e.clientX;
            current.y = e.clientY;
          }}
          onKeyDown={(e) => {
            if (!ready) return;
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              rotate(e.key === "ArrowLeft" ? -0.22 : 0.22, 0);
            } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
              e.preventDefault();
              rotate(0, e.key === "ArrowUp" ? -0.08 : 0.08);
            } else if (e.key === "Home" || e.key === "0") {
              e.preventDefault();
              scene.current?.reset();
              setMoved(false);
            }
          }}
        />
        <svg className="callouts" viewBox="0 0 528 500" aria-hidden="true" opacity={moved ? 0 : 1}>
          <path d="M171 143L92 91H15 M343 237L410 265H510 M268 284L175 335H20" />
          <circle cx="171" cy="143" r="4" />
          <circle cx="343" cy="237" r="4" />
          <circle cx="268" cy="284" r="4" />
          <text x="15" y="82">
            {tr ? "Beyin" : "Brain"}
          </text>
          <text x="510" y="256" textAnchor="end">
            {tr ? "Beyincik" : "Cerebellum"}
          </text>
          <text x="20" y="326">
            {tr ? "Beyin sapı" : "Brainstem"}
          </text>
        </svg>
        {ready && (
          <figcaption id={hintId}>
            {moved ? (
              <button
                type="button"
                onClick={() => {
                  scene.current?.reset();
                  setMoved(false);
                }}
              >
                <RotateCcw size={16} />
                {tr ? "Sıfırla" : "Reset"}
              </button>
            ) : (
              <span>
                <MoveHorizontal size={18} />
                {tr ? "Sürükleyerek döndür" : "Drag to rotate"}
              </span>
            )}
          </figcaption>
        )}
      </figure>
    </>
  );
}
