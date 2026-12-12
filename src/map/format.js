// Kartenformat: Kodieren/Dekodieren der Tile-Ebenen.
// Wird vom Spiel (Laden) und von den Werkzeugen unter tools/ (Erzeugen) benutzt.
//
// Eine Ebene ist { encoding, data } mit data = base64.
//   u8     – 1 Byte pro Tile
//   u16le  – 2 Byte pro Tile (Little Endian), z. B. Höhe in Metern
//   rle8   – Lauflängen: [Anzahl 1..255, Wert u8]…
//   rle16  – Lauflängen: [Anzahl 1..255, Wert u16le]…  (Regionen: > 255 Gemeinden möglich)

export const MAP_FORMAT = 1;

function bytesToBase64(bytes) {
  let s = '';
  const CHUNK = 0x8000;
  for (let i = 0; i < bytes.length; i += CHUNK) {
    s += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
  }
  return btoa(s);
}

function base64ToBytes(b64) {
  const s = atob(b64);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

export function encodeLayer(values, encoding) {
  let bytes;
  switch (encoding) {
    case 'u8':
      bytes = Uint8Array.from(values);
      break;
    case 'u16le':
      bytes = new Uint8Array(values.length * 2);
      for (let i = 0; i < values.length; i++) {
        bytes[2 * i] = values[i] & 255;
        bytes[2 * i + 1] = (values[i] >> 8) & 255;
      }
      break;
    case 'rle8':
    case 'rle16': {
      const wide = encoding === 'rle16';
      const out = [];
      let i = 0;
      while (i < values.length) {
        const v = values[i];
        let n = 1;
        while (i + n < values.length && values[i + n] === v && n < 255) n++;
        out.push(n, v & 255);
        if (wide) out.push((v >> 8) & 255);
        i += n;
      }
      bytes = Uint8Array.from(out);
      break;
    }
    default:
      throw new Error(`Unbekannte Kodierung: ${encoding}`);
  }
  return { encoding, data: bytesToBase64(bytes) };
}

export function decodeLayer(layer, length) {
  const bytes = base64ToBytes(layer.data);
  switch (layer.encoding) {
    case 'u8':
      if (bytes.length !== length) throw new Error('Ebene hat falsche Länge');
      return bytes;
    case 'u16le': {
      const out = new Uint16Array(length);
      for (let i = 0; i < length; i++) out[i] = bytes[2 * i] | (bytes[2 * i + 1] << 8);
      return out;
    }
    case 'rle8':
    case 'rle16': {
      const wide = layer.encoding === 'rle16';
      const step = wide ? 3 : 2;
      const out = wide ? new Uint16Array(length) : new Uint8Array(length);
      let p = 0;
      for (let i = 0; i < bytes.length; i += step) {
        const n = bytes[i];
        const v = wide ? bytes[i + 1] | (bytes[i + 2] << 8) : bytes[i + 1];
        out.fill(v, p, p + n);
        p += n;
      }
      if (p !== length) throw new Error('Ebene hat falsche Länge');
      return out;
    }
    default:
      throw new Error(`Unbekannte Kodierung: ${layer.encoding}`);
  }
}
