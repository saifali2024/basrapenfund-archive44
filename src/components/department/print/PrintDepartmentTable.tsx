import { Department } from "@/types/department";
import { PrintDepartmentRow } from "./PrintDepartmentRow";

interface PrintDepartmentTableProps {
  group: {
    name: string;
    entries: Department[];
  };
  index: number;
}

export const PrintDepartmentTable = ({ group, index }: PrintDepartmentTableProps) => {
  return (
    <div className="mb-8">
      <h3 className="text-lg font-bold mb-4 bg-muted p-4 rounded flex items-center gap-2 border-2 border-black">
        <span className="department-number">
          {index + 1}
        </span>
        {group.name}
      </h3>
      
      <table className="w-full border-collapse mb-6">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-3 text-right">السنة</th>
            <th className="border p-3 text-right">الشهر</th>
            <th className="border p-3 text-right">عدد الموظفين</th>
            <th className="border p-3 text-right">الراتب الاسمي</th>
            <th className="border p-3 text-right">مبلغ التوقيف (25%)</th>
            <th className="border p-3 text-right">مبلغ التوقيف (10%)</th>
            <th className="border p-3 text-right">مبلغ التوقيف (15%)</th>
            <th className="border p-3 text-right">نوع التمويل</th>
            <th className="border p-3 text-right">حالة التسديد</th>
          </tr>
        </thead>
        <tbody>
          {group.entries.map((dept) => (
            <PrintDepartmentRow key={dept.id} department={dept} />
          ))}
        </tbody>
      </table>
    </div>
  );
};