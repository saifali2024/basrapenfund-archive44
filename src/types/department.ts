export interface Department {
  id: string;
  name: string;
  ministry?: string;
  employeesCount: number;
  nominalSalary: number;
  deductionAmount: number;
  deductionAmount10: number;
  deductionAmount15: number;
  year: number;
  month: number;
  isPaid?: boolean;
  createdAt: Date;
  fundingType: "مركزي" | "ذاتي";
  attachment?: string;
  filterInfo?: {
    selectedYear: string;
    selectedMonth: string;
    searchPaymentStatus: string;
    searchFundingType: string;
    searchMinistry: string;
  };
}