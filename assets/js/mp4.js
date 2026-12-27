// Video MP4 (H.264, senza audio) codificato nel browser con WebCodecs: un fotogramma alla volta, più veloce del
// tempo reale e senza scatti. Il contenitore MP4 è scritto qui sotto, senza librerie esterne.

const u8 = (...v) => new Uint8Array(v);
const u16 = (v) => u8((v >> 8) & 255, v & 255);
const u32 = (v) => u8((v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255);
const str = (s) => new TextEncoder().encode(s);
const zeros = (n) => new Uint8Array(n);
const join = (parts) => {
  const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
};
const box = (type, ...parts) => { const body = join(parts); return join([u32(body.length + 8), str(type), body]); };
const full = (type, version, flags, ...parts) => box(type, u32((version << 24) | flags), ...parts);
const table = (rows) => join([u32(rows.length), ...rows.map((r) => join(r.map(u32)))]);
const MATRIX = join([0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000].map(u32));

/** samples: [{ data, key, frame }] in ordine di decodifica; frame = numero del fotogramma mostrato. */
function mp4(samples, { W, H, fps, avcC, color }) {
  const n = samples.length, tick = 512, scale = fps * tick, dur = n * tick, ms = Math.round((n / fps) * 1000);
  const ftyp = box("ftyp", str("isom"), u32(512), str("isomiso2avc1mp41"));
  const CODE = { bt709: 1, smpte170m: 6, bt470bg: 5, "iec61966-2-1": 13, rgb: 0 };
  const colr = color ? box("colr", str("nclx"), u16(CODE[color.primaries] ?? 1), u16(CODE[color.transfer] ?? 1), u16(CODE[color.matrix] ?? 1), u8(color.fullRange ? 128 : 0)) : u8();
  const avc1 = box("avc1", zeros(6), u16(1), zeros(16), u16(W), u16(H), u32(0x480000), u32(0x480000), u32(0), u16(1), zeros(32), u16(24), u16(0xffff), box("avcC", avcC), colr);
  const reordered = samples.some((s, i) => s.frame !== i);
  const moov = (offset) => box("moov",
    full("mvhd", 0, 0, u32(0), u32(0), u32(1000), u32(ms), u32(0x10000), u16(0x100), zeros(10), MATRIX, zeros(24), u32(2)),
    box("trak",
      full("tkhd", 0, 3, u32(0), u32(0), u32(1), u32(0), u32(ms), zeros(16), MATRIX, u32(W << 16), u32(H << 16)),
      box("mdia",
        full("mdhd", 0, 0, u32(0), u32(0), u32(scale), u32(dur), u16(0x55c4), u16(0)),
        full("hdlr", 0, 0, u32(0), str("vide"), zeros(12), str("5DWN\0")),
        box("minf",
          full("vmhd", 0, 1, zeros(8)),
          box("dinf", full("dref", 0, 0, u32(1), full("url ", 0, 1))),
          box("stbl",
            full("stsd", 0, 0, u32(1), avc1),
            full("stts", 0, 0, table([[n, tick]])),
            reordered ? full("ctts", 1, 0, table(samples.map((s, i) => [1, (s.frame - i) * tick]))) : u8(),
            full("stss", 0, 0, table(samples.flatMap((s, i) => (s.key ? [[i + 1]] : [])))),
            full("stsc", 0, 0, table([[1, n, 1]])),
            full("stsz", 0, 0, u32(0), table(samples.map((s) => [s.data.length]))),
            full("stco", 0, 0, table([[offset]])))))));
  const head = ftyp.length + moov(0).length + 8, size = samples.reduce((s, x) => s + x.data.length, 0);
  return new Blob([ftyp, moov(head), u32(size + 8), str("mdat"), ...samples.map((s) => s.data)], { type: "video/mp4" });
}

/** Configurazione H.264 accettata dal browser, dalla qualità più alta; null = video non disponibile. */
async function pickConfig(W, H, fps, bitrate) {
  if (!("VideoEncoder" in window)) return null;
  for (const codec of ["avc1.640028", "avc1.4d0028", "avc1.42e028", "avc1.640033", "avc1.42001f"]) {
    const cfg = { codec, width: W, height: H, bitrate, framerate: fps, avc: { format: "avc" } };
    try { if ((await VideoEncoder.isConfigSupported(cfg)).supported) return cfg; } catch { /* codec non riconosciuto */ }
  }
  return null;
}

/** draw(ctx, i) disegna il fotogramma i; onProgress(0..1). Restituisce il Blob MP4. */
export async function encodeMp4({ W, H, fps = 30, frames, bitrate = 12e6, draw, onProgress }) {
  const cfg = await pickConfig(W, H, fps, bitrate);
  if (!cfg) throw new Error("no-h264");
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d", { alpha: false });
  const samples = [];
  let avcC = null, color = null, failure = null;
  const enc = new VideoEncoder({
    output: (chunk, meta) => {
      const dc = meta?.decoderConfig;
      if (dc?.description) {
        const d = dc.description;
        avcC = ArrayBuffer.isView(d) ? new Uint8Array(d.buffer, d.byteOffset, d.byteLength).slice() : new Uint8Array(d).slice();
        color = dc.colorSpace?.matrix ? dc.colorSpace : color;
      }
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      samples.push({ data, key: chunk.type === "key", frame: Math.round((chunk.timestamp * fps) / 1e6) });
    },
    error: (e) => { failure = e; },
  });
  try {
    enc.configure(cfg);
    for (let i = 0; i < frames && !failure; i++) {
      draw(ctx, i);
      const f = new VideoFrame(canvas, { timestamp: Math.round((i * 1e6) / fps), duration: Math.round(1e6 / fps) });
      enc.encode(f, { keyFrame: i % (fps * 2) === 0 });
      f.close();
      while (enc.encodeQueueSize > 8 && !failure) await new Promise((r) => { const t = setTimeout(r, 200); enc.addEventListener("dequeue", () => { clearTimeout(t); r(); }, { once: true }); });
      if (i % 15 === 0) { onProgress?.(i / frames); await new Promise((r) => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); }); }
    }
    if (!failure) await enc.flush();
  } finally { if (enc.state !== "closed") enc.close(); }
  if (failure) throw failure;
  if (!avcC || samples.length !== frames) throw new Error(`video incompleto: ${samples.length}/${frames}`);
  return mp4(samples, { W, H, fps, avcC, color });
}
