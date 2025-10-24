import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MINISTRIES_DEPARTMENTS, type Ministry } from "@/constants/ministries";

interface DepartmentSelectProps {
  value: string;
  onChange: (value: string) => void;
  ministry?: string;
  disabled?: boolean;
  showAllOption?: boolean;
}

export const DepartmentSelect = ({ value, onChange, ministry, disabled, showAllOption = false }: DepartmentSelectProps) => {
  const availableDepartments = ministry && ministry !== 'all'
    ? MINISTRIES_DEPARTMENTS[ministry as Ministry] || []
    : [];

  return (
    <div className="w-full space-y-2">
      <Label htmlFor="name" className="text-base font-semibold text-gray-700">الدائرة</Label>
      <Select
        value={value}
        onValueChange={onChange}
        disabled={disabled}
      >
        <SelectTrigger className="h-12 w-full bg-white border-gray-300 hover:border-primary focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors">
          <SelectValue placeholder={ministry ? "اختر الدائرة" : "اختر الوزارة أولاً"} />
        </SelectTrigger>
        <SelectContent className="max-h-[300px]">
          {showAllOption && <SelectItem value="all">جميع الدوائر</SelectItem>}
          {availableDepartments.map((dept) => (
            <SelectItem key={dept} value={dept} className="py-2.5">
              {dept}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};