import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface FundingTypeSelectProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export const FundingTypeSelect = ({ value, onChange, disabled = false }: FundingTypeSelectProps) => {
  return (
    <div className="space-y-2">
      <Label htmlFor="fundingType" className="text-base">نوع التمويل</Label>
      <Select
        value={value}
        onValueChange={onChange}
        disabled={disabled}
      >
        <SelectTrigger className="h-12">
          <SelectValue placeholder="اختر نوع التمويل" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="مركزي">مركزي</SelectItem>
          <SelectItem value="ذاتي">ذاتي</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};