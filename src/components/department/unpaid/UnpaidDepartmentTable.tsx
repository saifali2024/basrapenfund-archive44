import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { MONTHS } from "@/constants/dates";

interface UnpaidDepartmentTableProps {
  departmentStats: Array<{
    name: string;
    unpaidMonths: Array<{ year: number; month: number }>;
    totalUnpaidMonths: number;
  }>;
}

export const UnpaidDepartmentTable = ({ departmentStats }: UnpaidDepartmentTableProps) => {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="text-right font-['Cairo'] w-16">التسلسل</TableHead>
              <TableHead className="text-right font-['Cairo']">اسم الدائرة</TableHead>
              <TableHead className="text-right font-['Cairo'] w-48">عدد الأشهر غير المسددة</TableHead>
              <TableHead className="text-right font-['Cairo']">تفاصيل الأشهر</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {departmentStats.map((dept, index) => (
              <TableRow key={dept.name} className="hover:bg-muted/30 transition-colors">
                <TableCell>
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-white font-bold">
                    {index + 1}
                  </div>
                </TableCell>
                <TableCell className="font-medium">{dept.name}</TableCell>
                <TableCell>
                  <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-100 text-red-800 font-bold mx-auto">
                    {dept.totalUnpaidMonths}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-2">
                    {dept.unpaidMonths.map(({ year, month }) => (
                      <span
                        key={`${year}-${month}`}
                        className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-100"
                      >
                        {MONTHS.find(m => Number(m.value) === month)?.label} {year}
                      </span>
                    ))}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
};