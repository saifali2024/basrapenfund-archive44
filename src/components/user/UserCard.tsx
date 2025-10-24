import { Button } from "../ui/button";
import { User } from "./types";
import { EditUserForm } from "./EditUserForm";

interface UserCardProps {
  user: User;
  editingUser: User | null;
  onEdit: (user: User) => void;
  onEditingUserChange: (user: User) => void;
  onSave: (user: User) => void;
  onCancelEdit: () => void;
}

export const UserCard = ({
  user,
  editingUser,
  onEdit,
  onEditingUserChange,
  onSave,
  onCancelEdit,
}: UserCardProps) => {
  const isEditing = editingUser?.username === user.username;

  if (isEditing) {
    return (
      <EditUserForm
        user={editingUser}
        onUserChange={onEditingUserChange}
        onSave={() => onSave(editingUser)}
        onCancel={onCancelEdit}
      />
    );
  }

  return (
    <>
      <div>
        <p className="font-medium">{user.displayName}</p>
        <p className="text-sm text-gray-500">{user.username}</p>
        <p className="text-sm text-blue-500">
          {user.role === "user"
            ? "مستخدم عادي"
            : user.role === "supervisor"
            ? "مشرف"
            : "مدير"}
        </p>
      </div>
      <Button variant="outline" onClick={() => onEdit(user)}>
        تعديل
      </Button>
    </>
  );
};