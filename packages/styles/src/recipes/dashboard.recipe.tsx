import {
  DownloadIcon,
  LayoutDashboardIcon,
  PackageIcon,
  SettingsIcon,
  ShoppingCartIcon,
  UsersIcon,
} from "lucide-react";
import { useState } from "react";
import {
  AppShell,
  AppShellHeader,
  AppShellMain,
  AppShellSidebar,
} from "../components/app-shell/app-shell.tsx";
import { Avatar } from "../components/avatar/avatar.tsx";
import { Badge } from "../components/badge/badge.tsx";
import { Button } from "../components/button/button.tsx";
import { Card, CardContent, CardHeader, CardTitle } from "../components/card/card.tsx";
import { DataTable } from "../components/data-table/data-table.tsx";
import { Grid } from "../components/grid/grid.tsx";
import { Logo } from "../components/logo/logo.tsx";
import { Navbar, NavbarActions, NavbarBrand } from "../components/navbar/navbar.tsx";
import { PageHeader } from "../components/page-header/page-header.tsx";
import { Sidebar, SidebarItem, SidebarSection } from "../components/sidebar/sidebar.tsx";
import { Stack } from "../components/stack/stack.tsx";
import { Stat, StatDelta, StatHelp, StatLabel, StatValue } from "../components/stat/stat.tsx";
import { useMediaQuery } from "../hooks/use-media-query.ts";

const CURRENCY = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const ORDERS = [
  { id: "#1042", customer: "Northwind Traders", status: "Paid", total: 129.5 },
  { id: "#1041", customer: "Globex Logistics", status: "Pending", total: 42 },
  { id: "#1040", customer: "Initech Software", status: "Paid", total: 310.25 },
  { id: "#1039", customer: "Umbrella Health", status: "Refunded", total: 18.99 },
  { id: "#1038", customer: "Stark Fabrication", status: "Paid", total: 76.4 },
  { id: "#1037", customer: "Wayne Freight", status: "Pending", total: 254 },
];

export function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const mobile = useMediaQuery("(width < 48rem)");
  return (
    <AppShell>
      <AppShellHeader>
        <Navbar>
          {mobile ? (
            <Button variant="ghost" tone="neutral" size="sm" onClick={() => setSidebarOpen(true)}>
              Menu
            </Button>
          ) : null}
          <NavbarBrand href="/">
            <Logo />
          </NavbarBrand>
          <NavbarActions>
            <Avatar name="Ada Lovelace" size="sm" />
          </NavbarActions>
        </Navbar>
      </AppShellHeader>
      <AppShellSidebar>
        <Sidebar aria-label="Main" mobileOpen={sidebarOpen} onMobileOpenChange={setSidebarOpen}>
          <SidebarSection title="Store">
            <SidebarItem href="/" icon={<LayoutDashboardIcon size="1em" aria-hidden />} current>
              Overview
            </SidebarItem>
            <SidebarItem
              href="/orders"
              icon={<ShoppingCartIcon size="1em" aria-hidden />}
              badge={<Badge size="sm">12</Badge>}
            >
              Orders
            </SidebarItem>
            <SidebarItem href="/customers" icon={<UsersIcon size="1em" aria-hidden />}>
              Customers
            </SidebarItem>
            <SidebarItem href="/products" icon={<PackageIcon size="1em" aria-hidden />}>
              Products
            </SidebarItem>
          </SidebarSection>
          <SidebarSection title="Account">
            <SidebarItem href="/settings" icon={<SettingsIcon size="1em" aria-hidden />}>
              Settings
            </SidebarItem>
          </SidebarSection>
        </Sidebar>
      </AppShellSidebar>
      <AppShellMain>
        <Stack gap="8">
          <PageHeader
            title="Overview"
            description="Store performance for November 2026."
            actions={
              <Button variant="outline" startIcon={<DownloadIcon size="1em" aria-hidden />}>
                Export
              </Button>
            }
          />
          <Grid minItemWidth="14rem" gap="4">
            <Card>
              <Stat>
                <StatLabel>Revenue</StatLabel>
                <StatValue>$48,210</StatValue>
                <StatDelta direction="up">12.4%</StatDelta>
                <StatHelp>vs October</StatHelp>
              </Stat>
            </Card>
            <Card>
              <Stat>
                <StatLabel>Orders</StatLabel>
                <StatValue>1,284</StatValue>
                <StatDelta direction="up">4.1%</StatDelta>
                <StatHelp>vs October</StatHelp>
              </Stat>
            </Card>
            <Card>
              <Stat>
                <StatLabel>Average order</StatLabel>
                <StatValue>$37.55</StatValue>
                <StatDelta direction="down">1.2%</StatDelta>
                <StatHelp>vs October</StatHelp>
              </Stat>
            </Card>
            <Card>
              <Stat>
                <StatLabel>Refunds</StatLabel>
                <StatValue>18</StatValue>
                <StatDelta direction="down" positiveIsGood={false}>
                  3
                </StatDelta>
                <StatHelp>vs October</StatHelp>
              </Stat>
            </Card>
          </Grid>
          <Card>
            <CardHeader>
              <CardTitle level={2}>Recent orders</CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable
                caption="Recent orders"
                data={ORDERS}
                getRowId={(row) => row.id}
                columns={[
                  { id: "id", header: "Order", accessor: "id" },
                  { id: "customer", header: "Customer", accessor: "customer" },
                  {
                    id: "status",
                    header: "Status",
                    accessor: "status",
                    cell: ({ row }) => (
                      <Badge
                        tone={
                          row.status === "Paid"
                            ? "success"
                            : row.status === "Pending"
                              ? "warning"
                              : "neutral"
                        }
                      >
                        {row.status}
                      </Badge>
                    ),
                  },
                  {
                    id: "total",
                    header: "Total",
                    accessor: "total",
                    align: "end",
                    cell: ({ value }) => CURRENCY.format(value as number),
                  },
                ]}
              />
            </CardContent>
          </Card>
        </Stack>
      </AppShellMain>
    </AppShell>
  );
}
