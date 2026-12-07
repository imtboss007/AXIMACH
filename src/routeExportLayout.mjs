/**
 * Stable route-aware ordering and connector geometry for A-series route exports.
 * Keep every row left-to-right; use the saved relationships to order stages.
 */
export function orderRouteExportNodes(nodes=[],edges=[]) {
  const rows=[...(nodes||[])],index=new Map(rows.map((node,i)=>[node.id,i]));
  const indegree=new Map(rows.map(node=>[node.id,0])),outgoing=new Map(rows.map(node=>[node.id,[]]));
  for(const edge of edges||[]){
    if(!index.has(edge?.source)||!index.has(edge?.target)||edge.source===edge.target)continue;
    outgoing.get(edge.source).push(edge.target);
    indegree.set(edge.target,(indegree.get(edge.target)||0)+1);
  }
  const ready=rows.filter(node=>(indegree.get(node.id)||0)===0).map(node=>node.id);
  const ordered=[],seen=new Set();
  while(ready.length){
    ready.sort((a,b)=>index.get(a)-index.get(b));
    const id=ready.shift();
    if(seen.has(id))continue;
    seen.add(id);ordered.push(rows[index.get(id)]);
    for(const target of outgoing.get(id)||[]){
      indegree.set(target,indegree.get(target)-1);
      if(indegree.get(target)===0)ready.push(target);
    }
  }
  // Cyclic/rework links must not discard stages; append unresolved nodes in
  // their original visual order after the acyclic route backbone.
  for(const node of rows)if(!seen.has(node.id))ordered.push(node);
  return ordered;
}

export function buildRouteExportPositions(count,columns,{nodeW=240,nodeH=206,gapX=72,gapY=76,startX=54,startY=154}={}) {
  const safeColumns=Math.max(1,Math.floor(Number(columns)||1));
  return Array.from({length:Math.max(0,Math.floor(Number(count)||0))},(_,index)=>{
    const row=Math.floor(index/safeColumns),column=index%safeColumns;
    return {x:startX+column*(nodeW+gapX),y:startY+row*(nodeH+gapY),row,column};
  });
}

export function buildRouteExportConnectorGeometry(a,b,{nodeW=240,nodeH=206,lane=0,index=0}={}) {
  const sameRow=a.row===b.row;
  const forward=sameRow?b.x>=a.x:b.y>=a.y;
  const sx=sameRow?a.x+(forward?nodeW:0):a.x+nodeW/2;
  const sy=sameRow?a.y+nodeH/2:a.y+(forward?nodeH:0);
  const tx=sameRow?b.x+(forward?0:nodeW):b.x+nodeW/2;
  const ty=sameRow?b.y+nodeH/2:b.y+(forward?0:nodeH);
  const bend=(index%2===0?-1:1)*(16+Math.max(0,Math.min(5,Number(lane)||0))*7);
  const path=sameRow
    ?`M ${sx} ${sy} C ${sx+(tx-sx)*.38} ${sy+bend} ${tx-(tx-sx)*.38} ${ty-bend} ${tx} ${ty}`
    :`M ${sx} ${sy} C ${sx} ${sy+(ty-sy)*.42} ${tx} ${ty-(ty-sy)*.42} ${tx} ${ty}`;
  let labelX=(sx+tx)/2,labelY=(sy+ty)/2;
  if(sameRow)labelY+=bend+(bend<0?-12:12);
  else if(Math.abs(tx-sx)<nodeW*.25)labelX+=18+lane*3;
  else labelY-=14;
  return {path,labelX,labelY,source:{x:sx,y:sy},target:{x:tx,y:ty}};
}
