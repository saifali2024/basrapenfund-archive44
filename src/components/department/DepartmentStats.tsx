import { Department } from "@/types/department";

interface DepartmentStatsProps {
  departments: Department[];
}

export const DepartmentStats = ({ departments }: DepartmentStatsProps) => {
  // تجميع آخر إدخال لكل دائرة
  const latestDepartmentEntries = departments.reduce((acc, curr) => {
    if (!acc[curr.name] || 
        acc[curr.name].year < curr.year || 
        (acc[curr.name].year === curr.year && acc[curr.name].month < curr.month)) {
      acc[curr.name] = curr;
    }
    return acc;
  }, {} as Record<string, Department>);

  // حساب مجموع الموظفين
  const totalEmployees = Object.values(latestDepartmentEntries)
    .reduce((sum, dept) => sum + dept.employeesCount, 0);

  // حساب عدد الدوائر الكلي (عدد الدوائر الفريدة)
  const totalDepartments = Object.keys(latestDepartmentEntries).length;

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border mb-6">
      <div className="grid grid-cols-2 gap-8">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">إجمالي عدد الموظفين (آخر شهر مدخل)</h3>
          <p className="text-3xl font-bold text-primary">{totalEmployees.toLocaleString()}</p>
        </div>
        <div className="text-center border-r">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">عدد الدوائر الكلي</h3>
          <p className="text-3xl font-bold text-primary">{totalDepartments}</p>
        </div>
      </div>
    </div>
  );
};