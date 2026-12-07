/**
 * Layered route-document layout. Nodes occupy topological stages and each
 * stage is ordered by alternating barycentric sweeps to reduce crossings.
 */
export function buildRouteExportGraphLayout(nodes=[],edges=[],{
  nodeW=240,nodeH=206,gapX=72,gapY=52,startX=54,startY=154,
  bottomLaneGap=12,bottomPadding=48,sweeps=6
}={}) {
  const rows=(nodes||[]).filter(node=>node?.id);
  const byId=new Map(rows.map((node,index)=>[node.id,{node,index}]));
  const outgoing=new Map(rows.map(node=>[node.id,[]]));
  const incoming=new Map(rows.map(node=>[node.id,[]]));
  const indegree=new Map(rows.map(node=>[node.id,0]));
  const rank=new Map(rows.map(node=>[node.id,0]));
  const validEdges=(edges||[]).filter(edge=>byId.has(edge?.source)&&byId.has(edge?.target)&&edge.source!==edge.target);
  for(const edge of validEdges){
    outgoing.get(edge.source).push(edge.target);
    incoming.get(edge.target).push(edge.source);
    indegree.set(edge.target,indegree.get(edge.target)+1);
  }
  const ready=rows.filter(node=>indegree.get(node.id)===0).map(node=>node.id);
  const processed=new Set();
  while(ready.length){
    ready.sort((a,b)=>byId.get(a).index-byId.get(b).index);
    const id=ready.shift();
    processed.add(id);
    for(const target of outgoing.get(id)){
      rank.set(target,Math.max(rank.get(target),rank.get(id)+1));
      indegree.set(target,indegree.get(target)-1);
      if(indegree.get(target)===0)ready.push(target);
    }
  }
  const unresolved=rows.filter(node=>!processed.has(node.id));
  let nextRank=Math.max(0,...rank.values())+1;
  for(const node of unresolved)rank.set(node.id,nextRank++);
  const maxRank=Math.max(0,...rank.values());
  const layers=Array.from({length:maxRank+1},()=>[]);
  for(const node of rows)layers[rank.get(node.id)].push(node.id);
  const originalIndex=id=>byId.get(id).index;
  const positionInLayer=new Map();
  const refresh=()=>layers.forEach(layer=>layer.forEach((id,index)=>positionInLayer.set(id,index)));
  refresh();
  for(let sweep=0;sweep<Math.max(1,Math.floor(sweeps));sweep++){
    const down=sweep%2===0;
    const start=down?1:layers.length-2;
    const end=down?layers.length:-1;
    const step=down?1:-1;
    for(let r=start;r!==end;r+=step){
      const layer=layers[r],neighbors=down?incoming:outgoing;
      const scores=new Map(layer.map(id=>{
        const linked=neighbors.get(id)||[];
        const values=linked.map(other=>positionInLayer.get(other)).filter(Number.isFinite);
        return [id,values.length?values.reduce((sum,value)=>sum+value,0)/values.length:originalIndex(id)];
      }));
      layer.sort((a,b)=>scores.get(a)-scores.get(b)||originalIndex(a)-originalIndex(b));
      refresh();
    }
  }
  const orderedNodes=layers.flat().map(id=>byId.get(id).node);
  const maxRows=Math.max(1,...layers.map(layer=>layer.length));
  const positionsById={};
  layers.forEach((layer,column)=>layer.forEach((id,row)=>{
    positionsById[id]={x:startX+column*(nodeW+gapX),y:startY+row*(nodeH+gapY),row,column,rank:column};
  }));
  const nonAdjacentEdges=validEdges.filter(edge=>Math.abs(rank.get(edge.target)-rank.get(edge.source))>1);
  const width=startX*2+layers.length*nodeW+Math.max(0,layers.length-1)*gapX;
  const bottomRailStart=startY+maxRows*nodeH+Math.max(0,maxRows-1)*gapY+24;
  const height=bottomRailStart+bottomPadding+nonAdjacentEdges.length*bottomLaneGap;
  return {nodes:orderedNodes,positions:orderedNodes.map(node=>positionsById[node.id]),positionsById,
    ranks:Object.fromEntries(rank),columns:layers.length,rows:maxRows,width,height,bottomRailStart,bottomLaneGap,
    nonAdjacentEdgeIds:nonAdjacentEdges.map(edge=>edge.id).filter(Boolean)};
}

/**
 * Adjacent-stage links use short side-to-side curves. Long-range, reverse and
 * same-rank links use distinct bottom return lanes. Their vertical runs sit in
 * the inter-column gutters instead of crossing through operation cards.
 */
export function buildRouteExportConnectorGeometry(a,b,{
  nodeW=240,nodeH=206,lane=0,index=0,sourcePortOffset=50,targetPortOffset=50,railY=null,routeMode="auto"
}={}) {
  const sx=a.x+nodeW,sy=a.y+nodeH*sourcePortOffset/100;
  const tx=b.x,ty=b.y+nodeH*targetPortOffset/100;
  const ar=a.rank??a.column??0,br=b.rank??b.column??0;
  if(Math.abs(br-ar)===1&&br>ar&&routeMode!=="rail"){
    const dx=Math.max(24,tx-sx);
    const bend=(index%2===0?-1:1)*Math.min(18,4+Math.max(0,lane)*2);
    const path=`M ${sx} ${sy} C ${sx+dx*.42} ${sy+bend} ${tx-dx*.42} ${ty+bend} ${tx} ${ty}`;
    return {path,labelX:(sx+tx)/2,labelY:(sy+ty)/2+bend-10,source:{x:sx,y:sy},target:{x:tx,y:ty},mode:"adjacent"};
  }
  const gap=Math.max(8,Math.min(24,(nodeW-(tx-sx))/2||12));
  const sourceGutter=sx+gap,targetGutter=tx-gap;
  const y=Number.isFinite(railY)?railY:Math.max(a.y+nodeH,b.y+nodeH)+40+Math.max(0,lane)*12;
  const path=`M ${sx} ${sy} H ${sourceGutter} V ${y} H ${targetGutter} V ${ty} H ${tx}`;
  return {path,labelX:(sourceGutter+targetGutter)/2,labelY:y-9,source:{x:sx,y:sy},target:{x:tx,y:ty},mode:"return-lane"};
}
