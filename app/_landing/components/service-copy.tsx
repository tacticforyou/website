import { getServerCopy } from "@/app/_landing/server-copy";
import Link from "next/link";
import { servicePath, type ServiceKey } from "@/lib/services";
export async function ServiceCopy({ service }: { service: ServiceKey }) {
  const { services } = await getServerCopy();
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
