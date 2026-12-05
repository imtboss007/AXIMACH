import type { ComponentTransportStopRecord } from "./manufacturingData";
export type StopManifestParseResult = { stops: ComponentTransportStopRecord[]; error?: string };
export function parseTransportStopManifestText(text:string,makeId:(prefix:string)=>string):StopManifestParseResult;
export function serializeTransportStopManifest(stops?:ComponentTransportStopRecord[]):string;
