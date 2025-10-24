import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { useToast } from "./ui/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { User } from "./user/types";
import { AddUserForm } from "./user/AddUserForm";
import { UserCard } from "./user/UserCard";

export const UserManagement = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [users, setUsers] = useState<User[]>([]);
  const { toast } = useToast();
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [newUser, setNewUser] = useState<User>({
    username: "",
    password: "",
    displayName: "",
    role: "user"
  });
  const [isAddingUser, setIsAddingUser] = useState(false);

  useEffect(() => {
    const savedUsers = localStorage.getItem("users");
    if (savedUsers) {
      setUsers(JSON.parse(savedUsers));
    }
  }, []);

  const handleSave = (user: User) => {
    const updatedUsers = users.map((u) =>
      u.username === user.username ? user : u
    );
    localStorage.setItem("users", JSON.stringify(updatedUsers));
    setUsers(updatedUsers);
    setEditingUser(null);
    toast({
      title: "تم التحديث",
      description: "تم تحديث بيانات المستخدم بنجاح",
    });
  };

  const handleAddUser = () => {
    if (!newUser.username || !newUser.password || !newUser.displayName) {
      toast({
        title: "خطأ",
        description: "جميع الحقول مطلوبة",
        variant: "destructive"
      });
      return;
    }

    if (users.some(user => user.username === newUser.username)) {
      toast({
        title: "خطأ",
        description: "اسم المستخدم موجود مسبقاً",
        variant: "destructive"
      });
      return;
    }

    const updatedUsers = [...users, newUser];
    localStorage.setItem("users", JSON.stringify(updatedUsers));
    setUsers(updatedUsers);
    setIsAddingUser(false);
    setNewUser({
      username: "",
      password: "",
      displayName: "",
      role: "user"
    });
    toast({
      title: "تم الإضافة",
      description: "تم إضافة المستخدم الجديد بنجاح",
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>إدارة المستخدمين</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <Button
            onClick={() => setIsAddingUser(true)}
            className="w-full"
            variant="outline"
          >
            إضافة مستخدم جديد
          </Button>

          {isAddingUser && (
            <AddUserForm
              newUser={newUser}
              onUserChange={setNewUser}
              onAdd={handleAddUser}
              onCancel={() => {
                setIsAddingUser(false);
                setNewUser({
                  username: "",
                  password: "",
                  displayName: "",
                  role: "user"
                });
              }}
            />
          )}

          {users
            .filter((user) => user.username !== "admin")
            .map((user) => (
              <div
                key={user.username}
                className="p-4 border rounded-lg flex items-center justify-between"
              >
                <UserCard
                  user={user}
                  editingUser={editingUser}
                  onEdit={setEditingUser}
                  onEditingUserChange={setEditingUser}
                  onSave={handleSave}
                  onCancelEdit={() => setEditingUser(null)}
                />
              </div>
            ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};