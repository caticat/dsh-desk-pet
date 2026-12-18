// Shared by the browser's ZIP exporter and the Host. Check signatures without
// decoding or re-encoding artwork. The Host may pass only the header and tail.
export function matchesArtwork(file, bytes) {
  if (bytes.length < 20) return false
  const at = (offset, text) => {
    for (let i = 0; i < text.length; i++) if (bytes[offset + i] !== text.charCodeAt(i)) return false
    return true
  }
  switch (file.split('.').pop().toLowerCase()) {
    case 'png':
      return at(0, '\x89PNG\r\n\x1a\n') && at(12, 'IHDR') && at(bytes.length - 8, 'IEND')
    case 'gif':
      return at(0, 'GIF87a') || at(0, 'GIF89a')
    case 'webp':
      return at(0, 'RIFF') && at(8, 'WEBP')
    default:
      return false
  }
}
