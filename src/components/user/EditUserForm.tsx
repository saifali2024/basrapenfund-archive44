import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { PasswordInput } from "./PasswordInput";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { User } from "./types";

interface EditUserFormProps {
  user: User;
  onUserChange: (user: User) => void;
  onSave: () => void;
  onCancel: () => void;
}

export const EditUserForm = ({
  user,
  onUserChange,
  onSave,
  onCancel,
}: EditUserFormProps) => {
  return (
    <div className="space-y-2 w-full">
      <Input
        value={user.displayName}
        onChange={(e) =>
          onUserChange({
            ...user,
            displayName: e.target.value,
          })
        }
        placeholder="الاسم الظاهر"
      />
      <PasswordInput
        value={user.password}
        onChange={(value) =>
          onUserChange({
            ...user,
            password: value,
          })
        }
      />
      <Select
        value={user.role}
        onValueChange={(value) =>
          onUserChange({
            ...user,
            role: value,
          })
        }
      >
        <SelectTrigger>
          <SelectValue placeholder="اختر الصلاحية" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="user">مستخدم عادي</SelectItem>
          <SelectItem value="supervisor">مشرف</SelectItem>
          <SelectItem value="manager">مدير</SelectItem>
        </SelectContent>
      </Select>
      <div className="flex gap-2">
        <Button onClick={onSave} className="flex-1">
          حفظ
        </Button>
        <Button variant="outline" onClick={onCancel} className="flex-1">
          إلغاء
        </Button>
      </div>
    </div>
  );
};