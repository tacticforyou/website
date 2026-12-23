import { ServicePage, serviceMetadata } from "../_service-page";
export const generateMetadata = () => serviceMetadata("web");
export default function Page() {
  return <ServicePage service="web" />;
}
