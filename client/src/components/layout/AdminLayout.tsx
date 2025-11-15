import { Layout, Menu, Typography, Dropdown, Space, Button, Avatar, Badge } from "antd";
import {
  DashboardOutlined,
  ShoppingCartOutlined,
  LogoutOutlined,
  UserOutlined,
  BellOutlined,
  SettingOutlined,
  UsergroupAddOutlined,
} from "@ant-design/icons";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useMemo } from "react";
import { useAuth } from "../../hooks/useAuth";
import type { MenuProps } from "antd";

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = useMemo(
    () => [
      { 
        key: "/admin", 
        icon: <DashboardOutlined className="text-lg" />, 
        label: "Dashboard" 
      },
      { 
        key: "/admin/customers", 
        icon: <UsergroupAddOutlined className="text-lg" />, 
        label: "Customers" 
      },
      { 
        key: "/admin/production", 
        icon: <span className="text-lg">🐄</span>, 
        label: "Production" 
      },
      { 
        key: "/admin/purchase", 
        icon: <ShoppingCartOutlined className="text-lg" />, 
        label: "Purchase",
      },
    ],
    []
  );

  // Build a flat map of routeKey -> label (includes parent and children if present)
  const routeLabelMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of menuItems) {
      map.set(item.key, item.label as string);
      if ((item as any).children) {
        for (const child of (item as any).children) {
          map.set(child.key, child.label);
        }
      }
    }
    return map;
  }, [menuItems]);

  // Compute selected key (longest matching key that is a prefix of pathname)
  const selectedKeys = useMemo(() => {
    const allKeys: string[] = [];
    menuItems.forEach(item => {
      allKeys.push(item.key);
      if ((item as any).children) {
        (item as any).children.forEach((c: any) => allKeys.push(c.key));
      }
    });

    // find the longest key that matches the start of pathname
    const matches = allKeys.filter(k => location.pathname.startsWith(k));
    if (matches.length === 0) return [];
    // choose longest match so /admin/orders doesn't accidentally match /admin
    const found = matches.sort((a, b) => b.length - a.length)[0];
    return [found];
  }, [menuItems, location.pathname]);

  // If selected key is a child, find its parent to open the submenu
  const openKeys = useMemo(() => {
    const sel = selectedKeys[0];
    if (!sel) return [];
    for (const item of menuItems) {
      if ((item as any).children) {
        const found = (item as any).children.find((c: any) => c.key === sel);
        if (found) return [item.key];
      }
    }
    // if selected key is a parent, open it (useful if parent has children)
    const parent = menuItems.find(m => m.key === sel);
    return parent && (parent as any).children ? [parent.key] : [];
  }, [selectedKeys, menuItems]);

  const userMenuItems: MenuProps['items'] = [
    // {
    //   key: "profile",
    //   icon: <UserOutlined />,
    //   label: "My Profile",
    // },
    // {
    //   key: "settings",
    //   icon: <SettingOutlined />,
    //   label: "Settings",
    // },
    // {
    //   type: "divider",
    // },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: "Logout",
      onClick: () => logout(),
    },
  ];

  const sidebarStyles = `
    .white-sidebar .ant-menu-item {
      margin: 4px 12px;
      border-radius: 10px;
      height: 44px;
      display: flex;
      align-items: center;
      font-weight: 500;
      color: #4b5563;
    }
    
    .white-sidebar .ant-menu-item-selected {
      background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%) !important;
      box-shadow: 0 2px 8px rgba(0,0,0,0.05);
      border: 1px solid #e5e7eb;
      color: #111827;
    }
    
    .white-sidebar .ant-menu-item:hover {
      background: #f9fafb !important;
      color: #111827;
    }
    
    .white-sidebar .ant-menu-submenu-title {
      margin: 4px 12px;
      border-radius: 10px;
      height: 44px;
      font-weight: 500;
      color: #4b5563;
    }
    
    .white-sidebar .ant-menu-submenu-selected > .ant-menu-submenu-title {
      background: #f9fafb !important;
      color: #111827;
    }
    
    .white-sidebar .ant-menu-submenu-title:hover {
      background: #f9fafb !important;
      color: #111827;
    }
  `;

  // Simple breadcrumb label derived from routeLabelMap
  const breadcrumb = useMemo(() => {
    const path = location.pathname;
    // if exact match in map, show that; otherwise fall back to first match
    if (routeLabelMap.has(path)) return routeLabelMap.get(path);
    const matches = Array.from(routeLabelMap.keys()).filter(k => path.startsWith(k));
    if (matches.length === 0) return "Overview";
    const best = matches.sort((a, b) => b.length - a.length)[0];
    return routeLabelMap.get(best) ?? "Overview";
  }, [location.pathname, routeLabelMap]);

  return (
    <Layout style={{ minHeight: "100vh", background: "#ffffff" }}>
      <style>{sidebarStyles}</style>
      
      <Sider 
        breakpoint="lg" 
        collapsedWidth="0"
        style={{
          background: "#ffffff",
          boxShadow: "4px 0 20px rgba(0,0,0,0.08)",
          borderRight: "1px solid #f0f0f0"
        }}
        width={280}
      >
        <div className="h-20 flex items-center justify-center border-b border-gray-100 px-4">
          <div className="flex items-center justify-center space-x-3">
            <div className="relative">
              <div className="w-14 h-14 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl flex items-center justify-center shadow-sm border border-gray-200">
                <span className="text-2xl">🐄</span>
              </div>
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-400 rounded-full border-2 border-white flex items-center justify-center">
                <div className="w-2 h-2 bg-white rounded-full"></div>
              </div>
            </div>
            <div className="flex flex-col">
              <Text className="text-gray-900 font-bold text-xl tracking-tight">Suvan Dairy</Text>
              <Text className="text-gray-500 text-xs font-medium">Management System</Text>
            </div>
          </div>
        </div>

        <Menu
          theme="light"
          mode="inline"
          items={menuItems}
          selectedKeys={selectedKeys}
          defaultOpenKeys={openKeys}
          onClick={({ key }) => navigate(String(key))}
          style={{
            background: "transparent",
            border: "none",
            marginTop: "20px",
          }}
          className="white-sidebar"
        />
        
        <div className="absolute bottom-4 left-4 right-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
          {/* <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Text className="text-gray-600 text-xs">System Status</Text>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <Text className="text-green-600 text-xs font-medium">Live</Text>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Text className="text-gray-600 text-xs">Today's Production</Text>
              <Text className="text-gray-900 text-xs font-bold">1,250L</Text>
            </div>
          </div> */}
        </div>
      </Sider>

      <Layout>
        <Header 
          className="px-6 flex items-center justify-between border-b border-gray-200"
          style={{
            background: "#ffffff",
            boxShadow: "0 1px 3px rgba(0,0,0,0.05)"
          }}
        >
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2 text-gray-600">
              <Text className="font-medium text-gray-900">{breadcrumb}</Text>
              <Text className="text-gray-400">/</Text>
              <Text className="text-gray-600">Overview</Text>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <Badge count={3} size="small" color="#6366f1">
              <Button 
                type="text" 
                icon={<BellOutlined className="text-gray-600" />}
                className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-100"
              />
            </Badge>

            <Button 
              type="text" 
              icon={<SettingOutlined className="text-gray-600" />}
              className="flex items-center space-x-2 h-10 rounded-lg hover:bg-gray-100"
            >
              <Text className="text-gray-700 text-sm">Settings</Text>
            </Button>

            <Dropdown menu={{ items: userMenuItems }} trigger={["click"]}>
              <Button 
                type="text" 
                className="flex items-center space-x-3 h-12 px-3 rounded-xl hover:bg-gray-50 border border-gray-200"
              >
                <Space>
                  <Avatar 
                    size="default" 
                    src="/avatar.jpg"
                    icon={<UserOutlined />}
                    className="bg-gradient-to-br from-gray-400 to-gray-600 shadow-sm"
                  />
                  <div className="flex flex-col items-start">
                    <Text className="text-gray-900 font-semibold text-sm">
                      {admin?.name ?? "Rajesh Kumar"}
                    </Text>
                    <Text className="text-gray-500 text-xs">
                      Dairy Manager
                    </Text>
                  </div>
                </Space>
              </Button>
            </Dropdown>
          </div>
        </Header>

        <Content className="p-6 bg-gray-50/30">
          <div 
            className="bg-white rounded-2xl shadow-sm p-6 min-h-[70vh] border border-gray-200"
          >
            <Outlet />
          </div>

          <div className="mt-6 flex items-center justify-between px-4">
            <Text className="text-gray-500 text-sm">
              © {new Date().getFullYear()} Suvan Dairy. All rights reserved.
            </Text>
            <div className="flex items-center space-x-4">
              <Text className="text-gray-500 text-sm">v2.1.0</Text>
              <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
              <Text className="text-gray-500 text-sm">Last sync: 2 min ago</Text>
            </div>
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}

