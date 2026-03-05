import React, { useRef, useEffect, useState, useCallback } from 'react';
import './MandalaArtPage.css';
import { GeneratorLayout, GeneratorSection, QuickStartPanel, ProTipsPanel, PatternProperty } from '../layout/GeneratorLayout';
import { Grid3X3, Palette, Settings, Info, Lightbulb } from 'lucide-react';
import '../../styles/generator-layout.css';

interface MandalaArtPageProps {
  onPageChange?: (page: string) => void;
  username?: string;
}

interface PresetMath {
  [key: string]: string;
}

const MandalaArtPage: React.FC<MandalaArtPageProps> = () => {
  // Canvas ref
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Control states
  const [inputN, setInputN] = useState(10);
  const [inputA, setInputA] = useState(1);
  const [inputB, setInputB] = useState(1.4);
  const [inputAlpha, setInputAlpha] = useState(2.5);
  const [inputD, setInputD] = useState(0.03);
  const [inputM, setInputM] = useState(40);
  const [inputR0, setInputR0] = useState(5);
  const [inputSize, setInputSize] = useState(0.8);
  const [inputAout, setInputAout] = useState(0.2);
  const [inputMout, setInputMout] = useState(60);
  const [inputWaveR, setInputWaveR] = useState(6.6);
  const [inputWaveA, setInputWaveA] = useState(0.9);
  const [inputWaveH, setInputWaveH] = useState(0.9);
  const [inputWaveM, setInputWaveM] = useState(24);
  const [inputWaveColor, setInputWaveColor] = useState('#ffffff');
  const [inputWaveW, setInputWaveW] = useState(2);
  const [colorStart, setColorStart] = useState('#ffd6e6');
  const [colorEnd, setColorEnd] = useState('#d43b79');
  const [bgColor, setBgColor] = useState('#0b0b0b');

  // Math display state
  const [presetMathContent, setPresetMathContent] = useState('Select a preset to see the mathematical approach and formulas used.');

  // Scale and center
  const [scale, setScale] = useState(80);
  const [cx, setCx] = useState(0);
  const [cy, setCy] = useState(0);

  // Preset math descriptions
  const presetMath: PresetMath = {
    classic: `<strong>Classic</strong><br>
      - Petals: parametric petal x=a·cos(α·t), y=b·sin(α·t) rotated for k=0..N-1.<br>
      - Scallops: offset by normal vector with d·(1+sin(m·t)).<br>
      - Outer wave: r(θ)=R0 + A·sin(m·θ).`,
    lace: `<strong>Lace</strong><br>
      - Higher outer frequency creates lace-like undulations: r(θ)=R0 + A·sin(m·θ).<br>
      - Increased inner scallop frequency (m) for tighter scallops.`,
    dense: `<strong>Dense</strong><br>
      - Many petals (large N) and higher alpha produce overlapping petals and denser pattern.<br>
      - Middle ring uses alternating diamonds/loops computed by rotating small motifs around ring positions.`,
    temple: `<strong>Temple (Ther)</strong><br>
      - Structure emphasizes a central lotus and concentric structural rings (wheels & ornaments).<br>
      - Wheels: rim (x,y)=(c_x+Rcosθ,c_y+Rsinθ) with spokes at θ_k=k·π/4.<br>
      - Diamond sikku: For each 2×2 diamond (D1..D4) compute midpoints M_{12}..M_{41} and connect using cubic Beziers P(t) for smooth looping.`,
    floral: `<strong>Floral</strong><br>
      - Wide petals with small scallop generate soft flower shapes. Uses layered fills for depth.`,
    radial: `<strong>Radial</strong><br>
      - High N, low petal width produce radial spokes and strong symmetry.`,
    ornate: `<strong>Ornate</strong><br>
      - Mix of medium N, high scallop frequency and larger A to create elaborate border patterns.`
  };

  // Helper functions
  const rotate = useCallback((x: number, y: number, theta: number): [number, number] => {
    const c = Math.cos(theta), s = Math.sin(theta);
    return [c * x - s * y, s * x + c * y];
  }, []);

  const toScreen = useCallback((centerX: number, centerY: number, x: number, y: number, currentScale: number): [number, number] => {
    const sx = centerX + x * currentScale;
    const sy = centerY - y * currentScale;
    return [sx, sy];
  }, []);

  const lerpColor = useCallback((a: string, b: string, t: number): string => {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const ar = (pa >> 16) & 255, ag = (pa >> 8) & 255, ab = pa & 255;
    const br = (pb >> 16) & 255, bg = (pb >> 8) & 255, bb = pb & 255;
    const rr = Math.round(ar + (br - ar) * t);
    const rg = Math.round(ag + (bg - ag) * t);
    const rb = Math.round(ab + (bb - ab) * t);
    return '#' + ((1 << 24) + (rr << 16) + (rg << 8) + rb).toString(16).slice(1);
  }, []);

  const samplePetal = useCallback((a: number, b: number, alpha_factor: number, steps: number) => {
    const pts: { x: number; y: number; dx: number; dy: number; t: number }[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = 2 * Math.PI * i / steps;
      const alpha = alpha_factor * t;
      const x = a * Math.cos(alpha);
      const y = b * Math.sin(alpha);
      const dx = -a * Math.sin(alpha) * alpha_factor;
      const dy = b * Math.cos(alpha) * alpha_factor;
      pts.push({ x, y, dx, dy, t });
    }
    return pts;
  }, []);

  const scallopOffset = useCallback((basePts: { x: number; y: number; dx: number; dy: number; t: number }[], d: number, m: number) => {
    const out: [number, number][] = [];
    for (const p of basePts) {
      const { x, y, dx, dy, t } = p;
      const norm = Math.hypot(dx, dy) || 1;
      const nx = -dy / norm, ny = dx / norm;
      const bump = d * (1 + Math.sin(m * t));
      out.push([x + bump * nx, y + bump * ny]);
    }
    return out;
  }, []);

  // Draw functions
  const drawPolyline = useCallback((ctx: CanvasRenderingContext2D, points: [number, number][], centerX: number, centerY: number, currentScale: number, color = '#fff', width = 1) => {
    if (points.length < 2) return;
    ctx.beginPath();
    const [sx0, sy0] = toScreen(centerX, centerY, points[0][0], points[0][1], currentScale);
    ctx.moveTo(sx0, sy0);
    for (let i = 1; i < points.length; i++) {
      const [sx, sy] = toScreen(centerX, centerY, points[i][0], points[i][1], currentScale);
      ctx.lineTo(sx, sy);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.stroke();
  }, [toScreen]);

  const drawMiddleRing = useCallback((ctx: CanvasRenderingContext2D, count: number, R_inner: number, R_outer: number, centerX: number, centerY: number, currentScale: number) => {
    const r_mid = 0.5 * (R_inner + R_outer);
    
    // Beads
    for (let i = 0; i < count; i++) {
      const theta = 2 * Math.PI * i / count;
      const jitter = 0.02 * Math.sin(i * 1.9);
      const r = r_mid + jitter;
      const x = r * Math.cos(theta), y = r * Math.sin(theta);
      const [sx, sy] = toScreen(centerX, centerY, x, y, currentScale);
      ctx.fillStyle = '#fff8e6';
      ctx.beginPath();
      ctx.arc(sx, sy, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Diamonds/loops
    for (let i = 0; i < count; i++) {
      const theta = 2 * Math.PI * i / count;
      const base_r = r_mid + 0.28 * Math.sin(i * 2.1);
      const cxp = base_r * Math.cos(theta), cyp = base_r * Math.sin(theta);
      
      if (i % 2 === 0) {
        // Diamond
        const pts: [number, number][] = [[0, 0.13], [0.07, 0], [0, -0.13], [-0.07, 0]].map(p => {
          const [rx, ry] = rotate(p[0], p[1], theta);
          return [cxp + rx, cyp + ry];
        });
        ctx.fillStyle = '#ffd89c';
        ctx.beginPath();
        for (let j = 0; j < pts.length; j++) {
          const [sx, sy] = toScreen(centerX, centerY, pts[j][0], pts[j][1], currentScale);
          if (j === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.closePath();
        ctx.fill();
        drawPolyline(ctx, pts, centerX, centerY, currentScale, '#f2b25a', 0.9);
      } else {
        // Loop
        const pts: [number, number][] = [];
        for (let s = 0; s <= 8; s++) {
          const tt = s / 8;
          const ang = theta - 0.25 + 0.5 * tt;
          const rr = base_r + 0.18 * Math.sin(Math.PI * tt);
          pts.push([rr * Math.cos(ang), rr * Math.sin(ang)]);
        }
        drawPolyline(ctx, pts, centerX, centerY, currentScale, '#f7e7c6', 1);
      }
    }
    
    // Scalloped inner border
    const scall: [number, number][] = [];
    for (let i = 0; i <= 360; i++) {
      const th = 2 * Math.PI * i / 360;
      const r = R_inner + 0.14 + 0.06 * Math.sin((count * 0.9) * th);
      scall.push([r * Math.cos(th), r * Math.sin(th)]);
    }
    drawPolyline(ctx, scall, centerX, centerY, currentScale, '#fff6df', 1.1);
  }, [rotate, toScreen, drawPolyline]);

  const drawCenterFlower = useCallback((ctx: CanvasRenderingContext2D, petals: number, inner_r: number, outer_r: number, centerX: number, centerY: number, currentScale: number, colorStartVal: string, colorEndVal: string) => {
    const samples = 32;
    const layers = 4;
    
    for (let layer = 0; layer < layers; layer++) {
      const t_layer = layer / (layers - 1);
      const a = inner_r * (1 - 0.12 * t_layer) + outer_r * (0.12 * t_layer);
      const b = outer_r * (0.9 - 0.28 * t_layer);
      const color = lerpColor(colorStartVal, colorEndVal, layer / (layers - 1));
      const all: [number, number][] = [];
      
      for (let k = 0; k < petals; k++) {
        const base_ang = 2 * Math.PI * k / petals;
        const span = Math.PI * 0.9 / petals;
        
        for (let i = 0; i <= samples; i++) {
          const s = i / samples;
          const t = (s * 2 - 1) * span;
          const sshape = Math.pow(Math.sin(Math.PI * s), 1.8);
          const r = a + (b - a) * sshape;
          const ang = base_ang + t;
          all.push([r * Math.cos(ang), r * Math.sin(ang)]);
        }
        for (let i = samples; i >= 0; i--) {
          const s = i / samples;
          const t = (s * 2 - 1) * span;
          const sshape = Math.pow(Math.sin(Math.PI * s), 1.8);
          const r = a + (b - a) * sshape;
          const ang = base_ang - t;
          all.push([r * Math.cos(ang), r * Math.sin(ang)]);
        }
      }
      
      ctx.beginPath();
      for (let i = 0; i < all.length; i++) {
        const [sx, sy] = toScreen(centerX, centerY, all[i][0], all[i][1], currentScale);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }
    
    // Small outlines
    for (let k = 0; k < petals; k++) {
      const base_ang = 2 * Math.PI * k / petals;
      const pts: [number, number][] = [];
      for (let i = 0; i <= samples; i++) {
        const s = i / samples;
        const t = (s * 2 - 1) * (Math.PI * 0.9 / petals);
        const sshape = Math.pow(Math.sin(Math.PI * s), 1.8);
        const r = inner_r + (outer_r - inner_r) * sshape;
        const ang = base_ang + t;
        pts.push([r * Math.cos(ang), r * Math.sin(ang)]);
      }
      drawPolyline(ctx, pts, centerX, centerY, currentScale, '#ffe9f3', 1);
    }
    
    // Stamens
    const stamen = Math.max(6, Math.floor(petals / 2));
    for (let i = 0; i < stamen; i++) {
      const th = 2 * Math.PI * i / stamen;
      const r = inner_r * 0.35 * (1 + 0.15 * Math.sin(i * 2.1));
      const [sx, sy] = toScreen(centerX, centerY, r * Math.cos(th), r * Math.sin(th), currentScale);
      ctx.fillStyle = '#fff2b2';
      ctx.beginPath();
      ctx.arc(sx, sy, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [lerpColor, toScreen, drawPolyline]);

  // Main draw function
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Fit canvas
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    
    // Update scale
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    const R0 = inputR0;
    const margin = Math.min(w, h) * 0.08;
    let newScale = (Math.min(w - margin * 2, h - margin * 2) * 0.48) / (R0 + 1.2);
    newScale = newScale * inputSize;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    setScale(newScale);
    setCx(centerX);
    setCy(centerY);
    
    // Clear
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, rect.width, rect.height);
    
    const N = inputN;
    const a = inputA;
    const b = inputB;
    const alpha_factor = inputAlpha;
    const d = inputD;
    const m = inputM;
    const Aout = inputAout;
    const Mout = inputMout;
    const WaveR = inputWaveR;
    const WaveH = inputWaveH;
    const WaveM = inputWaveM;
    const WaveColor = inputWaveColor;
    const WaveW = inputWaveW;
    
    // Concentric rings
    const rings: [number, number, number][] = [[0.6, 0.06, 6], [1.1, 0.09, 9], [1.9, 0.12, 12], [2.9, 0.18, 18]];
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = '#ffd680';
    for (const rInfo of rings) {
      const [r0, A, k] = rInfo;
      ctx.beginPath();
      for (let i = 0; i <= 720; i++) {
        const theta = 2 * Math.PI * i / 720;
        const r = r0 + A * Math.sin(k * theta);
        const x = r * Math.cos(theta), y = r * Math.sin(theta);
        const [sx, sy] = toScreen(centerX, centerY, x, y, newScale);
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    }
    
    // Petals
    const base = samplePetal(a, b, alpha_factor, 420);
    const scalloped = scallopOffset(base, d, m);
    
    for (let kIdx = 0; kIdx < N; kIdx++) {
      const thetaK = 2 * Math.PI * kIdx / N;
      const rotated = scalloped.map(p => rotate(p[0], p[1], thetaK));
      
      // Layered gradient fill
      const layers = 6;
      for (let L = 0; L < layers; L++) {
        const t = L / (layers - 1);
        const color = lerpColor(colorStart, colorEnd, t * 0.95);
        ctx.beginPath();
        for (let i = 0; i < rotated.length; i++) {
          const [x, y] = rotated[i];
          const [sx, sy] = toScreen(centerX, centerY, x * (1 - 0.06 * t) * 0.98, y * (1 - 0.06 * t) * 0.98, newScale);
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
      }
      // Border
      drawPolyline(ctx, rotated, centerX, centerY, newScale, '#fff', 2);
    }
    
    // Spirals
    for (let kIdx = 0; kIdx < N; kIdx++) {
      const thetaK = 2 * Math.PI * kIdx / N;
      const mid = thetaK + Math.PI / N;
      const pts: [number, number][] = [];
      for (let i = 0; i <= 160; i++) {
        const th = 2 * Math.PI * (i / 160) * 2.6;
        const r = 0.01 + 0.026 * th;
        let [x, y] = rotate(r * Math.cos(th), r * Math.sin(th), mid);
        x += 2.7 * Math.cos(mid);
        y += 2.7 * Math.sin(mid);
        pts.push([x, y]);
      }
      drawPolyline(ctx, pts, centerX, centerY, newScale, '#fff', 1);
    }
    
    // Middle ring designs
    drawMiddleRing(ctx, 88, R0 - 1.9, R0 - 0.3, centerX, centerY, newScale);
    
    // Outer lace ring
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#fff';
    ctx.beginPath();
    for (let i = 0; i <= 1200; i++) {
      const theta = 2 * Math.PI * i / 1200;
      const r = R0 + Aout * Math.sin(Mout * theta);
      const x = r * Math.cos(theta), y = r * Math.sin(theta);
      const [sx, sy] = toScreen(centerX, centerY, x, y, newScale);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    
    // Outermost wavy ring
    ctx.lineWidth = WaveW;
    ctx.strokeStyle = WaveColor;
    ctx.beginPath();
    const waveSamples = 720;
    for (let i = 0; i <= waveSamples; i++) {
      const theta = 2 * Math.PI * i / waveSamples;
      const r = WaveR + WaveH * Math.sin(WaveM * theta) + 0.06 * Math.sin(8 * theta + 0.9 * Math.sin(3 * theta));
      const x = r * Math.cos(theta), y = r * Math.sin(theta);
      const [sx, sy] = toScreen(centerX, centerY, x, y, newScale);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.stroke();
    
    // Center flower
    drawCenterFlower(ctx, 12, 0.12, 0.78, centerX, centerY, newScale, colorStart, colorEnd);
  }, [inputN, inputA, inputB, inputAlpha, inputD, inputM, inputR0, inputSize, inputAout, inputMout, 
      inputWaveR, inputWaveH, inputWaveM, inputWaveColor, inputWaveW, colorStart, colorEnd, bgColor,
      rotate, toScreen, lerpColor, samplePetal, scallopOffset, drawPolyline, drawMiddleRing, drawCenterFlower]);

  // Handle preset click
  const handlePreset = useCallback((preset: string) => {
    if (preset === 'classic') {
      setInputN(10); setInputA(1); setInputB(1.4); setInputAlpha(2.5); setInputD(0.03); setInputM(40);
      setInputR0(5); setInputAout(0.2); setInputMout(60); setInputWaveR(6.6); setInputWaveA(0.9);
      setInputWaveH(0.9); setInputSize(1.0); setInputWaveM(24); setInputWaveColor('#ffffff');
      setColorStart('#ffd6e6'); setColorEnd('#d43b79'); setBgColor('#0b0b0b'); setInputWaveW(2);
    } else if (preset === 'lace') {
      setInputN(12); setInputA(0.95); setInputB(1.6); setInputAlpha(2.8); setInputD(0.04); setInputM(56);
      setInputR0(5.6); setInputAout(0.28); setInputMout(90); setInputWaveR(7.0); setInputWaveA(1.1);
      setInputWaveH(1.1); setInputSize(1.0); setInputWaveM(32); setInputWaveColor('#fff4e6');
      setColorStart('#ffe6f0'); setColorEnd('#c43b99'); setBgColor('#0f0f0f'); setInputWaveW(2.2);
    } else if (preset === 'dense') {
      setInputN(16); setInputA(0.9); setInputB(1.8); setInputAlpha(3.2); setInputD(0.05); setInputM(72);
      setInputR0(6); setInputAout(0.24); setInputMout(80); setInputWaveR(7.4); setInputWaveA(1.2);
      setInputWaveH(1.2); setInputSize(1.0); setInputWaveM(48); setInputWaveColor('#ffffff');
      setColorStart('#fff0f6'); setColorEnd('#b33b79'); setBgColor('#070707'); setInputWaveW(2.5);
    } else if (preset === 'temple') {
      setInputN(8); setInputA(0.7); setInputB(1.4); setInputAlpha(2.2); setInputD(0.03); setInputM(42);
      setInputR0(5.2); setInputAout(0.18); setInputMout(60); setInputWaveR(6.4); setInputWaveA(0.6);
      setInputWaveH(0.6); setInputSize(1.0); setInputWaveM(20); setInputWaveColor('#ffffff');
      setColorStart('#ffd6e6'); setColorEnd('#ff88b0'); setBgColor('#2a1f12'); setInputWaveW(1.8);
    } else if (preset === 'floral') {
      setInputN(12); setInputA(1.15); setInputB(1.2); setInputAlpha(2.1); setInputD(0.02); setInputM(36);
      setInputR0(4.6); setInputAout(0.16); setInputMout(48); setInputWaveR(5.8); setInputWaveA(0.7);
      setInputWaveH(0.7); setInputSize(1.0); setInputWaveM(18); setInputWaveColor('#ffdfe6');
      setColorStart('#fff3d9'); setColorEnd('#ff6f9a'); setBgColor('#101010'); setInputWaveW(1.4);
    } else if (preset === 'radial') {
      setInputN(24); setInputA(0.6); setInputB(0.9); setInputAlpha(4.0); setInputD(0.01); setInputM(24);
      setInputR0(6.8); setInputAout(0.32); setInputMout(120); setInputWaveR(8.0); setInputWaveA(1.6);
      setInputWaveH(1.6); setInputSize(1.0); setInputWaveM(120); setInputWaveColor('#ffffff');
      setColorStart('#fff0f6'); setColorEnd('#e02b8a'); setBgColor('#050405'); setInputWaveW(3);
    } else if (preset === 'ornate') {
      setInputN(14); setInputA(1.05); setInputB(1.9); setInputAlpha(3.0); setInputD(0.045); setInputM(68);
      setInputR0(6.2); setInputAout(0.28); setInputMout(100); setInputWaveR(7.2); setInputWaveA(1.0);
      setInputWaveH(1.0); setInputSize(1.0); setInputWaveM(72); setInputWaveColor('#fff7e6');
      setColorStart('#ffe9f5'); setColorEnd('#c02b6a'); setBgColor('#0d0a06'); setInputWaveW(2.6);
    }
    setPresetMathContent(presetMath[preset] || 'No math details available.');
  }, [presetMath]);

  // Random button handler
  const handleRandom = useCallback(() => {
    setInputN([8, 10, 12, 14][Math.floor(Math.random() * 4)]);
    setInputA(Number((0.8 + Math.random() * 1.0).toFixed(2)));
    setInputB(Number((1.0 + Math.random() * 1.6).toFixed(2)));
    setInputAlpha(Number((1.6 + Math.random() * 2.0).toFixed(2)));
    setInputD(Number((0.01 + Math.random() * 0.08).toFixed(3)));
    setInputM(20 + Math.floor(Math.random() * 80));
  }, []);

  // Export button handler
  const handleExport = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const data = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = data;
    a.download = 'mandala.png';
    a.click();
  }, []);

  // Generate math table content
  const getMathTableRows = useCallback(() => {
    const N = inputN;
    const a = inputA;
    const b = inputB;
    const alpha = inputAlpha;
    const d = inputD;
    const m = inputM;
    const R0 = inputR0;
    const Aout = inputAout;
    const Mout = inputMout;
    const WaveR = inputWaveR;
    const WaveH = inputWaveH;
    const WaveM = inputWaveM;
    const WaveW = inputWaveW;
    const KolamSize = inputSize;

    return [
      { component: 'Gopuram (spire)', approach: 'Rows i=0..5 → dots per row: 1,3,5,7,9,11 (total 36)' },
      { component: 'Petals', approach: `Petals N = ${N}. Parametric petal: x(t) = ${a}·cos(${alpha}·t), y(t) = ${b}·sin(${alpha}·t). Rotated for k=0..${N - 1}.` },
      { component: 'Scallop', approach: `Scallop offset: bump(t) = d·(1+sin(m·t)) = ${d}·(1+sin(${m}·t)).` },
      { component: 'Middle Ring', approach: `Middle ring beads count ≈ 88. Inner/outer radii: R_inner = R0 - 1.9 = ${(R0 - 1.9).toFixed(2)}, R_outer = R0 - 0.3 = ${(R0 - 0.3).toFixed(2)}.` },
      { component: 'Outer Lace', approach: `Outer lace: r(θ) = R0 + A·sin(m·θ) = ${R0} + ${Aout}·sin(${Mout}·θ).` },
      { component: 'Outermost Wave', approach: `Outermost wave: r(θ) = ${WaveR} + ${WaveH}·sin(${WaveM}·θ) (stroke width ${WaveW}).` },
      { component: 'Global Size', approach: `Global Kolam Size multiplier s = ${KolamSize} (applied to computed scale).` },
      { component: 'Wheels', approach: 'Wheels centered ±3u (relative). Rim radius ≈ 2.5·u; spokes at θ_k = k·π/4.' },
      { component: 'Diamond Sikku', approach: 'Diamond sikku: for each 2×2 diamond compute midpoints M_{12}=(D1+D2)/2 etc; connect midpoints with cubic Bezier.' },
    ];
  }, [inputN, inputA, inputB, inputAlpha, inputD, inputM, inputR0, inputAout, inputMout, inputWaveR, inputWaveH, inputWaveM, inputWaveW, inputSize]);

  // Effects
  useEffect(() => {
    draw();
  }, [draw]);

  useEffect(() => {
    const handleResize = () => {
      draw();
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [draw]);

  // Prepare left sidebar content
  const leftSidebarContent = (
    <>
      <GeneratorSection title="Petal Settings" icon={<Settings size={18} />}>
        <div className="generator-form-group">
          <label className="generator-label">Petals N</label>
          <input type="number" value={inputN} onChange={(e) => setInputN(Number(e.target.value))} min={1} max={72} step={1} className="generator-input" />
        </div>
        <div className="generator-form-group">
          <label className="generator-label">a (width)</label>
          <input type="number" value={inputA} onChange={(e) => setInputA(Number(e.target.value))} min={0} max={4} step={0.1} className="generator-input" />
        </div>
        <div className="generator-form-group">
          <label className="generator-label">b (height)</label>
          <input type="number" value={inputB} onChange={(e) => setInputB(Number(e.target.value))} min={0} max={4} step={0.1} className="generator-input" />
        </div>
        <div className="generator-form-group">
          <label className="generator-label">alpha factor</label>
          <input type="number" value={inputAlpha} onChange={(e) => setInputAlpha(Number(e.target.value))} min={0} max={10} step={0.1} className="generator-input" />
        </div>
      </GeneratorSection>

      <GeneratorSection title="Scallop Settings" icon={<Settings size={18} />}>
        <div className="generator-form-group">
          <label className="generator-label">Scallop d</label>
          <input type="number" value={inputD} onChange={(e) => setInputD(Number(e.target.value))} min={0} max={0.5} step={0.01} className="generator-input" />
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Scallop m</label>
          <input type="number" value={inputM} onChange={(e) => setInputM(Number(e.target.value))} min={1} max={240} step={1} className="generator-input" />
        </div>
      </GeneratorSection>

      <GeneratorSection title="Outer Settings" icon={<Settings size={18} />}>
        <div className="generator-form-group">
          <label className="generator-label">Outer R0</label>
          <input type="number" value={inputR0} onChange={(e) => setInputR0(Number(e.target.value))} min={1} max={12} step={0.1} className="generator-input" />
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Kolam Size</label>
          <input type="number" value={inputSize} onChange={(e) => setInputSize(Number(e.target.value))} min={0.2} max={3.0} step={0.1} className="generator-input" />
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Outer A</label>
          <input type="number" value={inputAout} onChange={(e) => setInputAout(Number(e.target.value))} min={0} max={2} step={0.1} className="generator-input" />
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Outer m</label>
          <input type="number" value={inputMout} onChange={(e) => setInputMout(Number(e.target.value))} min={1} max={360} step={1} className="generator-input" />
        </div>
      </GeneratorSection>

      <GeneratorSection title="Outermost Wave" icon={<Settings size={18} />}>
        <div className="generator-form-group">
          <label className="generator-label">Wave Radius</label>
          <input type="number" value={inputWaveR} onChange={(e) => setInputWaveR(Number(e.target.value))} min={1} max={12} step={0.1} className="generator-input" />
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Wave Amp</label>
          <input type="number" value={inputWaveA} onChange={(e) => setInputWaveA(Number(e.target.value))} min={0} max={3} step={0.1} className="generator-input" />
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Wave Height</label>
          <input type="number" value={inputWaveH} onChange={(e) => setInputWaveH(Number(e.target.value))} min={0} max={6} step={0.1} className="generator-input" />
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Wave Freq</label>
          <input type="number" value={inputWaveM} onChange={(e) => setInputWaveM(Number(e.target.value))} min={1} max={360} step={1} className="generator-input" />
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Wave Width</label>
          <input type="number" value={inputWaveW} onChange={(e) => setInputWaveW(Number(e.target.value))} min={1} max={12} step={0.5} className="generator-input" />
        </div>
      </GeneratorSection>

      <GeneratorSection title="Color Scheme" icon={<Palette size={18} />}>
        <div className="generator-form-group">
          <label className="generator-label">Wave Color</label>
          <input type="color" value={inputWaveColor} onChange={(e) => setInputWaveColor(e.target.value)} style={{ width: '100%', height: '40px', cursor: 'pointer' }} />
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Petal Color Start</label>
          <input type="color" value={colorStart} onChange={(e) => setColorStart(e.target.value)} style={{ width: '100%', height: '40px', cursor: 'pointer' }} />
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Petal Color End</label>
          <input type="color" value={colorEnd} onChange={(e) => setColorEnd(e.target.value)} style={{ width: '100%', height: '40px', cursor: 'pointer' }} />
        </div>
        <div className="generator-form-group">
          <label className="generator-label">Background</label>
          <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} style={{ width: '100%', height: '40px', cursor: 'pointer' }} />
        </div>
      </GeneratorSection>

      <GeneratorSection title="Actions" icon={<Settings size={18} />}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button className="generator-btn generator-btn-primary" onClick={draw} style={{ width: '100%' }}>Generate</button>
          <button className="generator-btn generator-btn-secondary" onClick={handleRandom} style={{ width: '100%' }}>Randomize</button>
          <button className="generator-btn generator-btn-secondary" onClick={handleExport} style={{ width: '100%' }}>Export PNG</button>
        </div>
      </GeneratorSection>

      <GeneratorSection title="Quick Presets" icon={<Grid3X3 size={18} />}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
          <button className="generator-btn generator-btn-secondary" onClick={() => handlePreset('classic')} style={{ fontSize: '0.75rem', padding: '6px 8px' }}>Classic</button>
          <button className="generator-btn generator-btn-secondary" onClick={() => handlePreset('lace')} style={{ fontSize: '0.75rem', padding: '6px 8px' }}>Lace</button>
          <button className="generator-btn generator-btn-secondary" onClick={() => handlePreset('dense')} style={{ fontSize: '0.75rem', padding: '6px 8px' }}>Dense</button>
          <button className="generator-btn generator-btn-secondary" onClick={() => handlePreset('temple')} style={{ fontSize: '0.75rem', padding: '6px 8px' }}>Temple</button>
          <button className="generator-btn generator-btn-secondary" onClick={() => handlePreset('floral')} style={{ fontSize: '0.75rem', padding: '6px 8px' }}>Floral</button>
          <button className="generator-btn generator-btn-secondary" onClick={() => handlePreset('radial')} style={{ fontSize: '0.75rem', padding: '6px 8px' }}>Radial</button>
          <button className="generator-btn generator-btn-secondary" onClick={() => handlePreset('ornate')} style={{ fontSize: '0.75rem', padding: '6px 8px' }}>Ornate</button>
        </div>
      </GeneratorSection>

      <QuickStartPanel tips={[
        'Start with a preset to see example configurations',
        'Adjust petal count (N) for symmetry',
        'Modify alpha factor to change petal shape',
        'Use presets to explore different styles'
      ]} />
    </>
  );

  // Prepare canvas content
  const canvasContent = (
    <div style={{ width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '900px' }}>
      <canvas 
        ref={canvasRef} 
        id="mandalaCanvas" 
        style={{ 
          width: '100%', 
          height: '100%',
          minHeight: '850px',
          maxWidth: '100%',
          maxHeight: '900px',
          display: 'block',
          objectFit: 'contain'
        }} 
      />
    </div>
  );

  // Prepare right sidebar content
  const rightSidebarContent = (
    <>
      <GeneratorSection title="Mathematical Approach" icon={<Info size={18} />}>
        <div style={{ maxHeight: '400px', overflowY: 'auto', paddingRight: '8px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr>
                <th style={{ padding: '8px', border: '1px solid rgba(0,0,0,0.1)', textAlign: 'left', backgroundColor: 'rgba(0,0,0,0.05)' }}>Component</th>
                <th style={{ padding: '8px', border: '1px solid rgba(0,0,0,0.1)', textAlign: 'left', backgroundColor: 'rgba(0,0,0,0.05)' }}>Approach / Formula</th>
              </tr>
            </thead>
            <tbody>
              {getMathTableRows().map((row, index) => (
                <tr key={index}>
                  <td style={{ padding: '8px', border: '1px solid rgba(0,0,0,0.1)' }}>{row.component}</td>
                  <td style={{ padding: '8px', border: '1px solid rgba(0,0,0,0.1)', fontFamily: 'monospace', fontSize: '0.75rem' }}>{row.approach}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GeneratorSection>

      <GeneratorSection title="Preset Math Details" icon={<Info size={18} />}>
        <div style={{ padding: '12px', background: 'rgba(0,0,0,0.05)', borderRadius: 'var(--radius-md)', fontSize: '0.875rem' }} dangerouslySetInnerHTML={{ __html: presetMathContent }} />
      </GeneratorSection>

      <ProTipsPanel tips={[
        'Each preset uses specific mathematical formulas',
        'Petal shapes use parametric equations',
        'Scallops use offset calculations',
        'Outer waves use sinusoidal functions'
      ]} />
    </>
  );

  return (
    <div style={{ minHeight: '100vh', padding: '24px 0' }}>
      <div className="container" style={{ marginBottom: '24px' }}>
        <h1 style={{ textAlign: 'center', marginBottom: '8px' }}>Mandala Kolam Recreator</h1>
        <p style={{ textAlign: 'center', color: 'var(--color-muted)' }}>
          Traditional Geometric Patterns - Generated Mathematically
        </p>
      </div>

      <GeneratorLayout
        leftSidebar={leftSidebarContent}
        canvas={canvasContent}
        showPlaceholder={false}
        rightSidebar={rightSidebarContent}
        largeCanvas={true}
      />
    </div>
  );
};

export default MandalaArtPage;
