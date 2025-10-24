import { Department } from "@/types/department";
import { PrintHeader } from "./print/PrintHeader";
import { PrintDepartmentTable } from "./print/PrintDepartmentTable";

interface PrintableReportProps {
  departments: Department[];
}

export const PrintableReport = ({ departments }: PrintableReportProps) => {
  const groupedDepartments = departments.reduce((acc, dept) => {
    const deptName = dept.name;
    if (!acc[deptName]) {
      acc[deptName] = {
        name: deptName,
        entries: [],
        ministry: dept.ministry,
        filterInfo: dept.filterInfo
      };
    }

    acc[deptName].entries.push(dept);

    return acc;
  }, {} as Record<string, {
    name: string;
    entries: Department[];
    ministry?: string;
    filterInfo?: any;
  }>);

  return (
    <div className="p-8">
      <PrintHeader filterInfo={departments[0]?.filterInfo} />

      {Object.values(groupedDepartments).map((group, index) => (
        <PrintDepartmentTable key={group.name} group={group} index={index} />
      ))}

      <div className="mt-8 text-sm text-gray-500 text-center">
        <p>تم إنشاء هذا التقرير بتاريخ: {new Date().toLocaleDateString('ar-IQ')}</p>
      </div>
    </div>
  );
};