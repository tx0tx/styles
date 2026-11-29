import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Logo,
  Select,
  Tab,
  Tabs,
  TabsList,
  TabsPanel,
  ThemeToggle,
} from "@jplimack/styles";

/** One of everything, rendered from a server component, to prove the package works in a real app. */
export default function Page() {
  return (
    <main
      style={{
        display: "grid",
        gap: "1.5rem",
        maxWidth: "40rem",
        margin: "0 auto",
        padding: "2rem",
      }}
    >
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Logo />
        <ThemeToggle />
      </header>
      <Card>
        <CardHeader>
          <CardTitle level={2}>Consumer fixture</CardTitle>
        </CardHeader>
        <CardContent style={{ display: "grid", gap: "1rem" }}>
          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <Button id="fixture-button">Save changes</Button>
            <Button variant="outline">Cancel</Button>
            <Badge tone="success">Active</Badge>
          </div>
          <Input aria-label="Email" placeholder="you@example.com" />
          <Select
            aria-label="Plan"
            placeholder="Choose a plan"
            items={[{ value: "team", label: "Team" }]}
          />
          <Tabs defaultValue="one">
            <TabsList aria-label="Sections">
              <Tab value="one">One</Tab>
              <Tab value="two">Two</Tab>
            </TabsList>
            <TabsPanel value="one">First panel</TabsPanel>
            <TabsPanel value="two">Second panel</TabsPanel>
          </Tabs>
          <Dialog>
            <DialogTrigger render={<Button variant="soft" />}>Open dialog</DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Dialog from the library</DialogTitle>
              </DialogHeader>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
      <section id="fixture-dark" data-theme="dark">
        <Card id="fixture-dark-card">
          <CardContent>
            A dark section inside the page. <Button variant="outline">Still themed</Button>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
