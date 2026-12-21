import Link from "next/link";
import { services } from "../server-copy";
import { servicePath, type ServiceKey } from "@/lib/services";
export function ServiceCopy({ service }: { service: ServiceKey }) {
  return (
    <div className="studio-service-copy">
      <h3>
        <Link href={servicePath(service)}>
          {services[service].title.replace("هوش مصنوعی", "هوش\u00a0مصنوعی")}
        </Link>
      </h3>
    </div>
  );
}
