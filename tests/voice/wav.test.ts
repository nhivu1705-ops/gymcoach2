import { describe, expect, it } from "vitest";
import { pcmToWav } from "@/lib/voice/wav";

const text = (b: Uint8Array, from: number, len: number) => String.fromCharCode(...b.slice(from, from + len));

describe("pcmToWav", () => {
  const pcm = new Uint8Array([1, 2, 3, 4, 5, 6]);
  const wav = pcmToWav(pcm, 24000);
  const view = new DataView(wav.buffer);

  it("adds a 44-byte header in front of the samples", () => {
    expect(wav.length).toBe(44 + pcm.length);
    expect(Array.from(wav.slice(44))).toEqual(Array.from(pcm));
  });

  it("writes the RIFF/WAVE/fmt/data tags", () => {
    expect(text(wav, 0, 4)).toBe("RIFF");
    expect(text(wav, 8, 4)).toBe("WAVE");
    expect(text(wav, 12, 4)).toBe("fmt ");
    expect(text(wav, 36, 4)).toBe("data");
  });

  it("stores the sample rate, channel count, bit depth and sizes", () => {
    expect(view.getUint32(24, true)).toBe(24000);
    expect(view.getUint16(22, true)).toBe(1);
    expect(view.getUint16(34, true)).toBe(16);
    expect(view.getUint32(40, true)).toBe(pcm.length);
    expect(view.getUint32(4, true)).toBe(36 + pcm.length);
  });
});
