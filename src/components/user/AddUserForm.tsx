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

interface AddUserFormProps {
  newUser: User;
  onUserChange: (user: User) => void;
  onAdd: () => void;
  onCancel: () => void;
}

export const AddUserForm = ({
  newUser,
  onUserChange,
  onAdd,
  onCancel,
}: AddUserFormProps) => {
  return (
    <div className="p-4 border rounded-lg space-y-2">
      <Input
        value={newUser.username}
        onChange={(e) =>
          onUserChange({
            ...newUser,
            username: e.target.value,
          })
        }
        placeholder="اسم المستخدم"
      />
      <Input
        value={newUser.displayName}
        onChange={(e) =>
          onUserChange({
            ...newUser,
            displayName: e.target.value,
          })
        }
        placeholder="الاسم الظاهر"
      />
      <PasswordInput
        value={newUser.password}
        onChange={(value) =>
          onUserChange({
            ...newUser,
            password: value,
          })
        }
      />
      <Select
        value={newUser.role}
        onValueChange={(value) =>
          onUserChange({
            ...newUser,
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
        <Button onClick={onAdd} className="flex-1">
          إضافة
        </Button>
        <Button variant="outline" onClick={onCancel} className="flex-1">
          إلغاء
        </Button>
      </div>
    </div>
  );
};