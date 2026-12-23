import { ServicePage, serviceMetadata } from "../_service-page";
export const generateMetadata = () => serviceMetadata("content");
export default function Page() {
  return <ServicePage service="content" />;
}
