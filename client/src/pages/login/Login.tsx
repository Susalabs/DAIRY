import { LockOutlined, MailOutlined } from "@ant-design/icons";
import { Button, Form, Input, Typography, message } from "antd";
import { useAuth } from "../../hooks/useAuth";

const { Title, Text } = Typography;

export default function Login() {
  const { login, isLoading } = useAuth();
  const [api, contextHolder] = message.useMessage();
  const [form] = Form.useForm();

  const onFinish = async (values: { email: string; password: string }) => {
    try {
      await login(values.email, values.password);
      api.success("Welcome back!");
    } catch (e: any) {
      api.error(e?.response?.data?.message || "Login failed");
    }
  };

  return (
    <div 
      className="min-h-screen w-full flex items-center justify-center px-4 relative overflow-hidden"
      style={{
        background: "linear-gradient(135deg, #f0f8ff 0%, #e6f7ff 50%, #f0fff0 100%)"
      }}
    >
      {contextHolder}

      {/* Background decorative elements */}
      <div className="absolute top-10 left-10 w-20 h-20 bg-yellow-100 rounded-full opacity-60 blur-lg"></div>
      <div className="absolute bottom-10 right-10 w-24 h-24 bg-blue-100 rounded-full opacity-50 blur-lg"></div>
      <div className="absolute top-1/2 left-1/4 w-16 h-16 bg-green-100 rounded-full opacity-40 blur-lg"></div>

      <div className="w-full max-w-lg bg-white/95 backdrop-blur-md rounded-2xl shadow-xl p-10 border border-blue-100 relative z-10">
        
        {/* logo + branding */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative">
            <img
              src="/logo.jpeg"
              alt="Suvan Dairy Logo"
              className="w-24 h-24 rounded-full object-cover shadow-md border-4 border-white ring-2 ring-blue-200"
            />
            <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">🥛</span>
            </div>
          </div>
          <Title level={2} className="!mt-6 !mb-2 text-blue-800 font-bold tracking-wide">
            Suvan Dairy
          </Title>
          <Text className="text-blue-600 text-sm font-medium bg-blue-50 px-3 py-1 rounded-full">
            🐄 Fresh Milk & Dairy Products
          </Text>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          disabled={isLoading}
          requiredMark={false}
          className="space-y-6"
        >
          <Form.Item
            label={<span className="text-blue-800 font-semibold">Email</span>}
            name="email"
            rules={[
              { required: true, message: "Please enter email" },
              { type: "email", message: "Invalid email" },
            ]}
          >
            <Input
              prefix={<MailOutlined className="text-blue-500" />}
              size="large"
              placeholder="admin@suvandairy.com"
              className="rounded-lg border-blue-200 hover:border-blue-300 focus:border-blue-400"
            />
          </Form.Item>

          <Form.Item
            label={<span className="text-blue-800 font-semibold">Password</span>}
            name="password"
            rules={[{ required: true, message: "Please enter password" }]}
          >
            <Input.Password
              prefix={<LockOutlined className="text-blue-500" />}
              size="large"
              placeholder="••••••••"
              className="rounded-lg border-blue-200 hover:border-blue-300 focus:border-blue-400"
            />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={isLoading}
            className="!mt-6 rounded-lg h-12 text-base font-semibold shadow-lg transition-all duration-200"
            style={{
              background: "linear-gradient(135deg, #1890ff 0%, #096dd9 100%)",
              border: "none"
            }}
          >
            Sign In to Dashboard
          </Button>
        </Form>

        <div className="mt-8 text-center">
          <Text className="text-xs text-blue-600/80 bg-blue-50 px-3 py-2 rounded-lg inline-block">
            🐮 Access restricted to authorized Suvan Dairy staff only
          </Text>
        </div>

        {/* Bottom decorative elements */}
        <div className="flex justify-center space-x-2 mt-6">
          <span className="text-2xl">🥛</span>
          <span className="text-2xl">🐄</span>
          <span className="text-2xl">🧀</span>
          <span className="text-2xl">🥤</span>
        </div>
      </div>
    </div>
  );
}