import { Department } from "@/types/department";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Download, Printer } from "lucide-react";
import { MONTHS } from "@/constants/dates";
import { MINISTRIES } from "@/constants/ministries";
import { useToast } from "@/components/ui/use-toast";
import ReactDOMServer from "react-dom/server";
import { PrintableReport } from "./department/PrintableReport";

interface ReportsProps {
  departments: Department[];
}

export const Reports = ({ departments }: ReportsProps) => {
  const { toast } = useToast();

  const generateMonthlyReport = () => {
    console.log("Generating monthly report...");
    toast({
      title: "جاري العمل",
      description: "جاري إنشاء التقرير الشهري",
    });
  };

  const generateMinistryReport = () => {
    console.log("Generating ministry report...");
    toast({
      title: "جاري العمل",
      description: "جاري إنشاء تقرير الوزارات",
    });
  };

  const generateFundingTypeReport = () => {
    const fundingTypeData = departments.reduce((acc, dept) => {
      if (!acc[dept.fundingType]) {
        acc[dept.fundingType] = {
          count: 0,
          totalEmployees: 0,
          totalNominalSalary: 0,
          totalDeduction: 0,
        };
      }
      
      acc[dept.fundingType].count++;
      acc[dept.fundingType].totalEmployees += dept.employeesCount;
      acc[dept.fundingType].totalNominalSalary += dept.nominalSalary;
      acc[dept.fundingType].totalDeduction += dept.deductionAmount;
      
      return acc;
    }, {} as Record<string, { count: number; totalEmployees: number; totalNominalSalary: number; totalDeduction: number; }>);

    const reportText = `
تقرير التوقيفات التقاعدية حسب نوع التمويل
===========================================

التمويل المركزي:
- عدد الدوائر: ${fundingTypeData["مركزي"]?.count || 0}
- إجمالي عدد الموظفين: ${fundingTypeData["مركزي"]?.totalEmployees || 0}
- إجمالي الراتب الاسمي: ${fundingTypeData["مركزي"]?.totalNominalSalary?.toLocaleString() || 0}
- إجمالي التوقيفات: ${fundingTypeData["مركزي"]?.totalDeduction?.toLocaleString() || 0}

التمويل الذاتي:
- عدد الدوائر: ${fundingTypeData["ذاتي"]?.count || 0}
- إجمالي عدد الموظفين: ${fundingTypeData["ذاتي"]?.totalEmployees || 0}
- إجمالي الراتب الاسمي: ${fundingTypeData["ذاتي"]?.totalNominalSalary?.toLocaleString() || 0}
- إجمالي التوقيفات: ${fundingTypeData["ذاتي"]?.totalDeduction?.toLocaleString() || 0}
    `;

    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'تقرير_نوع_التمويل.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "تم إنشاء التقرير",
      description: "تم إنشاء تقرير نوع التمويل بنجاح",
    });
  };

  const generateUnpaidReport = () => {
    const unpaidDepartments = departments.filter(dept => dept.nominalSalary === 0);

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      const printContent = ReactDOMServer.renderToString(
        <PrintableReport departments={unpaidDepartments} />
      );
      
      printWindow.document.write(`
        <html dir="rtl">
          <head>
            <title>تقرير الدوائر غير المسددة</title>
            <style>
              @media print {
                body { font-family: Arial, sans-serif; }
                table { border-collapse: collapse; width: 100%; }
                th, td { border: 1px solid #ddd; padding: 8px; text-align: right; }
                th { background-color: #f5f5f5; }
                .print-button { display: none; }
                .department-number {
                  display: inline-flex !important;
                  align-items: center !important;
                  justify-content: center !important;
                  width: 2rem !important;
                  height: 2rem !important;
                  border-radius: 9999px !important;
                  background-color: #1e40af !important;
                  color: white !important;
                  margin-left: 0.5rem !important;
                }
                .bg-muted {
                  background-color: #f5f5f5 !important;
                  print-color-adjust: exact;
                  -webkit-print-color-adjust: exact;
                }
                .filter-info {
                  margin-bottom: 1rem;
                  padding: 1rem;
                  background-color: #f5f5f5;
                  border-radius: 0.5rem;
                }
              }
            </style>
          </head>
          <body>
            <div id="print-content">
              ${printContent}
            </div>
            <button class="print-button" onclick="window.print()">طباعة</button>
          </body>
        </html>
      `);
      printWindow.document.close();
    }

    toast({
      title: "تم إنشاء التقرير",
      description: "تم إنشاء تقرير الدوائر غير المسددة بنجاح",
    });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-['Cairo'] font-bold text-center mb-6">التقارير</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex flex-col items-center space-y-4">
            <div className="p-3 bg-blue-100 rounded-full">
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-center">تقرير شهري</h3>
            <p className="text-sm text-gray-500 text-center">
              عرض تقرير مفصل عن التوقيفات التقاعدية لكل شهر
            </p>
            <div className="flex gap-2">
              <Button onClick={generateMonthlyReport} className="w-full">
                <Download className="w-4 h-4 ml-2" />
                تحميل
              </Button>
              <Button variant="outline" onClick={() => window.print()} className="w-full">
                <Printer className="w-4 h-4 ml-2" />
                طباعة
              </Button>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex flex-col items-center space-y-4">
            <div className="p-3 bg-green-100 rounded-full">
              <FileText className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-center">تقرير حسب الوزارة</h3>
            <p className="text-sm text-gray-500 text-center">
              عرض تقرير مفصل عن التوقيفات التقاعدية لكل وزارة
            </p>
            <div className="flex gap-2">
              <Button onClick={generateMinistryReport} className="w-full">
                <Download className="w-4 h-4 ml-2" />
                تحميل
              </Button>
              <Button variant="outline" onClick={() => window.print()} className="w-full">
                <Printer className="w-4 h-4 ml-2" />
                طباعة
              </Button>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex flex-col items-center space-y-4">
            <div className="p-3 bg-purple-100 rounded-full">
              <FileText className="w-8 h-8 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-center">تقرير حسب نوع التمويل</h3>
            <p className="text-sm text-gray-500 text-center">
              عرض تقرير مفصل عن التوقيفات التقاعدية حسب نوع التمويل
            </p>
            <div className="flex gap-2">
              <Button onClick={generateFundingTypeReport} className="w-full">
                <Download className="w-4 h-4 ml-2" />
                تحميل
              </Button>
              <Button variant="outline" onClick={() => window.print()} className="w-full">
                <Printer className="w-4 h-4 ml-2" />
                طباعة
              </Button>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex flex-col items-center space-y-4">
            <div className="p-3 bg-red-100 rounded-full">
              <FileText className="w-8 h-8 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-center">تقرير الدوائر غير المسددة</h3>
            <p className="text-sm text-gray-500 text-center">
              عرض تقرير مفصل عن الدوائر التي لم تسدد التوقيفات التقاعدية
            </p>
            <div className="flex gap-2">
              <Button onClick={generateUnpaidReport} className="w-full">
                <Download className="w-4 h-4 ml-2" />
                تحميل
              </Button>
              <Button variant="outline" onClick={generateUnpaidReport} className="w-full">
                <Printer className="w-4 h-4 ml-2" />
                طباعة
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
