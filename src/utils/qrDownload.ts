function sanitizeFilename(name: string, fallback: string): string {
  const cleaned = name.replace(/[<>:"\/\\|?*\x00-\x1f]/g, '_').trim();
  return cleaned || fallback;
}

export function downloadQrFromContainer(
  containerEl: HTMLElement | null,
  filename: string,
  meta?: { title: string; productId: string; serialNumber: string }
): boolean {
  if (!containerEl) return false;
  const svg = containerEl.querySelector('svg');
  if (!svg) return false;

  const safeFilename = sanitizeFilename(filename, 'productpass-qr');
  const serializer = new XMLSerializer();
  const svgData = serializer.serializeToString(svg);
  const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  const img = new Image();
  img.onerror = () => {
    URL.revokeObjectURL(url);
  };
  img.onload = () => {
    try {
      const scale = 3;
      const padding = (48 * scale) / 2;
      const headerHeight = meta ? (40 * scale) / 2 : 0;
      const footerHeight = meta ? (64 * scale) / 2 : 0;
      const qrSize = 240 * scale;
      const width = qrSize + padding * 2;
      const height = qrSize + padding * 2 + headerHeight + footerHeight;

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, width - 4, height - 4);

      if (meta) {
        ctx.fillStyle = '#0b162c';
        ctx.font = `700 ${18 * (scale / 1.5)}px system-ui, -apple-system, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('PRODUCTPASS DIGITAL IDENTITY', width / 2, padding + 14);
      }

      ctx.drawImage(img, padding, padding + headerHeight, qrSize, qrSize);

      if (meta) {
        ctx.fillStyle = '#0f172a';
        ctx.font = `600 ${20 * (scale / 1.5)}px system-ui, -apple-system, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(meta.title.slice(0, 38), width / 2, padding + headerHeight + qrSize + 44);

        ctx.fillStyle = '#475569';
        ctx.font = `500 ${15 * (scale / 1.5)}px monospace`;
        ctx.fillText(`${meta.productId}  |  SN: ${meta.serialNumber}`, width / 2, padding + headerHeight + qrSize + 78);
      }

      const pngUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = `${safeFilename}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      URL.revokeObjectURL(url);
    }
  };
  img.src = url;
  return true;
}

export function exportToCsv(filename: string, headers: string[], rows: (string | number)[][]): void {
  const safeFilename = sanitizeFilename(filename, 'productpass-export');
  const escape = (val: string | number) => {
    let str = String(val ?? '');
    // Prevent spreadsheet formula injection
    if (/^[=+\-@\t\r]/.test(str)) {
      str = `'${str}`;
    }
    if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeFilename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
