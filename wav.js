function encodeWav(samples, sampleRate, bitsPerSample = 16) {
  const is24 = bitsPerSample === 24;
  const bytesPerSample = is24 ? 3 : 2;
  const dataSize = samples.length * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  const write = (offset, value) => [...value].forEach((char, index) => view.setUint8(offset + index, char.charCodeAt(0)));
  write(0, 'RIFF'); view.setUint32(4, 36 + dataSize, true); write(8, 'WAVE');
  write(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true);
  view.setUint16(22, 1, true); view.setUint32(24, sampleRate, true); view.setUint32(28, sampleRate * bytesPerSample, true);
  view.setUint16(32, bytesPerSample, true); view.setUint16(34, bitsPerSample, true); write(36, 'data'); view.setUint32(40, dataSize, true);
  let peak = 0;
  for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
  const gain = peak > 0.94 ? 0.94 / peak : 1;
  for (let index = 0; index < samples.length; index++) {
    const sample = Math.max(-1, Math.min(1, samples[index] * gain));
    if (is24) {
      const val = Math.round(sample * 0x7fffff) & 0xffffff;
      view.setUint8(44 + index * 3, val & 255); view.setUint8(44 + index * 3 + 1, (val >> 8) & 255); view.setUint8(44 + index * 3 + 2, (val >> 16) & 255);
    } else {
      view.setInt16(44 + index * bytesPerSample, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
    }
  }
  return new Blob([buffer], { type: 'audio/wav' });
}
