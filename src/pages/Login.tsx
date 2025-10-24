import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";

interface User {
  username: string;
  password: string;
  displayName: string;
}

const Login = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const savedUsers = localStorage.getItem("users");
    if (savedUsers) {
      setUsers(JSON.parse(savedUsers));
    } else {
      const defaultUsers: User[] = [
        { username: "admin", password: "admin123", displayName: "المدير" },
        { username: "user1", password: "user123", displayName: "المستخدم الأول" },
        { username: "user2", password: "user123", displayName: "المستخدم الثاني" }
      ];
      localStorage.setItem("users", JSON.stringify(defaultUsers));
      setUsers(defaultUsers);
    }
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
      localStorage.setItem("currentUser", JSON.stringify(user));
      toast({
        title: "تم تسجيل الدخول بنجاح",
        description: `مرحباً ${user.displayName}`,
      });
      navigate("/");
    } else {
      toast({
        title: "خطأ في تسجيل الدخول",
        description: "اسم المستخدم أو كلمة المرور غير صحيحة",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-0 left-0 w-64 h-64 bg-gradient-to-br from-blue-50 to-blue-100 rounded-full -translate-x-1/2 -translate-y-1/2 opacity-50"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-blue-50 to-blue-100 rounded-full translate-x-1/2 translate-y-1/2 opacity-50"></div>
        <div className="absolute top-1/2 left-1/2 w-72 h-72 bg-gradient-to-tr from-blue-50 to-blue-100 rounded-full -translate-x-1/2 -translate-y-1/2 opacity-30"></div>
      </div>

      <div className="max-w-md w-full space-y-8 p-8 bg-white/80 backdrop-blur-sm rounded-lg shadow-xl relative z-10">
        <div className="flex flex-col items-center">
          <img 
            src="/lovable-uploads/1663b213-0c81-4a2b-8077-ef890f2f2e95.png" 
            alt="شعار صندوق تقاعد موظفي الدولة" 
            className="w-32 h-32 mb-4 animate-[bounce_1s_ease-in-out_infinite] hover:scale-110 transition-transform duration-300"
          />
          <h2 className="text-3xl font-extrabold text-gray-900">
            تسجيل الدخول
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            صندوق تقاعد موظفي الدولة - فرع البصرة
          </p>
          <p className="mt-1 text-sm text-gray-600">
            شعبة الحاسبة وتكنلوجيا المعلومات
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          <div className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                اسم المستخدم
              </label>
              <Input
                id="username"
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                كلمة المرور
              </label>
              <Input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>

          <Button type="submit" className="w-full">
            تسجيل الدخول
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Login;