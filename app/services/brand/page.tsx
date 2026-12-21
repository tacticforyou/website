import { ServicePage, serviceMetadata } from "../_service-page";
export const metadata = serviceMetadata("brand");
export default function Page() {
  return <ServicePage service="brand" />;
}
