
import { useMemo } from "react";
import { Department } from "@/types/department";
import { useSearchContext } from "../../pages/SearchContext";
import { MinistrySelect } from "../department/form/MinistrySelect";
import { DepartmentSelect } from "../department/form/DepartmentSelect";
import { MONTHS } from "@/constants/dates";
import { Button } from "../ui/button";
import { Search, X } from "lucide-react";

interface SearchFiltersProps {
  searchDepartment: string;
  setSearchDepartment: (value: string) => void;
  searchYear: string;
  setSearchYear: (value: string) => void;
  searchMonth: string;
  setSearchMonth: (value: string) => void;
  searchPaymentStatus: string;
  setSearchPaymentStatus: (value: string) => void;
  searchFundingType: string;
  setSearchFundingType: (value: string) => void;
  searchMinistry: string;
  setSearchMinistry: (value: string) => void;
}

export const SearchFilters = ({
  searchDepartment,
  setSearchDepartment,
  searchYear,
  setSearchYear,
  searchMonth,
  setSearchMonth,
  searchPaymentStatus,
  setSearchPaymentStatus,
  searchFundingType,
  setSearchFundingType,
  searchMinistry,
  setSearchMinistry
}: SearchFiltersProps) => {
  const { setSelectedDepartment } = useSearchContext();
  const departments = useMemo(() => {
    return [
      { id: '1', name: 'Department A', ministry: 'Ministry 1', year: 2023, month: 1, employeesCount: 10, nominalSalary: 5000, deductionAmount: 1250, fundingType: 'مركزي' },
      { id: '2', name: 'Department B', ministry: 'Ministry 2', year: 2023, month: 2, employeesCount: 5, nominalSalary: 6000, deductionAmount: 1500, fundingType: 'ذاتي' }
    ] as Department[];
  }, []);

  const handleDepartmentChange = (value: string) => {
    setSearchDepartment(value);
    if (value !== 'all') {
      const department = departments.find(d => d.name === value);
      if (department) {
        setSelectedDepartment(department);
      }
    } else {
      setSelectedDepartment(null);
    }
  };

  const years = Array.from({ length: 7 }, (_, i) => new Date().getFullYear() - i)
    .concat([2025, 2026])
    .sort((a, b) => b - a);

  const handleReset = () => {
    setSearchMinistry('all');
    setSearchDepartment('all');
    setSearchYear('all');
    setSearchMonth('all');
    setSearchPaymentStatus('all');
    setSearchFundingType('all');
    setSelectedDepartment(null);
  };

  const selectClassName = "w-full h-12 border border-gray-300 rounded-lg shadow-sm p-2 bg-white hover:border-primary focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors";
  const labelClassName = "block text-base font-semibold text-gray-700 mb-2";

  return (
    <div className="flex justify-center items-center w-full px-4 py-6">
      <div className="w-full max-w-7xl bg-white rounded-xl p-6 shadow-md">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">فلترة البيانات</h2>
          <Button 
            variant="outline" 
            onClick={handleReset}
            className="flex items-center gap-2"
          >
            <X size={16} />
            إعادة تعيين الفلترة
          </Button>
        </div>
      
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6">
          <div className="w-full">
            <MinistrySelect
              value={searchMinistry}
              onChange={setSearchMinistry}
              showAllOption={true}
            />
          </div>

          <div className="w-full">
            <DepartmentSelect
              value={searchDepartment}
              onChange={handleDepartmentChange}
              ministry={searchMinistry}
              disabled={!searchMinistry || searchMinistry === 'all'}
              showAllOption={true}
            />
          </div>

          <div className="w-full">
            <label htmlFor="year" className={labelClassName}>السنة</label>
            <select
              id="year"
              value={searchYear}
              onChange={(e) => setSearchYear(e.target.value)}
              className={selectClassName}
            >
              <option value="all">جميع السنوات</option>
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          <div className="w-full">
            <label htmlFor="month" className={labelClassName}>الشهر</label>
            <select
              id="month"
              value={searchMonth}
              onChange={(e) => setSearchMonth(e.target.value)}
              className={selectClassName}
            >
              <option value="all">جميع الأشهر</option>
              {MONTHS.map(month => (
                <option key={month.value} value={month.value}>{month.label}</option>
              ))}
            </select>
          </div>

          <div className="w-full">
            <label htmlFor="paymentStatus" className={labelClassName}>حالة التسديد</label>
            <select
              id="paymentStatus"
              value={searchPaymentStatus}
              onChange={(e) => setSearchPaymentStatus(e.target.value)}
              className={selectClassName}
            >
              <option value="all">كل الحالات</option>
              <option value="paid">مسدد</option>
              <option value="unpaid">غير مسدد</option>
            </select>
          </div>

          <div className="w-full">
            <label htmlFor="fundingType" className={labelClassName}>نوع التمويل</label>
            <select
              id="fundingType"
              value={searchFundingType}
              onChange={(e) => setSearchFundingType(e.target.value)}
              className={selectClassName}
            >
              <option value="all">كل الأنواع</option>
              <option value="مركزي">مركزي</option>
              <option value="ذاتي">ذاتي</option>
            </select>
          </div>
        </div>
        
        <div className="flex justify-center mt-6">
          <Button 
            variant="default" 
            className="flex items-center gap-2 px-10"
            size="lg"
          >
            <Search size={18} />
            بحث
          </Button>
        </div>
      </div>
    </div>
  );
};
