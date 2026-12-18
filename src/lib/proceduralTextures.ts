import * as THREE from "three";
import { createSeededRandom } from "@/lib/seededRandom";

export interface ProceduralTexturePack {
  facadeCreamWarm: THREE.CanvasTexture;
  facadeGreyOffice: THREE.CanvasTexture;
  facadeTanResidential: THREE.CanvasTexture;
  facadeBlueCommercial: THREE.CanvasTexture;
  facadeWarehouse: THREE.CanvasTexture;
  roofConcrete: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  seawall: THREE.CanvasTexture;
  roadSegment: THREE.CanvasTexture;
  roadIntersection: THREE.CanvasTexture;
  craterGround: THREE.CanvasTexture;
  signHotel: THREE.CanvasTexture;
  signOnsen: THREE.CanvasTexture;
  signShop: THREE.CanvasTexture;
  awningBlue: THREE.CanvasTexture;
  awningRed: THREE.CanvasTexture;
  sunsetSky: THREE.CanvasTexture;
  harborSkyline: THREE.CanvasTexture;
  goraxSkin: THREE.CanvasTexture;
  mekatronArmor: THREE.CanvasTexture;
  dispose: () => void;
}

function makePixelTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  options?: { repeatX?: number; repeatY?: number; wrap?: boolean },
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    draw(ctx, width, height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  if (options?.wrap) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(options.repeatX ?? 1, options.repeatY ?? 1);
  } else {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

function drawFacade(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  baseColor: string,
  shadeColor: string,
  trimColor: string,
  seed: number,
  cols: number,
  rows: number,
  litChance: number,
  litColors: readonly string[],
) {
  const rng = createSeededRandom(seed);
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, w, h);

  // Pixel grit / panel lines
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      if (rng.chance(0.16)) {
        ctx.fillStyle = shadeColor;
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }

  // Side vertical shadows & top parapet trim
  ctx.fillStyle = shadeColor;
  ctx.fillRect(0, 0, 2, h);
  ctx.fillRect(w - 2, 0, 2, h);
  ctx.fillStyle = trimColor;
  ctx.fillRect(0, 0, w, 3);
  ctx.fillRect(0, h - 4, w, 4);

  // Horizontal floor bands & windows
  const marginX = 5;
  const marginTop = 6;
  const marginBottom = 8;
  const usableW = w - marginX * 2;
  const usableH = h - marginTop - marginBottom;
  const cellW = Math.floor(usableW / cols);
  const cellH = Math.floor(usableH / rows);
  const winW = Math.max(4, cellW - 3);
  const winH = Math.max(5, cellH - 4);

  for (let r = 0; r < rows; r++) {
    const wy = marginTop + r * cellH;
    // Floor ledge
    ctx.fillStyle = shadeColor;
    ctx.fillRect(2, wy + winH + 1, w - 4, 1);

    for (let c = 0; c < cols; c++) {
      const wx = marginX + c * cellW + 1;
      // Dark window frame
      ctx.fillStyle = "#1E2136";
      ctx.fillRect(wx - 1, wy - 1, winW + 2, winH + 2);

      const isLit = rng.chance(litChance);
      if (isLit) {
        ctx.fillStyle = rng.pick(litColors);
        ctx.fillRect(wx, wy, winW, winH);
        // Bright pixel specular glint inside lit window
        ctx.fillStyle = "#FFF7CC";
        ctx.fillRect(wx, wy, Math.max(1, winW - 2), 1);
      } else {
        ctx.fillStyle = "#2E3452";
        ctx.fillRect(wx, wy, winW, winH);
        ctx.fillStyle = "#454D73";
        ctx.fillRect(wx, wy, winW, 1);
      }
    }
  }

  // Ground floor entrance door
  ctx.fillStyle = "#232538";
  const doorW = 8;
  const doorX = Math.floor((w - doorW) / 2);
  ctx.fillRect(doorX, h - 8, doorW, 8);
  ctx.fillStyle = "#5B6488";
  ctx.fillRect(doorX + 1, h - 7, doorW - 2, 4);
}

let cachedPack: ProceduralTexturePack | null = null;

export function getProceduralTextures(): ProceduralTexturePack {
  if (cachedPack) return cachedPack;

  const facadeCreamWarm = makePixelTexture(48, 64, (ctx, w, h) =>
    drawFacade(
      ctx,
      w,
      h,
      "#DDD4C5",
      "#B8AFA0",
      "#F0E8DA",
      101,
      4,
      5,
      0.58,
      ["#FFD966", "#FFBF47", "#FFE899"],
    ),
  );

  const facadeGreyOffice = makePixelTexture(48, 64, (ctx, w, h) =>
    drawFacade(
      ctx,
      w,
      h,
      "#A9A7BA",
      "#848199",
      "#C8C6D8",
      202,
      4,
      5,
      0.48,
      ["#FFD85E", "#FFE791", "#7BE2FF"],
    ),
  );

  const facadeTanResidential = makePixelTexture(48, 64, (ctx, w, h) =>
    drawFacade(
      ctx,
      w,
      h,
      "#C9A890",
      "#9E7F69",
      "#DEC2AC",
      303,
      3,
      4,
      0.55,
      ["#FFC957", "#FFE07D", "#FFA64D"],
    ),
  );

  const facadeBlueCommercial = makePixelTexture(48, 64, (ctx, w, h) =>
    drawFacade(
      ctx,
      w,
      h,
      "#8B99B8",
      "#667494",
      "#B2C0DB",
      404,
      4,
      4,
      0.62,
      ["#FFE375", "#76EBFF", "#FFD154"],
    ),
  );

  const facadeWarehouse = makePixelTexture(48, 48, (ctx, w, h) => {
    ctx.fillStyle = "#8C8A9E";
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 4) {
      ctx.fillStyle = x % 8 === 0 ? "#7B798D" : "#9997AB";
      ctx.fillRect(x, 0, 2, h);
    }
    ctx.fillStyle = "#48465C";
    ctx.fillRect(0, 0, w, 4);
    ctx.fillRect(4, 10, w - 8, 6);
    ctx.fillStyle = "#FFD866";
    ctx.fillRect(6, 12, 8, 2);
    ctx.fillRect(20, 12, 8, 2);
    ctx.fillRect(34, 12, 8, 2);
    // Garage shutter
    ctx.fillStyle = "#39384A";
    ctx.fillRect(10, 26, 28, 22);
    for (let y = 28; y < 46; y += 3) {
      ctx.fillStyle = "#56546B";
      ctx.fillRect(12, y, 24, 1);
    }
  });

  const roofConcrete = makePixelTexture(32, 32, (ctx, w, h) => {
    const rng = createSeededRandom(505);
    ctx.fillStyle = "#918EA3";
    ctx.fillRect(0, 0, w, h);
    for (let y = 2; y < h - 2; y += 2) {
      for (let x = 2; x < w - 2; x += 2) {
        if (rng.chance(0.25)) {
          ctx.fillStyle = rng.chance(0.5) ? "#827F94" : "#9F9CB0";
          ctx.fillRect(x, y, 2, 2);
        }
      }
    }
    // Parapet border
    ctx.strokeStyle = "#BDBACF";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, w - 2, h - 2);
    ctx.strokeStyle = "#625F75";
    ctx.lineWidth = 1;
    ctx.strokeRect(3, 3, w - 6, h - 6);
  });

  const sidewalk = makePixelTexture(64, 64, (ctx, w, h) => {
    const rng = createSeededRandom(606);
    ctx.fillStyle = "#8C899E";
    ctx.fillRect(0, 0, w, h);
    // Concrete paving tiles
    ctx.strokeStyle = "#726F85";
    ctx.lineWidth = 1;
    for (let i = 0; i <= w; i += 8) {
      ctx.beginPath();
      ctx.moveTo(i + 0.5, 0);
      ctx.lineTo(i + 0.5, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i + 0.5);
      ctx.lineTo(w, i + 0.5);
      ctx.stroke();
    }
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = rng.chance(0.5) ? "#9B98AE" : "#7B788E";
      ctx.fillRect(rng.int(0, w - 2), rng.int(0, h - 2), 2, 2);
    }
    // Bright outer curb highlight
    ctx.strokeStyle = "#B5B2C7";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, w - 2, h - 2);
  });

  const seawall = makePixelTexture(
    64,
    32,
    (ctx, w, h) => {
      const rng = createSeededRandom(707);
      ctx.fillStyle = "#7D7A91";
      ctx.fillRect(0, 0, w, h);
      // Top concrete lip
      ctx.fillStyle = "#A4A1B8";
      ctx.fillRect(0, 0, w, 4);
      ctx.fillStyle = "#5F5C73";
      ctx.fillRect(0, 4, w, 2);
      // Vertical concrete panel seams
      for (let x = 0; x < w; x += 8) {
        ctx.fillStyle = "#58556B";
        ctx.fillRect(x, 4, 1, h - 4);
        ctx.fillStyle = "#918EA6";
        ctx.fillRect(x + 1, 5, 1, h - 10);
      }
      // Horizontal seam
      ctx.fillStyle = "#625F75";
      ctx.fillRect(0, 15, w, 1);
      // Weathering & damp waterline darkening near bottom
      for (let y = 18; y < h; y++) {
        for (let x = 0; x < w; x += 2) {
          const factor = (y - 18) / (h - 18);
          if (rng.chance(0.35 + factor * 0.5)) {
            ctx.fillStyle = factor > 0.55 ? "#38415C" : "#515066";
            ctx.fillRect(x, y, 2, 1);
          }
        }
      }
    },
    { wrap: true, repeatX: 5, repeatY: 1 },
  );

  const roadSegment = makePixelTexture(64, 32, (ctx, w, h) => {
    const rng = createSeededRandom(808);
    ctx.fillStyle = "#343344";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      ctx.fillStyle = rng.chance(0.5) ? "#3D3B50" : "#2A2938";
      ctx.fillRect(rng.int(0, w - 1), rng.int(0, h - 1), 1, 1);
    }
    // Crisp white curb borders along top & bottom edges
    ctx.fillStyle = "#5A586E";
    ctx.fillRect(0, 0, w, 2);
    ctx.fillRect(0, h - 2, w, 2);
    // Dashed center lane line
    ctx.fillStyle = "#E8E4F0";
    for (let x = 14; x < w - 14; x += 10) {
      ctx.fillRect(x, Math.floor(h / 2) - 1, 5, 2);
    }
    // Zebra crosswalk stripes at both ends of each road segment
    ctx.fillStyle = "#F3F0FA";
    for (let y = 4; y <= h - 7; y += 5) {
      ctx.fillRect(2, y, 7, 3);
      ctx.fillRect(w - 9, y, 7, 3);
    }
  });

  const roadIntersection = makePixelTexture(32, 32, (ctx, w, h) => {
    const rng = createSeededRandom(809);
    ctx.fillStyle = "#323142";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 64; i++) {
      ctx.fillStyle = rng.chance(0.5) ? "#3C3A4E" : "#282736";
      ctx.fillRect(rng.int(0, w - 1), rng.int(0, h - 1), 1, 1);
    }
  });

  const craterGround = makePixelTexture(64, 64, (ctx, w, h) => {
    const rng = createSeededRandom(909);
    // Charred scorched base
    ctx.fillStyle = "#221E2E";
    ctx.fillRect(0, 0, w, h);

    // Cracked concrete & ash patches
    for (let i = 0; i < 240; i++) {
      const px = rng.int(0, w - 2);
      const py = rng.int(0, h - 2);
      ctx.fillStyle = rng.pick(["#181522", "#2D293B", "#3B364A", "#14111D"]);
      ctx.fillRect(px, py, rng.int(1, 3), rng.int(1, 3));
    }

    // Radial fracture cracks from center
    ctx.strokeStyle = "#0F0C17";
    ctx.lineWidth = 2;
    const cx = w / 2;
    const cy = h / 2;
    for (let k = 0; k < 10; k++) {
      const angle = (k / 10) * Math.PI * 2 + rng.range(-0.2, 0.2);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      const midX = cx + Math.cos(angle) * 16 + rng.range(-4, 4);
      const midY = cy + Math.sin(angle) * 16 + rng.range(-4, 4);
      const endX = cx + Math.cos(angle) * 30;
      const endY = cy + Math.sin(angle) * 30;
      ctx.lineTo(midX, midY);
      ctx.lineTo(endX, endY);
      ctx.stroke();
    }

    // Glowing ember / lava specks near rubble edges (matches reference!)
    for (let i = 0; i < 36; i++) {
      const edge = rng.int(0, 3);
      let ex = rng.int(3, w - 5);
      let ey = rng.int(3, h - 5);
      if (edge === 0) ey = rng.int(3, 12);
      else if (edge === 1) ey = rng.int(h - 13, h - 4);
      else if (edge === 2) ex = rng.int(3, 12);
      else ex = rng.int(w - 13, w - 4);
      ctx.fillStyle = rng.pick(["#FF4D1A", "#FF8C1A", "#FFD644"]);
      ctx.fillRect(ex, ey, 2, 2);
    }

    // Darkened border curb
    ctx.strokeStyle = "#484459";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, w - 2, h - 2);
  });

  // Japanese Vertical Hotel Sign ("ホテル")
  const signHotel = makePixelTexture(16, 48, (ctx, w, h) => {
    ctx.fillStyle = "#B81D32";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#FFF4D6";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, w - 2, h - 2);
    ctx.fillStyle = "#FFF4D6";
    // Pixel glyph 1 (ホ)
    ctx.fillRect(4, 7, 8, 2);
    ctx.fillRect(7, 5, 2, 10);
    ctx.fillRect(4, 11, 2, 3);
    ctx.fillRect(10, 11, 2, 3);
    // Pixel glyph 2 (テ)
    ctx.fillRect(4, 19, 8, 2);
    ctx.fillRect(3, 23, 10, 2);
    ctx.fillRect(7, 25, 2, 5);
    // Pixel glyph 3 (ル)
    ctx.fillRect(5, 34, 2, 8);
    ctx.fillRect(9, 33, 2, 9);
    ctx.fillRect(11, 39, 2, 2);
  });

  // Japanese Onsen / Bathhouse Sign ("♨")
  const signOnsen = makePixelTexture(32, 24, (ctx, w, h) => {
    ctx.fillStyle = "#FFF5E0";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#3A2C3B";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, w - 2, h - 2);
    ctx.fillStyle = "#D42A34";
    // Steam waves
    ctx.fillRect(10, 5, 2, 5);
    ctx.fillRect(15, 4, 2, 6);
    ctx.fillRect(20, 5, 2, 5);
    // Basin arc
    ctx.fillRect(8, 13, 16, 2);
    ctx.fillRect(7, 15, 3, 2);
    ctx.fillRect(22, 15, 3, 2);
    ctx.fillRect(9, 17, 14, 2);
  });

  // Arcade / Convenience Store Sign
  const signShop = makePixelTexture(32, 12, (ctx, w, h) => {
    ctx.fillStyle = "#C9224E";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#201730";
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, w - 1, h - 1);
    ctx.fillStyle = "#FFF4D6";
    ctx.fillRect(4, 4, 4, 4);
    ctx.fillRect(10, 4, 4, 4);
    ctx.fillRect(16, 4, 4, 4);
    ctx.fillRect(22, 4, 6, 4);
  });

  const awningBlue = makePixelTexture(32, 16, (ctx, w, h) => {
    for (let x = 0; x < w; x += 4) {
      ctx.fillStyle = x % 8 === 0 ? "#2E6BE6" : "#F2F0FA";
      ctx.fillRect(x, 0, 4, h);
    }
    ctx.fillStyle = "#1B3F8F";
    ctx.fillRect(0, h - 2, w, 2);
  });

  const awningRed = makePixelTexture(32, 16, (ctx, w, h) => {
    for (let x = 0; x < w; x += 4) {
      ctx.fillStyle = x % 8 === 0 ? "#D9324A" : "#FFF4E0";
      ctx.fillRect(x, 0, 4, h);
    }
    ctx.fillStyle = "#8C1A2B";
    ctx.fillRect(0, h - 2, w, 2);
  });

  // Retro Pixel-Art Sunset Sky with Setting Sun & Stratified Clouds
  const sunsetSky = makePixelTexture(320, 140, (ctx, w, h) => {
    const rng = createSeededRandom(1998);
    // Stepped sunset sky bands (authentic late-90s arcade palette)
    const bands = [
      { y: 0, h: 22, color: "#4D328A" },
      { y: 22, h: 22, color: "#7955B8" },
      { y: 44, h: 20, color: "#B860A4" },
      { y: 64, h: 20, color: "#F778A7" },
      { y: 84, h: 20, color: "#FF9966" },
      { y: 104, h: 18, color: "#FFBC70" },
      { y: 122, h: 18, color: "#FFE082" },
    ];

    for (const band of bands) {
      ctx.fillStyle = band.color;
      ctx.fillRect(0, band.y, w, band.h);
    }

    // Ordered 2x2 pixel dithering across band boundaries
    for (let i = 0; i < bands.length - 1; i++) {
      const upper = bands[i]!;
      const lower = bands[i + 1]!;
      const seamY = lower.y;
      for (let x = 0; x < w; x += 2) {
        ctx.fillStyle = lower.color;
        ctx.fillRect(x + ((seamY / 2) % 2), seamY - 2, 1, 1);
        ctx.fillStyle = upper.color;
        ctx.fillRect(x, seamY, 1, 1);
      }
    }

    // Radiant golden halo around setting sun (center horizon)
    const sunX = Math.floor(w / 2);
    const sunY = h - 14;
    const drawPixelCircle = (
      cx: number,
      cy: number,
      r: number,
      color: string,
    ) => {
      ctx.fillStyle = color;
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            ctx.fillRect(cx + dx, cy + dy, 1, 1);
          }
        }
      }
    };

    drawPixelCircle(sunX, sunY, 34, "rgba(255, 224, 128, 0.25)");
    drawPixelCircle(sunX, sunY, 24, "rgba(255, 236, 153, 0.45)");
    drawPixelCircle(sunX, sunY, 15, "#FFF08A");
    drawPixelCircle(sunX, sunY, 12, "#FFF9C4");

    // Retro horizontal sunset scanlines cutting across bottom of sun
    ctx.fillStyle = "#FFBC70";
    ctx.fillRect(sunX - 16, sunY + 3, 32, 1);
    ctx.fillRect(sunX - 15, sunY + 6, 30, 2);
    ctx.fillRect(sunX - 13, sunY + 10, 26, 2);

    // Layered pixel-art puffy sunset clouds flanking left & right
    const drawCloudBank = (
      cx: number,
      cy: number,
      width: number,
      height: number,
    ) => {
      const puffs = Math.max(3, Math.floor(width / 12));
      for (let p = 0; p < puffs; p++) {
        const px = Math.floor(cx - width / 2 + (p / (puffs - 1 || 1)) * width);
        const py = cy + Math.floor(rng.range(-height * 0.35, height * 0.25));
        const r = Math.floor(rng.range(height * 0.45, height * 0.85));
        // Dark purple top shadow
        drawPixelCircle(px, py - 2, r, "#8A5BB5");
        // Pink middle body
        drawPixelCircle(px, py, Math.max(2, r - 1), "#E57AA8");
        // Warm orange/gold underside glow
        drawPixelCircle(px, py + 2, Math.max(2, r - 2), "#FFAA6B");
      }
    };

    drawCloudBank(42, 48, 76, 12);
    drawCloudBank(102, 62, 64, 10);
    drawCloudBank(218, 60, 68, 10);
    drawCloudBank(276, 46, 80, 12);
    drawCloudBank(28, 80, 56, 9);
    drawCloudBank(292, 78, 60, 9);
  });

  // Distant Coastal Industrial Harbor Skyline + Cranes (Transparent Background)
  const harborSkyline = makePixelTexture(512, 96, (ctx, w, h) => {
    const rng = createSeededRandom(2049);
    ctx.clearRect(0, 0, w, h);

    const drawCrane = (baseX: number, dir: 1 | -1, scale = 1) => {
      ctx.fillStyle = "#30285C";
      const legH = Math.floor(26 * scale);
      const topY = h - legH;
      // Support A-frame legs
      ctx.fillRect(baseX - 6, topY, 2, legH);
      ctx.fillRect(baseX + 5, topY, 2, legH);
      ctx.fillRect(baseX - 6, topY + 8, 13, 2);
      ctx.fillRect(baseX - 6, topY + 16, 13, 2);
      // Horizontal gantry boom
      const boomLen = Math.floor(26 * scale);
      ctx.fillRect(
        dir === 1 ? baseX - 10 : baseX - boomLen + 10,
        topY,
        boomLen,
        2,
      );
      // Diagonal truss cable
      ctx.strokeStyle = "#483A82";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(baseX, topY - 8);
      ctx.lineTo(baseX + dir * (boomLen - 10), topY + 1);
      ctx.moveTo(baseX, topY - 8);
      ctx.lineTo(baseX - dir * 9, topY + 1);
      ctx.stroke();
      ctx.fillStyle = "#483A82";
      ctx.fillRect(baseX - 1, topY - 8, 3, 9);
    };

    // Distant hazy background skyline silhouette (lighter purple-indigo)
    ctx.fillStyle = "#5A478F";
    for (let x = 0; x < w; x += 10) {
      // Leave center open for the sun reflection!
      if (x > 218 && x < 294) continue;
      const bh = rng.int(12, 34);
      ctx.fillRect(x, h - bh, rng.int(7, 12), bh);
    }

    // Foreground harbor silhouette (deep indigo-navy)
    const drawCluster = (startX: number, endX: number) => {
      let x = startX;
      while (x < endX) {
        const bw = rng.int(8, 22);
        const bh = rng.int(14, 40);
        ctx.fillStyle = "#2E2659";
        ctx.fillRect(x, h - bh, bw, bh);
        // Subtle warm sunset rim highlight on roof edge
        ctx.fillStyle = "#6F559C";
        ctx.fillRect(x, h - bh, bw, 1);

        // Smokestack occasionally
        if (rng.chance(0.32)) {
          const sx = x + Math.floor(bw / 2);
          ctx.fillStyle = "#2A2252";
          ctx.fillRect(sx, h - bh - 14, 3, 14);
          ctx.fillStyle = "#F09080";
          ctx.fillRect(sx, h - bh - 14, 3, 2);
        }

        // Tiny glowing pixel windows
        for (let wy = h - bh + 4; wy < h - 4; wy += 4) {
          for (let wx = x + 2; wx < x + bw - 2; wx += 4) {
            if (rng.chance(0.28)) {
              ctx.fillStyle = rng.pick(["#FFD66B", "#FFA852", "#FF7F6B"]);
              ctx.fillRect(wx, wy, 2, 2);
            }
          }
        }
        x += bw + rng.int(1, 5);
      }
    };

    drawCluster(4, 210);
    drawCluster(302, 508);

    // Harbor cranes matching left & right edges of reference
    drawCrane(74, 1, 1.15);
    drawCrane(128, -1, 0.9);
    drawCrane(386, -1, 1.05);
    drawCrane(472, -1, 1.3);

    // Low distant coastal seawall strip at very bottom
    ctx.fillStyle = "#251E4A";
    ctx.fillRect(0, h - 6, 216, 6);
    ctx.fillRect(296, h - 6, 216, 6);
  });

  const goraxSkin = makePixelTexture(
    32,
    32,
    (ctx, w, h) => {
      const rng = createSeededRandom(1111);
      ctx.fillStyle = "#7131A0";
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 2) {
        for (let x = 0; x < w; x += 2) {
          const r = rng.next();
          if (r < 0.24) {
            ctx.fillStyle = "#5B2485";
            ctx.fillRect(x, y, 2, 2);
          } else if (r > 0.82) {
            ctx.fillStyle = "#8742BA";
            ctx.fillRect(x, y, 2, 2);
          }
        }
      }
    },
    { wrap: true, repeatX: 2, repeatY: 2 },
  );

  const mekatronArmor = makePixelTexture(
    32,
    32,
    (ctx, w, h) => {
      ctx.fillStyle = "#E5DFE4";
      ctx.fillRect(0, 0, w, h);
      // Crisp mechanical armor panel bevels & rivets
      ctx.strokeStyle = "#BDB7C8";
      ctx.lineWidth = 1;
      ctx.strokeRect(1.5, 1.5, w - 3, h - 3);
      ctx.fillStyle = "#9592A8";
      ctx.fillRect(3, 3, 2, 2);
      ctx.fillRect(w - 5, 3, 2, 2);
      ctx.fillRect(3, h - 5, 2, 2);
      ctx.fillRect(w - 5, h - 5, 2, 2);
      ctx.fillStyle = "#F4F0F5";
      ctx.fillRect(2, 2, w - 4, 1);
    },
    { wrap: true, repeatX: 1, repeatY: 1 },
  );

  const allTextures = [
    facadeCreamWarm,
    facadeGreyOffice,
    facadeTanResidential,
    facadeBlueCommercial,
    facadeWarehouse,
    roofConcrete,
    sidewalk,
    seawall,
    roadSegment,
    roadIntersection,
    craterGround,
    signHotel,
    signOnsen,
    signShop,
    awningBlue,
    awningRed,
    sunsetSky,
    harborSkyline,
    goraxSkin,
    mekatronArmor,
  ];

  cachedPack = {
    facadeCreamWarm,
    facadeGreyOffice,
    facadeTanResidential,
    facadeBlueCommercial,
    facadeWarehouse,
    roofConcrete,
    sidewalk,
    seawall,
    roadSegment,
    roadIntersection,
    craterGround,
    signHotel,
    signOnsen,
    signShop,
    awningBlue,
    awningRed,
    sunsetSky,
    harborSkyline,
    goraxSkin,
    mekatronArmor,
    dispose: () => {
      for (const t of allTextures) {
        t.dispose();
      }
      cachedPack = null;
    },
  };

  return cachedPack;
}
