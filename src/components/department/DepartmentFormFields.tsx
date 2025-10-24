import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { MinistrySelect } from "./form/MinistrySelect";
import { DepartmentSelect } from "./form/DepartmentSelect";
import { FundingTypeSelect } from "./form/FundingTypeSelect";
import { useToast } from "@/components/ui/use-toast";
import { MONTHS } from "@/constants/dates";
import { getFundingType } from "@/constants/funding";

interface DepartmentFormFieldsProps {
  formData: {
    name: string;
    ministry: string;
    employeesCount: number;
    nominalSalary: number;
    year: number;
    month: number;
    fundingType: "مركزي" | "ذاتي";
    attachment?: string;
  };
  setFormData: (data: any) => void;
  deductionAmount: number;
  deductionAmount10: number;
  deductionAmount15: number;
  showAllMinistries?: boolean;
}

export const DepartmentFormFields = ({
  formData,
  setFormData,
  deductionAmount,
  deductionAmount10,
  deductionAmount15,
  showAllMinistries = false,
}: DepartmentFormFieldsProps) => {
  const { toast } = useToast();

  const handleInputChange = (field: string, value: string | number) => {
    if (!formData.ministry || !formData.name) {
      toast({
        title: "تنبيه",
        description: "ادخل اسم الوزارة والدائرة اولا",
        variant: "destructive"
      });
      return;
    }
    setFormData({
      ...formData,
      [field]: value
    });
  };

  const formatNumber = (value: string) => {
    const number = value.replace(/\D/g, '');
    return Number(number).toLocaleString('en-US');
  };

  const handleNominalSalaryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formattedValue = formatNumber(e.target.value);
    const numericValue = Number(e.target.value.replace(/,/g, ''));
    handleInputChange('nominalSalary', numericValue);
    e.target.value = formattedValue;
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      toast({
        title: "تنبيه",
        description: "يرجى اختيار ملف PDF",
        variant: "destructive"
      });
      return;
    }

    if (file.type !== 'application/pdf') {
      toast({
        title: "خطأ",
        description: "يرجى اختيار ملف بصيغة PDF فقط",
        variant: "destructive"
      });
      return;
    }
    
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData({
        ...formData,
        attachment: reader.result as string
      });
    };
    reader.readAsDataURL(file);
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from(
    { length: 7 }, 
    (_, i) => currentYear - i
  )
  .concat([2025, 2026])
  .filter((year, index, self) => self.indexOf(year) === index) // إزالة التكرار
  .sort((a, b) => b - a);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <MinistrySelect
          value={formData.ministry}
          onChange={(value) => {
            setFormData({
              ...formData,
              ministry: value,
              name: ''
            })
          }}
          showAllOption={showAllMinistries}
        />

        <DepartmentSelect
          value={formData.name}
          onChange={(value) => {
            const fundingType = getFundingType(value);
            setFormData({
              ...formData,
              name: value,
              fundingType: fundingType
            })
          }}
          ministry={formData.ministry}
          showAllOption={false}
        />

        <div className="space-y-2">
          <Label htmlFor="year" className="text-base">السنة</Label>
          <select
            id="year"
            value={formData.year}
            onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
            className="w-full h-12 border border-input bg-background px-3 py-2 text-base ring-offset-background rounded-md"
          >
            {years.map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="month" className="text-base">الشهر</Label>
          <select
            id="month"
            value={formData.month}
            onChange={(e) => setFormData({ ...formData, month: Number(e.target.value) })}
            className="w-full h-12 border border-input bg-background px-3 py-2 text-base ring-offset-background rounded-md"
          >
            {MONTHS.map(month => (
              <option key={month.value} value={month.value}>{month.label}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="employeesCount" className="text-base">عدد الموظفين</Label>
          <Input
            id="employeesCount"
            type="number"
            value={formData.employeesCount}
            onChange={(e) => handleInputChange('employeesCount', Number(e.target.value))}
            className="h-12 text-base"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="nominalSalary" className="text-base">مجموع الرواتب الاسمية</Label>
          <Input
            id="nominalSalary"
            type="text"
            value={formData.nominalSalary.toLocaleString('en-US')}
            onChange={handleNominalSalaryChange}
            className="h-12 text-base"
            dir="ltr"
          />
        </div>

        <FundingTypeSelect
          value={formData.fundingType}
          onChange={(value) => handleInputChange('fundingType', value)}
          disabled={true}
        />

        <div className="space-y-2">
          <Label className="text-base">مبلغ التوقيف (25%)</Label>
          <Input
            type="text"
            value={deductionAmount.toLocaleString('en-US')}
            readOnly
            className="h-12 text-base bg-gray-100"
            dir="ltr"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-base">مبلغ التوقيف (10%)</Label>
          <Input
            type="text"
            value={deductionAmount10.toLocaleString('en-US')}
            readOnly
            className="h-12 text-base bg-gray-100"
            dir="ltr"
          />
        </div>

        <div className="space-y-2">
          <Label className="text-base">مبلغ التوقيف (15%)</Label>
          <Input
            type="text"
            value={deductionAmount15.toLocaleString('en-US')}
            readOnly
            className="h-12 text-base bg-gray-100"
            dir="ltr"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="attachment" className="text-base">المرفقات (PDF فقط) *</Label>
        <Input
          id="attachment"
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
          className="h-12 text-base"
          required
        />
      </div>
    </div>
  );
};
