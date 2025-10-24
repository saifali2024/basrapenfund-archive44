
import { Department } from "@/types/department";
import { DepartmentTable } from "../DepartmentTable";
import { useMemo } from "react";
import { MONTHS } from "@/constants/dates";
import { useToast } from "@/components/ui/use-toast";

interface DepartmentTableContainerProps {
  departments: Department[];
  onDelete?: (id: string) => void;
  onEdit?: (department: Department) => void;
  selectedYear?: string;
  selectedMonth?: string;
  searchPaymentStatus?: string;
  searchFundingType?: string;
  searchMinistry?: string;
}

export const DepartmentTableContainer = ({
  departments,
  onDelete,
  onEdit,
  selectedYear,
  selectedMonth,
  searchPaymentStatus,
  searchFundingType,
  searchMinistry,
}: DepartmentTableContainerProps) => {
  const { toast } = useToast();

  const groupedDepartments = useMemo(() => {
    if (!departments || departments.length === 0) {
      // إظهار تنبيه إذا لم تكن هناك بيانات على الإطلاق
      console.log("لا توجد دوائر محفوظة. الرجاء إضافة دوائر أولاً");
      return [];
    }

    // حساب الشهر الحد الأقصى الذي يعتبر "غير مسدد" (الشهر الحالي + 20 يوم)
    const today = new Date();
    const currentDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const maxUnpaidDate = new Date(currentDate);
    maxUnpaidDate.setDate(maxUnpaidDate.getDate() - 20);
    
    const maxUnpaidYear = maxUnpaidDate.getFullYear();
    const maxUnpaidMonth = maxUnpaidDate.getMonth() + 1; // JavaScript months are 0-indexed

    // فلترة الدوائر حسب الوزارة ونوع التمويل أولاً
    const filteredDepartments = departments.filter(dept => {
      const ministryMatch = !searchMinistry || searchMinistry === "all" || dept.ministry === searchMinistry;
      const fundingTypeMatch = !searchFundingType || searchFundingType === "all" || dept.fundingType === searchFundingType;
      return ministryMatch && fundingTypeMatch;
    });

    if (filteredDepartments.length === 0) {
      console.log("لا توجد بيانات مطابقة لمعايير البحث");
      return [];
    }

    // تجميع الدوائر حسب الاسم
    const grouped = filteredDepartments.reduce((acc, dept) => {
      const key = dept.name;
      if (!acc[key]) {
        acc[key] = {
          name: key,
          entries: new Map(),
          ministry: dept.ministry,
          fundingType: dept.fundingType
        };
      }
      const dateKey = `${dept.year}-${dept.month}`;
      acc[key].entries.set(dateKey, dept);
      return acc;
    }, {} as Record<string, { 
      name: string; 
      entries: Map<string, Department>;
      ministry?: string;
      fundingType: string;
    }>);

    const result = Object.values(grouped).map(({ name, entries, ministry, fundingType }) => {
      let allEntries: { year: number; month: number; data?: Department }[] = [];
      
      if (selectedYear !== 'all') {
        // إذا تم اختيار سنة محددة
        const monthsToShow = selectedMonth !== 'all' 
          ? [Number(selectedMonth)]
          : Array.from({ length: 12 }, (_, i) => i + 1);

        monthsToShow.forEach(month => {
          const dateKey = `${selectedYear}-${month}`;
          const existingData = entries.get(dateKey);
          
          // تحقق من حالة التسديد قبل إضافة الشهر
          if (searchPaymentStatus === 'paid') {
            if (existingData && existingData.nominalSalary > 0) {
              allEntries.push({
                year: Number(selectedYear),
                month,
                data: existingData,
              });
            }
          } else if (searchPaymentStatus === 'unpaid') {
            // التحقق من أن الشهر ضمن النطاق المسموح (حتى الشهر الحالي - 20 يوم)
            const checkYear = Number(selectedYear);
            const checkMonth = month;
            const checkYearMonth = checkYear * 12 + checkMonth;
            const maxYearMonth = maxUnpaidYear * 12 + maxUnpaidMonth;
            
            // فقط إظهار الأشهر التي مر عليها 20 يوم من نهاية الشهر
            if (checkYearMonth <= maxYearMonth) {
              if (!existingData || existingData.nominalSalary === 0) {
                allEntries.push({
                  year: Number(selectedYear),
                  month,
                  data: existingData,
                });
              }
            }
          } else {
            allEntries.push({
              year: Number(selectedYear),
              month,
              data: existingData,
            });
          }
        });
      } else {
        // إذا تم اختيار "جميع السنوات"
        const currentYear = new Date().getFullYear();
        const years = Array.from(
          { length: 5 }, 
          (_, i) => currentYear - i
        );
        
        years.forEach(year => {
          const monthsToShow = selectedMonth !== 'all'
            ? [Number(selectedMonth)]
            : Array.from({ length: 12 }, (_, i) => i + 1);

          monthsToShow.forEach(month => {
            const dateKey = `${year}-${month}`;
            const existingData = entries.get(dateKey);
            
            // تحقق من حالة التسديد قبل إضافة الشهر
            if (searchPaymentStatus === 'paid') {
              if (existingData && existingData.nominalSalary > 0) {
                allEntries.push({
                  year,
                  month,
                  data: existingData,
                });
              }
            } else if (searchPaymentStatus === 'unpaid') {
              // التحقق من أن الشهر ضمن النطاق المسموح (حتى الشهر الحالي - 20 يوم)
              const checkYearMonth = year * 12 + month;
              const maxYearMonth = maxUnpaidYear * 12 + maxUnpaidMonth;
              
              // فقط إظهار الأشهر التي مر عليها 20 يوم من نهاية الشهر
              if (checkYearMonth <= maxYearMonth) {
                if (!existingData || existingData.nominalSalary === 0) {
                  allEntries.push({
                    year,
                    month,
                    data: existingData,
                  });
                }
              }
            } else {
              allEntries.push({
                year,
                month,
                data: existingData,
              });
            }
          });
        });
      }

      // ترتيب النتائج حسب السنة والشهر
      allEntries.sort((a, b) => {
        if (a.year !== b.year) {
          return b.year - a.year;
        }
        return b.month - a.month;
      });

      // حساب المجاميع للأشهر التي تحتوي على بيانات فقط
      const validEntries = Array.from(entries.values()).filter(entry => {
        if (searchPaymentStatus === 'paid') return entry.nominalSalary > 0;
        if (searchPaymentStatus === 'unpaid') return entry.nominalSalary === 0;
        return true;
      });

      return {
        name,
        entries: allEntries,
        totalEmployees: validEntries.length > 0 ? validEntries[validEntries.length - 1].employeesCount : 0,
        totalNominalSalary: validEntries.reduce((sum, d) => sum + d.nominalSalary, 0),
        totalDeduction: validEntries.reduce((sum, d) => sum + d.deductionAmount, 0),
      };
    });

    console.log(`تم العثور على ${result.length} دائرة مطابقة لمعايير البحث`);
    return result;
  }, [departments, selectedYear, selectedMonth, searchPaymentStatus, searchFundingType, searchMinistry]);

  return (
    <>
      {groupedDepartments.length === 0 && departments.length > 0 && (
        <div className="text-center p-8 bg-muted/20 rounded-lg my-6">
          <p className="text-lg font-semibold text-gray-700">لا توجد بيانات مطابقة لمعايير البحث</p>
          <p className="text-gray-500 mt-2">يرجى تغيير معايير البحث أو إضافة المزيد من البيانات</p>
        </div>
      )}
      
      <DepartmentTable
        groupedDepartments={groupedDepartments}
        onDelete={onDelete}
        onEdit={onEdit}
        selectedYear={selectedYear}
        selectedMonth={selectedMonth}
        searchPaymentStatus={searchPaymentStatus}
        searchFundingType={searchFundingType}
        searchMinistry={searchMinistry}
      />
    </>
  );
};
