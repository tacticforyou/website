import { ServicePage, serviceMetadata } from "../_service-page";
export const generateMetadata = () => serviceMetadata("brand");
export default function Page() {
  return <ServicePage service="brand" />;
}
