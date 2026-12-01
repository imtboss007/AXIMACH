/** Canonical visual and semantic registry for AXIMACH's 23 graph connector types.
 *  Twenty-one are persisted operation-to-operation relationships. Material and
 *  Transport remain dedicated links owned by their material/transport records.
 */
export const RELATIONSHIP_CONNECTOR_DEFINITIONS = [
  {id:"main",label:"Main route",description:"Primary manufacturing sequence",symbol:"→",category:"route",lightColor:"#087F8C",darkColor:"#35D4DC"},
  {id:"alternate",label:"Alternate route",description:"Approved alternate process or supplier path",symbol:"↗",category:"route",lightColor:"#A86708",darkColor:"#FFC45C",dash:"9 5"},
  {id:"rework",label:"Rework route",description:"Corrective return or reprocessing path",symbol:"↶",category:"route",lightColor:"#B83245",darkColor:"#FF747E",dash:"7 5"},
  {id:"dependency",label:"Dependency",description:"Prerequisite or gated step",symbol:"⇢",category:"route",lightColor:"#245FBA",darkColor:"#72B4FF",dash:"2 5"},
  {id:"parallel",label:"Parallel",description:"Simultaneous operations or workcells",symbol:"⇉",category:"route",lightColor:"#7836A7",darkColor:"#D19AFF",dash:"8 3"},
  {id:"merge",label:"Merge",description:"Converging routes",symbol:"⋎",category:"route",lightColor:"#159D83",darkColor:"#55D8B6"},
  {id:"split",label:"Split",description:"Diverging routes",symbol:"⋔",category:"route",lightColor:"#D97732",darkColor:"#FFAA68",dash:"5 3"},
  {id:"follow-on",label:"Follow-on",description:"Downstream activity",symbol:"⟶",category:"route",lightColor:"#315675",darkColor:"#A7C9ED"},
  {id:"feedback",label:"Feedback",description:"Quality or process feedback loop",symbol:"⟳",category:"route",lightColor:"#455BD6",darkColor:"#AAA4FF",dash:"2 4"},
  {id:"conditional",label:"Conditional",description:"Decision-dependent path",symbol:"◇",category:"route",lightColor:"#9954CE",darkColor:"#DF9CFF",dash:"10 4 2 4",criteriaRequired:true},
  {id:"successor",label:"Successor",description:"Predecessor-to-successor relation",symbol:"▸",category:"route",lightColor:"#23845D",darkColor:"#75E0B0",dash:"4 2"},
  {id:"quality-inspection",label:"Quality Inspection",description:"Inspection, measurement and acceptance gate",symbol:"⌖",category:"route",lightColor:"#B95665",darkColor:"#FF9AA8",dash:"1 3 8 3",criteriaRequired:true},
  {id:"hold-release",label:"Hold / Release",description:"Controlled quality or production hold and release",symbol:"⏸",category:"route",lightColor:"#6E5AA6",darkColor:"#BBA7FF",dash:"6 3 2 3",criteriaRequired:true},
  {id:"outsourced-operation",label:"Outsourced Operation",description:"Subcontracted operation and external-vendor hand-off",symbol:"⇢",category:"route",lightColor:"#168C86",darkColor:"#69DDD4",dash:"12 4"},
  {id:"tooling-fixture-dependency",label:"Tooling / Fixture Dependency",description:"Required tool, jig, fixture or workholding readiness",symbol:"⚙",category:"route",lightColor:"#A45EBB",darkColor:"#D9A4EF",dash:"2 4"},
  {id:"setup-changeover",label:"Setup / Changeover",description:"Machine setup, setup validation or changeover",symbol:"⟳",category:"route",lightColor:"#B85F08",darkColor:"#FFB45D",dash:"8 2 2 2"},
  {id:"calibration-dependency",label:"Calibration Dependency",description:"Gauge, instrument or machine calibration prerequisite",symbol:"⊕",category:"route",lightColor:"#526779",darkColor:"#B4C7D8",dash:"1 5"},
  {id:"material-substitution",label:"Material Substitution",description:"Approved alternate material or grade substitution",symbol:"⇄",category:"route",lightColor:"#99612F",darkColor:"#DFA86D",dash:"10 3"},
  {id:"scrap-disposition",label:"Scrap / Rejection Disposition",description:"Reject, scrap, quarantine or disposition path",symbol:"✕",category:"route",lightColor:"#C62828",darkColor:"#FF7777",dash:"4 3 1 3",criteriaRequired:true},
  {id:"queue-waiting",label:"Queue / Waiting",description:"Queue, curing, cooling, ageing or wait state",symbol:"⋯",category:"route",lightColor:"#087DAF",darkColor:"#62C8F3",dash:"12 5"},
  {id:"traceability-link",label:"Traceability Link",description:"Batch, heat, lot, serial or genealogy trace",symbol:"⛓",category:"route",lightColor:"#8543C6",darkColor:"#C99BFF",dash:"2 2"},
  {id:"material",label:"Material → Process",description:"BOM allocation and material feed into a process",symbol:"▰",category:"material",lightColor:"#0D9F98",darkColor:"#50DAD4",dash:"4 3"},
  {id:"transport",label:"Transport",description:"Vehicle movement and inter-vendor logistics",symbol:"➤",category:"transport",lightColor:"#2987C4",darkColor:"#73CAFF",dash:"5 3"}
];

const BY_ID = new Map(RELATIONSHIP_CONNECTOR_DEFINITIONS.map(item => [item.id,item]));

export function getRelationshipConnectorStyle(type, dark = false) {
  const definition = BY_ID.get(String(type || "").trim().toLowerCase()) || BY_ID.get("main");
  return {
    id:definition.id,
    label:definition.label,
    description:definition.description,
    symbol:definition.symbol,
    category:definition.category,
    color:dark ? definition.darkColor : definition.lightColor,
    dash:definition.dash,
    criteriaRequired:Boolean(definition.criteriaRequired)
  };
}
