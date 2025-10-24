import { Department } from "@/types/department";
import { useToast } from "@/components/ui/use-toast";
import { DepartmentSummary } from "./department/DepartmentSummary";
import { DepartmentTableHeader } from "./department/DepartmentTableHeader";
import { DepartmentTableRow } from "./department/DepartmentTableRow";
import { Button } from "./ui/button";
import { Printer, FileSpreadsheet } from "lucide-react";
import { PrintableReport } from "./department/PrintableReport";
import ReactDOMServer from "react-dom/server";
import * as XLSX from 'xlsx';

interface GroupedDepartment {
  name: string;
  entries: { year: number; month: number; data?: Department }[];
  totalEmployees: number;
  totalNominalSalary: number;
  totalDeduction: number;
}

interface DepartmentTableProps {
  groupedDepartments?: GroupedDepartment[];
  onDelete?: (id: string) => void;
  onEdit?: (department: Department) => void;
  selectedYear?: string;
  selectedMonth?: string;
  searchPaymentStatus?: string;
  searchFundingType?: string;
  searchMinistry?: string;
}

export const DepartmentTable = ({
  groupedDepartments = [],
  onDelete,
  onEdit,
  selectedYear,
  selectedMonth,
  searchPaymentStatus,
  searchFundingType,
  searchMinistry
}: DepartmentTableProps) => {
  const { toast } = useToast();

  const handleDelete = (id: string) => {
    if (onDelete) {
      onDelete(id);
      toast({
        title: "تم الحذف",
        description: "تم حذف البيانات بنجاح",
      });
    }
  };

  const handleEdit = (department: Department) => {
    if (onEdit) {
      onEdit(department);
      toast({
        title: "تعديل البيانات",
        description: "يمكنك الآن تعديل البيانات",
      });
    }
  };

  const handleExportToExcel = () => {
    const excelData = groupedDepartments.flatMap(group => 
      group.entries
        .filter(entry => entry.data)
        .map(entry => ({
          'اسم الدائرة': group.name,
          'السنة': entry.year,
          'الشهر': entry.month,
          'عدد الموظفين': entry.data?.employeesCount || 0,
          'الراتب الاسمي': entry.data?.nominalSalary || 0,
          'مبلغ التوقيف (25%)': entry.data?.deductionAmount || 0,
          'مبلغ التوقيف (10%)': entry.data?.deductionAmount10 || 0,
          'مبلغ التوقيف (15%)': entry.data?.deductionAmount15 || 0,
          'نوع التمويل': entry.data?.fundingType || '',
          'حالة التسديد': entry.data?.nominalSalary ? 'مسدد' : 'غير مسدد',
        }))
    );

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "التوقيفات التقاعدية");

    XLSX.writeFile(wb, "التوقيفات_التقاعدية.xlsx");

    toast({
      title: "تم التصدير",
      description: "تم تصدير البيانات إلى ملف Excel بنجاح",
    });
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      const printableData = groupedDepartments.flatMap(group => 
        group.entries.map(entry => ({
          ...entry.data || {
            id: `empty-${entry.year}-${entry.month}`,
            name: group.name,
            year: entry.year,
            month: entry.month,
            employeesCount: 0,
            nominalSalary: 0,
            deductionAmount: 0,
            deductionAmount10: 0,
            deductionAmount15: 0,
            isPaid: false,
            fundingType: "مركزي" as const,
            createdAt: new Date(),
          }
        }))
      );
      
      const printContent = ReactDOMServer.renderToString(
        <PrintableReport departments={printableData} />
      );
      
      printWindow.document.write(`
        <html dir="rtl">
          <head>
            <title>تقرير التوقيفات التقاعدية</title>
            <style>
              @media print {
                body { 
                  font-family: Arial, sans-serif;
                  padding: 5px;
                }
                table { 
                  border-collapse: collapse; 
                  width: 100%;
                  margin-bottom: 0.5rem;
                }
                th, td { 
                  border: 1px solid #333;
                  padding: 4px;
                  text-align: right;
                  font-size: 12px;
                }
                th { 
                  background-color: #f5f5f5;
                  font-weight: bold;
                }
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
                  background-color: #f8f9fa !important;
                  print-color-adjust: exact;
                  -webkit-print-color-adjust: exact;
                  border: 1px solid #000 !important;
                  border-radius: 4px !important;
                  padding: 0.25rem !important;
                }
                h1 {
                  text-align: center;
                  font-size: 1.25rem;
                  font-weight: bold;
                  margin-bottom: 0.5rem;
                }
                h3 {
                  font-size: 1rem;
                  margin-bottom: 0.25rem;
                  padding: 0.25rem;
                  background-color: #f8f9fa;
                  border-radius: 0.25rem;
                }
              }
              @page {
                margin: 0.5cm;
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
  };

  if (!groupedDepartments || groupedDepartments.length === 0) {
    return (
      <div className="text-center p-8 text-gray-500">لا توجد بيانات للعرض</div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end mb-12 gap-4 mt-8">
        <Button
          onClick={handleExportToExcel}
          className="flex items-center gap-2 px-6 py-2 shadow-md hover:shadow-lg transition-all duration-200 bg-secondary text-white hover:bg-secondary/90"
          size="lg"
        >
          <FileSpreadsheet className="h-5 w-5" />
          تصدير إلى Excel
        </Button>
        <Button
          onClick={handlePrint}
          className="flex items-center gap-2 px-6 py-2 shadow-md hover:shadow-lg transition-all duration-200"
          size="lg"
        >
          <Printer className="h-5 w-5" />
          طباعة التقرير
        </Button>
      </div>

      {groupedDepartments.map(
        ({ name, entries, totalEmployees, totalNominalSalary, totalDeduction }) => (
          <div key={name} className="border rounded-lg overflow-hidden">
            <DepartmentSummary
              name={name}
              totalEmployees={totalEmployees}
              totalNominalSalary={totalNominalSalary}
              totalDeduction={totalDeduction}
              entries={entries}
            />
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <DepartmentTableHeader />
                </thead>
                <tbody>
                  {entries.map((entry) => (
                    <DepartmentTableRow
                      key={`${entry.year}-${entry.month}`}
                      year={entry.year}
                      month={entry.month}
                      data={entry.data}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}
    </div>
  );
};