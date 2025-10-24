import { Department } from "@/types/department";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Trophy } from "lucide-react";

interface DepartmentRankingProps {
  departments: Department[];
}

export const DepartmentRanking = ({ departments }: DepartmentRankingProps) => {
  const departmentStats = departments.reduce((acc, dept) => {
    if (!acc[dept.name]) {
      acc[dept.name] = {
        name: dept.name,
        latestPaidYear: 0,
        latestPaidMonth: 0,
        latestPaidDate: new Date(0),
        totalPaidMonths: 0,
        totalMonths: 0,
      };
    }
    
    acc[dept.name].totalMonths++;
    
    // إذا كان الشهر مسدد (nominalSalary > 0)
    if (dept.nominalSalary > 0) {
      acc[dept.name].totalPaidMonths++;
      
      // تحديث أحدث شهر مسدد
      const currentYearMonth = dept.year * 12 + dept.month;
      const latestYearMonth = acc[dept.name].latestPaidYear * 12 + acc[dept.name].latestPaidMonth;
      
      if (currentYearMonth > latestYearMonth) {
        acc[dept.name].latestPaidYear = dept.year;
        acc[dept.name].latestPaidMonth = dept.month;
        acc[dept.name].latestPaidDate = dept.createdAt;
      } else if (currentYearMonth === latestYearMonth) {
        // إذا كان نفس الشهر، نقارن تاريخ الإدخال
        if (new Date(dept.createdAt) < new Date(acc[dept.name].latestPaidDate)) {
          acc[dept.name].latestPaidDate = dept.createdAt;
        }
      }
    }
    
    return acc;
  }, {} as Record<string, { 
    name: string; 
    latestPaidYear: number;
    latestPaidMonth: number;
    latestPaidDate: Date;
    totalPaidMonths: number; 
    totalMonths: number;
  }>);

  // ترتيب الدوائر حسب أحدث شهر مسدد، ثم تاريخ الإدخال
  const rankedDepartments = Object.values(departmentStats)
    .sort((a, b) => {
      const aYearMonth = a.latestPaidYear * 12 + a.latestPaidMonth;
      const bYearMonth = b.latestPaidYear * 12 + b.latestPaidMonth;
      
      // ترتيب حسب أحدث شهر (الأحدث أولاً)
      if (bYearMonth !== aYearMonth) {
        return bYearMonth - aYearMonth;
      }
      
      // إذا تساوى الشهر، الترتيب حسب تاريخ الإدخال (الأقدم أولاً)
      return new Date(a.latestPaidDate).getTime() - new Date(b.latestPaidDate).getTime();
    });

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html dir="rtl">
          <head>
            <title>تصنيف الدوائر</title>
            <style>
              @media print {
                body { font-family: Arial, sans-serif; }
                table { border-collapse: collapse; width: 100%; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: right; }
                th { background-color: #f5f5f5; }
                .print-button { display: none; }
                .trophy-icon {
                  width: 24px;
                  height: 24px;
                  margin: 0 auto;
                }
                .rank-card {
                  border: 1px solid #ddd;
                  padding: 1rem;
                  margin-bottom: 1rem;
                  page-break-inside: avoid;
                }
              }
            </style>
          </head>
          <body>
            <h1 style="text-align: center; margin-bottom: 2rem;">تصنيف الدوائر حسب سرعة التسديد</h1>
            ${document.querySelector('.ranking-content')?.innerHTML || ''}
            <button class="print-button" onclick="window.print()">طباعة</button>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-['Cairo'] font-bold">تصنيف الدوائر حسب سرعة التسديد</h2>
        <Button onClick={handlePrint} className="flex items-center gap-2">
          <Printer className="h-4 w-4" />
          طباعة التصنيف
        </Button>
      </div>
      
      <div className="ranking-content">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {rankedDepartments.slice(0, 3).map((dept, index) => (
          <Card key={dept.name} className={`p-6 ${
            index === 0 ? 'bg-yellow-50' :
            index === 1 ? 'bg-gray-50' :
            'bg-orange-50'
          }`}>
            <div className="flex flex-col items-center text-center">
              <div className={`p-3 rounded-full mb-4 ${
                index === 0 ? 'bg-yellow-100' :
                index === 1 ? 'bg-gray-100' :
                'bg-orange-100'
              }`}>
                <Trophy className={`w-8 h-8 ${
                  index === 0 ? 'text-yellow-600' :
                  index === 1 ? 'text-gray-600' :
                  'text-orange-600'
                }`} />
              </div>
              <h3 className="text-lg font-semibold mb-2">المركز {index + 1}</h3>
              <p className="font-bold mb-2">{dept.name}</p>
              <p className="text-sm text-gray-600">
                أحدث شهر مسدد: {dept.latestPaidMonth}/{dept.latestPaidYear}
              </p>
              <p className="text-sm text-gray-500">
                ({dept.totalPaidMonths} من {dept.totalMonths} شهر مسدد)
              </p>
            </div>
          </Card>
          ))}
        </div>

        <Card className="overflow-hidden">
          <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right">المرتبة</TableHead>
              <TableHead className="text-right">اسم الدائرة</TableHead>
              <TableHead className="text-right">أحدث شهر مسدد</TableHead>
              <TableHead className="text-right">الأشهر المسددة</TableHead>
              <TableHead className="text-right">مجموع الأشهر</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rankedDepartments.map((dept, index) => (
              <TableRow key={dept.name}>
                <TableCell className="font-medium">{index + 1}</TableCell>
                <TableCell>{dept.name}</TableCell>
                <TableCell>
                  {dept.latestPaidMonth > 0 ? `${dept.latestPaidMonth}/${dept.latestPaidYear}` : 'لا يوجد'}
                </TableCell>
                <TableCell>{dept.totalPaidMonths}</TableCell>
                <TableCell>{dept.totalMonths}</TableCell>
              </TableRow>
            ))}
          </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
};
