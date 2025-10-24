export const DepartmentTableHeader = () => {
  return (
    <tr className="bg-muted/50">
      <th className="p-2 text-right">السنة</th>
      <th className="p-2 text-right">الشهر</th>
      <th className="p-2 text-right">عدد الموظفين</th>
      <th className="p-2 text-right">مجموع الرواتب الاسمية</th>
      <th className="p-2 text-right">مبلغ الاستقطاع (10%)</th>
      <th className="p-2 text-right">مبلغ الاستقطاع (15%)</th>
      <th className="p-2 text-right">مبلغ الاستقطاع (25%)</th>
      <th className="p-2 text-right">حالة التسديد</th>
      <th className="p-2 text-right">المرفقات</th>
      <th className="p-2 text-right">إجراءات</th>
    </tr>
  );
};