import { useEffect, useMemo, useRef, useState } from "react";
import * as echarts from "echarts";
import type { OperationRecord } from "./manufacturingData";

type Props = { operations: OperationRecord[] };

const statusOrder: OperationRecord["status"][] = [
  "Running", "Queued", "Planned", "Delayed", "Quality hold", "Rejected", "Complete"
];
function readChartTheme() {
  const dashboard = document.querySelector(".axdash");
  const style = getComputedStyle(dashboard || document.documentElement);
  const shell = getComputedStyle(document.documentElement);
  const get = (name:string,fallback:string) => style.getPropertyValue(name).trim() || fallback;
  const shellValue = (name:string,fallback:string) => shell.getPropertyValue(name).trim() || fallback;
  /* Keep the decorative ECharts palette available to non-lifecycle series.
     Production lifecycle colours below deliberately use semantic status tokens. */
  const chartTokenPrefix = "--ax-theme-chart-";
  const savedChartColours = Array.from({length:7},(_,index)=>shellValue(
    chartTokenPrefix+(index+1),
    ["#2b80d8","#55a6bd","#8799ae","#c58a2d","#c65d66","#8f5365","#249875"][index]
  ));
  const decorativeColours = [
    get("--axdash-control-cyan",savedChartColours[0]),
    get("--axdash-control-accent",savedChartColours[1]),
    get("--axdash-control-muted",savedChartColours[2]),
    get("--axdash-amber",savedChartColours[3]),
    get("--axdash-red",savedChartColours[4]),
    savedChartColours[5],
    savedChartColours[6]
  ];
  const statusColours:Record<OperationRecord["status"],string> = {
    Running:shellValue("--ax-semantic-status-running","#2b80d8"),
    Queued:shellValue("--ax-semantic-status-queued","#64748b"),
    Planned:shellValue("--ax-semantic-status-planned","#8799ae"),
    Delayed:shellValue("--ax-semantic-status-delayed","#c58a2d"),
    "Quality hold":shellValue("--ax-semantic-status-quality-hold","#8f5365"),
    Rejected:shellValue("--ax-semantic-status-rejected","#b42318"),
    Complete:shellValue("--ax-semantic-status-complete","#18794e")
  };
  return {
    colours:decorativeColours,
    statusColours,
    text:get("--axdash-control-text",shellValue("--ax-theme-text","#edf5f7")),
    muted:get("--axdash-control-muted",shellValue("--ax-theme-muted","#b7c7cf")),
    border:get("--axdash-control-line",shellValue("--ax-theme-border","rgba(133,157,187,.32)")),
    panel:get("--axdash-control-raised",shellValue("--ax-theme-panel","rgba(129,153,181,.10)"))
  };
}


export default function ProductionStatusChart({ operations }: Props) {
  const chartRef = useRef<HTMLDivElement | null>(null);
  const [themeRevision,setThemeRevision]=useState(0);
  useEffect(()=>{
    const refresh=()=>setThemeRevision(value=>value+1);
    window.addEventListener("aximach-theme-updated",refresh);
    return ()=>window.removeEventListener("aximach-theme-updated",refresh);
  },[]);

  const counts = useMemo(() => statusOrder.map(status => ({
    name: status,
    value: operations.filter(operation => operation.status === status).length
  })), [operations]);

  useEffect(() => {
    const container = chartRef.current;
    if (!container || operations.length === 0) return;
    const chart = echarts.init(container, undefined, { renderer: "canvas" });
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const theme=readChartTheme();
    chart.setOption({
      animation: !prefersReducedMotion,
      animationDuration: 320,
      animationEasing: "cubicOut",
      grid: { left: 128, right: 30, top: 10, bottom: 27, containLabel: true },
      tooltip: {
        trigger: "axis",
        axisPointer: { type: "shadow" },
        valueFormatter: (value: unknown) => String(value) + (Number(value) === 1 ? " operation" : " operations")
      },
      xAxis: {
        type: "value",
        minInterval: 1,
        axisLabel: { color: theme.muted, fontSize: 11, fontWeight: 600 },
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { color: theme.border, type: "dashed" } }
      },
      yAxis: {
        type: "category",
        inverse: true,
        data: counts.map(item => item.name),
        axisLabel: { color: theme.text, fontSize: 11, fontWeight: 600, width: 108, overflow: "truncate" },
        axisLine: { show: false },
        axisTick: { show: false }
      },
      series: [{
        name: "Saved operations",
        type: "bar",
        barMaxWidth: 19,
        showBackground: true,
        backgroundStyle: { color: theme.panel, borderRadius: 5 },
        itemStyle: { borderRadius: [0, 5, 5, 0] },
        label: { show: true, position: "right", color: theme.text, fontSize: 11, fontWeight: 700 },
        data: counts.map(item => ({
          value: item.value,
          itemStyle: { color: theme.statusColours[item.name] }
        }))
      }]
    });
    const resize = () => chart.resize();
    window.addEventListener("resize", resize);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    observer?.observe(container);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", resize);
      chart.dispose();
    };
  }, [operations, counts, themeRevision]);

  if (operations.length === 0) {
    return <div className="production-status-empty" role="status">
      <span>No saved production operations yet.</span>
      <small>Create purchase orders and process routes to populate this chart. No sample values are shown.</small>
    </div>;
  }

  return <div className="production-status-chart-wrap">
    <div ref={chartRef} className="production-status-chart" role="img"
      aria-label={counts.map(item => item.name + ": " + item.value).join(", ") + " saved production operations"} />
    <div className="production-status-chart-summary" aria-label="Operation status totals">
      {counts.filter(item => item.value > 0).map(item => <span key={item.name}>
        <i style={{ background: readChartTheme().statusColours[item.name] }} />
        <b>{item.value.toLocaleString("en-IN")}</b> {item.name}
      </span>)}
    </div>
  </div>;
}
