import { Tab, Tabs, TabsList, TabsPanel } from "./tabs.tsx";

export function Underline() {
  return (
    <Tabs defaultValue="overview">
      <TabsList aria-label="Project sections">
        <Tab value="overview">Overview</Tab>
        <Tab value="activity">Activity</Tab>
        <Tab value="settings">Settings</Tab>
      </TabsList>
      <TabsPanel value="overview">Summary of the project and its current status.</TabsPanel>
      <TabsPanel value="activity">Recent commits, comments and deployments.</TabsPanel>
      <TabsPanel value="settings">Name, visibility and danger zone.</TabsPanel>
    </Tabs>
  );
}

export function Pills() {
  return (
    <Tabs defaultValue="month" variant="pills">
      <TabsList aria-label="Date range">
        <Tab value="week">Week</Tab>
        <Tab value="month">Month</Tab>
        <Tab value="year">Year</Tab>
      </TabsList>
      <TabsPanel value="week">Last 7 days</TabsPanel>
      <TabsPanel value="month">Last 30 days</TabsPanel>
      <TabsPanel value="year">Last 12 months</TabsPanel>
    </Tabs>
  );
}

export function Vertical() {
  return (
    <Tabs defaultValue="profile" orientation="vertical">
      <TabsList aria-label="Account settings">
        <Tab value="profile">Profile</Tab>
        <Tab value="billing">Billing</Tab>
        <Tab value="team" disabled>
          Team
        </Tab>
      </TabsList>
      <TabsPanel value="profile">Name, photo and contact details.</TabsPanel>
      <TabsPanel value="billing">Plan, invoices and payment method.</TabsPanel>
      <TabsPanel value="team">Members and roles.</TabsPanel>
    </Tabs>
  );
}
