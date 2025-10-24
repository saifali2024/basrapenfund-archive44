import { Department } from "@/types/department";
import { MONTHS } from "@/constants/dates";
import { cn } from "@/lib/utils";

interface PrintDepartmentRowProps {
  department: Department;
}

export const PrintDepartmentRow = ({ department }: PrintDepartmentRowProps) => {
  const getMonthLabel = (month: number) => {
    return MONTHS.find(m => Number(m.value) === month)?.label || month.toString();
  };

  const hasNominalSalary = department.nominalSalary > 0;
  const hasData = department.employeesCount > 0 || department.nominalSalary > 0 || department.deductionAmount > 0;

  if (!hasData) {
    return (
      <tr className="border-b text-muted-foreground">
        <td className="border p-3 text-right">{department.year}</td>
        <td className="border p-3 text-right">{getMonthLabel(department.month)}</td>
        <td className="border p-3 text-right text-gray-500" colSpan={7}>
          لا توجد بيانات لهذا الشهر
        </td>
      </tr>
    );
  }

  return (
    <tr className={cn(
      "border-b hover:bg-muted/50 transition-colors",
      hasNominalSalary ? "bg-green-50" : "bg-red-50"
    )}>
      <td className="border p-3 text-right">{department.year}</td>
      <td className="border p-3 text-right">{getMonthLabel(department.month)}</td>
      <td className="border p-3 text-right">{department.employeesCount}</td>
      <td className="border p-3 text-right">{department.nominalSalary?.toLocaleString() || 0}</td>
      <td className="border p-3 text-right">{department.deductionAmount?.toLocaleString() || 0}</td>
      <td className="border p-3 text-right">{((department.nominalSalary || 0) * 0.10).toLocaleString()}</td>
      <td className="border p-3 text-right">{((department.nominalSalary || 0) * 0.15).toLocaleString()}</td>
      <td className="border p-3 text-right">{department.fundingType}</td>
      <td className="border p-3 text-right">
        <span className={cn(
          "px-2 py-1 rounded",
          hasNominalSalary ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
        )}>
          {hasNominalSalary ? "مسدد" : "غير مسدد"}
        </span>
      </td>
    </tr>
  );
};