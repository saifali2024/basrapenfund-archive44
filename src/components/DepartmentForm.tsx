import { useState, useEffect } from "react";
import { useToast } from "@/components/ui/use-toast";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { Department } from "@/types/department";
import { DepartmentFormFields } from "./department/DepartmentFormFields";
import { useSearchContext } from "@/pages/SearchContext";

interface DepartmentFormProps {
  onSubmit: (department: Partial<Department>) => void;
  onDelete?: (id: string) => void;
  departments: Department[];
  initialData?: Department | null;
}

const initialFormState = {
  name: "",
  ministry: "",
  employeesCount: 0,
  nominalSalary: 0,
  year: new Date().getFullYear(),
  month: new Date().getMonth() + 1,
  fundingType: "مركزي" as "مركزي" | "ذاتي",
  attachment: "",
};

export const DepartmentForm = ({ onSubmit, onDelete, departments, initialData }: DepartmentFormProps) => {
  const { toast } = useToast();
  const { selectedDepartment } = useSearchContext();
  const [formData, setFormData] = useState(initialFormState);
  const [existingDepartment, setExistingDepartment] = useState<Department | null>(null);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        ministry: initialData.ministry || "",
        employeesCount: initialData.employeesCount,
        nominalSalary: initialData.nominalSalary,
        year: initialData.year,
        month: initialData.month,
        fundingType: initialData.fundingType || "مركزي",
        attachment: initialData.attachment || "",
      });
      setExistingDepartment(initialData);
    } else if (selectedDepartment) {
      setFormData({
        name: selectedDepartment.name,
        ministry: selectedDepartment.ministry || "",
        employeesCount: selectedDepartment.employeesCount,
        nominalSalary: selectedDepartment.nominalSalary,
        year: selectedDepartment.year,
        month: selectedDepartment.month,
        fundingType: selectedDepartment.fundingType || "مركزي",
        attachment: selectedDepartment.attachment || "",
      });
      setExistingDepartment(selectedDepartment);
    }
  }, [initialData, selectedDepartment]);

  useEffect(() => {
    if (formData.name && formData.month && formData.year) {
      const existing = departments.find(
        dept => 
          dept.name === formData.name && 
          dept.month === formData.month && 
          dept.year === formData.year
      );
      
      if (existing && !initialData && existing.id !== existingDepartment?.id) {
        setFormData({
          name: existing.name,
          ministry: existing.ministry || "",
          employeesCount: existing.employeesCount,
          nominalSalary: existing.nominalSalary,
          year: existing.year,
          month: existing.month,
          fundingType: existing.fundingType || "مركزي",
          attachment: existing.attachment || "",
        });
        setExistingDepartment(existing);
        
        toast({
          title: "تنبيه",
          description: "هذا الشهر مدخل مسبقاً لهذه الدائرة. تم تحميل البيانات الموجودة.",
          variant: "default"
        });
      } else if (!existing && !initialData) {
        setFormData(prevData => ({
          ...prevData,
          employeesCount: 0,
          nominalSalary: 0,
        }));
        setExistingDepartment(null);
      }
    }
  }, [formData.name, formData.month, formData.year, departments, initialData, toast]);

  const deductionAmount = formData.nominalSalary * 0.25;
  const deductionAmount10 = formData.nominalSalary * 0.10;
  const deductionAmount15 = formData.nominalSalary * 0.15;

  const resetForm = () => {
    setFormData(initialFormState);
    setExistingDepartment(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.ministry || !formData.name) {
      toast({
        title: "تنبيه",
        description: "ادخل الوزارة والدائرة اولا",
        variant: "destructive"
      });
      return;
    }

    if (!formData.nominalSalary || !formData.employeesCount) {
      toast({
        title: "تنبيه",
        description: "ادخل مجموع الرواتب الاسمية وعدد الموظفين اولا",
        variant: "destructive"
      });
      return;
    }

    if (!formData.attachment) {
      toast({
        title: "تنبيه",
        description: "يرجى إرفاق ملف PDF",
        variant: "destructive"
      });
      return;
    }

    const submitData = {
      ...formData,
      deductionAmount,
      deductionAmount10,
      deductionAmount15,
    };

    if (existingDepartment) {
      onSubmit({
        ...submitData,
        id: existingDepartment.id,
        isPaid: existingDepartment.isPaid,
        createdAt: existingDepartment.createdAt
      });
      toast({
        title: "تم التعديل بنجاح",
        description: "تم تحديث البيانات بنجاح",
      });
    } else {
      onSubmit(submitData);
      resetForm();
      toast({
        title: "تم الإضافة بنجاح",
        description: "تم إضافة البيانات وتفريغ النموذج",
      });
    }
  };

  const handleDelete = () => {
    if (existingDepartment && onDelete) {
      onDelete(existingDepartment.id);
      resetForm();
      toast({
        title: "تم الحذف",
        description: "تم حذف البيانات بنجاح",
      });
    }
  };

  return (
    <Card className="p-8">
      <form onSubmit={handleSubmit} className="space-y-8">
        <DepartmentFormFields
          formData={formData}
          setFormData={setFormData}
          deductionAmount={deductionAmount}
          deductionAmount10={deductionAmount10}
          deductionAmount15={deductionAmount15}
          showAllMinistries={false}
        />

        <div className="flex gap-4">
          <Button 
            type="submit" 
            className="flex-1 h-12 text-base"
          >
            {existingDepartment ? "تعديل البيانات" : "إضافة البيانات"}
          </Button>
          {existingDepartment && onDelete && (
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              className="w-32 h-12"
            >
              <Trash2 className="h-5 w-5 ml-2" />
              حذف
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
};