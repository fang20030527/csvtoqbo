export function qboFilename(sourceFileName: string) {
  const base = sourceFileName
    .replace(/\.csv$/i, "")
    .normalize("NFKD")
    .replace(/[^\w.-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")
    .slice(0, 80);

  return `${base || "transactions"}.qbo`;
}

export function downloadQbo(content: string, filename: string) {
  const blob = new Blob([content], {
    type: "application/x-ofx;charset=us-ascii",
  });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename.toLowerCase().endsWith(".qbo")
    ? filename
    : `${filename}.qbo`;
  anchor.hidden = true;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
}
