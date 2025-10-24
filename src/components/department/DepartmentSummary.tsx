import { MINISTRIES_DEPARTMENTS } from "@/constants/ministries";
import { Department } from "@/types/department";

interface DepartmentSummaryProps {
  name: string;
  totalEmployees: number;
  totalNominalSalary: number;
  totalDeduction: number;
  entries?: { year: number; month: number; data?: Department }[];
}

export const DepartmentSummary = ({
  name,
  entries = [],
}: DepartmentSummaryProps) => {
  const getMinistry = (departmentName: string): string => {
    for (const [ministry, departments] of Object.entries(MINISTRIES_DEPARTMENTS)) {
      if ((Object.values(departments) as string[]).includes(departmentName)) {
        return ministry;
      }
    }
    return "غير محدد";
  };

  const getLatestMonthData = () => {
    if (!entries.length) return { employeesCount: 0, fundingType: "مركزي" };

    const sortedEntries = [...entries].sort((a, b) => {
      if (a.year !== b.year) {
        return b.year - a.year;
      }
      return b.month - a.month;
    });

    const latestEntry = sortedEntries.find(entry => entry.data);
    return {
      employeesCount: latestEntry?.data?.employeesCount || 0,
      fundingType: latestEntry?.data?.fundingType || "مركزي"
    };
  };

  const { employeesCount, fundingType } = getLatestMonthData();

  return (
    <div className="bg-muted p-4">
      <h3 className="text-lg font-semibold mb-3">{name}</h3>
      <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 min-w-[200px]">
            <span className="font-medium">عدد الموظفين:</span>
            <span>{employeesCount}</span>
          </div>
          <span className="mx-2">|</span>
          <div className="flex items-center gap-2 min-w-[200px]">
            <span className="font-medium">الوزارة:</span>
            <span>{getMinistry(name)}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 justify-end">
          <div className="flex items-center gap-2 min-w-[200px]">
            <span className="font-medium">نوع التمويل:</span>
            <span>{fundingType}</span>
          </div>
        </div>
      </div>
    </div>
  );
};