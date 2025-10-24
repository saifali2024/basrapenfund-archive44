import { Department } from "@/types/department";
import { UnpaidDepartmentHeader } from "./unpaid/UnpaidDepartmentHeader";
import { UnpaidDepartmentTable } from "./unpaid/UnpaidDepartmentTable";
import ReactDOMServer from "react-dom/server";
import { PrintableReport } from "./PrintableReport";
import { useToast } from "@/components/ui/use-toast";
import { useEffect, useState } from "react";

interface UnpaidDepartmentsProps {
  departments: Department[];
}

export const UnpaidDepartments = ({ departments }: UnpaidDepartmentsProps) => {
  const { toast } = useToast();
  const [webhookUrl, setWebhookUrl] = useState(() => localStorage.getItem('zapierWebhookUrl') || "");
  const [notificationType, setNotificationType] = useState(() => localStorage.getItem('notificationType') || "whatsapp");

  const calculateUnpaidStats = () => {
    const stats: Record<string, {
      name: string;
      unpaidMonths: Array<{ year: number; month: number }>;
      totalUnpaidMonths: number;
    }> = {};
    
    const currentDate = new Date();
    
    departments.forEach(dept => {
      if (!stats[dept.name]) {
        stats[dept.name] = {
          name: dept.name,
          unpaidMonths: [],
          totalUnpaidMonths: 0
        };
      }
    });

    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;

    // حساب الشهر الحد الأقصى الذي يعتبر "غير مسدد" (الشهر الحالي + 20 يوم من نهاية الشهر السابق)
    const today = new Date();
    const maxUnpaidDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    maxUnpaidDate.setDate(maxUnpaidDate.getDate() - 20);
    
    const maxUnpaidYear = maxUnpaidDate.getFullYear();
    const maxUnpaidMonth = maxUnpaidDate.getMonth() + 1;

    for (let year = currentYear - 2; year <= currentYear; year++) {
      for (let month = 1; month <= 12; month++) {
        if (year === currentYear && month > currentMonth) continue;

        // التحقق من أن الشهر ضمن النطاق المسموح (حتى الشهر الحالي - 20 يوم)
        const checkYearMonth = year * 12 + month;
        const maxYearMonth = maxUnpaidYear * 12 + maxUnpaidMonth;
        
        if (checkYearMonth > maxYearMonth) continue;

        Object.values(stats).forEach(deptStats => {
          const hasPaidEntry = departments.some(
            dept => 
              dept.name === deptStats.name && 
              dept.year === year && 
              dept.month === month &&
              dept.nominalSalary > 0
          );

          if (!hasPaidEntry) {
            deptStats.unpaidMonths.push({ year, month });
            deptStats.totalUnpaidMonths++;
          }
        });
      }
    }

    return Object.values(stats)
      .filter(stat => stat.totalUnpaidMonths > 0)
      .sort((a, b) => b.totalUnpaidMonths - a.totalUnpaidMonths);
  };

  const handlePrint = () => {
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

  // التحقق من التأخير وإرسال التنبيهات تلقائياً
  useEffect(() => {
    const checkAndNotifyDelays = async () => {
      if (!webhookUrl) {
        console.log("لم يتم تعيين رابط Webhook بعد");
        return;
      }

      const currentDate = new Date();
      const currentYear = currentDate.getFullYear();
      const currentMonth = currentDate.getMonth() + 1;
      const dayOfMonth = currentDate.getDate();

      // التحقق من التأخير فقط بعد اليوم 20 من كل شهر
      if (dayOfMonth >= 20) {
        const unpaidDepartments = departments.filter(dept => {
          // التحقق من الدوائر التي لم تسدد للشهر السابق
          if (currentMonth === 1) {
            return dept.year === currentYear - 1 && dept.month === 12 && dept.nominalSalary === 0;
          } else {
            return dept.year === currentYear && dept.month === currentMonth - 1 && dept.nominalSalary === 0;
          }
        });

        if (unpaidDepartments.length > 0) {
          try {
            const response = await fetch(webhookUrl, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              mode: "no-cors",
              body: JSON.stringify({
                timestamp: new Date().toISOString(),
                message: `تنبيه تلقائي: يوجد ${unpaidDepartments.length} دائرة متأخرة عن تسديد التوقيفات التقاعدية`,
                departments: unpaidDepartments.map(dept => dept.name).join('، '),
                notificationType: notificationType,
                triggered_from: window.location.origin,
              }),
            });

            console.log("تم إرسال التنبيه التلقائي");
            toast({
              title: "تنبيه تلقائي",
              description: `تم إرسال تنبيه تلقائي عن ${unpaidDepartments.length} دائرة متأخرة`,
            });
          } catch (error) {
            console.error("خطأ في إرسال التنبيه التلقائي:", error);
          }
        }
      }
    };

    // تشغيل الفحص كل 24 ساعة
    const interval = setInterval(checkAndNotifyDelays, 24 * 60 * 60 * 1000);
    
    // تشغيل الفحص عند تحميل المكون
    checkAndNotifyDelays();

    return () => clearInterval(interval);
  }, [departments, webhookUrl, notificationType, toast]);

  // حفظ رابط Webhook وطريقة الإرسال في localStorage
  useEffect(() => {
    localStorage.setItem('zapierWebhookUrl', webhookUrl);
    localStorage.setItem('notificationType', notificationType);
  }, [webhookUrl, notificationType]);

  const departmentStats = calculateUnpaidStats();

  if (departmentStats.length === 0) {
    return (
      <div className="text-center p-8 text-gray-500">
        لا توجد دوائر متأخرة عن التسديد
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <UnpaidDepartmentHeader 
        onPrint={handlePrint} 
        webhookUrl={webhookUrl}
        setWebhookUrl={setWebhookUrl}
        notificationType={notificationType}
        setNotificationType={setNotificationType}
      />
      <UnpaidDepartmentTable departmentStats={departmentStats} />
    </div>
  );
};
