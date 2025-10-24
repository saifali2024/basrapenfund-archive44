import { Department } from "@/types/department";

interface PrintHeaderProps {
  filterInfo?: Department['filterInfo'];
}

export const PrintHeader = ({ filterInfo }: PrintHeaderProps) => {
  const getFilterDescription = () => {
    if (!filterInfo) return "";

    const parts = [];

    if (filterInfo.selectedYear !== 'all') {
      parts.push(`السنة: ${filterInfo.selectedYear}`);
    } else {
      parts.push("جميع السنوات");
    }

    if (filterInfo.selectedMonth !== 'all') {
      parts.push(`الشهر: ${filterInfo.selectedMonth}`);
    } else {
      parts.push("جميع الأشهر");
    }

    if (filterInfo.searchPaymentStatus !== 'all') {
      parts.push(`حالة التسديد: ${filterInfo.searchPaymentStatus === 'paid' ? 'مسدد' : 'غير مسدد'}`);
    }

    if (filterInfo.searchFundingType !== 'all') {
      parts.push(`نوع التمويل: ${filterInfo.searchFundingType}`);
    }

    if (filterInfo.searchMinistry !== 'all') {
      parts.push(`الوزارة: ${filterInfo.searchMinistry}`);
    }

    return parts.join(' | ');
  };

  return (
    <div className="mb-6 relative">
      <div className="flex flex-col items-center justify-center px-4 py-2 bg-muted rounded-lg">
        {/* الشعار */}
        <div className="mb-2">
          <img 
            src="/lovable-uploads/6ebf7316-1f8e-41bc-a8bf-04db20d1b1ea.png"
            alt="شعار صندوق تقاعد موظفي الدولة" 
            className="w-16 h-16"
          />
        </div>

        {/* العناوين */}
        <div className="flex flex-col items-center space-y-1">
          <h1 className="text-lg font-bold font-['Noto Kufi Arabic']">تقرير بيانات التوقيفات التقاعدية</h1>
          <div className="text-sm text-gray-600 flex flex-col items-center font-['Cairo']">
            <span className="font-semibold">صندوق تقاعد موظفي الدولة فرع البصرة</span>
            <span className="text-xs">شعبة الحاسبة وتكنلوجيا المعلومات</span>
          </div>
        </div>
      </div>
      
      {/* معلومات التصفية */}
      {filterInfo && (
        <div className="text-center mt-2">
          <div className="filter-info text-xs bg-muted inline-block px-3 py-1.5 rounded">
            {getFilterDescription()}
          </div>
        </div>
      )}

      <style>
        {`
          @media print {
            img {
              width: 50px !important;
              height: 50px !important;
              print-color-adjust: exact;
              -webkit-print-color-adjust: exact;
            }
            h1 {
              font-size: 14px !important;
              margin-bottom: 2px !important;
              color: #000 !important;
              font-family: 'Noto Kufi Arabic', sans-serif !important;
            }
            .text-gray-600 {
              color: #4a5568 !important;
              font-family: 'Cairo', sans-serif !important;
            }
            .bg-muted {
              background-color: #f8f9fa !important;
              print-color-adjust: exact;
              -webkit-print-color-adjust: exact;
              padding: 4px !important;
              border-radius: 4px !important;
            }
            .filter-info {
              font-size: 10px !important;
              color: #4a5568 !important;
              background-color: #f8f9fa !important;
              print-color-adjust: exact;
              -webkit-print-color-adjust: exact;
            }
          }
        `}
      </style>
    </div>
  );
};