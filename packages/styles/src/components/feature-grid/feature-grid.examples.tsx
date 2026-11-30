import {
  ArrowRightIcon,
  BellIcon,
  ChartLineIcon,
  GlobeIcon,
  LayersIcon,
  SearchIcon,
  ShieldIcon,
  ZapIcon,
} from "lucide-react";
import { Link } from "../link/link.tsx";
import { Feature, FeatureGrid } from "./feature-grid.tsx";

export function ThreeColumns() {
  return (
    <FeatureGrid
      eyebrow="Platform"
      title="Everything a release needs, nothing it does not"
      description="One pipeline from commit to production, with the guard rails already in place."
    >
      <Feature
        icon={<ZapIcon size="1em" aria-hidden />}
        title="Instant previews"
        description="Every pull request gets its own URL in under thirty seconds, ready to share."
      />
      <Feature
        icon={<ShieldIcon size="1em" aria-hidden />}
        title="Safe rollbacks"
        description="Revert to any previous build in one click, with traffic shifted gradually."
      />
      <Feature
        icon={<LayersIcon size="1em" aria-hidden />}
        title="Environments that match"
        description="Staging mirrors production down to the config, so surprises stay in staging."
      />
      <Feature
        icon={<ChartLineIcon size="1em" aria-hidden />}
        title="Cost you can read"
        description="Spend by team and service, updated hourly, with budgets that actually alert."
      />
      <Feature
        icon={<GlobeIcon size="1em" aria-hidden />}
        title="Global by default"
        description="Deploy once and serve from the region closest to each visitor."
      />
      <Feature
        icon={<SearchIcon size="1em" aria-hidden />}
        title="Logs you can search"
        description="Structured logs from every deploy, searchable for ninety days."
      />
    </FeatureGrid>
  );
}

export function TwoColumnsWithLinks() {
  return (
    <FeatureGrid
      columns={2}
      title="Built for teams that ship weekly"
      description="Pick the pieces you need; they work alone and better together."
    >
      <Feature
        icon={<BellIcon size="1em" aria-hidden />}
        title="Alerts"
        description="Page the right person, with the failing deploy and its diff attached."
        link={
          <Link href="#alerts" underline="hover">
            Explore alerts <ArrowRightIcon size="1em" aria-hidden />
          </Link>
        }
      />
      <Feature
        icon={<ChartLineIcon size="1em" aria-hidden />}
        title="Analytics"
        description="Track adoption of every release without adding a tracking script."
        link={
          <Link href="#analytics" underline="hover">
            Explore analytics <ArrowRightIcon size="1em" aria-hidden />
          </Link>
        }
      />
    </FeatureGrid>
  );
}

export function FourColumns() {
  return (
    <FeatureGrid columns={4} level={3}>
      <Feature
        level={4}
        icon={<ZapIcon size="1em" aria-hidden />}
        title="Fast"
        description="Cold starts under 50 ms."
      />
      <Feature
        level={4}
        icon={<ShieldIcon size="1em" aria-hidden />}
        title="Secure"
        description="SOC 2 Type II audited."
      />
      <Feature
        level={4}
        icon={<GlobeIcon size="1em" aria-hidden />}
        title="Global"
        description="Thirty-one regions."
      />
      <Feature
        level={4}
        icon={<LayersIcon size="1em" aria-hidden />}
        title="Flexible"
        description="Any framework."
      />
    </FeatureGrid>
  );
}
