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
  Navbar,
  NavbarBrand,
  NavbarItem,
  NavbarNav,
  PageHeader,
  Progress,
  Select,
  Slider,
  Stat,
  StatDelta,
  StatLabel,
  StatValue,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Toaster,
  ToastProvider,
  useToast,
} from "@jplimack/styles";
import { type MouseEvent, useState } from "react";
import type { Picks } from "./candidates.ts";
import { previewScheme, themeScopeProps } from "./theme-spec.ts";

const ENVIRONMENTS = [
  { value: "production", label: "Production" },
  { value: "staging", label: "Staging" },
  { value: "preview", label: "Preview" },
];

const DEPLOYS = [
  {
    id: "d1",
    name: "api-gateway",
    version: "4.12.0",
    time: "0:41",
    status: "Live",
    tone: "success",
  },
  {
    id: "d2",
    name: "billing-worker",
    version: "4.12.0",
    time: "1:12",
    status: "Building",
    tone: "info",
  },
  {
    id: "d3",
    name: "search-indexer",
    version: "4.11.9",
    time: "2:03",
    status: "Queued",
    tone: "warning",
  },
  {
    id: "d4",
    name: "web-dashboard",
    version: "4.11.8",
    time: "0:58",
    status: "Failed",
    tone: "danger",
  },
] as const;

const STATS = [
  { label: "Deploys this week", value: "128", direction: "up", change: "12%" },
  { label: "Median build", value: "41 s", direction: "down", change: "6 s" },
  { label: "Error rate", value: "0.12%", direction: "up", change: "0.03" },
] as const;

const ALERTS = [
  { tone: "warning", title: "Storage almost full", text: "You have used 92% of 50 GB." },
  { tone: "danger", title: "Build failed", text: "web-dashboard exited with code 1." },
  { tone: "success", title: "Deploy finished", text: "api-gateway is live in 14 regions." },
  { tone: "info", title: "New runtime available", text: "Node 24.2 ships security fixes." },
] as const;

/** How much of the product screen a showcase draws. */
export type ShowcaseSize = "tile" | "compact" | "full";

const STAT_COUNT: Record<ShowcaseSize, number> = { tile: 2, compact: 3, full: 3 };
const DEPLOY_COUNT: Record<ShowcaseSize, number> = { tile: 3, compact: 4, full: 4 };
const ALERT_COUNT: Record<ShowcaseSize, number> = { tile: 1, compact: 2, full: 4 };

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

function Nav() {
  return (
    <Navbar>
      <NavbarBrand href="#release">Relay</NavbarBrand>
      <NavbarNav aria-label="Sections">
        <NavbarItem href="#release" current>
          Releases
        </NavbarItem>
        <NavbarItem href="#services">Services</NavbarItem>
        <NavbarItem href="#usage">Usage</NavbarItem>
      </NavbarNav>
    </Navbar>
  );
}

function Header({ size }: { size: ShowcaseSize }) {
  return (
    <PageHeader
      level={size === "full" ? 1 : 2}
      title="Release 4.12"
      description="All 212 checks passed. Two services wait for a person to approve the rollout, and 14 of 16 regions are already green."
      meta={
        <>
          <Badge tone="success" dot>
            Ready
          </Badge>
          <span>Updated 4 minutes ago</span>
        </>
      }
      actions={
        <>
          <Button variant="outline" tone="neutral">
            Preview
          </Button>
          <Button>Deploy</Button>
        </>
      }
    />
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
      <Button tone="danger">Delete</Button>
      <Button disabled>Disabled</Button>
    </div>
  );
}

function Stats({ count }: { count: number }) {
  return (
    <div className="pk-grid pk-grid--stats">
      {STATS.slice(0, count).map((stat) => (
        <Stat key={stat.label}>
          <StatLabel>{stat.label}</StatLabel>
          <StatValue>{stat.value}</StatValue>
          <StatDelta direction={stat.direction} positiveIsGood={stat.label !== "Error rate"}>
            {stat.change}
          </StatDelta>
        </Stat>
      ))}
    </div>
  );
}

function DeployTable({ count, narrow }: { count: number; narrow: boolean }) {
  return (
    <Table hoverable>
      <TableHeader>
        <TableRow>
          <TableHead>Service</TableHead>
          {narrow ? null : <TableHead>Version</TableHead>}
          <TableHead numeric align="end">
            Build
          </TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {DEPLOYS.slice(0, count).map((deploy) => (
          <TableRow key={deploy.id}>
            <TableHead scope="row">{deploy.name}</TableHead>
            {narrow ? null : <TableCell numeric>{deploy.version}</TableCell>}
            <TableCell numeric align="end">
              {deploy.time}
            </TableCell>
            <TableCell>
              <Badge tone={deploy.tone} size="sm" dot>
                {deploy.status}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function FormCard({ container, full }: { container: HTMLElement | null; full: boolean }) {
  const [env, setEnv] = useState<string | null>("production");
  return (
    <Card>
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
          {full ? (
            <Slider
              label="Traffic share"
              showValue
              defaultValue={35}
              format={{ style: "unit", unit: "percent" }}
            />
          ) : null}
          <div className="pk-stack">
            <Checkbox defaultChecked>Run database migrations first</Checkbox>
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

function Alerts({ count }: { count: number }) {
  return (
    <div className="pk-grid pk-grid--alerts">
      {ALERTS.slice(0, count).map((alert) => (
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
      <Badge tone="accent" variant="solid">
        v4.12.0
      </Badge>
    </div>
  );
}

/** The preview is inert, but full-size links still work: keep them from changing the route. */
function keepRoute(event: MouseEvent<HTMLElement>): void {
  if ((event.target as HTMLElement).closest("a")) event.preventDefault();
}

export interface ShowcaseProps {
  picks: Picks;
  /** `tile` is the smallest composition, `compact` fits two side by side, `full` is the whole screen. */
  size?: ShowcaseSize;
}

/** The same product screen, built only from library components, wearing one theme. */
export function Showcase({ picks, size = "full" }: ShowcaseProps) {
  const [portalRoot, setPortalRoot] = useState<HTMLElement | null>(null);
  const scope = themeScopeProps(picks);
  const full = size === "full";
  return (
    <ToastProvider>
      {/* Everything, overlays included, lives inside the scope so it inherits the theme. */}
      <div
        {...scope}
        className={`pk-scope ${scope.className} ${previewScheme(picks)}`.trim()}
        data-size={size}
        onClickCapture={keepRoute}
      >
        <Nav />
        <div className="pk-stage">
          <Header size={size} />
          {size === "tile" ? null : <ButtonRow />}
          <Stats count={STAT_COUNT[size]} />
          <DeployTable count={DEPLOY_COUNT[size]} narrow={size === "tile"} />
          {size === "tile" ? null : (
            <div className={full ? "pk-grid pk-grid--split" : "pk-stack pk-stack--wide"}>
              <FormCard container={portalRoot} full={full} />
              {full ? (
                <div className="pk-stack pk-stack--wide">
                  <Progress value={64} label="Build cache warmed" showValue />
                  <Progress value={92} tone="warning" label="Storage used" showValue />
                  <Overlays container={portalRoot} />
                </div>
              ) : null}
            </div>
          )}
          <Alerts count={ALERT_COUNT[size]} />
          <Badges />
        </div>
        <div ref={setPortalRoot} className="pk-portal" />
        {full ? <Toaster container={portalRoot} /> : null}
      </div>
    </ToastProvider>
  );
}
