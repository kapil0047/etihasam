"use client";
/* Three.js objects are mutated inside useFrame by design (React Three Fiber render loop). */
/* eslint-disable react-hooks/immutability */

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import type { GalleryItem } from "@/lib/gallery";
import { BANDS, RING_DIR, RING_IMAGES, ringPanels } from "@/lib/ring-geometry";

export type SceneMode = "ring" | "entering" | "gallery";

type Props = {
  items: GalleryItem[];
  mode: SceneMode;
  anchorRef: RefObject<HTMLDivElement | null>;
  focusSlug: string | null;
  selectedSlug: string | null;
  rotateReq: { n: number; dir: number };
  onReady: () => void;
  onEntered: () => void;
  onSelect: (slug: string) => void;
  onFail: () => void;
};

/* ---- World layout ------------------------------------------------------ */
const S = 8; // ring outer diameter in world units (outer edge radius ≈ 4)
const DEG = Math.PI / 180;
const C = new THREE.Vector3(0, 0, -18); // gallery centre (figure position)
const FLOOR_Y = -1.6;
const R_GAL = 5.6;
const STEP = 0.47; // radians between gallery panels
export const ENTER_SECONDS = 4.2;
const YAW_LIMIT = 1.25;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const smooth = (a: number, b: number, t: number) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

export default function ImmersiveScene(props: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0 z-0" aria-hidden="true">
      <Canvas
        style={{ touchAction: "pan-y" }}
        dpr={[1, 1.75]}
        frameloop={onScreen ? "always" : "never"}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        camera={{ fov: 40, near: 0.1, far: 80, position: [0, 0, 12] }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            props.onFail();
          });
        }}
      >
        <SceneContent {...props} />
      </Canvas>
    </div>
  );
}

/* ---- Texture helpers --------------------------------------------------- */
function loadImage(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => res(img);
    img.onerror = rej;
    img.src = src;
  });
}
const md = (src: string) => src.replace(/\/([^/]+\.jpg)$/, "/md/$1");

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] += "…";
  }
  return lines;
}

async function makePanelTexture(item: GalleryItem, index: number) {
  const img = await loadImage(md(item.image));
  const W = 1024;
  const H = 620;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const s = Math.max(W / img.width, H / img.height);
  ctx.drawImage(img, (W - img.width * s) / 2, (H - img.height * s) / 2, img.width * s, img.height * s);
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.62);
  g.addColorStop(0, "rgba(5,13,20,0.86)");
  g.addColorStop(1, "rgba(5,13,20,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const css = getComputedStyle(document.documentElement);
  const serif = css.getPropertyValue("--font-cormorant").trim() || "Georgia, serif";
  const sans = css.getPropertyValue("--font-dmsans").trim() || "system-ui, sans-serif";
  try {
    await document.fonts.load(`500 70px ${serif}`);
  } catch {}
  ctx.fillStyle = "#d6b77a";
  ctx.font = `500 22px ${sans}`;
  ctx.fillText(`${String(index + 1).padStart(2, "0")}  ·  ${item.kicker.toUpperCase()}`.slice(0, 60), 44, 66);
  ctx.fillStyle = "#f5f3ee";
  ctx.font = `500 70px ${serif}`;
  wrapLines(ctx, item.title, W - 88, 2).forEach((l, i) => ctx.fillText(l, 44, 140 + i * 74));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function floorTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(256, 256, 0, 256, 256, 256);
  g.addColorStop(0, "rgba(214,183,122,0.95)");
  g.addColorStop(0.16, "rgba(120,104,82,0.7)");
  g.addColorStop(0.5, "rgba(22,46,66,0.55)");
  g.addColorStop(1, "rgba(5,13,20,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  // stone grain
  for (let i = 0; i < 2500; i++) {
    ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.12})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ---- Scene ------------------------------------------------------------- */
function SceneContent({ items, mode, anchorRef, focusSlug, selectedSlug, rotateReq, onReady, onEntered, onSelect }: Props) {
  const [ringTex, setRingTex] = useState<Record<string, THREE.Texture> | null>(null);
  const [panelTex, setPanelTex] = useState<THREE.Texture[] | null>(null);

  useEffect(() => {
    let alive = true;
    const loader = new THREE.TextureLoader();
    Promise.all(
      RING_IMAGES.map(
        (n) =>
          new Promise<[string, THREE.Texture]>((res, rej) =>
            loader.load(`${RING_DIR}/md/${n}.jpg`, (t) => {
              t.colorSpace = THREE.SRGBColorSpace;
              res([n, t]);
            }, undefined, rej),
          ),
      ),
    ).then((entries) => alive && setRingTex(Object.fromEntries(entries)));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    // Gallery textures are built after the ring is visible, off the critical path.
    const id = window.setTimeout(() => {
      Promise.all(items.map((it, i) => makePanelTexture(it, i))).then((t) => alive && setPanelTex(t));
    }, 300);
    return () => {
      alive = false;
      window.clearTimeout(id);
    };
  }, [items]);

  useEffect(() => {
    if (ringTex) onReady();
  }, [ringTex, onReady]);

  const ringRef = useRef<THREE.Group>(null);
  const galleryRef = useRef<THREE.Group>(null);
  const yaw = useRef({ value: 0, target: 0 });

  // Look-left / look-right buttons
  useEffect(() => {
    if (!rotateReq.n) return;
    yaw.current.target = THREE.MathUtils.clamp(yaw.current.target + rotateReq.dir * STEP * 1.5, -YAW_LIMIT, YAW_LIMIT);
  }, [rotateReq]);

  const layout = useMemo(() => galleryLayout(items.length), [items.length]);

  // Keyboard focus in the HTML list turns the room to that panel.
  useEffect(() => {
    if (!focusSlug) return;
    const i = items.findIndex((x) => x.slug === focusSlug);
    if (i >= 0) yaw.current.target = THREE.MathUtils.clamp(layout[i].phi, -YAW_LIMIT, YAW_LIMIT);
  }, [focusSlug, items, layout]);

  if (!ringTex) return null;
  return (
    <>
      <fog attach="fog" args={["#060f18", 10, 36]} />
      <ambientLight intensity={0.45} color="#cfd9e3" />
      <pointLight position={[0, 0, 5]} intensity={42} distance={30} color="#f2d9a8" />
      <directionalLight position={[-6, 8, 6]} intensity={1.0} color="#e9d3a6" />
      <Rig mode={mode} anchorRef={anchorRef} ringRef={ringRef} galleryRef={galleryRef} onEntered={onEntered} yaw={yaw} />
      <Ring textures={ringTex} groupRef={ringRef} />
      <group ref={galleryRef} visible={false}>
        <Gallery
          items={items}
          layout={layout}
          panelTex={panelTex}
          ringTex={ringTex}
          yaw={yaw}
          focusSlug={focusSlug}
          selectedSlug={selectedSlug}
          interactive={mode === "gallery"}
          onSelect={onSelect}
        />
      </group>
    </>
  );
}

/* ---- Camera rig and the ring → room transition ------------------------- */
function Rig({
  mode,
  anchorRef,
  ringRef,
  galleryRef,
  onEntered,
  yaw,
}: {
  mode: SceneMode;
  anchorRef: RefObject<HTMLDivElement | null>;
  ringRef: RefObject<THREE.Group | null>;
  galleryRef: RefObject<THREE.Group | null>;
  onEntered: () => void;
  yaw: RefObject<{ value: number; target: number }>;
}) {
  const { camera, size, gl, pointer } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const t = useRef(mode === "gallery" ? 1 : 0);
  const entered = useRef(false);
  // Wall-clock driven so slow devices take the same time, not longer.
  const clock = useRef({ start: 0, from: 0 });
  const pos = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 12),
        new THREE.Vector3(0, 0, 3),
        new THREE.Vector3(0, 0.4, -6.5),
        new THREE.Vector3(0, 6.2, -15.2),
        new THREE.Vector3(0, 0.7, -10.6),
      ], false, "centripetal"),
    [],
  );
  const look = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, 0, -4),
        new THREE.Vector3(0, -0.6, -14),
        new THREE.Vector3(0, FLOOR_Y, -18),
        new THREE.Vector3(0, 1.0, -24),
      ], false, "centripetal"),
    [],
  );
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    if (mode === "entering") entered.current = false;
    clock.current = { start: performance.now(), from: t.current };
  }, [mode]);

  // Drag to look around (horizontal only; vertical gestures keep scrolling the page).
  useEffect(() => {
    if (mode !== "gallery") return;
    const el = gl.domElement;
    let down = false;
    let lastX = 0;
    const pd = (e: PointerEvent) => {
      down = true;
      lastX = e.clientX;
    };
    const pm = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      yaw.current!.target = THREE.MathUtils.clamp(yaw.current!.target - dx * 0.0045, -YAW_LIMIT, YAW_LIMIT);
    };
    const pu = () => {
      down = false;
    };
    el.addEventListener("pointerdown", pd);
    window.addEventListener("pointermove", pm);
    window.addEventListener("pointerup", pu);
    window.addEventListener("pointercancel", pu);
    return () => {
      el.removeEventListener("pointerdown", pd);
      window.removeEventListener("pointermove", pm);
      window.removeEventListener("pointerup", pu);
      window.removeEventListener("pointercancel", pu);
    };
  }, [mode, gl, yaw]);

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05);
    const elapsed = (performance.now() - clock.current.start) / 1000;
    if (mode === "entering") t.current = Math.min(1, clock.current.from + elapsed / ENTER_SECONDS);
    else if (mode === "gallery") t.current = 1;
    else t.current = Math.max(0, clock.current.from - elapsed / 1.4);
    if (mode === "entering" && t.current >= 1 && !entered.current) {
      entered.current = true;
      onEntered();
    }
    const e = ease(t.current);

    // Frame the ring on the HTML anchor so the WebGL ring sits exactly where the poster ring was.
    const aspect = size.width / size.height;
    cam.fov = aspect < 0.8 ? 50 : 40;
    const tanH = Math.tan((cam.fov * DEG) / 2);
    const a = anchorRef.current?.getBoundingClientRect();
    const canvasRect = gl.domElement.getBoundingClientRect();
    const anchorD = a ? a.width : Math.min(size.height, size.width);
    const dist = (S * 1.04 * size.height) / anchorD / (2 * tanH);
    pos.points[0].set(0, 0, dist);
    // final gallery pose: step back on portrait screens
    pos.points[4].set(0, 0.7, -10.6 + Math.max(0, 1.25 - aspect) * 5);

    pos.getPoint(e, cam.position);
    look.getPoint(e, tmp);
    // A whisper of parallax while idling on the ring.
    if (t.current === 0) {
      cam.position.x += pointer.x * 0.25;
      cam.position.y += pointer.y * 0.18;
    }
    cam.lookAt(tmp);

    const off = 1 - smooth(0, 0.3, t.current);
    if (a && off > 0.001) {
      const ox = (canvasRect.left + canvasRect.width / 2 - (a.left + a.width / 2)) * off;
      const oy = (canvasRect.top + canvasRect.height / 2 - (a.top + a.height / 2)) * off;
      cam.setViewOffset(size.width, size.height, ox, oy, size.width, size.height);
    } else cam.clearViewOffset();
    cam.updateProjectionMatrix();

    const ring = ringRef.current;
    if (ring) {
      const s = 1 + 0.3 * smooth(0, 0.35, t.current);
      ring.scale.setScalar(s);
      const op = 1 - smooth(0.26, 0.4, t.current);
      ring.visible = op > 0.01;
      ring.userData.opacity = op;
      ring.children.forEach((band, i) => {
        band.rotation.z += d * (i % 2 ? -0.012 : 0.008);
      });
    }
    const gal = galleryRef.current;
    if (gal) gal.visible = t.current > 0.22;
    const y = yaw.current!;
    y.value += (y.target - y.value) * Math.min(1, d * 5);
    void state;
  });
  return null;
}

/* ---- The ring installation -------------------------------------------- */
function Ring({ textures, groupRef }: { textures: Record<string, THREE.Texture>; groupRef: RefObject<THREE.Group | null> }) {
  const panels = useMemo(() => ringPanels(), []);
  const plane = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  const edgeMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color("#d6b77a"), transparent: true, opacity: 0.6, fog: false }),
    [],
  );
  const mats = useMemo(
    () =>
      panels.map((p) => {
        const base = textures[p.image];
        const tex = base.clone();
        const img = base.image as HTMLImageElement;
        const imgAspect = img.width / img.height;
        const pa = p.width / p.thickness;
        if (pa < imgAspect) tex.repeat.set(pa / imgAspect, 1);
        else tex.repeat.set(1, imgAspect / pa);
        tex.offset.set(p.cropX * (1 - tex.repeat.x), (1 - tex.repeat.y) / 2);
        tex.needsUpdate = true;
        return new THREE.MeshStandardMaterial({
          map: tex,
          emissive: new THREE.Color("#ffffff"),
          emissiveMap: tex,
          emissiveIntensity: 0.42,
          roughness: 0.62,
          metalness: 0.08,
          transparent: true,
        });
      }),
    [panels, textures],
  );
  useFrame(() => {
    const op = (groupRef.current?.userData.opacity as number | undefined) ?? 1;
    for (const m of mats) m.opacity = op;
    edgeMat.opacity = 0.55 * op;
  });

  return (
    <group ref={groupRef} rotation-x={-9 * DEG}>
      {BANDS.map((_, bi) => (
        <group key={bi}>
          {panels.map((p, i) =>
            p.band !== bi ? null : (
              <group key={i} rotation-z={-p.angle}>
                <group position-y={p.r * S} rotation-x={-p.tilt * DEG} position-z={p.z * 0.04 * S}>
                  <mesh geometry={plane} material={mats[i]} scale={[p.width * S, p.thickness * S, 1]} />
                  <mesh geometry={plane} material={edgeMat} position-y={(p.thickness * S) / 2} position-z={0.002} scale={[p.width * S, 0.022, 1]} />
                </group>
              </group>
            ),
          )}
        </group>
      ))}
    </group>
  );
}

/* ---- The gallery room -------------------------------------------------- */
type Slot = { phi: number; y: number; w: number; h: number; tilt: number };
function galleryLayout(n: number): Slot[] {
  // Front row first, filled centre-out so item 0 (the flagship) sits in the
  // middle, directly behind the figure; the upper row continues the sequence.
  const front = Math.ceil(n / 2);
  const back = n - front;
  const centreOut = (m: number) => {
    const order: number[] = [];
    const mid = (m - 1) / 2;
    const idx = Array.from({ length: m }, (_, j) => j).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid) || b - a);
    for (const j of idx) order.push(j);
    return order.map((j) => (j - mid) * STEP);
  };
  const a = centreOut(front).map((phi) => ({ phi, y: 0.35, w: 2.45, h: 1.48, tilt: 0 }));
  const b = centreOut(back).map((phi) => ({ phi, y: 2.3, w: 2.3, h: 1.39, tilt: 0.14 }));
  return [...a, ...b];
}

function Gallery({
  items,
  layout,
  panelTex,
  ringTex,
  yaw,
  focusSlug,
  selectedSlug,
  interactive,
  onSelect,
}: {
  items: GalleryItem[];
  layout: Slot[];
  panelTex: THREE.Texture[] | null;
  ringTex: Record<string, THREE.Texture>;
  yaw: RefObject<{ value: number; target: number }>;
  focusSlug: string | null;
  selectedSlug: string | null;
  interactive: boolean;
  onSelect: (slug: string) => void;
}) {
  const turn = useRef<THREE.Group>(null);
  const plane = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  const floor = useMemo(() => floorTexture(), []);
  const [hover, setHover] = useState<string | null>(null);

  // Dim filler panels so the room continues when you look around.
  const fillers = useMemo(() => {
    const out: (Slot & { tex: THREE.Texture })[] = [];
    const names = Object.keys(ringTex);
    let k = 3;
    for (const [rowY, w, h, tilt, m] of [
      [0.35, 2.45, 1.48, 0, Math.ceil(items.length / 2)],
      [2.3, 2.3, 1.39, 0.14, Math.floor(items.length / 2)],
    ] as const) {
      const edge = ((m - 1) / 2) * STEP;
      for (let phi = edge + STEP; phi < 2.6; phi += STEP) {
        for (const sgn of [-1, 1]) out.push({ phi: sgn * phi, y: rowY, w, h, tilt, tex: ringTex[names[(k = (k + 7) % names.length)]] });
      }
    }
    return out;
  }, [items.length, ringTex]);

  useFrame(() => {
    if (turn.current) turn.current.rotation.y = yaw.current!.value;
  });

  useEffect(() => {
    document.body.style.cursor = hover && interactive ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hover, interactive]);

  return (
    <group position={C}>
      {/* lit floor and the central point of scale */}
      <mesh rotation-x={-Math.PI / 2} position-y={FLOOR_Y} geometry={plane} scale={[22, 22, 1]}>
        <meshStandardMaterial map={floor} emissive="#ffffff" emissiveMap={floor} emissiveIntensity={0.55} transparent roughness={0.9} />
      </mesh>
      <Figure />
      <spotLight position={[0, 6, 2]} angle={0.55} penumbra={0.8} intensity={58} distance={18} color="#f0d7a4" />
      <group ref={turn}>
        {fillers.map((f, i) => (
          <group key={`f${i}`} position={[R_GAL * Math.sin(f.phi), f.y, -R_GAL * Math.cos(f.phi)]} rotation-y={-f.phi}>
            <mesh geometry={plane} scale={[f.w, f.h, 1]} rotation-x={f.tilt}>
              <meshStandardMaterial map={f.tex} color="#4c5966" emissive="#ffffff" emissiveMap={f.tex} emissiveIntensity={0.16} roughness={0.8} />
            </mesh>
          </group>
        ))}
        {items.map((it, i) => (
          <GalleryPanel
            key={it.slug}
            slot={layout[i]}
            tex={panelTex?.[i] ?? ringTex[Object.keys(ringTex)[i % RING_IMAGES.length]]}
            plane={plane}
            active={hover === it.slug || focusSlug === it.slug}
            selected={selectedSlug === it.slug}
            interactive={interactive}
            onOver={() => setHover(it.slug)}
            onOut={() => setHover((h) => (h === it.slug ? null : h))}
            onClick={() => onSelect(it.slug)}
          />
        ))}
      </group>
    </group>
  );
}

function GalleryPanel({
  slot,
  tex,
  plane,
  active,
  selected,
  interactive,
  onOver,
  onOut,
  onClick,
}: {
  slot: Slot;
  tex: THREE.Texture;
  plane: THREE.PlaneGeometry;
  active: boolean;
  selected: boolean;
  interactive: boolean;
  onOver: () => void;
  onOut: () => void;
  onClick: () => void;
}) {
  const g = useRef<THREE.Group>(null);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const edge = useRef<THREE.MeshBasicMaterial>(null);
  useFrame((_, dt) => {
    const k = Math.min(1, dt * 8);
    if (g.current) {
      const s = selected ? 1.12 : active ? 1.06 : 1;
      g.current.scale.x += (s - g.current.scale.x) * k;
      g.current.scale.y = g.current.scale.x;
      const fwd = selected ? 1.6 : active ? 0.25 : 0;
      g.current.position.z += (fwd - g.current.position.z) * k;
    }
    if (mat.current) mat.current.emissiveIntensity += ((active || selected ? 0.85 : 0.55) - mat.current.emissiveIntensity) * k;
    if (edge.current) edge.current.opacity += ((active || selected ? 1 : 0.45) - edge.current.opacity) * k;
  });
  const handle = (fn: () => void) => (e: ThreeEvent<PointerEvent | MouseEvent>) => {
    if (!interactive) return;
    e.stopPropagation();
    fn();
  };
  return (
    <group position={[R_GAL * Math.sin(slot.phi), slot.y, -R_GAL * Math.cos(slot.phi)]} rotation-y={-slot.phi}>
      <group ref={g}>
        <group rotation-x={slot.tilt}>
          <mesh
            geometry={plane}
            scale={[slot.w, slot.h, 1]}
            onPointerOver={handle(onOver)}
            onPointerOut={handle(onOut)}
            onClick={(e) => {
              if (!interactive || e.delta > 8) return;
              e.stopPropagation();
              onClick();
            }}
          >
            <meshStandardMaterial ref={mat} map={tex} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.55} roughness={0.55} metalness={0.05} />
          </mesh>
          <mesh geometry={plane} position={[0, slot.h / 2 + 0.012, 0.004]} scale={[slot.w, 0.024, 1]}>
            <meshBasicMaterial ref={edge} color="#d6b77a" transparent opacity={0.5} />
          </mesh>
          <mesh geometry={plane} position={[0, -slot.h / 2 - 0.01, 0.004]} scale={[slot.w, 0.014, 1]}>
            <meshBasicMaterial color="#ae8547" transparent opacity={0.55} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/** Small neutral silhouette for scale, standing on a low stone plinth. */
function Figure() {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#16283a", roughness: 0.75, metalness: 0.1 }), []);
  return (
    <group position-y={FLOOR_Y}>
      <mesh position-y={0.06}>
        <cylinderGeometry args={[0.95, 1.1, 0.12, 48]} />
        <meshStandardMaterial color="#2a3a4a" roughness={0.95} />
      </mesh>
      <group position-y={0.12}>
        <mesh material={mat} position={[-0.09, 0.42, 0]}>
          <capsuleGeometry args={[0.065, 0.7, 6, 12]} />
        </mesh>
        <mesh material={mat} position={[0.09, 0.42, 0]}>
          <capsuleGeometry args={[0.065, 0.7, 6, 12]} />
        </mesh>
        <mesh material={mat} position={[0, 1.1, 0]}>
          <capsuleGeometry args={[0.16, 0.48, 6, 16]} />
        </mesh>
        <mesh material={mat} position={[-0.23, 1.06, 0]} rotation-z={0.08}>
          <capsuleGeometry args={[0.05, 0.56, 6, 10]} />
        </mesh>
        <mesh material={mat} position={[0.23, 1.06, 0]} rotation-z={-0.08}>
          <capsuleGeometry args={[0.05, 0.56, 6, 10]} />
        </mesh>
        <mesh material={mat} position={[0, 1.58, 0]}>
          <sphereGeometry args={[0.12, 24, 16]} />
        </mesh>
      </group>
    </group>
  );
}
