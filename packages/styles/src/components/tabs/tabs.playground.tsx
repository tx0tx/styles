import { Tab, Tabs, TabsList, TabsPanel, type TabsProps } from "./tabs.tsx";

export function Playground(props: TabsProps) {
  return (
    <Tabs {...props}>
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
