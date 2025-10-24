import { Department } from "@/types/department";
import { Card } from "@/components/ui/card";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { SELF_FUNDED_DEPARTMENTS } from "@/constants/funding";
import { MINISTRIES_DEPARTMENTS } from "@/constants/ministries";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";

interface StatisticsProps {
  departments: Department[];
}

export const Statistics = ({ departments }: StatisticsProps) => {
  const [showAllDepartments, setShowAllDepartments] = useState(false);
  const [showCentrallyFunded, setShowCentrallyFunded] = useState(false);
  const [showSelfFunded, setShowSelfFunded] = useState(false);
  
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

  // حساب العدد الكلي للدوائر من خلال تجميع كل الدوائر في كل الوزارات
  const totalDepartments = Object.values(MINISTRIES_DEPARTMENTS)
    .reduce((total, departments) => total + departments.length, 0);
  
  // حساب عدد الدوائر ذات التمويل الذاتي من الثوابت
  const selfFundedCount = SELF_FUNDED_DEPARTMENTS.length;
  
  // حساب عدد الدوائر ذات التمويل المركزي
  const centrallyFundedCount = totalDepartments - selfFundedCount;

  const fundingTypeData = [
    { name: "تمويل مركزي", value: centrallyFundedCount },
    { name: "تمويل ذاتي", value: selfFundedCount },
  ];

  const paymentStatusData = [
    { 
      name: "مسددة", 
      value: departments.filter(dept => dept.nominalSalary > 0).length 
    },
    { 
      name: "غير مسددة", 
      value: departments.filter(dept => dept.nominalSalary === 0).length 
    },
  ];

  const FUNDING_COLORS = ["#4F46E5", "#10B981"];
  const PAYMENT_COLORS = ["#22C55E", "#EF4444"];

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, value, name }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
      >
        {`${name} (${value})`}
      </text>
    );
  };

  const getCentrallyFundedDepartments = () => {
    const result: Record<string, string[]> = {};
    Object.entries(MINISTRIES_DEPARTMENTS).forEach(([ministry, depts]) => {
      const centralDepts = depts.filter(dept => !SELF_FUNDED_DEPARTMENTS.includes(dept));
      if (centralDepts.length > 0) {
        result[ministry] = centralDepts;
      }
    });
    return result;
  };

  const getSelfFundedDepartments = () => {
    const result: Record<string, string[]> = {};
    Object.entries(MINISTRIES_DEPARTMENTS).forEach(([ministry, depts]) => {
      const selfDepts = depts.filter(dept => SELF_FUNDED_DEPARTMENTS.includes(dept));
      if (selfDepts.length > 0) {
        result[ministry] = selfDepts;
      }
    });
    return result;
  };

  const handlePrintAllDepartments = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const departmentsByMinistry = Object.entries(MINISTRIES_DEPARTMENTS)
      .map(([ministry, depts]) => ({
        ministry,
        departments: depts
      }));

    const htmlContent = `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
        <head>
          <meta charset="UTF-8">
          <title>قائمة جميع الدوائر</title>
          <style>
            body {
              font-family: 'Cairo', Arial, sans-serif;
              direction: rtl;
              padding: 20px;
              max-width: 210mm;
              margin: 0 auto;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              margin-bottom: 30px;
              padding: 15px;
              border: 2px solid #3b82f6;
              border-radius: 10px;
              background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
            }
            .header-right {
              flex: 1;
              text-align: right;
              padding-right: 20px;
            }
            .header-right h1 {
              color: #1e40af;
              font-size: 20px;
              font-weight: bold;
              margin: 0 0 8px 0;
              font-family: 'Noto Kufi Arabic', 'Cairo', sans-serif;
            }
            .header-right p {
              color: #475569;
              font-size: 14px;
              margin: 0;
            }
            .header-left {
              display: flex;
              align-items: center;
            }
            .header-left img {
              width: 80px;
              height: 80px;
              object-fit: contain;
            }
            h1 {
              text-align: center;
              color: #1e40af;
              margin-bottom: 30px;
              font-size: 24px;
            }
            .ministry-section {
              margin-bottom: 30px;
              page-break-inside: avoid;
            }
            .ministry-title {
              background-color: #3b82f6;
              color: white;
              padding: 10px 15px;
              border-radius: 5px;
              font-size: 18px;
              font-weight: bold;
              margin-bottom: 10px;
            }
            .department-list {
              background-color: #f3f4f6;
              padding: 15px;
              border-radius: 5px;
            }
            .department-item {
              padding: 8px 12px;
              margin-bottom: 5px;
              background-color: white;
              border-right: 3px solid #3b82f6;
              border-radius: 3px;
            }
            .summary {
              background-color: #dbeafe;
              padding: 15px;
              border-radius: 5px;
              margin-bottom: 30px;
              text-align: center;
              font-size: 18px;
              font-weight: bold;
              color: #1e40af;
            }
            @media print {
              body {
                padding: 10mm;
              }
              .ministry-section {
                page-break-inside: avoid;
              }
              .header {
                print-color-adjust: exact;
                -webkit-print-color-adjust: exact;
              }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="header-right">
              <h1>صندوق تقاعد موظفي الدولة فرع البصرة</h1>
              <p>شعبة الحاسبة وتكنلوجيا المعلومات</p>
            </div>
            <div class="header-left">
              <img src="/lovable-uploads/6ebf7316-1f8e-41bc-a8bf-04db20d1b1ea.png" alt="شعار الصندوق" />
            </div>
          </div>
          <h1>قائمة جميع الدوائر</h1>
          <div class="summary">
            إجمالي عدد الدوائر: ${totalDepartments}
          </div>
          ${departmentsByMinistry.map(({ ministry, departments }) => `
            <div class="ministry-section">
              <div class="ministry-title">${ministry} (${departments.length} دائرة)</div>
              <div class="department-list">
                ${departments.map((dept, idx) => `
                  <div class="department-item">${idx + 1}. ${dept}</div>
                `).join('')}
              </div>
            </div>
          `).join('')}
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const handlePrintCentrallyFunded = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const departmentsByMinistry = Object.entries(getCentrallyFundedDepartments())
      .map(([ministry, depts]) => ({
        ministry,
        departments: depts
      }));

    const htmlContent = `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
        <head>
          <meta charset="UTF-8">
          <title>قائمة دوائر التمويل المركزي</title>
          <style>
            body {
              font-family: 'Cairo', Arial, sans-serif;
              direction: rtl;
              padding: 20px;
              max-width: 210mm;
              margin: 0 auto;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              margin-bottom: 30px;
              padding: 15px;
              border: 2px solid #4F46E5;
              border-radius: 10px;
              background: linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%);
            }
            .header-right {
              flex: 1;
              text-align: right;
              padding-right: 20px;
            }
            .header-right h1 {
              color: #4F46E5;
              font-size: 20px;
              font-weight: bold;
              margin: 0 0 8px 0;
              font-family: 'Noto Kufi Arabic', 'Cairo', sans-serif;
            }
            .header-right p {
              color: #475569;
              font-size: 14px;
              margin: 0;
            }
            .header-left {
              display: flex;
              align-items: center;
            }
            .header-left img {
              width: 80px;
              height: 80px;
              object-fit: contain;
            }
            h1 {
              text-align: center;
              color: #4F46E5;
              margin-bottom: 30px;
              font-size: 24px;
            }
            .ministry-section {
              margin-bottom: 30px;
              page-break-inside: avoid;
            }
            .ministry-title {
              background-color: #4F46E5;
              color: white;
              padding: 10px 15px;
              border-radius: 5px;
              font-size: 18px;
              font-weight: bold;
              margin-bottom: 10px;
            }
            .department-list {
              background-color: #f3f4f6;
              padding: 15px;
              border-radius: 5px;
            }
            .department-item {
              padding: 8px 12px;
              margin-bottom: 5px;
              background-color: white;
              border-right: 3px solid #4F46E5;
              border-radius: 3px;
            }
            .summary {
              background-color: #eef2ff;
              padding: 15px;
              border-radius: 5px;
              margin-bottom: 30px;
              text-align: center;
              font-size: 18px;
              font-weight: bold;
              color: #4F46E5;
            }
            @media print {
              body {
                padding: 10mm;
              }
              .ministry-section {
                page-break-inside: avoid;
              }
              .header {
                print-color-adjust: exact;
                -webkit-print-color-adjust: exact;
              }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="header-right">
              <h1>صندوق تقاعد موظفي الدولة فرع البصرة</h1>
              <p>شعبة الحاسبة وتكنلوجيا المعلومات</p>
            </div>
            <div class="header-left">
              <img src="/lovable-uploads/6ebf7316-1f8e-41bc-a8bf-04db20d1b1ea.png" alt="شعار الصندوق" />
            </div>
          </div>
          <h1>قائمة دوائر التمويل المركزي</h1>
          <div class="summary">
            إجمالي عدد الدوائر: ${centrallyFundedCount}
          </div>
          ${departmentsByMinistry.map(({ ministry, departments }) => `
            <div class="ministry-section">
              <div class="ministry-title">${ministry} (${departments.length} دائرة)</div>
              <div class="department-list">
                ${departments.map((dept, idx) => `
                  <div class="department-item">${idx + 1}. ${dept}</div>
                `).join('')}
              </div>
            </div>
          `).join('')}
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const handlePrintSelfFunded = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const departmentsByMinistry = Object.entries(getSelfFundedDepartments())
      .map(([ministry, depts]) => ({
        ministry,
        departments: depts
      }));

    const htmlContent = `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
        <head>
          <meta charset="UTF-8">
          <title>قائمة دوائر التمويل الذاتي</title>
          <style>
            body {
              font-family: 'Cairo', Arial, sans-serif;
              direction: rtl;
              padding: 20px;
              max-width: 210mm;
              margin: 0 auto;
            }
            .header {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              margin-bottom: 30px;
              padding: 15px;
              border: 2px solid #10B981;
              border-radius: 10px;
              background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
            }
            .header-right {
              flex: 1;
              text-align: right;
              padding-right: 20px;
            }
            .header-right h1 {
              color: #10B981;
              font-size: 20px;
              font-weight: bold;
              margin: 0 0 8px 0;
              font-family: 'Noto Kufi Arabic', 'Cairo', sans-serif;
            }
            .header-right p {
              color: #475569;
              font-size: 14px;
              margin: 0;
            }
            .header-left {
              display: flex;
              align-items: center;
            }
            .header-left img {
              width: 80px;
              height: 80px;
              object-fit: contain;
            }
            h1 {
              text-align: center;
              color: #10B981;
              margin-bottom: 30px;
              font-size: 24px;
            }
            .ministry-section {
              margin-bottom: 30px;
              page-break-inside: avoid;
            }
            .ministry-title {
              background-color: #10B981;
              color: white;
              padding: 10px 15px;
              border-radius: 5px;
              font-size: 18px;
              font-weight: bold;
              margin-bottom: 10px;
            }
            .department-list {
              background-color: #f3f4f6;
              padding: 15px;
              border-radius: 5px;
            }
            .department-item {
              padding: 8px 12px;
              margin-bottom: 5px;
              background-color: white;
              border-right: 3px solid #10B981;
              border-radius: 3px;
            }
            .summary {
              background-color: #d1fae5;
              padding: 15px;
              border-radius: 5px;
              margin-bottom: 30px;
              text-align: center;
              font-size: 18px;
              font-weight: bold;
              color: #10B981;
            }
            @media print {
              body {
                padding: 10mm;
              }
              .ministry-section {
                page-break-inside: avoid;
              }
              .header {
                print-color-adjust: exact;
                -webkit-print-color-adjust: exact;
              }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="header-right">
              <h1>صندوق تقاعد موظفي الدولة فرع البصرة</h1>
              <p>شعبة الحاسبة وتكنلوجيا المعلومات</p>
            </div>
            <div class="header-left">
              <img src="/lovable-uploads/6ebf7316-1f8e-41bc-a8bf-04db20d1b1ea.png" alt="شعار الصندوق" />
            </div>
          </div>
          <h1>قائمة دوائر التمويل الذاتي</h1>
          <div class="summary">
            إجمالي عدد الدوائر: ${selfFundedCount}
          </div>
          ${departmentsByMinistry.map(({ ministry, departments }) => `
            <div class="ministry-section">
              <div class="ministry-title">${ministry} (${departments.length} دائرة)</div>
              <div class="department-list">
                ${departments.map((dept, idx) => `
                  <div class="department-item">${idx + 1}. ${dept}</div>
                `).join('')}
              </div>
            </div>
          `).join('')}
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-['Cairo'] font-bold text-center mb-6">إحصائيات الدوائر</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="p-6 bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-2">إجمالي عدد الموظفين (آخر شهر مدخل)</h3>
            <p className="text-4xl font-bold">{totalEmployees.toLocaleString()}</p>
          </div>
        </Card>
        
        <Card 
          className="p-6 bg-gradient-to-br from-purple-500 to-purple-600 text-white cursor-pointer hover:from-purple-600 hover:to-purple-700 transition-all"
          onClick={() => setShowAllDepartments(true)}
        >
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-2">عدد الدوائر الكلي</h3>
            <p className="text-4xl font-bold">{totalDepartments}</p>
            <p className="text-sm mt-2 opacity-90">اضغط لعرض جميع الدوائر</p>
          </div>
        </Card>

        <Card 
          className="p-6 bg-gradient-to-br from-indigo-500 to-indigo-600 text-white cursor-pointer hover:from-indigo-600 hover:to-indigo-700 transition-all"
          onClick={() => setShowCentrallyFunded(true)}
        >
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-2">دوائر التمويل المركزي</h3>
            <p className="text-4xl font-bold">{centrallyFundedCount}</p>
            <p className="text-sm mt-2 opacity-90">اضغط لعرض القائمة</p>
          </div>
        </Card>

        <Card 
          className="p-6 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white cursor-pointer hover:from-emerald-600 hover:to-emerald-700 transition-all"
          onClick={() => setShowSelfFunded(true)}
        >
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-2">دوائر التمويل الذاتي</h3>
            <p className="text-4xl font-bold">{selfFundedCount}</p>
            <p className="text-sm mt-2 opacity-90">اضغط لعرض القائمة</p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-4">
          <h3 className="text-lg font-semibold mb-4 text-center">توزيع الدوائر حسب نوع التمويل</h3>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={fundingTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  outerRadius={150}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {fundingTypeData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={FUNDING_COLORS[index % FUNDING_COLORS.length]} 
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="text-center p-3 rounded-lg bg-opacity-10" style={{ backgroundColor: `${FUNDING_COLORS[0]}15` }}>
              <span className="text-sm font-semibold block mb-1">دوائر التمويل المركزي</span>
              <span className="text-2xl font-bold block" style={{ color: FUNDING_COLORS[0] }}>
                {centrallyFundedCount}
              </span>
            </div>
            <div className="text-center p-3 rounded-lg bg-opacity-10" style={{ backgroundColor: `${FUNDING_COLORS[1]}15` }}>
              <span className="text-sm font-semibold block mb-1">دوائر التمويل الذاتي</span>
              <span className="text-2xl font-bold block" style={{ color: FUNDING_COLORS[1] }}>
                {selfFundedCount}
              </span>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="text-lg font-semibold mb-4 text-center">توزيع الدوائر حسب حالة التسديد</h3>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  outerRadius={150}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {paymentStatusData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={PAYMENT_COLORS[index % PAYMENT_COLORS.length]} 
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Dialog open={showAllDepartments} onOpenChange={setShowAllDepartments}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center">
              قائمة جميع الدوائر ({totalDepartments})
            </DialogTitle>
          </DialogHeader>
          
          <div className="flex justify-center mb-4">
            <Button
              onClick={handlePrintAllDepartments}
              className="gap-2"
              variant="default"
            >
              <Printer className="w-4 h-4" />
              طباعة القائمة
            </Button>
          </div>

          <div className="space-y-6">
            {Object.entries(MINISTRIES_DEPARTMENTS).map(([ministry, depts]) => (
              <div key={ministry} className="border rounded-lg p-4">
                <h3 className="text-lg font-bold mb-3 text-primary bg-primary/10 p-2 rounded">
                  {ministry} ({depts.length} دائرة)
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  {depts.map((dept, idx) => (
                    <div
                      key={dept}
                      className="p-2 bg-muted rounded text-sm hover:bg-muted/80 transition-colors"
                    >
                      {idx + 1}. {dept}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showCentrallyFunded} onOpenChange={setShowCentrallyFunded}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center">
              قائمة دوائر التمويل المركزي ({centrallyFundedCount})
            </DialogTitle>
          </DialogHeader>
          
          <div className="flex justify-center mb-4">
            <Button
              onClick={handlePrintCentrallyFunded}
              className="gap-2"
              variant="default"
            >
              <Printer className="w-4 h-4" />
              طباعة القائمة
            </Button>
          </div>

          <div className="space-y-6">
            {Object.entries(getCentrallyFundedDepartments()).map(([ministry, depts]) => (
              <div key={ministry} className="border rounded-lg p-4">
                <h3 className="text-lg font-bold mb-3 text-primary bg-primary/10 p-2 rounded">
                  {ministry} ({depts.length} دائرة)
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  {depts.map((dept, idx) => (
                    <div
                      key={dept}
                      className="p-2 bg-muted rounded text-sm hover:bg-muted/80 transition-colors"
                    >
                      {idx + 1}. {dept}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showSelfFunded} onOpenChange={setShowSelfFunded}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center">
              قائمة دوائر التمويل الذاتي ({selfFundedCount})
            </DialogTitle>
          </DialogHeader>
          
          <div className="flex justify-center mb-4">
            <Button
              onClick={handlePrintSelfFunded}
              className="gap-2"
              variant="default"
            >
              <Printer className="w-4 h-4" />
              طباعة القائمة
            </Button>
          </div>

          <div className="space-y-6">
            {Object.entries(getSelfFundedDepartments()).map(([ministry, depts]) => (
              <div key={ministry} className="border rounded-lg p-4">
                <h3 className="text-lg font-bold mb-3 text-primary bg-primary/10 p-2 rounded">
                  {ministry} ({depts.length} دائرة)
                </h3>
                <div className="grid grid-cols-1 gap-2">
                  {depts.map((dept, idx) => (
                    <div
                      key={dept}
                      className="p-2 bg-muted rounded text-sm hover:bg-muted/80 transition-colors"
                    >
                      {idx + 1}. {dept}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};