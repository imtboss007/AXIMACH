export type RelationshipConnectorCategory = "route" | "material" | "transport";
export type RelationshipConnectorDefinition = {
  id:string; label:string; description:string; symbol:string;
  category:RelationshipConnectorCategory; lightColor:string; darkColor:string;
  dash?:string; criteriaRequired?:boolean;
};
export type RelationshipConnectorStyle = {
  id:string; label:string; description:string; symbol:string;
  category:RelationshipConnectorCategory; color:string; dash?:string; criteriaRequired:boolean;
};
export const RELATIONSHIP_CONNECTOR_DEFINITIONS: readonly RelationshipConnectorDefinition[];
export function getRelationshipConnectorStyle(type:string,dark?:boolean):RelationshipConnectorStyle;
