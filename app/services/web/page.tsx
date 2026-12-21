import { ServicePage, serviceMetadata } from "../_service-page";
export const metadata = serviceMetadata("web");
export default function Page() {
  return <ServicePage service="web" />;
}
