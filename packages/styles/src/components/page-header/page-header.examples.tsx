import { Badge } from "../badge/badge.tsx";
import { Button } from "../button/button.tsx";
import { PageHeader } from "./page-header.tsx";

export function Basic() {
  return (
    <PageHeader
      title="Invoices"
      description="Review, download and send invoices for every workspace."
    />
  );
}

export function WithActions() {
  return (
    <PageHeader
      title="Team members"
      description="People with access to this workspace."
      actions={
        <>
          <Button variant="outline">Export</Button>
          <Button>Invite member</Button>
        </>
      }
    />
  );
}

export function Full() {
  return (
    <PageHeader
      breadcrumb={
        <nav aria-label="Breadcrumb">
          <a href="#projects">Projects</a> / <a href="#atlas">Atlas</a>
        </nav>
      }
      title="Atlas redesign"
      description="Rework of the onboarding flow ahead of the spring launch."
      meta={
        <>
          <Badge tone="success">On track</Badge>
          <span>Updated 2 hours ago</span>
        </>
      }
      actions={<Button>Share</Button>}
    />
  );
}

export function SectionLevel() {
  return (
    <PageHeader level={2} title="Billing history" description="Payments from the last year." />
  );
}
