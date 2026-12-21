import { ServicePage, serviceMetadata } from "../_service-page";
export const metadata = serviceMetadata("ai");
export default function Page() {
  return <ServicePage service="ai" />;
}
