import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MINISTRIES } from "@/constants/ministries";

interface MinistrySelectProps {
  value: string;
  onChange: (value: string) => void;
  showAllOption?: boolean;
}

export const MinistrySelect = ({ value, onChange, showAllOption = false }: MinistrySelectProps) => {
  return (
    <div className="space-y-2">
      <Label htmlFor="ministry" className="text-base">الوزارة</Label>
      <Select
        value={value}
        onValueChange={onChange}
      >
        <SelectTrigger className="h-12">
          <SelectValue placeholder="اختر الوزارة" />
        </SelectTrigger>
        <SelectContent>
          {showAllOption && <SelectItem value="all">جميع الوزارات</SelectItem>}
          {MINISTRIES.map((ministry) => (
            <SelectItem key={ministry} value={ministry}>
              {ministry}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};