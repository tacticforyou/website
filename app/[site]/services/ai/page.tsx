import { ServicePage, serviceMetadata } from "../_service-page";
export const generateMetadata = () => serviceMetadata("ai");
export default function Page() {
  return <ServicePage service="ai" />;
}
