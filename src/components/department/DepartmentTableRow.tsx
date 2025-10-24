import { Department } from "@/types/department";
import { Button } from "@/components/ui/button";
import { Trash2, FileText } from "lucide-react";
import { MINISTRIES_DEPARTMENTS } from "@/constants/ministries";
import { MONTHS } from "@/constants/dates";

interface DepartmentTableRowProps {
  data?: Department;
  year: number;
  month: number;
  onEdit?: (department: Department) => void;
  onDelete?: (id: string) => void;
}

export const DepartmentTableRow = ({
  data,
  year,
  month,
  onEdit,
  onDelete,
}: DepartmentTableRowProps) => {
  const isOilMinistryDepartment = data?.name ? 
    (Object.values(MINISTRIES_DEPARTMENTS["وزارة النفط"]) as string[]).includes(data.name) 
    : false;

  const monthLabel = MONTHS.find(m => m.value === month.toString())?.label || month.toString();

  const checkPaymentStatus = () => {
    if (!data) return false;
    
    if (data.nominalSalary > 0) {
      return true;
    }

    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;
    
    let nextMonth = month + 1;
    let nextMonthYear = year;
    if (nextMonth > 12) {
      nextMonth = 1;
      nextMonthYear++;
    }

    if (currentYear === nextMonthYear && currentMonth === nextMonth && today.getDate() < 20) {
      return true;
    }
    
    return false;
  };

  const handleOpenAttachment = () => {
    if (data?.attachment) {
      const newWindow = window.open();
      if (newWindow) {
        newWindow.document.write(`
          <iframe 
            src="${data.attachment}" 
            width="100%" 
            height="100%" 
            style="border: none;"
          ></iframe>
        `);
      }
    }
  };

  const isPaid = checkPaymentStatus();

  if (!data) {
    return (
      <tr className="border-b text-muted-foreground">
        <td className="p-2">{year}</td>
        <td className="p-2">{monthLabel}</td>
        <td className="p-2" colSpan={7}>
          لا توجد بيانات لهذا الشهر
        </td>
        <td className="p-2"></td>
      </tr>
    );
  }

  // Calculate deduction percentages safely
  const nominalSalary = data.nominalSalary || 0;
  const deduction10Percent = nominalSalary * 0.10;
  const deduction15Percent = nominalSalary * 0.15;

  return (
    <tr className={`border-b ${isOilMinistryDepartment ? "bg-sky-50" : ""}`}>
      <td className="p-2">{data.year}</td>
      <td className="p-2">{monthLabel}</td>
      <td className="p-2">{data.employeesCount || 0}</td>
      <td className="p-2">{nominalSalary.toLocaleString()}</td>
      <td className="p-2">{deduction10Percent.toLocaleString()}</td>
      <td className="p-2">{deduction15Percent.toLocaleString()}</td>
      <td className="p-2">{(data.deductionAmount || 0).toLocaleString()}</td>
      <td className="p-2">
        <span
          className={`px-2 py-1 rounded ${
            isPaid ? "text-green-800 bg-green-100" : "text-red-800 bg-red-100"
          }`}
        >
          {isPaid ? "مسدد" : "غير مسدد"}
        </span>
      </td>
      <td className="p-2">
        {data.attachment ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleOpenAttachment}
            className="h-8 w-8 p-0"
          >
            <FileText className="h-4 w-4" />
          </Button>
        ) : (
          <span className="text-gray-400">-</span>
        )}
      </td>
      <td className="p-2">
        {onDelete && data.id && (
          <Button
            variant="destructive"
            size="sm"
            onClick={() => onDelete(data.id)}
            className="h-8 w-8 p-0"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </td>
    </tr>
  );
};