import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Field,
  FieldHint,
  FieldLabel,
  Input,
  Progress,
  Select,
  Slider,
  Switch,
  Tab,
  Tabs,
  TabsList,
  TabsPanel,
  Toaster,
  ToastProvider,
  useToast,
} from "@jplimack/styles";
import { useState } from "react";
import type { Picks } from "./candidates.ts";
import { themeScopeProps } from "./theme-spec.ts";

const ENVIRONMENTS = [
  { value: "production", label: "Production" },
  { value: "staging", label: "Staging" },
  { value: "preview", label: "Preview" },
];

const DEPLOYS = [
  {
    id: "d1",
    name: "api-gateway",
    detail: "4.12.0 by Mara",
    time: "41s",
    status: "Live",
    tone: "success",
  },
  {
    id: "d2",
    name: "billing-worker",
    detail: "4.12.0 by Teo",
    time: "1m 12s",
    status: "Building",
    tone: "info",
  },
  {
    id: "d3",
    name: "search-indexer",
    detail: "4.11.9 by Ines",
    time: "2m 03s",
    status: "Queued",
    tone: "warning",
  },
  {
    id: "d4",
    name: "web-dashboard",
    detail: "4.11.8 by Ravi",
    time: "58s",
    status: "Failed",
    tone: "danger",
  },
] as const;

const STATS = [
  { label: "Deploys this week", value: "128", trend: "+12%", tone: "success" },
  { label: "Median build time", value: "41s", trend: "-6s", tone: "success" },
  { label: "Error rate", value: "0.12%", trend: "+0.03", tone: "warning" },
] as const;

function ToastButton() {
  const { add } = useToast();
  return (
    <Button
      variant="outline"
      tone="neutral"
      onClick={() =>
        add({
          tone: "success",
          title: "Release 4.12 queued",
          description: "We will tell you when the first region is live.",
        })
      }
    >
      Show a toast
    </Button>
  );
}

function Overlays({ container }: { container: HTMLElement | null }) {
  return (
    <div className="pk-row">
      <Dialog>
        <DialogTrigger render={<Button variant="outline" tone="neutral" />}>
          Open dialog
        </DialogTrigger>
        <DialogContent size="sm" container={container}>
          <DialogHeader>
            <DialogTitle>Roll back to 4.11.9?</DialogTitle>
            <DialogDescription>
              Traffic moves to the previous release within a minute. Open requests finish first.
            </DialogDescription>
          </DialogHeader>
          <DialogBody>Eleven teammates will see the rollback in their activity feed.</DialogBody>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" tone="neutral" />}>Keep 4.12</DialogClose>
            <DialogClose render={<Button tone="danger" />}>Roll back</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Drawer>
        <DrawerTrigger render={<Button variant="outline" tone="neutral" />}>
          Open drawer
        </DrawerTrigger>
        <DrawerContent container={container}>
          <DrawerHeader>
            <DrawerTitle>Notification settings</DrawerTitle>
            <DrawerDescription>Choose when we email you about releases.</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <div className="pk-stack">
              <Switch defaultChecked>Deploy finished</Switch>
              <Switch>Build failed</Switch>
              <Switch defaultChecked>Weekly summary</Switch>
            </div>
          </DrawerBody>
          <DrawerFooter>
            <DrawerClose render={<Button variant="ghost" tone="neutral" />}>Cancel</DrawerClose>
            <DrawerClose render={<Button />}>Save settings</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      <ToastButton />
    </div>
  );
}

function ReleaseHeader({ compact }: { compact: boolean }) {
  return (
    <section className="pk-header" aria-labelledby={compact ? undefined : "pk-header-title"}>
      <Badge tone="accent" variant="soft" dot>
        Release 4.12
      </Badge>
      <h2 className="pk-header__title" id={compact ? undefined : "pk-header-title"}>
        Ready for production
      </h2>
      <p className="pk-header__lead">
        All 212 checks passed. Two services still wait for a person to approve the rollout, and 14
        of 16 regions are already green.
      </p>
      {compact ? null : (
        <div className="pk-row">
          <Button>Deploy to production</Button>
          <Button variant="outline" tone="neutral">
            Preview changes
          </Button>
        </div>
      )}
    </section>
  );
}

function ButtonRow() {
  return (
    <div className="pk-row">
      <Button>Deploy</Button>
      <Button variant="soft">Schedule</Button>
      <Button variant="outline" tone="neutral">
        Secondary
      </Button>
      <Button variant="ghost" tone="neutral">
        Ghost
      </Button>
      <Button tone="danger">Delete service</Button>
      <Button variant="outline" tone="danger">
        Roll back
      </Button>
      <Button disabled>Disabled</Button>
    </div>
  );
}

function Stats({ count }: { count: number }) {
  return (
    <div className="pk-grid pk-grid--stats">
      {STATS.slice(0, count).map((stat) => (
        <Card key={stat.label} variant="outline" className="pk-stat">
          <CardContent>
            <p className="pk-stat__label">{stat.label}</p>
            <p className="pk-stat__value">{stat.value}</p>
            <Badge tone={stat.tone} variant="soft" size="sm">
              {stat.trend} vs last week
            </Badge>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function FormCard({ container, compact }: { container: HTMLElement | null; compact: boolean }) {
  const [env, setEnv] = useState<string | null>("production");
  return (
    <Card variant="outline">
      <CardHeader>
        <CardTitle>Deployment settings</CardTitle>
        <CardDescription>Applies to the next release of api-gateway.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="pk-stack pk-stack--form">
          <Field>
            {(control) => (
              <>
                <FieldLabel>Service name</FieldLabel>
                <Input defaultValue="api-gateway" {...control} />
                <FieldHint>Lowercase letters, numbers and dashes.</FieldHint>
              </>
            )}
          </Field>
          <Field>
            {(control) => (
              <>
                <FieldLabel>Environment</FieldLabel>
                <Select
                  items={ENVIRONMENTS}
                  value={env}
                  onValueChange={setEnv}
                  container={container}
                  {...control}
                />
              </>
            )}
          </Field>
          {compact ? null : (
            <Slider
              label="Traffic share"
              showValue
              defaultValue={35}
              format={{ style: "unit", unit: "percent" }}
            />
          )}
          <div className="pk-stack">
            <Checkbox defaultChecked>Run database migrations first</Checkbox>
            {compact ? null : <Checkbox>Notify the on-call channel</Checkbox>}
            <Switch defaultChecked>Roll back automatically on errors</Switch>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button>Save changes</Button>
        <Button variant="ghost" tone="neutral">
          Cancel
        </Button>
      </CardFooter>
    </Card>
  );
}

function DeployList() {
  return (
    <ul className="pk-list" aria-label="Recent deploys">
      {DEPLOYS.map((deploy) => (
        <li key={deploy.id} className="pk-list__row">
          <span className="pk-list__name">{deploy.name}</span>
          <span className="pk-list__detail">{deploy.detail}</span>
          <span className="pk-list__time">{deploy.time}</span>
          <Badge tone={deploy.tone} variant="soft" size="sm" dot>
            {deploy.status}
          </Badge>
        </li>
      ))}
    </ul>
  );
}

function ActivityCard({ compact }: { compact: boolean }) {
  return (
    <Card variant="outline">
      <CardContent>
        <Tabs defaultValue="deploys">
          <TabsList aria-label="Release sections">
            <Tab value="deploys">Deploys</Tab>
            <Tab value="checks">Checks</Tab>
            <Tab value="people">People</Tab>
          </TabsList>
          <TabsPanel value="deploys">
            <DeployList />
          </TabsPanel>
          <TabsPanel value="checks">212 of 212 checks passed in 6m 40s.</TabsPanel>
          <TabsPanel value="people">Mara, Teo, Ines and Ravi can approve this release.</TabsPanel>
        </Tabs>
        {compact ? null : (
          <div className="pk-progress-stack">
            <Progress value={64} label="Build cache warmed" showValue />
            <Progress value={92} tone="warning" label="Storage used" showValue />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Alerts({ count }: { count: number }) {
  const alerts = [
    { tone: "info", title: "New runtime available", text: "Node 24.2 ships security fixes." },
    { tone: "success", title: "Deploy finished", text: "api-gateway is live in 14 regions." },
    { tone: "warning", title: "Storage almost full", text: "You have used 92% of 50 GB." },
    { tone: "danger", title: "Build failed", text: "web-dashboard exited with code 1." },
  ] as const;
  return (
    <div className="pk-grid pk-grid--alerts">
      {alerts.slice(0, count).map((alert) => (
        <Alert key={alert.tone} tone={alert.tone}>
          <AlertTitle>{alert.title}</AlertTitle>
          <AlertDescription>{alert.text}</AlertDescription>
        </Alert>
      ))}
    </div>
  );
}

function Badges() {
  return (
    <div className="pk-row">
      <Badge>Draft</Badge>
      <Badge tone="accent">New</Badge>
      <Badge tone="success" dot>
        Live
      </Badge>
      <Badge tone="warning" dot>
        Queued
      </Badge>
      <Badge tone="danger" dot>
        Failed
      </Badge>
      <Badge tone="info" variant="outline">
        eu-west-1
      </Badge>
      <Badge tone="accent" variant="outline">
        canary
      </Badge>
      <Badge tone="success" variant="solid">
        v4.12.0
      </Badge>
      <Badge tone="danger" variant="solid">
        3 incidents
      </Badge>
    </div>
  );
}

function SectionTitle({ children }: { children: string }) {
  return <h3 className="pk-section-title">{children}</h3>;
}

export interface ShowcaseProps {
  picks: Picks;
  /** The smaller composition used when two themes sit side by side. */
  compact?: boolean;
}

/** The same product screen, built only from library components, wearing one theme. */
export function Showcase({ picks, compact = false }: ShowcaseProps) {
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);
  const scope = themeScopeProps(picks);
  return (
    <ToastProvider>
      {/* Everything, overlays included, lives inside the scope so it inherits the theme. */}
      <div {...scope} className={`pk-scope ${scope.className}`}>
        <div className={compact ? "pk-stage pk-stage--compact" : "pk-stage"}>
          <ReleaseHeader compact={compact} />
          <ButtonRow />
          <Badges />
          <Stats count={compact ? 2 : 3} />
          <div className={compact ? "pk-stack pk-stack--wide" : "pk-grid pk-grid--split"}>
            <FormCard container={portalRoot} compact={compact} />
            <ActivityCard compact={compact} />
          </div>
          <Alerts count={compact ? 1 : 4} />
          {compact ? null : (
            <>
              <SectionTitle>Overlays</SectionTitle>
              <Overlays container={portalRoot} />
            </>
          )}
        </div>
        <div ref={setPortalRoot} className="pk-portal" />
        {compact ? null : <Toaster container={portalRoot} />}
      </div>
    </ToastProvider>
  );
}
