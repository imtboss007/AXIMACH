import InteractiveDashboard from "./InteractiveDashboard";

type DashboardNavigationContext = {
  companyId?: string;
  poId?: string;
  poLineId?: string;
  componentId?: string;
  operationId?: string;
  vendorId?: string;
};

type Props = {
  onSelectModule: (id: string, context?: DashboardNavigationContext) => void;
  onOpenCommandCentre: () => void;
  onOpenModules: () => void;
  moduleCount: number;
  designStyleId: string;
  onOpenThemeStudio: () => void;
};

/** Dashboard entry point. All manufacturing records and existing module routes are owned by the shared app data layer. */
export default function DashboardWorkspace(props: Props) {
  return <InteractiveDashboard {...props} />;
}
