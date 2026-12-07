export type RoutePaperSize="A0"|"A1"|"A2"|"A3"|"A4";
export type RoutePaperOrientation="portrait"|"landscape";
export type RoutePaperDimensions={
  paperSize:RoutePaperSize;orientation:RoutePaperOrientation;widthMm:number;heightMm:number;
  widthPx:number;heightPx:number;marginMm:number;marginPx:number;headerPx:number;footerPx:number;
  contentWidthPx:number;contentHeightPx:number;
};
export type RoutePaperMetadata={
  paperSize?:RoutePaperSize;orientation?:RoutePaperOrientation;title?:string;company?:string;
  po?:string;component?:string;branch?:string;marginMm?:number;
};
export function getRoutePaperDimensions(paperSize?:RoutePaperSize,orientation?:RoutePaperOrientation,marginMm?:number):RoutePaperDimensions;
export function createPaperSvg(sourceSvg:string,metadata?:RoutePaperMetadata):string;
export function createRoutePrintHtml(sourceSvg:string,metadata?:RoutePaperMetadata):string;
