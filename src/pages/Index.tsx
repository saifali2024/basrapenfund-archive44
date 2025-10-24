
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Department } from "@/types/department";
import { DepartmentForm } from "@/components/DepartmentForm";
import { DepartmentTableContainer } from "@/components/department/DepartmentTableContainer";
import { SearchFilters } from "@/components/search/SearchFilters";
import { useToast } from "@/components/ui/use-toast";
import { toast } from "sonner";
import { SearchProvider } from "./SearchContext";
import { DateTime } from "@/components/DateTime";
import { DepartmentStats } from "@/components/department/DepartmentStats";
import { Statistics } from "@/components/Statistics";
import { DepartmentRanking } from "@/components/department/DepartmentRanking";
import { UnpaidDepartments } from "@/components/department/UnpaidDepartments";
import { useNavigate } from "react-router-dom";
import { Sidebar } from "@/components/Sidebar";

const Index = () => {
  const { toast: useToastApi } = useToast();
  const navigate = useNavigate();
  const [departments, setDepartments] = useState<Department[]>([]);
  const [searchYear, setSearchYear] = useState<string>("all");
  const [searchMonth, setSearchMonth] = useState<string>("all");
  const [searchDepartment, setSearchDepartment] = useState("all");
  const [searchPaymentStatus, setSearchPaymentStatus] = useState("all");
  const [searchFundingType, setSearchFundingType] = useState("all");
  const [searchMinistry, setSearchMinistry] = useState("all");
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);
  const [activeTab, setActiveTab] = useState("input");

  const handleLogout = () => {
    localStorage.removeItem("username");
    localStorage.removeItem("password");
    toast.success("تم تسجيل الخروج بنجاح");
    navigate("/login");
  };

  useEffect(() => {
    const savedDepartments = localStorage.getItem('departments');
    if (savedDepartments) {
      try {
        const parsedDepartments = JSON.parse(savedDepartments);
        setDepartments(parsedDepartments);
      } catch (error) {
        console.error('Error loading departments:', error);
        toast.error("حدث خطأ أثناء تحميل البيانات");
      }
    }
    
    // ضمان وجود بيانات افتراضية للتجربة إذا لم تكن هناك بيانات
    if (!localStorage.getItem('departments') || JSON.parse(localStorage.getItem('departments') || '[]').length === 0) {
      const defaultDepts = [
        { 
          id: '1', 
          name: 'دائرة التقاعد', 
          ministry: 'وزارة المالية', 
          employeesCount: 50, 
          nominalSalary: 20000, 
          deductionAmount: 5000,
          deductionAmount10: 2000,
          deductionAmount15: 3000, 
          year: 2023, 
          month: 5, 
          fundingType: 'مركزي' as 'ذاتي' | 'مركزي',
          createdAt: new Date() 
        },
        { 
          id: '2', 
          name: 'دائرة الصحة', 
          ministry: 'وزارة الصحة', 
          employeesCount: 120, 
          nominalSalary: 50000, 
          deductionAmount: 12500,
          deductionAmount10: 5000,
          deductionAmount15: 7500, 
          year: 2023, 
          month: 6, 
          fundingType: 'مركزي' as 'ذاتي' | 'مركزي',
          createdAt: new Date() 
        },
        { 
          id: '3', 
          name: 'دائرة التعليم', 
          ministry: 'وزارة التربية', 
          employeesCount: 80, 
          nominalSalary: 30000, 
          deductionAmount: 7500,
          deductionAmount10: 3000,
          deductionAmount15: 4500, 
          year: 2022, 
          month: 12, 
          fundingType: 'ذاتي' as 'ذاتي' | 'مركزي',
          createdAt: new Date() 
        }
      ];
      setDepartments(defaultDepts);
      localStorage.setItem('departments', JSON.stringify(defaultDepts));
    }
  }, []);

  const handleSubmit = (formData: Partial<Department>) => {
    if (formData.id) {
      const updatedDepartments = departments.map(dept => 
        dept.id === formData.id ? { ...dept, ...formData } : dept
      );
      setDepartments(updatedDepartments);
      setEditingDepartment(null);
      localStorage.setItem('departments', JSON.stringify(updatedDepartments));
      toast.success("تم تحديث البيانات بنجاح");
    } else {
      const newDepartment = {
        id: Date.now().toString(),
        ...formData,
        isPaid: false,
        createdAt: new Date(),
      } as Department;
      
      const newDepartments = [...departments, newDepartment];
      setDepartments(newDepartments);
      localStorage.setItem('departments', JSON.stringify(newDepartments));
      toast.success("تم حفظ البيانات بنجاح");
    }
  };

  const handleDelete = (id: string) => {
    const newDepartments = departments.filter(dept => dept.id !== id);
    setDepartments(newDepartments);
    localStorage.setItem('departments', JSON.stringify(newDepartments));
    setEditingDepartment(null);
  };

  const handleEdit = (department: Department) => {
    setEditingDepartment(department);
    setActiveTab("input");
  };

  return (
    <SearchProvider>
      <div className="container mx-auto p-4 relative">
        <Sidebar onLogout={handleLogout} />
        <DateTime />
        <div className="mb-6 bg-gradient-to-r from-blue-600 to-blue-400 p-4 rounded-lg shadow-lg text-center">
          <div className="flex justify-center mb-4">
            <img 
              src="/lovable-uploads/1663b213-0c81-4a2b-8077-ef890f2f2e95.png" 
              alt="شعار صندوق تقاعد موظفي الدولة" 
              className="w-32 h-32"
            />
          </div>
          <div className="space-y-1">
            <h1 className="text-3xl font-['Cairo'] font-bold text-white">أرشفة التوقيفات التقاعدية</h1>
            <h2 className="text-xl font-['Cairo'] text-white/90">صندوق تقاعد موظفي الدولة فرع البصرة</h2>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5 bg-white">
            <TabsTrigger value="input" className="data-[state=active]:bg-primary data-[state=active]:text-white">إدخال البيانات</TabsTrigger>
            <TabsTrigger value="search" className="data-[state=active]:bg-primary data-[state=active]:text-white">استعلام</TabsTrigger>
            <TabsTrigger value="statistics" className="data-[state=active]:bg-primary data-[state=active]:text-white">الإحصائيات</TabsTrigger>
            <TabsTrigger value="ranking" className="data-[state=active]:bg-primary data-[state=active]:text-white">التصنيف</TabsTrigger>
            <TabsTrigger value="unpaid" className="data-[state=active]:bg-primary data-[state=active]:text-white">الدوائر غير المسددة</TabsTrigger>
          </TabsList>

          <TabsContent value="input">
            <DepartmentForm 
              onSubmit={handleSubmit} 
              onDelete={handleDelete}
              departments={departments}
              initialData={editingDepartment}
            />
          </TabsContent>

          <TabsContent value="search">
            <Card className="p-6">
              <SearchFilters
                searchDepartment={searchDepartment}
                setSearchDepartment={setSearchDepartment}
                searchYear={searchYear}
                setSearchYear={setSearchYear}
                searchMonth={searchMonth}
                setSearchMonth={setSearchMonth}
                searchPaymentStatus={searchPaymentStatus}
                setSearchPaymentStatus={setSearchPaymentStatus}
                searchFundingType={searchFundingType}
                setSearchFundingType={setSearchFundingType}
                searchMinistry={searchMinistry}
                setSearchMinistry={setSearchMinistry}
              />

              <DepartmentTableContainer 
                departments={departments}
                onDelete={handleDelete}
                onEdit={handleEdit}
                selectedYear={searchYear}
                selectedMonth={searchMonth}
                searchPaymentStatus={searchPaymentStatus}
                searchFundingType={searchFundingType}
                searchMinistry={searchMinistry}
              />
            </Card>
          </TabsContent>

          <TabsContent value="statistics">
            <Card className="p-6">
              <Statistics departments={departments} />
            </Card>
          </TabsContent>

          <TabsContent value="ranking">
            <Card className="p-6">
              <DepartmentRanking departments={departments} />
            </Card>
          </TabsContent>

          <TabsContent value="unpaid">
            <Card className="p-6">
              <UnpaidDepartments departments={departments} />
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </SearchProvider>
  );
};

export default Index;
