import { Mp3Encoder } from '@breezystack/lamejs';

function floatTo16BitPCM(input: Float32Array): Int16Array {
  const out = new Int16Array(input.length);
  for (let i = 0; i < input.length; i++) {
    const s = Math.max(-1, Math.min(1, input[i]));
    out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return out;
}

export async function encodeBlobToMp3(blob: Blob, kbps: 128 | 192 | 320 = 192): Promise<Blob> {
  const arrayBuffer = await blob.arrayBuffer();
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();

  try {
    const decoded = await ctx.decodeAudioData(arrayBuffer);
    const channels = Math.min(2, decoded.numberOfChannels);
    const sampleRate = decoded.sampleRate;
    const encoder = new Mp3Encoder(channels, sampleRate, kbps);

    const leftPCM = floatTo16BitPCM(decoded.getChannelData(0));
    const rightPCM = channels === 2 ? floatTo16BitPCM(decoded.getChannelData(1)) : leftPCM;

    const blockSize = 1152;
    const mp3Chunks: Uint8Array[] = [];

    for (let i = 0; i < leftPCM.length; i += blockSize) {
      const lChunk = leftPCM.subarray(i, i + blockSize);
      const rChunk = rightPCM.subarray(i, i + blockSize);
      const encoded = channels === 2 ? encoder.encodeBuffer(lChunk, rChunk) : encoder.encodeBuffer(lChunk);
      if (encoded.length > 0) {
        mp3Chunks.push(new Uint8Array(encoded));
      }
    }

    const tail = encoder.flush();
    if (tail.length > 0) {
      mp3Chunks.push(new Uint8Array(tail));
    }

    return new Blob(mp3Chunks as BlobPart[], { type: 'audio/mp3' });
  } finally {
    await ctx.close();
  }
}

export async function encodeBlobToWav(blob: Blob): Promise<Blob> {
  const arrayBuffer = await blob.arrayBuffer();
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();

  try {
    const decoded = await ctx.decodeAudioData(arrayBuffer);
    const numChannels = Math.min(2, decoded.numberOfChannels);
    const sampleRate = decoded.sampleRate;
    const length = decoded.length * numChannels * 2 + 44;
    const buffer = new ArrayBuffer(length);
    const view = new DataView(buffer);

    const writeString = (offset: number, str: string) => {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    };

    writeString(0, 'RIFF');
    view.setUint32(4, 36 + decoded.length * numChannels * 2, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * numChannels * 2, true);
    view.setUint16(32, numChannels * 2, true);
    view.setUint16(34, 16, true);
    writeString(36, 'data');
    view.setUint32(40, decoded.length * numChannels * 2, true);

    let offset = 44;
    const channels: Float32Array[] = [];
    for (let c = 0; c < numChannels; c++) {
      channels.push(decoded.getChannelData(c));
    }
    for (let i = 0; i < decoded.length; i++) {
      for (let c = 0; c < numChannels; c++) {
        const s = Math.max(-1, Math.min(1, channels[c][i]));
        view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        offset += 2;
      }
    }

    return new Blob([buffer], { type: 'audio/wav' });
  } finally {
    await ctx.close();
  }
}

export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
