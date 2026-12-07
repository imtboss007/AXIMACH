const PAPER_SIZES_MM = Object.freeze({
  A0: [841, 1189],
  A1: [594, 841],
  A2: [420, 594],
  A3: [297, 420],
  A4: [210, 297]
});
const PX_PER_MM = 96 / 25.4;
const HEADER_MM = 18;
const FOOTER_MM = 10;

const escapeXml = value => String(value ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
function parseSvg(svg) {
  const match=String(svg||"").trim().match(/^<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/i);
  if(!match)throw new Error("The route diagram could not be prepared as a vector SVG.");
  const attrs=match[1];
  const attr=name=>attrs.match(new RegExp("\\b"+name+"\\s*=\\s*[\"']([^\"']+)[\"']","i"))?.[1];
  const viewBox=String(attr("viewBox")||"").trim().split(/[ ,]+/).map(Number);
  const width=Number.parseFloat(attr("width")||"");
  const height=Number.parseFloat(attr("height")||"");
  const sourceWidth=viewBox.length===4&&viewBox.every(Number.isFinite)&&viewBox[2]>0?viewBox[2]:width;
  const sourceHeight=viewBox.length===4&&viewBox.every(Number.isFinite)&&viewBox[3]>0?viewBox[3]:height;
  if(!Number.isFinite(sourceWidth)||!Number.isFinite(sourceHeight)||sourceWidth<=0||sourceHeight<=0)
    throw new Error("The route diagram has invalid vector dimensions.");
  return {inner:match[2],sourceWidth,sourceHeight};
}

export function getRoutePaperDimensions(paperSize="A3",orientation="landscape",marginMm=10) {
  const source=PAPER_SIZES_MM[String(paperSize||"").toUpperCase()];
  if(!source)throw new Error("Choose an ISO A-series paper size from A0 to A4.");
  if(orientation!=="portrait"&&orientation!=="landscape")throw new Error("Choose portrait or landscape orientation.");
  const safeMargin=Math.max(5,Math.min(25,Number(marginMm)||10));
  const widthMm=orientation==="landscape"?source[1]:source[0];
  const heightMm=orientation==="landscape"?source[0]:source[1];
  const widthPx=widthMm*PX_PER_MM,heightPx=heightMm*PX_PER_MM,marginPx=safeMargin*PX_PER_MM;
  const headerPx=HEADER_MM*PX_PER_MM,footerPx=FOOTER_MM*PX_PER_MM;
  return {
    paperSize:String(paperSize).toUpperCase(),orientation,widthMm,heightMm,widthPx,heightPx,marginMm:safeMargin,marginPx,
    headerPx,footerPx,contentWidthPx:Math.max(1,widthPx-marginPx*2),
    contentHeightPx:Math.max(1,heightPx-marginPx*2-headerPx-footerPx)
  };
}

function paperFrame(inner,spec,sourceWidth,sourceHeight,metadata={}) {
  const contentWidth=spec.contentWidthPx,contentHeight=spec.contentHeightPx;
  const scale=Math.min(contentWidth/sourceWidth,contentHeight/sourceHeight);
  const x=(spec.widthPx-sourceWidth*scale)/2;
  const y=spec.marginPx+spec.headerPx+(contentHeight-sourceHeight*scale)/2;
  const title=escapeXml(metadata.title||"Manufacturing Route");
  const details=[metadata.company,metadata.po,metadata.component,metadata.branch].filter(Boolean).map(escapeXml);
  const detailsLine=details.join("  ·  ");
  const margin=spec.marginPx;
  const headerY=margin+23;
  const footerY=spec.heightPx-margin-8;
  const pageTitle=spec.paperSize+" · "+spec.orientation.toUpperCase();
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${spec.widthMm}mm" height="${spec.heightMm}mm" viewBox="0 0 ${spec.widthPx} ${spec.heightPx}" role="img" aria-label="${title}">
  <defs><linearGradient id="axPageHeader" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0b2740"/><stop offset="1" stop-color="#174c69"/></linearGradient></defs>
  <rect width="100%" height="100%" fill="#fff"/>
  <rect x="0" y="0" width="${spec.widthPx}" height="${spec.headerPx+spec.marginPx}" fill="url(#axPageHeader)"/>
  <rect x="${margin}" y="${margin+7}" width="5" height="21" rx="2.5" fill="#52d5eb"/>
  <text x="${margin+17}" y="${headerY}" fill="#fff" font-family="Arial,sans-serif" font-size="17" font-weight="700">AXIMACH · ROUTE DOCUMENT</text>
  <text x="${spec.widthPx-margin}" y="${headerY}" text-anchor="end" fill="#b9d8e8" font-family="Arial,sans-serif" font-size="10" font-weight="700">${pageTitle}</text>
  <text x="${margin}" y="${spec.marginPx+spec.headerPx+17}" fill="#173954" font-family="Arial,sans-serif" font-size="15" font-weight="700">${title}</text>
  ${detailsLine?`<text x="${margin}" y="${spec.marginPx+spec.headerPx+34}" fill="#627d91" font-family="Arial,sans-serif" font-size="9">${detailsLine}</text>`:""}
  <rect x="${margin-1}" y="${y-1}" width="${sourceWidth*scale+2}" height="${sourceHeight*scale+2}" fill="#fff" stroke="#dce6ee" stroke-width="1"/>
  <g transform="translate(${x} ${y}) scale(${scale})">${inner}</g>
  <path d="M ${margin} ${spec.heightPx-spec.marginPx-18} H ${spec.widthPx-margin}" stroke="#dbe5ec" stroke-width="1"/>
  <text x="${margin}" y="${footerY}" fill="#6d8496" font-family="Arial,sans-serif" font-size="8">Generated from saved AXIMACH route records · Vector output</text>
  <text x="${spec.widthPx-margin}" y="${footerY}" text-anchor="end" fill="#6d8496" font-family="Arial,sans-serif" font-size="8">${spec.paperSize} · ${spec.orientation}</text>
</svg>`;
}

export function createPaperSvg(sourceSvg,{paperSize="A3",orientation="landscape",title="",company="",po="",component="",branch="",marginMm=10}={}) {
  const source=parseSvg(sourceSvg);
  const spec=getRoutePaperDimensions(paperSize,orientation,marginMm);
  return paperFrame(source.inner,spec,source.sourceWidth,source.sourceHeight,{title,company,po,component,branch});
}

export function createRoutePrintHtml(sourceSvg,{paperSize="A3",orientation="landscape",title="AXIMACH Manufacturing Route",company="",po="",component="",branch="",marginMm=10}={}) {
  const source=parseSvg(sourceSvg);
  const spec=getRoutePaperDimensions(paperSize,orientation,marginMm);
  const overlap=42;
  const xStep=Math.max(1,spec.contentWidthPx-overlap);
  const yStep=Math.max(1,spec.contentHeightPx-overlap);
  const columns=Math.max(1,Math.ceil(Math.max(0,source.sourceWidth-overlap)/xStep));
  const rows=Math.max(1,Math.ceil(Math.max(0,source.sourceHeight-overlap)/yStep));
  const total=columns*rows;
  const esc=escapeXml;
  const pages=[];
  for(let row=0;row<rows;row++)for(let column=0;column<columns;column++){
    const index=row*columns+column+1;
    const x=Math.min(column*xStep,Math.max(0,source.sourceWidth-spec.contentWidthPx));
    const y=Math.min(row*yStep,Math.max(0,source.sourceHeight-spec.contentHeightPx));
    const meta=[company,po,component,branch].filter(Boolean).map(esc).join(" · ");
    pages.push(`<section class="ax-print-page">
      <header class="ax-print-header"><span class="ax-print-mark">A</span><div><strong>AXIMACH · ROUTE DOCUMENT</strong><h1>${esc(title)}</h1><small>${meta}</small></div><b>${spec.paperSize} · ${spec.orientation}</b></header>
      <main class="ax-print-content"><svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${spec.contentWidthPx} ${spec.contentHeightPx}" preserveAspectRatio="xMinYMin meet">${source.inner}</svg></main>
      <footer class="ax-print-footer"><span>Generated from saved AXIMACH manufacturing records</span><strong>PAGE ${String(index).padStart(2,"0")} / ${String(total).padStart(2,"0")}</strong></footer>
    </section>`);
  }
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
  <style>
    @page{size:${spec.widthMm}mm ${spec.heightMm}mm;margin:0}
    *{box-sizing:border-box}
    html,body{margin:0;padding:0;background:#e8eef3;color:#16324a;font-family:Arial,Helvetica,sans-serif}
    .ax-print-page{width:${spec.widthMm}mm;height:${spec.heightMm}mm;position:relative;display:flex;flex-direction:column;gap:0;overflow:hidden;background:#fff;padding:${spec.marginMm}mm;page-break-after:always;break-after:page}
    .ax-print-page:last-child{page-break-after:auto;break-after:auto}
    .ax-print-header{height:${HEADER_MM}mm;min-height:${HEADER_MM}mm;display:flex;align-items:center;gap:4mm;border-bottom:1px solid #d6e3ed;padding-bottom:2mm}
    .ax-print-mark{display:grid;place-items:center;width:12mm;height:12mm;border-radius:3mm;background:#0e3855;color:#68e0f1;font-size:18pt;font-weight:800}
    .ax-print-header>div{min-width:0;flex:1}
    .ax-print-header strong{font-size:8pt;letter-spacing:1.2px;color:#317d9d}
    .ax-print-header h1{font-size:15pt;margin:1mm 0;color:#163b58}
    .ax-print-header small{font-size:7pt;color:#637f93}
    .ax-print-header>b{font-size:8pt;color:#547087;white-space:nowrap}
    .ax-print-content{flex:1;min-height:0;width:100%;padding:3mm 0;overflow:hidden}
    .ax-print-content>svg{display:block;width:100%;height:100%;background:#fff}
    .ax-print-footer{height:${FOOTER_MM}mm;min-height:${FOOTER_MM}mm;border-top:1px solid #d6e3ed;display:flex;align-items:flex-end;justify-content:space-between;color:#71889a;font-size:7pt}
    @media screen{.ax-print-page{margin:12px auto;box-shadow:0 6px 28px rgba(15,47,72,.18)}}
    @media print{html,body{background:#fff}.ax-print-page{margin:0;box-shadow:none}}
  </style></head><body>${pages.join("")}<script>window.addEventListener("load",()=>setTimeout(()=>window.print(),350));</script></body></html>`;
}
