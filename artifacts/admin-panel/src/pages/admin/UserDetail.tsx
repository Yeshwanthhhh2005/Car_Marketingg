import { useQuery } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { ArrowLeft, Phone, Mail, FileCheck, CreditCard, Banknote, Car, Route as RouteIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { adminApi } from "@/lib/api";

export default function UserDetail() {
  const [, params] = useRoute<{ id: string }>("/users/:id");
  const id = Number(params?.id);
  const { data, isLoading } = useQuery({
    queryKey: ["admin-user-detail", id],
    queryFn: () => adminApi.users.get(id),
    enabled: Number.isFinite(id),
  });

  if (isLoading || !data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 rounded-2xl" />
      </div>
    );
  }

  const { user, listings, testDrives, payments, financingApplications, kyc } = data;

  return (
    <div className="space-y-6">
      <Link href="/users" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1">
        <ArrowLeft className="w-3 h-3" /> Back to users
      </Link>

      <div className="bg-card border rounded-2xl p-6">
        <div className="flex items-start gap-4">
          {user.avatarUrl
            ? <img src={user.avatarUrl} alt="" className="w-16 h-16 rounded-full object-cover" />
            : <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center text-xl font-semibold">{user.name.charAt(0)}</div>}
          <div className="flex-1">
            <h1 className="text-2xl font-bold">{user.name}</h1>
            <div className="text-sm text-muted-foreground capitalize">{user.role} · {user.isVerified ? "Verified" : "Not verified"}</div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-3 text-sm">
              {user.phone && <span className="inline-flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-muted-foreground" /> {user.phone}</span>}
              {user.email && <span className="inline-flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-muted-foreground" /> {user.email}</span>}
              <span className="text-muted-foreground">Joined {user.createdAt ? new Date(user.createdAt).toLocaleDateString("en-IN") : "—"}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Section title="KYC Profile" icon={FileCheck}>
          {kyc ? (
            <dl className="text-sm space-y-2">
              <Row label="Provider" value={<span className="capitalize">{kyc.provider}</span>} />
              <Row label="PAN" value={<><StatusBadge status={kyc.panStatus} /> {kyc.panName && <span className="text-muted-foreground ml-2">{kyc.panName}</span>}</>} />
              <Row label="Aadhaar" value={<><StatusBadge status={kyc.aadhaarStatus} /> {kyc.aadhaarLast4 && <span className="text-muted-foreground ml-2">XXXX-XXXX-{kyc.aadhaarLast4}</span>}</>} />
              <Row label="Driving Licence" value={<StatusBadge status={kyc.dlStatus} />} />
              <Row label="Verified at" value={kyc.verifiedAt ? new Date(kyc.verifiedAt).toLocaleString("en-IN") : "—"} />
            </dl>
          ) : <p className="text-sm text-muted-foreground">No KYC submitted.</p>}
        </Section>

        <Section title="Listings" icon={Car}>
          {listings.length === 0 ? <p className="text-sm text-muted-foreground">No cars listed.</p> : (
            <ul className="space-y-2 text-sm">
              {listings.map((c) => (
                <li key={c.id} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                  <span className="truncate">{c.title}</span>
                  <span className="text-muted-foreground text-xs flex-shrink-0 ml-2">₹{(c.price / 100000).toFixed(1)}L · <StatusBadge status={c.status} /></span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Test Drives" icon={RouteIcon}>
          {testDrives.length === 0 ? <p className="text-sm text-muted-foreground">No test drives booked.</p> : (
            <ul className="space-y-2 text-sm">
              {testDrives.map((td: any) => (
                <li key={td.id} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                  <span>{td.scheduledDate} · {td.scheduledTime}</span>
                  <StatusBadge status={td.status} />
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Payments" icon={CreditCard}>
          {payments.length === 0 ? <p className="text-sm text-muted-foreground">No payments.</p> : (
            <ul className="space-y-2 text-sm">
              {payments.map((p) => (
                <li key={p.id} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                  <span>{p.purpose.replace(/_/g, " ")} · ₹{p.amount.toLocaleString("en-IN")}</span>
                  <StatusBadge status={p.status} />
                </li>
              ))}
            </ul>
          )}
        </Section>

        <Section title="Financing Applications" icon={Banknote}>
          {financingApplications.length === 0 ? <p className="text-sm text-muted-foreground">No loan applications.</p> : (
            <ul className="space-y-2 text-sm">
              {financingApplications.map((f) => (
                <li key={f.id} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                  <span>₹{(f.loanAmount / 100000).toFixed(1)}L · {f.tenureMonths}m {f.partnerBank ? `· ${f.partnerBank}` : ""}</span>
                  <StatusBadge status={f.status} />
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </div>
  );
}

function Section({ title, icon: Icon, children }: { title: string; icon: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <div className="bg-card border rounded-2xl p-5">
      <h2 className="font-semibold mb-4 inline-flex items-center gap-2"><Icon className="w-4 h-4 text-primary" /> {title}</h2>
      {children}
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <dt className="text-xs text-muted-foreground w-24">{label}</dt>
      <dd className="flex-1">{value}</dd>
    </div>
  );
}

